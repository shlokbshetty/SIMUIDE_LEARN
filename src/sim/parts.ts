/**
 * The parts the wiring engine supports, with their pins and electrical model.
 * Pin names match each Wokwi element's `pinInfo`, so wires drawn on the canvas
 * refer to the same names the engine uses.
 */
import type { Part, Wire } from '../project/types';

/** An electrical element between this part's pins. */
export type Element =
  | { kind: 'R'; a: string; b: string; ohms: number }
  | { kind: 'LED'; anode: string; cathode: string; vf: number; /** Which LED of a part that has several. */ segment?: string }
  /** A fixed voltage behind a series resistance (a supply pin or a driven output). */
  | { kind: 'V'; pin: string; volts: number; ohms: number; source: SourceTag };

/** What a voltage source is, for diagnostics. */
export type SourceTag = { kind: 'supply'; name: string } | { kind: 'mcu'; pin: string };

/** What a digital pin of the Uno is doing, from the ATmega's DDR/PORT bits. */
export type McuPinMode = 'low' | 'high' | 'input' | 'pullup';

export interface PartContext {
  part: Part;
  /** Main runtime input: button pressed (1/0), potentiometer position (0–1) or switch bits. */
  input: number;
  /** Another runtime input of the part, e.g. a joystick's "x", or `fallback` until it is set. */
  channel: (name: string, fallback?: number) => number;
  /** Uno only: the mode of each digital/analog pin. */
  mcuPin: (name: string) => McuPinMode;
}

export interface PartDef {
  type: string;
  pins: string[];
  /** Pin groups that are always connected inside the part. */
  links: string[][];
  elements: (ctx: PartContext) => Element[];
}

// ── Values ─────────────────────────────────────────────────────────────────

/** Parse "220", "4.7k", "1M", "10kΩ" to ohms. */
export function parseOhms(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const m = /^\s*([\d.]+(?:e-?\d+)?)\s*([kKmM]?)/.exec(value);
  if (!m) return fallback;
  const n = parseFloat(m[1]) * ({ k: 1e3, K: 1e3, m: 1e6, M: 1e6 }[m[2]] ?? 1);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const FARAD_PREFIXES: Record<string, number> = { p: 1e-12, n: 1e-9, u: 1e-6, '\u00b5': 1e-6, '\u03bc': 1e-6, m: 1e-3 };

/** Parse "10u", "100 nF", "4.7µF" to farads. */
export function parseFarads(value: string | undefined, fallback: number): number {
  const m = /^\s*([\d.]+(?:e[+-]?\d+)?)\s*([pnu\u00b5\u03bcm]?)/.exec(value ?? '');
  const n = m ? parseFloat(m[1]) * (FARAD_PREFIXES[m[2]] ?? 1) : NaN;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export const UNO_DIGITAL = Array.from({ length: 14 }, (_, i) => String(i));
export const UNO_ANALOG = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
export const UNO_IO = [...UNO_DIGITAL, ...UNO_ANALOG];

/** ATmega328P output stage, roughly: ~25 Ω, and a ~35 kΩ internal pull-up. */
export const PIN_OUTPUT_OHMS = 25;
export const PIN_PULLUP_OHMS = 35_000;
const SUPPLY_OHMS = 0.1;

const LED_VF: Record<string, number> = { red: 1.8, yellow: 2.0, green: 2.1, blue: 3.0, white: 3.0 };
/** The colours an LED can be set to. */
export const LED_COLORS = Object.keys(LED_VF);
const LED_COLOR_BY_TYPE: Record<string, string> = { led: 'red', 'led-green': 'green', 'led-blue': 'blue', 'led-yellow': 'yellow' };

export function ledColor(part: Part): string {
  return part.attrs.color ?? LED_COLOR_BY_TYPE[part.type] ?? 'red';
}

/** A numeric part setting such as a sensor's temperature. */
export function numberAttr(part: Part, attr: string, fallback: number): number {
  const n = parseFloat(part.attrs[attr] ?? '');
  return Number.isFinite(n) ? n : fallback;
}

// ── Definitions ────────────────────────────────────────────────────────────

const uno: PartDef = {
  type: 'arduino-uno',
  pins: [...UNO_IO, 'A4.2', 'A5.2', '5V', '3.3V', 'VIN', 'GND.1', 'GND.2', 'GND.3', 'AREF', 'IOREF', 'RESET'],
  links: [['GND.1', 'GND.2', 'GND.3'], ['A4', 'A4.2'], ['A5', 'A5.2'], ['5V', 'IOREF']],
  elements: ({ mcuPin }) => {
    const els: Element[] = [
      { kind: 'V', pin: '5V', volts: 5, ohms: SUPPLY_OHMS, source: { kind: 'supply', name: '5V' } },
      { kind: 'V', pin: '3.3V', volts: 3.3, ohms: SUPPLY_OHMS, source: { kind: 'supply', name: '3.3V' } },
      { kind: 'V', pin: 'GND.1', volts: 0, ohms: SUPPLY_OHMS, source: { kind: 'supply', name: 'GND' } },
    ];
    for (const pin of UNO_IO) {
      const mode = mcuPin(pin);
      const source = { kind: 'mcu', pin } as const;
      if (mode === 'high') els.push({ kind: 'V', pin, volts: 5, ohms: PIN_OUTPUT_OHMS, source });
      else if (mode === 'low') els.push({ kind: 'V', pin, volts: 0, ohms: PIN_OUTPUT_OHMS, source });
      else if (mode === 'pullup') els.push({ kind: 'V', pin, volts: 5, ohms: PIN_PULLUP_OHMS, source });
    }
    return els;
  },
};

const led = (type: string): PartDef => ({
  type,
  pins: ['A', 'C'],
  links: [],
  elements: ({ part }) => [{ kind: 'LED', anode: 'A', cathode: 'C', vf: LED_VF[ledColor(part)] ?? 2.0 }],
});

const resistor: PartDef = {
  type: 'resistor',
  pins: ['1', '2'],
  links: [],
  elements: ({ part }) => [{ kind: 'R', a: '1', b: '2', ohms: parseOhms(part.attrs.value, 220) }],
};

const capacitor: PartDef = {
  type: 'capacitor',
  pins: ['1', '2'],
  links: [],
  // Steady-state DC open circuit with a high leakage resistance to avoid singular matrices.
  elements: () => [{ kind: 'R', a: '1', b: '2', ohms: 1e7 }],
};

const battery: PartDef = {
  type: 'battery',
  pins: ['+', '-'],
  links: [],
  elements: ({ part }) => {
    const volts = numberAttr(part, 'voltage', 9);
    return [
      { kind: 'V', pin: '+', volts, ohms: 0.5, source: { kind: 'supply', name: 'Battery' } },
      { kind: 'V', pin: '-', volts: 0, ohms: 0.5, source: { kind: 'supply', name: 'Battery GND' } },
    ];
  },
};

const relay: PartDef = {
  type: 'relay',
  pins: ['VCC', 'GND', 'IN', 'COM', 'NO', 'NC'],
  links: [],
  // Energizing the coil switches COM from NC (normally closed) to NO (normally open).
  elements: ({ channel }) => [
    load('VCC', 'GND', 150),
    { kind: 'R', a: 'IN', b: 'GND', ohms: 100_000 },
    closed('COM', channel('energized') > 0 ? 'NO' : 'NC'),
  ],
};

const pushbutton: PartDef = {
  type: 'pushbutton',
  pins: ['1.l', '1.r', '2.l', '2.r'],
  // Each side's two legs are one contact; pressing joins the sides.
  links: [['1.l', '1.r'], ['2.l', '2.r']],
  elements: ({ input }) => (input ? [{ kind: 'R', a: '1.l', b: '2.l', ohms: 0.01 }] : []),
};

const potentiometer: PartDef = {
  type: 'potentiometer',
  pins: ['GND', 'SIG', 'VCC'],
  links: [],
  elements: ({ part, input }) => {
    const total = parseOhms(part.attrs.resistance, 10_000);
    const pos = Math.min(1, Math.max(0, input));
    return [
      { kind: 'R', a: 'VCC', b: 'SIG', ohms: Math.max(1, (1 - pos) * total) },
      { kind: 'R', a: 'SIG', b: 'GND', ohms: Math.max(1, pos * total) },
    ];
  },
};

const buzzer: PartDef = {
  type: 'buzzer',
  pins: ['1', '2'],
  links: [],
  // An active 5 V buzzer draws about 30 mA.
  elements: () => [{ kind: 'R', a: '1', b: '2', ohms: 170 }],
};

const servo: PartDef = {
  type: 'servo',
  pins: ['GND', 'V+', 'PWM'],
  links: [],
  // The servo's electronics load its supply a little; the signal input is high-impedance.
  elements: () => [{ kind: 'R', a: 'V+', b: 'GND', ohms: 1000 }],
};

function breadboard(type: string, cols: number): PartDef {
  const pins: string[] = [];
  const links: string[][] = [];
  const rails: Record<string, string[]> = { tp: [], tn: [], bp: [], bn: [] };
  for (let c = 1; c <= cols; c++) {
    for (const r of Object.keys(rails)) {
      rails[r].push(`${r}${c}`);
      pins.push(`${r}${c}`);
    }
    const top = ['a', 'b', 'c', 'd', 'e'].map((r) => `${r}${c}`);
    const bottom = ['f', 'g', 'h', 'i', 'j'].map((r) => `${r}${c}`);
    pins.push(...top, ...bottom);
    links.push(top, bottom);
  }
  links.push(...Object.values(rails));
  return { type, pins, links, elements: () => [] };
}

const SWITCH_OHMS = 0.01;
const closed = (a: string, b: string): Element => ({ kind: 'R', a, b, ohms: SWITCH_OHMS });

const slideSwitch: PartDef = {
  type: 'slide-switch',
  pins: ['1', '2', '3'],
  links: [],
  // The middle pin is the common one; the handle joins it to the side it is on.
  elements: ({ input }) => [closed('2', input ? '3' : '1')],
};

const EIGHT = [1, 2, 3, 4, 5, 6, 7, 8];
const dipSwitch: PartDef = {
  type: 'dip-switch-8',
  pins: EIGHT.flatMap((n) => [`${n}a`, `${n}b`]),
  links: [],
  // `input` has one bit per switch.
  elements: ({ input }) => EIGHT.filter((n) => input & (1 << (n - 1))).map((n) => closed(`${n}a`, `${n}b`)),
};

const rgbLed: PartDef = {
  type: 'rgb-led',
  pins: ['R', 'G', 'B', 'COM'],
  links: [],
  elements: () => [
    { kind: 'LED', anode: 'R', cathode: 'COM', vf: LED_VF.red, segment: 'R' },
    { kind: 'LED', anode: 'G', cathode: 'COM', vf: LED_VF.green, segment: 'G' },
    { kind: 'LED', anode: 'B', cathode: 'COM', vf: LED_VF.blue, segment: 'B' },
  ],
};

/** In the order the display element takes them. */
export const SEVEN_SEGMENTS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP'];
const sevenSegment: PartDef = {
  type: '7seg',
  pins: [...SEVEN_SEGMENTS, 'COM.1', 'COM.2'],
  links: [['COM.1', 'COM.2']],
  elements: () => SEVEN_SEGMENTS.map((s) => ({ kind: 'LED', anode: s, cathode: 'COM.1', vf: LED_VF.red, segment: s })),
};

export const BAR_SEGMENTS = Array.from({ length: 10 }, (_, i) => String(i + 1));
const barGraph: PartDef = {
  type: 'led-bar-graph',
  pins: BAR_SEGMENTS.flatMap((n) => [`A${n}`, `C${n}`]),
  links: [],
  elements: () => BAR_SEGMENTS.map((n) => ({ kind: 'LED', anode: `A${n}`, cathode: `C${n}`, vf: LED_VF.red, segment: n })),
};

/** A voltage divider that puts `pin` at `fraction` of the way from `low` to `high`. */
const divider = (high: string, pin: string, low: string, fraction: number, total = 10_000): Element[] => [
  { kind: 'R', a: high, b: pin, ohms: Math.max(1, (1 - fraction) * total) },
  { kind: 'R', a: pin, b: low, ohms: Math.max(1, fraction * total) },
];
/** A logic output that pulls its pin to one supply rail or the other. */
const logicOut = (pin: string, high: boolean, vcc = 'VCC', gnd = 'GND'): Element => ({ kind: 'R', a: pin, b: high ? vcc : gnd, ohms: 100 });
/** What a powered module draws. */
const load = (vcc = 'VCC', gnd = 'GND', ohms = 2000): Element => ({ kind: 'R', a: vcc, b: gnd, ohms });

const joystick: PartDef = {
  type: 'analog-joystick',
  pins: ['VCC', 'VERT', 'HORZ', 'SEL', 'GND'],
  links: [],
  elements: ({ channel }) => [
    ...divider('VCC', 'HORZ', 'GND', channel('x', 0.5)),
    ...divider('VCC', 'VERT', 'GND', channel('y', 0.5)),
    ...(channel('sel') ? [closed('SEL', 'GND')] : []),
  ],
};

/** Photoresistor: 50 kΩ at 10 lux, falling as the light rises (GL5528). */
const LDR_OHMS_10_LUX = 50_000;
const LDR_GAMMA = 0.7;
const LDR_PULLUP_OHMS = 2000;
const NTC_BETA = 3950;
const NTC_OHMS_25C = 10_000;
/** MQ-2 LPG curve: ppm = 574.25 · (Rs/R0)^-2.222. */
const MQ2 = { r0: 10_000, load: 5000, a: 574.25, b: -2.222 };

/** Where each sensor's analog output sits between GND (0) and VCC (1). */
const ANALOG_FRACTION: Record<string, (part: Part) => number> = {
  'photoresistor-sensor': (p) => {
    const ldr = LDR_OHMS_10_LUX * Math.pow(10 / Math.max(0.1, numberAttr(p, 'lux', 500)), LDR_GAMMA);
    return ldr / (ldr + LDR_PULLUP_OHMS);
  },
  'ntc-sensor': (p) => {
    const ntc = NTC_OHMS_25C * Math.exp(NTC_BETA * (1 / (numberAttr(p, 'temperature', 24) + 273.15) - 1 / 298.15));
    return ntc / (ntc + NTC_OHMS_25C);
  },
  'gas-sensor': (p) => {
    const rs = MQ2.r0 * Math.pow(Math.max(1, numberAttr(p, 'ppm', 100)) / MQ2.a, 1 / MQ2.b);
    return MQ2.load / (MQ2.load + rs);
  },
  // Infrared from a flame pulls the output down.
  'flame-sensor': (p) => 1 - 0.95 * (numberAttr(p, 'flame', 0) / 100),
  'sound-sensor': (p) => numberAttr(p, 'level', 5) / 100,
};

/** Sensors whose digital output is HIGH while the analog one is above half. The gas sensor's is the other way round. */
const digitalHigh = (part: Part) => {
  const above = ANALOG_FRACTION[part.type](part) > 0.5;
  return part.type === 'gas-sensor' ? !above : above;
};

/** Whether an analog sensor is detecting something, i.e. its signal LED is lit. */
export const sensorActive = (part: Part) =>
  part.type in ANALOG_FRACTION && (part.type === 'sound-sensor' ? digitalHigh(part) : !digitalHigh(part));

const analogSensor = (type: string, analog: string, digital?: string): PartDef => ({
  type,
  pins: ['VCC', 'GND', analog, ...(digital ? [digital] : [])],
  links: [],
  elements: ({ part }) => [
    ...divider('VCC', analog, 'GND', ANALOG_FRACTION[type](part)),
    ...(digital ? [logicOut(digital, digitalHigh(part)), load()] : []),
  ],
});

const pir: PartDef = {
  type: 'pir',
  pins: ['VCC', 'OUT', 'GND'],
  links: [],
  elements: ({ channel }) => [logicOut('OUT', channel('motion') > 0), load()],
};

// ── Parts whose timing or protocol lives in peripherals.ts ─────────────────

const KEYPAD_LINES = [1, 2, 3, 4];
export const keypadChannel = (row: number, column: number) => `R${row + 1}C${column + 1}`;
const keypad: PartDef = {
  type: 'membrane-keypad',
  pins: KEYPAD_LINES.flatMap((n) => [`R${n}`, `C${n}`]),
  links: [],
  elements: ({ channel }) => KEYPAD_LINES.flatMap((r) => KEYPAD_LINES
    .filter((c) => channel(keypadChannel(r - 1, c - 1)))
    .map((c): Element => ({ kind: 'R', a: `R${r}`, b: `C${c}`, ohms: 100 }))),
};

const encoder: PartDef = {
  type: 'rotary-encoder',
  pins: ['CLK', 'DT', 'SW', 'VCC', 'GND'],
  links: [],
  // The module has a pull-up on each contact; the contacts close to GND.
  elements: ({ channel }) => ['CLK', 'DT', 'SW'].flatMap((pin): Element[] => [
    { kind: 'R', a: 'VCC', b: pin, ohms: 10_000 },
    ...(channel(pin) ? [closed(pin, 'GND')] : []),
  ]),
};

const ultrasonic: PartDef = {
  type: 'hcsr04',
  pins: ['VCC', 'TRIG', 'ECHO', 'GND'],
  links: [],
  elements: ({ channel }) => [logicOut('ECHO', channel('echo') > 0), load()],
};

const dht22: PartDef = {
  type: 'dht22',
  pins: ['VCC', 'SDA', 'GND'],
  links: [],
  // Open-drain: it only ever pulls the data line low.
  elements: ({ channel }) => [load(), ...(channel('low') ? [{ kind: 'R', a: 'SDA', b: 'GND', ohms: 50 } as Element] : [])],
};

/** A part that only draws power as far as the circuit is concerned. */
const powered = (type: string, vcc: string, gnd: string, others: string[]): PartDef => ({
  type, pins: [vcc, gnd, ...others], links: [], elements: () => [load(vcc, gnd)],
});
const LCD_PINS = ['V0', 'RS', 'RW', 'E', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'A', 'K'];

/** Supply pins of the parts that only work when powered, and the least they run on. */
export const POWER_PINS: Record<string, { vcc: string[]; gnd: string; volts: number }> = {
  relay: { vcc: ['VCC'], gnd: 'GND', volts: 4.5 },
  'photoresistor-sensor': { vcc: ['VCC'], gnd: 'GND', volts: 3 },
  'gas-sensor': { vcc: ['VCC'], gnd: 'GND', volts: 3 },
  'flame-sensor': { vcc: ['VCC'], gnd: 'GND', volts: 3 },
  'sound-sensor': { vcc: ['VCC'], gnd: 'GND', volts: 3 },
  hcsr04: { vcc: ['VCC'], gnd: 'GND', volts: 4.5 },
  dht22: { vcc: ['VCC'], gnd: 'GND', volts: 3 },
  neopixel: { vcc: ['VDD'], gnd: 'VSS', volts: 3 },
  'neopixel-matrix': { vcc: ['VCC'], gnd: 'GND', volts: 3 },
  'lcd-16x2': { vcc: ['VDD'], gnd: 'VSS', volts: 4.5 },
  'lcd-20x4': { vcc: ['VDD'], gnd: 'VSS', volts: 4.5 },
  ssd1306: { vcc: ['VIN', '3V3'], gnd: 'GND', volts: 3 },
  ds1307: { vcc: ['5V'], gnd: 'GND', volts: 4.5 },
  mpu6050: { vcc: ['VCC'], gnd: 'GND', volts: 3 },
  'ir-recv': { vcc: ['VCC'], gnd: 'GND', volts: 3 },
  hx711: { vcc: ['VCC'], gnd: 'GND', volts: 3 },
  microsd: { vcc: ['VCC'], gnd: 'GND', volts: 3 },
};

const arduinoNano: PartDef = {
  type: 'arduino-nano',
  pins: [...UNO_IO, 'A6', 'A7', '3.3V', 'AREF', '5V', '5V.2', 'VIN', 'GND.1', 'GND.2', 'GND.3', 'RESET', 'RESET.2', 'RESET.3', '11.2', '12.2', '13.2'],
  links: [['GND.1', 'GND.2', 'GND.3'], ['5V', '5V.2'], ['11', '11.2'], ['12', '12.2'], ['13', '13.2'], ['RESET', 'RESET.2', 'RESET.3']],
  elements: uno.elements,
};

const MEGA_DIGITAL = Array.from({ length: 54 }, (_, i) => String(i));
const MEGA_ANALOG = Array.from({ length: 16 }, (_, i) => `A${i}`);
const arduinoMega: PartDef = {
  type: 'arduino-mega',
  pins: [...MEGA_DIGITAL, ...MEGA_ANALOG, '5V', '5V.1', '5V.2', '3.3V', 'VIN', 'GND.1', 'GND.2', 'GND.3', 'GND.4', 'GND.5', 'AREF', 'IOREF', 'RESET', 'SDA', 'SCL'],
  links: [['GND.1', 'GND.2', 'GND.3', 'GND.4', 'GND.5'], ['5V', '5V.1', '5V.2', 'IOREF'], ['20', 'SDA'], ['21', 'SCL']],
  elements: uno.elements,
};

const esp32: PartDef = {
  type: 'esp32',
  pins: [
    'VIN', 'GND.2', 'D13', 'D12', 'D14', 'D27', 'D26', 'D25', 'D33', 'D32',
    'D35', 'D34', 'VN', 'VP', 'EN', '3V3', 'GND.1', 'D15', 'D2', 'D4',
    'RX2', 'TX2', 'D5', 'D18', 'D19', 'D21', 'RX0', 'TX0', 'D22', 'D23',
  ],
  links: [['GND.1', 'GND.2']],
  elements: () => [
    { kind: 'V', pin: '3V3', volts: 3.3, ohms: SUPPLY_OHMS, source: { kind: 'supply', name: '3V3' } },
    { kind: 'V', pin: 'VIN', volts: 5, ohms: SUPPLY_OHMS, source: { kind: 'supply', name: 'VIN' } },
    { kind: 'V', pin: 'GND.1', volts: 0, ohms: SUPPLY_OHMS, source: { kind: 'supply', name: 'GND' } },
  ],
};

const irRecv: PartDef = {
  type: 'ir-recv',
  pins: ['GND', 'VCC', 'DAT'],
  links: [],
  elements: ({ input }) => [
    load(),
    { kind: 'R', a: 'DAT', b: input ? 'GND' : 'VCC', ohms: input ? 50 : 470 },
  ],
};

const irRemote: PartDef = {
  type: 'ir-remote',
  pins: [],
  links: [],
  elements: () => [],
};

const stepperMotor: PartDef = {
  type: 'stepper-motor',
  pins: ['A-', 'A+', 'B+', 'B-'],
  links: [],
  elements: () => [
    { kind: 'R', a: 'A+', b: 'A-', ohms: 30 },
    { kind: 'R', a: 'B+', b: 'B-', ohms: 30 },
  ],
};

const DEFS: PartDef[] = [
  uno, arduinoNano, arduinoMega, esp32,
  led('led'), led('led-green'), led('led-blue'), led('led-yellow'),
  resistor, capacitor, battery, relay, pushbutton, potentiometer, buzzer, servo, stepperMotor,
  slideSwitch, dipSwitch, rgbLed, sevenSegment, barGraph, joystick, pir, keypad, encoder, ultrasonic, dht22,
  irRecv, irRemote,
  analogSensor('photoresistor-sensor', 'AO', 'DO'),
  analogSensor('ntc-sensor', 'OUT'),
  analogSensor('gas-sensor', 'AOUT', 'DOUT'),
  analogSensor('flame-sensor', 'AOUT', 'DOUT'),
  analogSensor('sound-sensor', 'AOUT', 'DOUT'),
  powered('neopixel', 'VDD', 'VSS', ['DIN', 'DOUT']),
  powered('neopixel-matrix', 'VCC', 'GND', ['DIN', 'DOUT']),
  powered('lcd-16x2', 'VDD', 'VSS', LCD_PINS),
  powered('lcd-20x4', 'VDD', 'VSS', LCD_PINS),
  powered('ssd1306', 'VIN', 'GND', ['DATA', 'CLK', 'DC', 'RST', 'CS', '3V3']),
  powered('ds1307', '5V', 'GND', ['SDA', 'SCL', 'SQW']),
  powered('mpu6050', 'VCC', 'GND', ['INT', 'AD0', 'XCL', 'XDA', 'SDA', 'SCL']),
  powered('hx711', 'VCC', 'GND', ['DT', 'SCK']),
  powered('microsd', 'VCC', 'GND', ['CD', 'DO', 'SCK', 'DI', 'CS']),
  breadboard('breadboard', 63), breadboard('breadboard-half', 30),
];

export const PART_DEFS: ReadonlyMap<string, PartDef> = new Map(DEFS.map((d) => [d.type, d]));

/**
 * The wired pins among those a part joins to `pin` internally, such as an
 * Uno's GND pins, or `pin` itself if none are wired.
 */
export function wiredPins(part: Part, pin: string, wires: Wire[]): string[] {
  const group = PART_DEFS.get(part.type)?.links.find((g) => g.includes(pin)) ?? [pin];
  const wired = group.filter((name) => wires.some((w) => [w.from, w.to].some((end) => end.partId === part.id && end.pin === name)));
  return wired.length > 0 ? wired : [pin];
}

export function isSupportedPart(type: string): boolean {
  return PART_DEFS.has(type);
}

export const isLed = (type: string) => type in LED_COLOR_BY_TYPE;
