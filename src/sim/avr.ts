import {
  AVRADC, AVRClock, AVRIOPort, AVRTimer, AVRTWI, AVRUSART, CPU, PinState, adcConfig, avrInstruction, clockConfig,
  portBConfig, portCConfig, portDConfig, timer0Config, timer1Config, timer2Config, twiConfig, usart0Config,
  type TWIEventHandler,
} from 'avr8js';
import type { McuPinMode } from './parts';
import { receiveAtBaud } from './serial';

export const CPU_HZ = 16e6;

/** Parse Intel HEX into flash bytes. */
export function parseHex(hex: string): Uint8Array {
  const data = new Uint8Array(32 * 1024);
  let high = 0;
  for (const raw of hex.split('\n')) {
    const line = raw.trim();
    if (!line.startsWith(':') || line.length < 11) continue;
    const count = parseInt(line.substring(1, 3), 16);
    const address = parseInt(line.substring(3, 7), 16);
    const type = parseInt(line.substring(7, 9), 16);
    if (type === 4) { high = parseInt(line.substring(9, 13), 16) << 16; continue; }
    if (type !== 0) continue;
    for (let i = 0; i < count; i++) {
      const at = high + address + i;
      if (at < data.length) data[at] = parseInt(line.substring(9 + i * 2, 11 + i * 2), 16);
    }
  }
  return data;
}

/** Uno pin name → ATmega328P port and bit. */
export const UNO_PORT_MAP: Record<string, { port: 'B' | 'C' | 'D'; bit: number }> = {
  0: { port: 'D', bit: 0 }, 1: { port: 'D', bit: 1 }, 2: { port: 'D', bit: 2 }, 3: { port: 'D', bit: 3 },
  4: { port: 'D', bit: 4 }, 5: { port: 'D', bit: 5 }, 6: { port: 'D', bit: 6 }, 7: { port: 'D', bit: 7 },
  8: { port: 'B', bit: 0 }, 9: { port: 'B', bit: 1 }, 10: { port: 'B', bit: 2 }, 11: { port: 'B', bit: 3 },
  12: { port: 'B', bit: 4 }, 13: { port: 'B', bit: 5 },
  A0: { port: 'C', bit: 0 }, A1: { port: 'C', bit: 1 }, A2: { port: 'C', bit: 2 },
  A3: { port: 'C', bit: 3 }, A4: { port: 'C', bit: 4 }, A5: { port: 'C', bit: 5 },
};

/** Called on every change of a pin's mode, including between input and output. */
export type PinModeListener = (pin: string, mode: McuPinMode, before: McuPinMode, cycle: number) => void;
/** Called whenever an output pin changes, with the CPU cycle it changed on. */
export type PinEdgeListener = (pin: string, high: boolean, cycle: number) => void;

/** What is on the other end of the chip's I²C pins. */
export interface I2cBus {
  /** Returns whether a device answered. */
  connect(address: number, write: boolean): boolean;
  /** Returns whether the device took the byte. */
  write(value: number): boolean;
  read(): number;
  stop(): void;
}

/**
 * An ATmega328P (the Uno's chip) running a compiled sketch, with the
 * peripherals Arduino sketches use: GPIO, timers (millis, PWM, tone, Servo),
 * USART (Serial) and the ADC (analogRead).
 */
export class Atmega328p {
  readonly cpu = new CPU(new Uint16Array(16 * 1024));
  private readonly ports: Record<'B' | 'C' | 'D', AVRIOPort>;
  private readonly adc: AVRADC;
  private readonly usart: AVRUSART;
  private readonly twi: AVRTWI;
  // Peripherals hook into the CPU when constructed; keep references so they stay alive.
  private readonly keep: unknown[];

  /** Bytes on their way to the chip's RX pin. */
  private rxQueue: number[] = [];

  /** Speed of whatever is on the other end of Serial; null always matches the sketch. */
  monitorBaud: number | null = null;
  onSerial?: (char: string) => void;
  onPinEdge?: PinEdgeListener;
  onPinMode?: PinModeListener;
  /** The logic level on a pin, whether the sketch or the circuit drives it. */
  onPinLevel?: PinEdgeListener;
  private readonly inputs = new Map<string, boolean>();
  private readonly levels = new Map<string, boolean>();

  constructor(hex: string) {
    this.cpu.progMem.set(new Uint16Array(parseHex(hex).buffer));
    this.ports = {
      B: new AVRIOPort(this.cpu, portBConfig),
      C: new AVRIOPort(this.cpu, portCConfig),
      D: new AVRIOPort(this.cpu, portDConfig),
    };
    this.adc = new AVRADC(this.cpu, adcConfig);
    this.usart = new AVRUSART(this.cpu, usart0Config, CPU_HZ);
    this.twi = new AVRTWI(this.cpu, twiConfig, CPU_HZ);
    this.keep = [
      new AVRClock(this.cpu, CPU_HZ, clockConfig),
      new AVRTimer(this.cpu, timer0Config),
      new AVRTimer(this.cpu, timer1Config),
      new AVRTimer(this.cpu, timer2Config),
    ];
    this.usart.onByteTransmit = (byte) => {
      const received = receiveAtBaud(byte, this.usart.baudRate, this.monitorBaud ?? this.usart.baudRate);
      this.onSerial?.(String.fromCharCode(received));
    };
    this.keepUnreadBytes();

    for (const [pin, { port }] of Object.entries(UNO_PORT_MAP)) {
      let last = this.mode(pin);
      this.ports[port].addListener(() => {
        const now = this.mode(pin);
        if (now === last) return;
        const before = last;
        const wasHigh = last === 'high';
        last = now;
        const isHigh = now === 'high';
        if (isHigh !== wasHigh) this.onPinEdge?.(pin, isHigh, this.cpu.cycles);
        this.onPinMode?.(pin, now, before, this.cpu.cycles);
        // After onPinMode, which can bring a new pull-up's level in.
        this.updateLevel(pin);
      });
    }
  }

  /** Run something once the sketch has run for this much longer. */
  after(microseconds: number, callback: () => void): void {
    this.cpu.addClockEvent(callback, Math.round((microseconds * CPU_HZ) / 1e6));
  }

  /** Put devices on the I²C bus (pins A4 and A5). */
  attachI2c(bus: I2cBus): void {
    const twi = this.twi;
    // A byte and its acknowledge bit take nine clocks.
    const later = (bits: number, fn: () => void) => { this.cpu.addClockEvent(fn, Math.round((bits * CPU_HZ) / twi.sclFrequency)); };
    const handler: TWIEventHandler = {
      start: () => later(1, () => twi.completeStart()),
      stop: () => { bus.stop(); later(1, () => twi.completeStop()); },
      connectToSlave: (address, write) => later(9, () => twi.completeConnect(bus.connect(address, write))),
      writeByte: (value) => later(9, () => twi.completeWrite(bus.write(value))),
      readByte: () => later(9, () => twi.completeRead(bus.read())),
    };
    twi.eventHandler = handler;
  }

  get cycles(): number {
    return this.cpu.cycles;
  }

  /** Speed set by Serial.begin(), or null while Serial is off. */
  get serialBaud(): number | null {
    return this.usart.txEnable || this.usart.rxEnable ? this.usart.baudRate : null;
  }

  /** Send bytes to the sketch's Serial. They arrive one at a time, at the serial speed. */
  sendSerial(bytes: Iterable<number>): void {
    this.rxQueue.push(...bytes);
    this.sendNextByte();
  }

  /**
   * avr8js drops a received byte the sketch has not read yet whenever the
   * sketch writes UCSRB, which Serial.write() does all the time. Raise the
   * "byte received" interrupt again when that happens.
   */
  private keepUnreadBytes(): void {
    const { UCSRA, UCSRB, UDR, rxCompleteInterrupt } = usart0Config;
    const RXC = {
      address: rxCompleteInterrupt, flagRegister: UCSRA, flagMask: 0x80,
      enableRegister: UCSRB, enableMask: 0x80, constant: true,
    };
    const RXEN = 0x10;
    let unread = false;
    this.usart.onRxComplete = () => {
      unread = true;
      this.sendNextByte();
    };
    const readUdr = this.cpu.readHooks[UDR];
    this.cpu.readHooks[UDR] = (addr) => {
      unread = false;
      return readUdr(addr);
    };
    const writeUcsrb = this.cpu.writeHooks[UCSRB];
    this.cpu.writeHooks[UCSRB] = (value, oldValue, addr, mask) => {
      const handled = writeUcsrb(value, oldValue, addr, mask);
      if (!(value & RXEN)) unread = false;
      else if (unread) this.cpu.setInterruptFlag(RXC);
      return handled;
    };
  }

  private sendNextByte(): void {
    if (this.rxQueue.length === 0 || this.usart.rxBusy) return;
    // Nothing is listening before Serial.begin(), so the bytes are lost, as on a real board.
    if (!this.usart.rxEnable) { this.rxQueue = []; return; }
    const chipBaud = this.usart.baudRate;
    this.usart.writeByte(receiveAtBaud(this.rxQueue.shift()!, this.monitorBaud ?? chipBaud, chipBaud));
  }

  /** Run the CPU until `cycles` more cycles have passed. */
  run(cycles: number): void {
    const target = this.cpu.cycles + cycles;
    while (this.cpu.cycles < target) {
      avrInstruction(this.cpu);
      this.cpu.tick();
    }
  }

  /** What the sketch has set a pin to (pinMode / digitalWrite). */
  mode(pin: string): McuPinMode {
    const m = UNO_PORT_MAP[pin];
    if (!m) return 'input';
    switch (this.ports[m.port].pinState(m.bit)) {
      case PinState.High: return 'high';
      case PinState.Low: return 'low';
      case PinState.InputPullUp: return 'pullup';
      default: return 'input';
    }
  }

  /** Drive an input pin from the circuit. */
  setInput(pin: string, high: boolean): void {
    const m = UNO_PORT_MAP[pin];
    if (!m) return;
    this.ports[m.port].setPin(m.bit, high);
    this.inputs.set(pin, high);
    this.updateLevel(pin);
  }

  private updateLevel(pin: string): void {
    const mode = this.mode(pin);
    const high = mode === 'high' || (mode !== 'low' && (this.inputs.get(pin) ?? false));
    if (high === (this.levels.get(pin) ?? false)) return;
    this.levels.set(pin, high);
    this.onPinLevel?.(pin, high, this.cpu.cycles);
  }

  /** Set the voltage an analog pin (A0–A5) sees, in volts. */
  setAnalog(pin: string, volts: number): void {
    if (/^A[0-5]$/.test(pin)) this.adc.channelValues[Number(pin.slice(1))] = volts;
  }
}
