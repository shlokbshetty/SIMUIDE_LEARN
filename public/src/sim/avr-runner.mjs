import {
  CPU,
  avrInstruction,
  AVRClock,
  clockConfig,
  AVRIOPort,
  portBConfig,
  portCConfig,
  portDConfig,
  AVRTimer,
  timer0Config,
  timer1Config,
  timer2Config,
  AVRUSART,
  usart0Config,
  AVRADC,
  adcConfig,
  AVRTWI,
  twiConfig,
  PinState
} from "../../curriculum/preview/vendor/avr8js.bundle.mjs";
import { parseHex, UNO_FLASH_WORDS } from "./hex-parser.mjs";

export const CPU_FREQ_HZ = 16_000_000;
export const PWM_WINDOW_CYCLES = Math.round(CPU_FREQ_HZ * 0.02); // 20 ms window = 320,000 cycles

export const UNO_DIGITAL_MAP = Object.freeze({
  "0": { port: "D", bit: 0 },
  "1": { port: "D", bit: 1 },
  "2": { port: "D", bit: 2 },
  "3": { port: "D", bit: 3 },
  "4": { port: "D", bit: 4 },
  "5": { port: "D", bit: 5 },
  "6": { port: "D", bit: 6 },
  "7": { port: "D", bit: 7 },
  "8": { port: "B", bit: 0 },
  "9": { port: "B", bit: 1 },
  "10": { port: "B", bit: 2 },
  "11": { port: "B", bit: 3 },
  "12": { port: "B", bit: 4 },
  "13": { port: "B", bit: 5 },
  "A0": { port: "C", bit: 0, adc: 0 },
  "A1": { port: "C", bit: 1, adc: 1 },
  "A2": { port: "C", bit: 2, adc: 2 },
  "A3": { port: "C", bit: 3, adc: 3 },
  "A4": { port: "C", bit: 4, adc: 4 },
  "A5": { port: "C", bit: 5, adc: 5 }
});

/**
 * Deterministic Arduino Uno (ATmega328P) runner built directly on avr8js.
 * Safe in both headless Node unit tests and browser Web Workers.
 */
export class AvrRunner {
  constructor() {
    this.cpu = new CPU(new Uint16Array(UNO_FLASH_WORDS));
    this.clock = new AVRClock(this.cpu, CPU_FREQ_HZ, clockConfig);
    this.portB = new AVRIOPort(this.cpu, portBConfig);
    this.portC = new AVRIOPort(this.cpu, portCConfig);
    this.portD = new AVRIOPort(this.cpu, portDConfig);
    this.timer0 = new AVRTimer(this.cpu, timer0Config);
    this.timer1 = new AVRTimer(this.cpu, timer1Config);
    this.timer2 = new AVRTimer(this.cpu, timer2Config);
    this.usart = new AVRUSART(this.cpu, usart0Config, CPU_FREQ_HZ);
    this.adc = new AVRADC(this.cpu, adcConfig);
    this.twi = new AVRTWI(this.cpu, twiConfig, CPU_FREQ_HZ);

    this.externalInputs = new Map();
    this.pinEdges = new Map();
    this.lastPinHigh = new Map();
    this.scheduledEvents = [];
    this.registeredI2cAddrs = null;
    this.onSerialByte = null;
    this.onPinChange = null;
    this.onPortSync = null;
    this.onI2CWrite = null;

    this.#bindPeripherals();
  }

  #portFor(letter) {
    if (letter === "B") return this.portB;
    if (letter === "C") return this.portC;
    if (letter === "D") return this.portD;
    return null;
  }

  #bindPeripherals() {
    let twiBuffer = [];
    let twiAddr = 0;
    let twiWrite = true;
    this.twi.eventHandler = {
      start: () => { twiBuffer = []; this.twi.completeStart(); },
      stop: () => {
        if (twiWrite && twiBuffer.length > 0) this.onI2CWrite?.(twiAddr, twiBuffer.slice());
        this.twi.completeStop();
      },
      connectToSlave: (addr, write) => {
        twiAddr = addr;
        twiWrite = write;
        twiBuffer = [];
        const ack = !this.registeredI2cAddrs || this.registeredI2cAddrs.has(addr);
        this.twi.completeConnect(ack);
      },
      writeByte: (val) => { twiBuffer.push(val); this.twi.completeWrite(true); },
      readByte: () => { this.twi.completeRead(0x00); }
    };

    this.usart.onByteTransmit = (byte) => {
      this.onSerialByte?.(byte);
    };

    const syncPort = (portLetter, portObj, pinNames) => {
      portObj.addListener(() => {
        for (const pinName of pinNames) {
          const map = UNO_DIGITAL_MAP[pinName];
          const state = portObj.pinState(map.bit);
          const ext = this.externalInputs.has(pinName) ? this.externalInputs.get(pinName) : null;
          // Per ATmega328P datasheet: an open pin configured as INPUT_PULLUP reads HIGH.
          if (state === PinState.InputPullUp && ext === null) {
            portObj.setPin(map.bit, true);
          } else if (state === PinState.Input && ext === null) {
            portObj.setPin(map.bit, false);
          }
          const isHigh = state === PinState.High;
          this.#recordEdge(pinName, isHigh);
          this.onPinChange?.(pinName, state, isHigh, this.cpu.cycles);
        }
        this.onPortSync?.(this);
      });
    };

    syncPort("B", this.portB, ["8", "9", "10", "11", "12", "13"]);
    syncPort("C", this.portC, ["A0", "A1", "A2", "A3", "A4", "A5"]);
    syncPort("D", this.portD, ["0", "1", "2", "3", "4", "5", "6", "7"]);
  }

  #recordEdge(pinName, isHigh) {
    const prev = this.lastPinHigh.get(pinName);
    if (prev === isHigh) return;
    this.lastPinHigh.set(pinName, isHigh);
    let list = this.pinEdges.get(pinName);
    if (!list) { list = []; this.pinEdges.set(pinName, list); }
    list.push({ cycle: this.cpu.cycles, high: isHigh });
    const cutoff = this.cpu.cycles - PWM_WINDOW_CYCLES * 4;
    if (list.length > 256) {
      this.pinEdges.set(pinName, list.filter((e) => e.cycle >= cutoff));
    }
  }

  loadHex(hex) {
    const words = parseHex(hex);
    this.cpu.progMem.fill(0xffff);
    this.cpu.progMem.set(words);
    this.reset();
  }

  reset() {
    this.cpu.reset();
    this.pinEdges.clear();
    this.lastPinHigh.clear();
    this.scheduledEvents = [];
    for (const [pinName, val] of this.externalInputs.entries()) {
      if (val !== null) this.setPinInput(pinName, val);
    }
  }

  schedulePinSequence(pinName, events = []) {
    const base = this.cpu.cycles;
    for (const ev of events) {
      const cyc = base + Math.max(0, Math.round(((ev.afterUs || 0) / 1e6) * CPU_FREQ_HZ));
      this.scheduledEvents.push({ cycle: cyc, pinName, level: ev.level });
    }
    this.scheduledEvents.sort((a, b) => a.cycle - b.cycle);
  }

  setPinInput(pinName, level) {
    const map = UNO_DIGITAL_MAP[pinName];
    if (!map) return;
    this.externalInputs.set(pinName, level);
    const port = this.#portFor(map.port);
    if (!port) return;
    if (level === null) {
      const s = port.pinState(map.bit);
      port.setPin(map.bit, s === PinState.InputPullUp);
    } else {
      port.setPin(map.bit, Boolean(level));
    }
  }

  setAnalogVoltage(pinOrChannel, volts) {
    let channel = Number(pinOrChannel);
    if (UNO_DIGITAL_MAP[pinOrChannel]?.adc !== undefined) {
      channel = UNO_DIGITAL_MAP[pinOrChannel].adc;
    }
    if (Number.isInteger(channel) && channel >= 0 && channel < 8) {
      this.adc.channelValues[channel] = Math.max(0, Math.min(5, Number(volts) || 0));
    }
  }

  writeSerialByte(byte) {
    return this.usart.writeByte(byte & 0xff);
  }

  getPinState(pinName) {
    const map = UNO_DIGITAL_MAP[pinName];
    if (!map) return PinState.Input;
    return this.#portFor(map.port).pinState(map.bit);
  }

  /**
   * Compute PWM duty fraction [0..1] over a 20 ms simulated window ending at current cycles.
   */
  getPwmDuty20ms(pinName) {
    const state = this.getPinState(pinName);
    const currentHigh = state === PinState.High;
    const end = this.cpu.cycles;
    const start = Math.max(0, end - PWM_WINDOW_CYCLES);
    const span = end - start;
    if (span <= 0) return currentHigh ? 1 : 0;

    const edges = this.pinEdges.get(pinName) || [];
    let highCycles = 0;
    let cursor = end;
    let curLevel = currentHigh;

    for (let i = edges.length - 1; i >= 0; i--) {
      const edge = edges[i];
      if (edge.cycle <= start) break;
      if (curLevel) highCycles += cursor - edge.cycle;
      cursor = edge.cycle;
      curLevel = !edge.high;
    }
    if (curLevel) highCycles += cursor - start;
    return Math.max(0, Math.min(1, highCycles / span));
  }

  snapshot() {
    const pinStates = {};
    const pwmDuties = {};
    for (const pinName of Object.keys(UNO_DIGITAL_MAP)) {
      const s = this.getPinState(pinName);
      pinStates[pinName] = s;
      pwmDuties[pinName] = this.getPwmDuty20ms(pinName);
    }
    return {
      cycles: this.cpu.cycles,
      simMs: (this.cpu.cycles / CPU_FREQ_HZ) * 1000,
      pinStates,
      pwmDuties
    };
  }

  stepCycles(cycles) {
    const target = this.cpu.cycles + cycles;
    while (this.cpu.cycles < target) {
      while (this.scheduledEvents.length > 0 && this.scheduledEvents[0].cycle <= this.cpu.cycles) {
        const ev = this.scheduledEvents.shift();
        this.setPinInput(ev.pinName, ev.level);
      }
      avrInstruction(this.cpu);
      this.cpu.tick();
    }
  }

  stepSimMs(ms) {
    this.stepCycles(Math.round((ms / 1000) * CPU_FREQ_HZ));
  }
}
