import {
  AVRADC, AVRClock, AVRIOPort, AVRTimer, AVRUSART, CPU, PinState, adcConfig, avrInstruction, clockConfig,
  portBConfig, portCConfig, portDConfig, timer0Config, timer1Config, timer2Config, usart0Config,
} from 'avr8js';
import type { McuPinMode } from './parts';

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

/** Called whenever an output pin changes, with the CPU cycle it changed on. */
export type PinEdgeListener = (pin: string, high: boolean, cycle: number) => void;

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
  // Peripherals hook into the CPU when constructed; keep references so they stay alive.
  private readonly keep: unknown[];

  onSerial?: (char: string) => void;
  onPinEdge?: PinEdgeListener;

  constructor(hex: string) {
    this.cpu.progMem.set(new Uint16Array(parseHex(hex).buffer));
    this.ports = {
      B: new AVRIOPort(this.cpu, portBConfig),
      C: new AVRIOPort(this.cpu, portCConfig),
      D: new AVRIOPort(this.cpu, portDConfig),
    };
    this.adc = new AVRADC(this.cpu, adcConfig);
    this.usart = new AVRUSART(this.cpu, usart0Config, CPU_HZ);
    this.keep = [
      new AVRClock(this.cpu, CPU_HZ, clockConfig),
      new AVRTimer(this.cpu, timer0Config),
      new AVRTimer(this.cpu, timer1Config),
      new AVRTimer(this.cpu, timer2Config),
    ];
    this.usart.onByteTransmit = (byte) => this.onSerial?.(String.fromCharCode(byte));

    for (const [pin, { port }] of Object.entries(UNO_PORT_MAP)) {
      let last = this.mode(pin);
      this.ports[port].addListener(() => {
        const now = this.mode(pin);
        if (now === last) return;
        const wasHigh = last === 'high';
        last = now;
        const isHigh = now === 'high';
        if (isHigh !== wasHigh) this.onPinEdge?.(pin, isHigh, this.cpu.cycles);
      });
    }
  }

  get cycles(): number {
    return this.cpu.cycles;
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
    if (m) this.ports[m.port].setPin(m.bit, high);
  }

  /** Set the voltage an analog pin (A0–A5) sees, in volts. */
  setAnalog(pin: string, volts: number): void {
    if (/^A[0-5]$/.test(pin)) this.adc.channelValues[Number(pin.slice(1))] = volts;
  }
}
