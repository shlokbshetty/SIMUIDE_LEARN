/**
 * Chips that speak a protocol: displays, the clock and the motion sensor.
 * Each one only knows its own registers; peripherals.ts connects them to pins.
 */

// ── HD44780 character display ──────────────────────────────────────────────

const LINE_LENGTH = 40;
/** Display memory address of the first column of each row. */
const ROW_START = [0x00, 0x40, 0x14, 0x54];

export interface LcdView {
  /** Character codes, row by row. */
  characters: number[];
  /** The eight custom characters, 8 rows of 5 bits each (leftmost pixel is bit 4). */
  custom: number[];
  cursor: boolean;
  blink: boolean;
  cursorX: number;
  cursorY: number;
}

export class Hd44780 {
  private readonly ddram = new Uint8Array(0x80).fill(0x20);
  private readonly cgram = new Uint8Array(64);
  private address = 0;
  private toCgram = false;
  private increment = 1;
  private shiftOnWrite = false;
  private shift = 0;
  private on = false;
  private cursor = false;
  private blink = false;
  private fourBit = false;
  private highNibble: number | null = null;

  constructor(private readonly cols: number, private readonly rows: number) {}

  /** E went from high to low: take what is on the data lines (D7 is bit 7). */
  latch(rs: boolean, data: number): void {
    if (!this.fourBit) { this.receive(rs, data); return; }
    const nibble = data >> 4;
    if (this.highNibble === null) { this.highNibble = nibble; return; }
    const value = (this.highNibble << 4) | nibble;
    this.highNibble = null;
    this.receive(rs, value);
  }

  view(): LcdView {
    const characters: number[] = [];
    let cursorX = -1, cursorY = -1;
    for (let row = 0; row < this.rows; row++) {
      const line = ROW_START[row] & 0x40;
      for (let col = 0; col < this.cols; col++) {
        const column = ((ROW_START[row] & 0x3f) + col + this.shift + LINE_LENGTH) % LINE_LENGTH;
        const at = line + column;
        if (at === this.address && !this.toCgram) { cursorX = col; cursorY = row; }
        characters.push(this.on ? this.ddram[at] : 0x20);
      }
    }
    return { characters, custom: [...this.cgram], cursor: this.on && this.cursor, blink: this.on && this.blink, cursorX, cursorY };
  }

  private receive(rs: boolean, value: number): void {
    if (rs) this.writeData(value);
    else this.command(value);
  }

  private writeData(value: number): void {
    if (this.toCgram) {
      this.cgram[this.address & 0x3f] = value & 0x1f;
      this.address = (this.address + this.increment) & 0x3f;
      return;
    }
    this.ddram[this.address] = value;
    this.move(this.increment);
    if (this.shiftOnWrite) this.scroll(this.increment);
  }

  private command(c: number): void {
    if (c & 0x80) { this.address = c & 0x7f; this.toCgram = false; }
    else if (c & 0x40) { this.address = c & 0x3f; this.toCgram = true; }
    else if (c & 0x20) { this.fourBit = !(c & 0x10); this.highNibble = null; }
    else if (c & 0x10) {
      const step = c & 0x04 ? 1 : -1;
      if (c & 0x08) this.scroll(-step); // moving the text right shows earlier columns
      else this.move(step);
    } else if (c & 0x08) {
      this.on = !!(c & 0x04);
      this.cursor = !!(c & 0x02);
      this.blink = !!(c & 0x01);
    } else if (c & 0x04) {
      this.increment = c & 0x02 ? 1 : -1;
      this.shiftOnWrite = !!(c & 0x01);
    } else if (c & 0x03) {
      if (c === 1) { this.ddram.fill(0x20); this.increment = 1; }
      this.address = 0;
      this.toCgram = false;
      this.shift = 0;
    }
  }

  private scroll(by: number): void {
    this.shift = (this.shift + by + LINE_LENGTH) % LINE_LENGTH;
  }

  /** Each line is 40 characters long, and the end of one runs into the other. */
  private move(by: number): void {
    const index = (this.address & 0x40 ? LINE_LENGTH : 0) + (this.address & 0x3f);
    const next = (index + by + 2 * LINE_LENGTH) % (2 * LINE_LENGTH);
    this.address = next < LINE_LENGTH ? next : 0x40 + next - LINE_LENGTH;
  }
}

// ── I²C devices ────────────────────────────────────────────────────────────

export interface I2cDevice {
  /** The bus master started talking to this device. */
  start(write: boolean): void;
  write(value: number): void;
  read(): number;
}

/** A device with numbered registers: the first byte written picks one, and it moves on after each access. */
abstract class RegisterDevice implements I2cDevice {
  protected pointer = 0;
  private expectPointer = false;

  start(write: boolean): void {
    this.expectPointer = write;
    if (!write) this.beforeRead();
  }

  write(value: number): void {
    if (this.expectPointer) { this.pointer = value; this.expectPointer = false; return; }
    this.setRegister(this.pointer, value);
    this.advance();
  }

  read(): number {
    const value = this.getRegister(this.pointer);
    this.advance();
    return value;
  }

  /** Take a consistent reading before a burst read. */
  protected beforeRead(): void {}
  protected advance(): void { this.pointer = (this.pointer + 1) & 0xff; }
  protected abstract getRegister(at: number): number;
  protected abstract setRegister(at: number, value: number): void;
}

/** Parameter bytes that follow each SSD1306 command; others have none. */
const SSD1306_PARAMS: Record<number, number> = {
  0x20: 1, 0x21: 2, 0x22: 2, 0x26: 6, 0x27: 6, 0x29: 5, 0x2a: 5, 0x81: 1, 0x8d: 1,
  0xa3: 2, 0xa8: 1, 0xd3: 1, 0xd5: 1, 0xd9: 1, 0xda: 1, 0xdb: 1,
};
export const OLED_WIDTH = 128;
export const OLED_HEIGHT = 64;
const OLED_PAGES = OLED_HEIGHT / 8;

/** 128×64 OLED. Hardware scrolling is not modelled. */
export class Ssd1306 implements I2cDevice {
  private readonly ram = new Uint8Array(OLED_WIDTH * OLED_PAGES);
  private mode = 2;
  private column = 0;
  private page = 0;
  private columnRange = [0, OLED_WIDTH - 1];
  private pageRange = [0, OLED_PAGES - 1];
  private on = false;
  private inverted = false;
  private allOn = false;
  private startLine = 0;
  private remapColumns = false;
  private remapRows = false;
  private pending: { command: number; params: number[] } | null = null;
  private control: 'expect' | 'command' | 'one-command' | 'data' | 'one-data' = 'expect';
  /** Changes whenever the picture might have. */
  version = 0;

  start(): void { this.control = 'expect'; }
  read(): number { return this.on ? 0x00 : 0x40; }

  write(value: number): void {
    if (this.control === 'expect') {
      const data = !!(value & 0x40);
      if (value & 0x80) this.control = data ? 'one-data' : 'one-command';
      else this.control = data ? 'data' : 'command';
      return;
    }
    this.version++;
    if (this.control === 'data' || this.control === 'one-data') this.writeData(value);
    else this.command(value);
    if (this.control.startsWith('one-')) this.control = 'expect';
  }

  /** 1 for each lit pixel, row by row from the top left as you look at it. */
  pixels(): Uint8Array {
    const out = new Uint8Array(OLED_WIDTH * OLED_HEIGHT);
    if (!this.on) return out;
    for (let y = 0; y < OLED_HEIGHT; y++) {
      // The panel is mounted so that both remaps on is the right way up.
      const line = ((this.remapRows ? y : OLED_HEIGHT - 1 - y) + this.startLine) % OLED_HEIGHT;
      for (let x = 0; x < OLED_WIDTH; x++) {
        const col = this.remapColumns ? x : OLED_WIDTH - 1 - x;
        const lit = this.allOn || ((this.ram[(line >> 3) * OLED_WIDTH + col] >> (line & 7)) & 1) === 1;
        out[y * OLED_WIDTH + x] = lit !== this.inverted ? 1 : 0;
      }
    }
    return out;
  }

  private writeData(value: number): void {
    this.ram[this.page * OLED_WIDTH + this.column] = value;
    const [c0, c1] = this.columnRange, [p0, p1] = this.pageRange;
    const nextPage = () => { this.page = this.page >= p1 ? p0 : this.page + 1; };
    if (this.mode === 2) this.column = (this.column + 1) % OLED_WIDTH;
    else if (this.mode === 0) {
      if (this.column >= c1) { this.column = c0; nextPage(); } else this.column++;
    } else {
      if (this.page >= p1) this.column = this.column >= c1 ? c0 : this.column + 1;
      nextPage();
    }
  }

  private command(value: number): void {
    if (this.pending) {
      this.pending.params.push(value);
    } else {
      this.pending = { command: value, params: [] };
    }
    const { command: c, params: p } = this.pending;
    if (p.length < (SSD1306_PARAMS[c] ?? 0)) return;
    this.pending = null;
    if (c <= 0x0f) this.column = (this.column & 0x70) | c;
    else if (c <= 0x1f) this.column = ((c & 0x07) << 4) | (this.column & 0x0f);
    else if (c === 0x20) this.mode = Math.min(2, p[0] & 3);
    else if (c === 0x21) { this.columnRange = p.map((v) => v & 0x7f); this.column = this.columnRange[0]; }
    else if (c === 0x22) { this.pageRange = p.map((v) => v & 0x07); this.page = this.pageRange[0]; }
    else if (c >= 0x40 && c <= 0x7f) this.startLine = c & 0x3f;
    else if (c === 0xa0 || c === 0xa1) this.remapColumns = c === 0xa1;
    else if (c === 0xa4 || c === 0xa5) this.allOn = c === 0xa5;
    else if (c === 0xa6 || c === 0xa7) this.inverted = c === 0xa7;
    else if (c === 0xae || c === 0xaf) this.on = c === 0xaf;
    else if (c >= 0xb0 && c <= 0xb7) this.page = c & 0x07;
    else if (c === 0xc0 || c === 0xc8) this.remapRows = c === 0xc8;
  }
}

const toBcd = (n: number) => (Math.floor(n / 10) << 4) | (n % 10);
const fromBcd = (b: number) => (b >> 4) * 10 + (b & 0x0f);

/** DS1307 clock: starts at the computer's time and runs at the speed of the simulation. */
export class Ds1307 extends RegisterDevice {
  private readonly regs = new Uint8Array(64);
  /** The clock's time, as local time stored in UTC fields, at simulated second `setAt`. */
  private base: number;
  private setAt: number;
  private twelveHour = false;
  private dayOffset = 0;

  constructor(private readonly seconds: () => number, now = new Date()) {
    super();
    this.base = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds());
    this.setAt = seconds();
    this.beforeRead();
  }

  protected advance(): void { this.pointer = (this.pointer + 1) & 0x3f; }
  protected getRegister(at: number): number { return this.regs[at & 0x3f]; }

  /** Copy the running time into the clock registers. */
  protected beforeRead(): void {
    const t = new Date(this.now());
    const h = t.getUTCHours();
    const halted = this.regs[0] & 0x80;
    this.regs[0] = halted | toBcd(t.getUTCSeconds());
    this.regs[1] = toBcd(t.getUTCMinutes());
    this.regs[2] = this.twelveHour ? 0x40 | (h >= 12 ? 0x20 : 0) | toBcd(h % 12 || 12) : toBcd(h);
    this.regs[3] = ((t.getUTCDay() + this.dayOffset) % 7) + 1;
    this.regs[4] = toBcd(t.getUTCDate());
    this.regs[5] = toBcd(t.getUTCMonth() + 1);
    this.regs[6] = toBcd(t.getUTCFullYear() % 100);
  }

  protected setRegister(at: number, value: number): void {
    if (at > 6) { this.regs[at & 0x3f] = value; return; }
    const time = this.pendingTime ?? (this.beforeRead(), this.regs.slice(0, 7));
    time[at] = value;
    this.pendingTime = time;
  }

  private pendingTime: Uint8Array | null = null;

  /** The registers are set together once the write is over. */
  stop(): void {
    const r = this.pendingTime;
    if (!r) return;
    this.pendingTime = null;
    this.twelveHour = !!(r[2] & 0x40);
    const hour = this.twelveHour ? (fromBcd(r[2] & 0x1f) % 12) + (r[2] & 0x20 ? 12 : 0) : fromBcd(r[2] & 0x3f);
    this.base = Date.UTC(2000 + fromBcd(r[6]), fromBcd(r[5] & 0x1f) - 1, fromBcd(r[4] & 0x3f), hour, fromBcd(r[1] & 0x7f), fromBcd(r[0] & 0x7f));
    this.setAt = this.seconds();
    this.dayOffset = ((r[3] & 7) - 1 - new Date(this.base).getUTCDay() + 7) % 7;
    this.regs[0] = r[0];
    this.beforeRead();
  }

  private now(): number {
    const halted = this.regs[0] & 0x80;
    return this.base + (halted ? 0 : Math.floor(this.seconds() - this.setAt) * 1000);
  }
}

/** What the MPU6050 is measuring: g, °/s and °C. */
export interface Motion { ax: number; ay: number; az: number; gx: number; gy: number; gz: number; temperature: number }

const PWR_MGMT_1 = 0x6b;
const SENSOR_DATA = 0x3b;

/** MPU6050 accelerometer and gyroscope. No FIFO, interrupts or motion processor. */
export class Mpu6050 extends RegisterDevice {
  private readonly regs = new Uint8Array(128);

  constructor(private readonly motion: () => Motion) {
    super();
    this.reset();
  }

  private reset(): void {
    this.regs.fill(0);
    this.regs[PWR_MGMT_1] = 0x40; // asleep until the sketch wakes it
    this.regs[0x75] = 0x68;
  }

  protected getRegister(at: number): number { return this.regs[at & 0x7f]; }

  protected setRegister(at: number, value: number): void {
    if (at === PWR_MGMT_1 && value & 0x80) this.reset();
    else if (at < SENSOR_DATA || (at > 0x60 && at < 0x75)) this.regs[at] = value;
  }

  protected beforeRead(): void {
    if (this.regs[PWR_MGMT_1] & 0x40) return;
    const m = this.motion();
    const perG = 16384 >> ((this.regs[0x1c] >> 3) & 3);
    const perDegree = 131 / (1 << ((this.regs[0x1b] >> 3) & 3));
    const raw = [m.ax * perG, m.ay * perG, m.az * perG, (m.temperature - 36.53) * 340, m.gx * perDegree, m.gy * perDegree, m.gz * perDegree];
    raw.forEach((value, i) => {
      const v = Math.round(Math.max(-32768, Math.min(32767, value)));
      this.regs[SENSOR_DATA + i * 2] = (v >> 8) & 0xff;
      this.regs[SENSOR_DATA + 1 + i * 2] = v & 0xff;
    });
    this.regs[0x3a] = 0x01; // data ready
  }
}

/** The 40 bits a DHT22 sends: humidity and temperature in tenths, then a checksum. */
export function dht22Bits(humidity: number, temperature: number): number[] {
  const h = Math.round(humidity * 10);
  const t = Math.round(Math.abs(temperature) * 10) | (temperature < 0 ? 0x8000 : 0);
  const bytes = [h >> 8, h & 0xff, t >> 8, t & 0xff];
  bytes.push(bytes.reduce((a, b) => a + b, 0) & 0xff);
  return bytes.flatMap((b) => Array.from({ length: 8 }, (_, i) => (b >> (7 - i)) & 1));
}
