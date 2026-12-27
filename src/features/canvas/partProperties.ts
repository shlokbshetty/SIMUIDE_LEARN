/** What can be edited on each part type, and the rules for what is typed. */
import type { Part } from '../../project/types';
import { isLed, ledColor, numberAttr, parseFarads, parseOhms } from '../../sim/parts';

// ── Resistance, capacitance and voltage ────────────────────────────────────

export interface Quantity {
  label: string;
  units: { symbol: string; multiplier: number }[];
  min: number;
  max: number;
  /** The unit without a prefix, at the end of what was typed. */
  baseUnit: RegExp;
  /** Prefixes that can be typed after the number, e.g. the k in "4.7k". */
  prefixes: Record<string, number>;
}

const RESISTANCE: Quantity = {
  label: 'Resistance',
  units: [{ symbol: 'Ω', multiplier: 1 }, { symbol: 'kΩ', multiplier: 1e3 }, { symbol: 'MΩ', multiplier: 1e6 }],
  min: 0.1,
  max: 1e8,
  // The Greek letter and the ohm sign look the same.
  baseUnit: /(?:\u03a9|\u2126|ohms?)$/i,
  prefixes: { k: 1e3, K: 1e3, m: 1e6, M: 1e6 },
};
const CAPACITANCE: Quantity = {
  label: 'Capacitance',
  units: [{ symbol: 'pF', multiplier: 1e-12 }, { symbol: 'nF', multiplier: 1e-9 }, { symbol: 'µF', multiplier: 1e-6 }],
  min: 1e-12,
  max: 1,
  baseUnit: /f$/i,
  // The micro sign and the Greek letter look the same.
  prefixes: { p: 1e-12, n: 1e-9, u: 1e-6, '\u00b5': 1e-6, '\u03bc': 1e-6, m: 1e-3 },
};
const VOLTAGE: Quantity = {
  label: 'Voltage',
  units: [{ symbol: 'V', multiplier: 1 }],
  min: 0.1,
  max: 48,
  baseUnit: /v$/i,
  prefixes: {},
};

export interface ValueProperty {
  attr: string;
  quantity: Quantity;
  /** The part's value in the base unit. */
  read: (part: Part) => number;
  /** How a value in the base unit is saved. */
  save: (value: number) => string;
  note?: string;
}

/** Drops floating-point noise, e.g. 1100.0000000000002. */
const tidy = (n: number) => Number(n.toPrecision(6));

/** The number and the largest unit in which it is at least 1. */
export function splitQuantity(value: number, { units }: Quantity): { value: string; unit: number } {
  let unit = 0;
  units.forEach((u, i) => { if (tidy(value / u.multiplier) >= 1) unit = i; });
  return { value: String(tidy(value / units[unit].multiplier)), unit };
}

export function formatQuantity(value: number, quantity: Quantity): string {
  const split = splitQuantity(value, quantity);
  return `${split.value} ${quantity.units[split.unit].symbol}`;
}

/** Read what was typed. A unit in the text, as in "4.7k", wins over the chosen one. */
export function parseQuantity(text: string, unit: number, quantity: Quantity): { value: number } | { error: string } {
  const typed = text.trim();
  if (!typed) return { error: 'Enter a value' };
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(.*)$/i.exec(typed);
  const suffix = m?.[2] ?? '';
  const prefix = suffix.replace(quantity.baseUnit, '').trim();
  const multiplier = !suffix ? quantity.units[unit].multiplier
    : !prefix ? 1
      : Object.keys(quantity.prefixes).includes(prefix) ? quantity.prefixes[prefix] : undefined;
  if (!m || multiplier === undefined) return { error: 'Enter a number, such as 4.7' };
  const value = tidy(parseFloat(m[1]) * multiplier);
  if (value <= 0) return { error: `${quantity.label} must be more than 0` };
  if (!(value >= quantity.min && value <= quantity.max)) {
    return { error: `Use ${formatQuantity(quantity.min, quantity)} to ${formatQuantity(quantity.max, quantity)}` };
  }
  return { value };
}

/** Defaults match the ones in sim/parts.ts. */
export const VALUES: Record<string, ValueProperty> = {
  resistor: { attr: 'value', quantity: RESISTANCE, read: (p) => parseOhms(p.attrs.value, 220), save: String },
  potentiometer: { attr: 'resistance', quantity: RESISTANCE, read: (p) => parseOhms(p.attrs.resistance, 10_000), save: String },
  capacitor: {
    attr: 'value', quantity: CAPACITANCE, read: (p) => parseFarads(p.attrs.value, 1e-7), save: (v) => formatQuantity(v, CAPACITANCE),
    note: 'Saved and exported, but the simulation treats capacitors as open circuits.',
  },
  battery: { attr: 'voltage', quantity: VOLTAGE, read: (p) => numberAttr(p, 'voltage', 9), save: String },
};

/** A part's value for lists such as the bill of materials, or '' if it has none. */
export function describeValue(part: Part): string {
  const property = VALUES[part.type];
  if (property) return formatQuantity(property.read(part), property.quantity);
  return isLed(part.type) ? ledColor(part) : '';
}

// ── Labels ─────────────────────────────────────────────────────────────────

export const LABEL_MAX = 24;

/** Labels are unique because the AI tutor and exported netlists refer to parts by them. */
export function checkLabel(text: string, part: Part, parts: Part[]): { label: string } | { error: string } {
  const label = text.trim();
  if (!label) return { error: 'Enter a label' };
  if (label.length > LABEL_MAX) return { error: `Use at most ${LABEL_MAX} characters` };
  const taken = parts.some((p) => p.id !== part.id && p.label.toLowerCase() === label.toLowerCase());
  return taken ? { error: `Another part is called ${label}` } : { label };
}

// ── Sensor readings ────────────────────────────────────────────────────────

export interface Reading {
  attr: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

const axis = (attr: string, label: string, unit: string, range: number, step: number, defaultValue = 0): Reading =>
  ({ attr, label, unit, min: -range, max: range, step, defaultValue });
const TEMPERATURE: Reading = { attr: 'temperature', label: 'Temperature', unit: '°C', min: -40, max: 80, step: 0.5, defaultValue: 24 };

/** What each sensor is measuring. The defaults match the ones in sim/parts.ts and sim/peripherals.ts. */
export const READINGS: Record<string, Reading[]> = {
  'photoresistor-sensor': [{ attr: 'lux', label: 'Light', unit: 'lux', min: 1, max: 2000, step: 1, defaultValue: 500 }],
  'ntc-sensor': [TEMPERATURE],
  'gas-sensor': [{ attr: 'ppm', label: 'Gas', unit: 'ppm', min: 1, max: 10000, step: 1, defaultValue: 100 }],
  'flame-sensor': [{ attr: 'flame', label: 'Flame', unit: '%', min: 0, max: 100, step: 1, defaultValue: 0 }],
  'sound-sensor': [{ attr: 'level', label: 'Loudness', unit: '%', min: 0, max: 100, step: 1, defaultValue: 5 }],
  hcsr04: [{ attr: 'distance', label: 'Distance', unit: 'cm', min: 2, max: 400, step: 1, defaultValue: 100 }],
  dht22: [TEMPERATURE, { attr: 'humidity', label: 'Humidity', unit: '%', min: 0, max: 100, step: 0.5, defaultValue: 50 }],
  mpu6050: [
    axis('accelX', 'Accel X', 'g', 2, 0.05), axis('accelY', 'Accel Y', 'g', 2, 0.05), axis('accelZ', 'Accel Z', 'g', 2, 0.05, 1),
    axis('gyroX', 'Gyro X', '°/s', 250, 1), axis('gyroY', 'Gyro Y', '°/s', 250, 1), axis('gyroZ', 'Gyro Z', '°/s', 250, 1),
    TEMPERATURE,
  ],
};
