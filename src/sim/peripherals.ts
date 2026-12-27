import type { Part } from '../project/types';
import { CPU_HZ, type Atmega328p, type I2cBus } from './avr';
import { dht22Bits, Ds1307, Hd44780, Mpu6050, Ssd1306, type I2cDevice, type LcdView } from './devices';
import { numberAttr, UNO_IO, type McuPinMode } from './parts';

/** What the peripherals need from the wiring engine. */
export interface PeripheralHost {
  readonly mcu: Atmega328p;
  /** Net of a part's pin, or -1. */
  net(partId: string, pin: string): number;
  unoNet(pin: string): number;
  /** Set one of a part's runtime inputs and update the circuit. */
  setChannel(partId: string, name: string, value: number): void;
  /** Update the chip's input pins after one of its outputs changed. */
  refresh(): void;
  hasPower(part: Part): boolean;
  warn(key: string, message: string, partId: string): void;
}

export interface OledView { version: number; pixels: Uint8Array }

type PinListener = (mode: McuPinMode, before: McuPinMode, cycle: number) => void;

const cyclesOf = (us: number) => (us * CPU_HZ) / 1e6;
const ENCODER_STEP_US = 2000;
const PIR_HOLD_US = 5e6;
const TRIGGER_MIN_US = 8;
const ECHO_DELAY_US = 450;
/** Sound takes this long to travel 1 cm and back. */
const ECHO_US_PER_CM = 58.3;
const DHT_START_MIN_US = 800;
/** WS2812: a high pulse longer than this is a 1; a gap longer than the reset time starts again at the first pixel. */
const NEOPIXEL_ONE_US = 0.55;
const NEOPIXEL_RESET_US = 50;
const NEOPIXEL_COUNT: Record<string, number> = { neopixel: 1, 'neopixel-matrix': 64 };
const LCD_SIZE: Record<string, [number, number]> = { 'lcd-16x2': [16, 2], 'lcd-20x4': [20, 4] };
const LCD_DATA = ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'];
const I2C_PINS: Record<string, { sda: string; scl: string }> = {
  ssd1306: { sda: 'DATA', scl: 'CLK' }, ds1307: { sda: 'SDA', scl: 'SCL' }, mpu6050: { sda: 'SDA', scl: 'SCL' },
};

/**
 * The parts that react to the sketch within a frame: pulses, scanning and
 * protocols. State is kept by part id, so editing the circuit while it runs
 * doesn't reset a display.
 */
export class Peripherals {
  private parts: Part[] = [];
  private listeners = new Map<string, PinListener[]>();
  private readonly lcds = new Map<string, Hd44780>();
  private readonly i2c = new Map<string, I2cDevice>();
  private readonly oledPixels = new Map<string, OledView>();
  private readonly pixels = new Map<string, number[]>();
  /** When each encoder finishes the steps it has been given, so quick turns queue up. */
  private readonly encoderBusyUntil = new Map<string, number>();
  private readonly dhtBusy = new Set<string>();
  private readonly pirRun = new Map<string, number>();
  private readonly pressedKeys = new Set<string>();
  /** Pins whose pull-up the circuit has already been updated for. */
  private readonly pulledUp = new Set<string>();

  constructor(private readonly host: PeripheralHost) {
    host.mcu.onPinMode = (pin, mode, before, cycle) => {
      // A pull-up works at once: without this, the first digitalRead() after pinMode() would see LOW until the frame ends.
      if (mode === 'pullup' && !this.pulledUp.has(pin)) {
        this.pulledUp.add(pin);
        host.refresh();
      }
      const found = this.listeners.get(pin);
      if (found) for (const listener of found) listener(mode, before, cycle);
    };
    host.mcu.attachI2c(this.bus());
  }

  /** Work out which chip pins each part listens to. */
  setCircuit(parts: Part[]): void {
    this.parts = parts;
    this.listeners = new Map();
    for (const part of parts) {
      if (part.type === 'hcsr04') this.listenToTrigger(part);
      else if (part.type === 'dht22') this.listenToDht(part);
      else if (part.type === 'membrane-keypad') this.listenToKeypad(part);
      else if (part.type in LCD_SIZE) this.listenToLcd(part);
    }
    this.listenToNeopixels();
    this.checkAddresses();
  }

  /** Take new part values while the wiring stays the same. */
  updateParts(parts: Part[]): void {
    this.parts = parts;
  }

  // ── Inputs from the canvas ───────────────────────────────────────────────

  /** Something the user did to a part that plays out over time. Returns whether it was handled. */
  act(partId: string, name: string, value: number): boolean {
    const part = this.parts.find((p) => p.id === partId);
    if (part?.type === 'rotary-encoder' && name === 'turn') { this.turnEncoder(partId, value > 0); return true; }
    if (part?.type === 'pir' && name === 'motion' && value) { this.detectMotion(partId); return true; }
    if (part?.type === 'membrane-keypad') {
      if (value) this.pressedKeys.add(`${partId}:${name}`);
      else this.pressedKeys.delete(`${partId}:${name}`);
    }
    return false;
  }

  /** One click clockwise closes CLK first; anticlockwise closes DT first. */
  private turnEncoder(id: string, clockwise: boolean): void {
    const { mcu } = this.host;
    const wait = Math.max(0, (this.encoderBusyUntil.get(id) ?? 0) - mcu.cycles) / (CPU_HZ / 1e6);
    const [first, second] = clockwise ? ['CLK', 'DT'] : ['DT', 'CLK'];
    [[first, 1], [second, 1], [first, 0], [second, 0]].forEach(([pin, value], i) => {
      mcu.after(wait + i * ENCODER_STEP_US, () => this.host.setChannel(id, pin as string, value as number));
    });
    this.encoderBusyUntil.set(id, mcu.cycles + cyclesOf(wait + 4 * ENCODER_STEP_US));
  }

  private detectMotion(id: string): void {
    const run = (this.pirRun.get(id) ?? 0) + 1;
    this.pirRun.set(id, run);
    this.host.setChannel(id, 'motion', 1);
    // Moving again while the output is on keeps it on.
    this.host.mcu.after(PIR_HOLD_US, () => { if (this.pirRun.get(id) === run) this.host.setChannel(id, 'motion', 0); });
  }

  // ── Pulses ───────────────────────────────────────────────────────────────

  /** The Uno pins on the same net as a part's pin. */
  private unoPins(partId: string, pin: string): string[] {
    const net = this.host.net(partId, pin);
    return net < 0 ? [] : UNO_IO.filter((p) => this.host.unoNet(p) === net);
  }

  private listen(partId: string, pin: string, listener: PinListener): void {
    for (const uno of this.unoPins(partId, pin)) this.listeners.set(uno, [...(this.listeners.get(uno) ?? []), listener]);
  }

  private working(part: Part): boolean {
    if (this.host.hasPower(part)) return true;
    this.host.warn(`unpowered-${part.id}`, `${part.label} has no power, so it isn't responding. Check its supply and GND wires.`, part.id);
    return false;
  }

  private listenToTrigger(part: Part): void {
    let highSince: number | null = null;
    let busy = false;
    this.listen(part.id, 'TRIG', (mode, _before, cycle) => {
      if (mode === 'high') { highSince = cycle; return; }
      const long = highSince !== null && cycle - highSince >= cyclesOf(TRIGGER_MIN_US);
      highSince = null;
      if (!long || busy || !this.working(part)) return;
      busy = true;
      // Read the distance now: the user can change it while the sketch runs.
      const now = this.parts.find((p) => p.id === part.id) ?? part;
      const echo = numberAttr(now, 'distance', 100) * ECHO_US_PER_CM;
      this.host.mcu.after(ECHO_DELAY_US, () => this.host.setChannel(part.id, 'echo', 1));
      this.host.mcu.after(ECHO_DELAY_US + echo, () => { this.host.setChannel(part.id, 'echo', 0); busy = false; });
    });
  }

  private listenToDht(part: Part): void {
    let lowSince: number | null = null;
    this.listen(part.id, 'SDA', (mode, before, cycle) => {
      if (mode === 'low') { lowSince = cycle; return; }
      if (before !== 'low') return;
      const long = lowSince !== null && cycle - lowSince >= cyclesOf(DHT_START_MIN_US);
      lowSince = null;
      if (!long || this.dhtBusy.has(part.id) || !this.working(part)) return;
      this.dhtBusy.add(part.id);
      const now = this.parts.find((p) => p.id === part.id) ?? part;
      const bits = dht22Bits(numberAttr(now, 'humidity', 50), numberAttr(now, 'temperature', 24));
      let at = 30;
      const pull = (low: number, us: number) => {
        this.host.mcu.after(at, () => this.host.setChannel(part.id, 'low', low));
        at += us;
      };
      pull(1, 80);
      pull(0, 80);
      for (const bit of bits) { pull(1, 50); pull(0, bit ? 70 : 26); }
      pull(1, 50);
      this.host.mcu.after(at, () => { this.host.setChannel(part.id, 'low', 0); this.dhtBusy.delete(part.id); });
    });
  }

  /** Sketches scan a keypad much faster than once a frame, so its rows must follow its columns at once. */
  private listenToKeypad(part: Part): void {
    const follow = () => { if (this.pressedKeys.size > 0) this.host.refresh(); };
    for (const n of [1, 2, 3, 4]) {
      this.listen(part.id, `R${n}`, follow);
      this.listen(part.id, `C${n}`, follow);
    }
  }

  // ── Displays ─────────────────────────────────────────────────────────────

  private listenToLcd(part: Part): void {
    const lcd = this.lcds.get(part.id) ?? new Hd44780(...LCD_SIZE[part.type]);
    this.lcds.set(part.id, lcd);
    const driver = (pin: string) => this.unoPins(part.id, pin);
    const [rs, rw] = [driver('RS'), driver('RW')];
    const data = LCD_DATA.map(driver);
    const high = (pins: string[]) => pins.some((p) => this.host.mcu.mode(p) === 'high');
    this.listen(part.id, 'E', (_mode, before) => {
      if (before !== 'high' || high(rw) || !this.working(part)) return;
      lcd.latch(high(rs), data.reduce((sum, pins, bit) => sum | (high(pins) ? 1 << bit : 0), 0));
    });
  }

  /** Follow each chain of NeoPixels from the Uno pin that drives it. */
  private listenToNeopixels(): void {
    const strips = this.parts.filter((p) => p.type in NEOPIXEL_COUNT);
    const fed = new Map(strips.map((p) => [p.id, this.host.net(p.id, 'DIN')]));
    for (const first of strips) {
      if (this.unoPins(first.id, 'DIN').length === 0) continue;
      const chain: Part[] = [];
      let next: Part | undefined = first;
      while (next && !chain.includes(next)) {
        chain.push(next);
        const out: number = this.host.net(next.id, 'DOUT');
        next = strips.find((p) => fed.get(p.id) === out);
      }
      this.listenToChain(chain);
    }
  }

  private listenToChain(chain: Part[]): void {
    const slots = chain.flatMap((part) => Array.from({ length: NEOPIXEL_COUNT[part.type] }, (_, index) => ({ part, index })));
    let roseAt = 0, fellAt = -Infinity, bits = 0, value = 0;
    this.listen(chain[0].id, 'DIN', (mode, before, cycle) => {
      if (mode === 'high') {
        if (cycle - fellAt > cyclesOf(NEOPIXEL_RESET_US)) { bits = 0; value = 0; }
        roseAt = cycle;
        return;
      }
      if (before !== 'high') return;
      fellAt = cycle;
      value = ((value << 1) | (cycle - roseAt > cyclesOf(NEOPIXEL_ONE_US) ? 1 : 0)) & 0xffffff;
      if (++bits % 24 !== 0) return;
      const slot = slots[bits / 24 - 1];
      if (!slot || !this.working(slot.part)) return;
      const colors = this.pixels.get(slot.part.id) ?? new Array<number>(NEOPIXEL_COUNT[slot.part.type]).fill(0);
      // Pixels take green first.
      colors[slot.index] = ((value & 0x00ff00) << 8) | ((value & 0xff0000) >> 8) | (value & 0xff);
      this.pixels.set(slot.part.id, colors);
    });
  }

  // ── I²C ──────────────────────────────────────────────────────────────────

  private i2cAddress(part: Part): number {
    if (part.type === 'ssd1306') return 0x3c;
    if (part.type === 'ds1307') return 0x68;
    const ad0 = this.host.net(part.id, 'AD0');
    const high = ['5V', '3.3V'].some((p) => ad0 >= 0 && this.host.unoNet(p) === ad0)
      || this.unoPins(part.id, 'AD0').some((p) => this.host.mcu.mode(p) === 'high');
    return high ? 0x69 : 0x68;
  }

  private onBus(part: Part): boolean {
    const pins = I2C_PINS[part.type];
    if (!pins) return false;
    const joined = (pin: string, uno: string) => { const n = this.host.net(part.id, pin); return n >= 0 && n === this.host.unoNet(uno); };
    return joined(pins.sda, 'A4') && joined(pins.scl, 'A5');
  }

  private checkAddresses(): void {
    const seen = new Map<number, Part>();
    for (const part of this.parts.filter((p) => this.onBus(p))) {
      const address = this.i2cAddress(part);
      const other = seen.get(address);
      if (other) {
        this.host.warn(`i2c-address-${part.id}`, `${part.label} and ${other.label} both use I²C address 0x${address.toString(16)}, so only ${other.label} answers.`
          + (part.type === 'mpu6050' || other.type === 'mpu6050' ? ' Wire the MPU6050\'s AD0 to 5V to move it to 0x69.' : ''), part.id);
      } else seen.set(address, part);
    }
  }

  private device(part: Part): I2cDevice {
    let device = this.i2c.get(part.id);
    if (!device) {
      const { mcu } = this.host;
      if (part.type === 'ssd1306') device = new Ssd1306();
      else if (part.type === 'ds1307') device = new Ds1307(() => mcu.cycles / CPU_HZ);
      else {
        device = new Mpu6050(() => {
          const now = this.parts.find((p) => p.id === part.id) ?? part;
          const n = (attr: string, fallback = 0) => numberAttr(now, attr, fallback);
          return {
            ax: n('accelX'), ay: n('accelY'), az: n('accelZ', 1), gx: n('gyroX'), gy: n('gyroY'), gz: n('gyroZ'), temperature: n('temperature', 24),
          };
        });
      }
      this.i2c.set(part.id, device);
    }
    return device;
  }

  private bus(): I2cBus {
    let current: I2cDevice | null = null;
    const finish = () => { if (current instanceof Ds1307) current.stop(); current = null; };
    return {
      connect: (address, write) => {
        finish(); // a repeated start ends the previous transfer
        const part = this.parts.find((p) => this.onBus(p) && this.i2cAddress(p) === address);
        if (!part || !this.working(part)) return false;
        current = this.device(part);
        current.start(write);
        return true;
      },
      write: (value) => { current?.write(value); return current !== null; },
      read: () => current?.read() ?? 0xff,
      stop: finish,
    };
  }

  // ── What the canvas shows ────────────────────────────────────────────────

  view(): { pixels: Record<string, number[]>; lcds: Record<string, LcdView>; oleds: Record<string, OledView> } {
    const pixels: Record<string, number[]> = {};
    const lcds: Record<string, LcdView> = {};
    const oleds: Record<string, OledView> = {};
    for (const part of this.parts) {
      if (!this.host.hasPower(part)) continue;
      const colors = this.pixels.get(part.id);
      if (colors) pixels[part.id] = colors;
      const lcd = this.lcds.get(part.id);
      if (lcd) lcds[part.id] = lcd.view();
      const oled = this.i2c.get(part.id);
      if (oled instanceof Ssd1306) {
        let shown = this.oledPixels.get(part.id);
        if (shown?.version !== oled.version) {
          shown = { version: oled.version, pixels: oled.pixels() };
          this.oledPixels.set(part.id, shown);
        }
        oleds[part.id] = shown;
      }
    }
    return { pixels, lcds, oleds };
  }
}
