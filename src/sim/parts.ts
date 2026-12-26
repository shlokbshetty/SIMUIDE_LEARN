/**
 * The parts the wiring engine supports, with their pins and electrical model.
 * Pin names match each Wokwi element's `pinInfo`, so wires drawn on the canvas
 * refer to the same names the engine uses.
 */
import type { Part } from '../project/types';

/** An electrical element between this part's pins. */
export type Element =
  | { kind: 'R'; a: string; b: string; ohms: number }
  | { kind: 'LED'; anode: string; cathode: string; vf: number }
  /** A fixed voltage behind a series resistance (a supply pin or a driven output). */
  | { kind: 'V'; pin: string; volts: number; ohms: number; source: SourceTag };

/** What a voltage source is, for diagnostics. */
export type SourceTag = { kind: 'supply'; name: string } | { kind: 'mcu'; pin: string };

/** What a digital pin of the Uno is doing, from the ATmega's DDR/PORT bits. */
export type McuPinMode = 'low' | 'high' | 'input' | 'pullup';

export interface PartContext {
  part: Part;
  /** Runtime input: button pressed (1/0) or potentiometer position (0–1). */
  input: number;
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

export const UNO_DIGITAL = Array.from({ length: 14 }, (_, i) => String(i));
export const UNO_ANALOG = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
export const UNO_IO = [...UNO_DIGITAL, ...UNO_ANALOG];

/** ATmega328P output stage, roughly: ~25 Ω, and a ~35 kΩ internal pull-up. */
export const PIN_OUTPUT_OHMS = 25;
export const PIN_PULLUP_OHMS = 35_000;
const SUPPLY_OHMS = 0.1;

const LED_VF: Record<string, number> = { red: 1.8, yellow: 2.0, green: 2.1, blue: 3.0, white: 3.0 };
const LED_COLOR_BY_TYPE: Record<string, string> = { led: 'red', 'led-green': 'green', 'led-blue': 'blue', 'led-yellow': 'yellow' };

export function ledColor(part: Part): string {
  return part.attrs.color ?? LED_COLOR_BY_TYPE[part.type] ?? 'red';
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

const DEFS: PartDef[] = [
  uno,
  led('led'), led('led-green'), led('led-blue'), led('led-yellow'),
  resistor, pushbutton, potentiometer, buzzer, servo,
  breadboard('breadboard', 63), breadboard('breadboard-half', 30),
];

export const PART_DEFS: ReadonlyMap<string, PartDef> = new Map(DEFS.map((d) => [d.type, d]));

export function isSupportedPart(type: string): boolean {
  return PART_DEFS.has(type);
}

export const isLed = (type: string) => type in LED_COLOR_BY_TYPE;
