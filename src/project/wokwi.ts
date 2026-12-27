/**
 * Conversion to and from Wokwi's diagram.json
 * (https://docs.wokwi.com/diagram-format). Our parts use Wokwi's elements, so
 * most names are the same on both sides; the tables below hold the exceptions.
 */
import { normalizePinName } from '../../agent/toolkit/circuit';
import { drawnSize, partSize, WOKWI_MAP } from '../features/canvas/partVisuals';
import { ensureTypePins, pinPosition, rotateLocalPoint, wireColorFor } from '../features/canvas/pins';
import { projectRoutes } from '../features/canvas/projectRoute';
import { findWireColor } from '../features/canvas/wireColors';
import { isLed, isSupportedPart, ledColor, parseOhms, PART_DEFS } from '../sim/parts';
import { newId } from './ids';
import type { Part, Point, Wire } from './types';
import { withBends } from './wires';

export interface WokwiPart {
  id: string;
  type: string;
  left: number;
  top: number;
  rotate?: number;
  attrs: Record<string, string>;
}
export type WokwiConnection = [from: string, to: string, color: string, moves: string[]];
export interface WokwiDiagram {
  version: 1;
  author: string;
  editor: 'wokwi';
  parts: WokwiPart[];
  connections: WokwiConnection[];
}

export class WokwiFormatError extends Error {}

// ── Part types ─────────────────────────────────────────────────────────────

/** Types whose Wokwi name isn't their element's name. */
const TO_WOKWI: Record<string, string> = {
  relay: 'wokwi-relay-module',
  'neopixel-matrix': 'wokwi-led-matrix',
  breadboard: 'wokwi-breadboard',
  'breadboard-half': 'wokwi-breadboard-half',
};
/** Parts Wokwi doesn't have. These names bring them back here. */
const ONLY_HERE: Record<string, string> = { battery: 'simuide-battery', capacitor: 'simuide-capacitor' };

const wokwiType = (type: string) => TO_WOKWI[type] ?? ONLY_HERE[type] ?? WOKWI_MAP[type]?.tag ?? type;

const FROM_WOKWI = new Map<string, string>([
  ...[...PART_DEFS.keys()].filter((t) => !isLed(t) || t === 'led').map((t) => [wokwiType(t), t] as const),
  ['board-ssd1306', 'ssd1306'],
  ['board-esp32-devkit-c-v4', 'esp32'],
  ['wokwi-breadboard-mini', 'breadboard-half'],
  ['wokwi-neopixel-matrix', 'neopixel-matrix'],
  ['wokwi-pushbutton-6mm', 'pushbutton'],
]);

// ── Pins ───────────────────────────────────────────────────────────────────

const MATRIX_PINS: Record<string, string> = { VCC: 'VDD', GND: 'VSS' };
const OLED_PINS: Record<string, string> = { SDA: 'DATA', SCL: 'CLK', VCC: 'VIN' };
/** The official ESP32 board numbers its pins; "D0" to "D3" there are flash pins we don't have. */
const ESP32_C_PINS: Record<string, string> = {
  '16': 'RX2', '17': 'TX2', TX: 'TX0', RX: 'RX0', '5V': 'VIN', '3V3': '3V3', EN: 'EN', VP: 'VP', VN: 'VN',
  'GND.1': 'GND.1', 'GND.2': 'GND.2', 'GND.3': 'GND.1',
};
/** Holes along each of Wokwi's power rails. */
const RAIL_HOLES: Record<string, number> = { breadboard: 50, 'breadboard-half': 25 };

function toWokwiPin(type: string, pin: string): string {
  if (type in RAIL_HOLES) {
    const rail = /^([tb][pn])(\d+)$/.exec(pin);
    if (rail) return `${rail[1]}.${Math.min(Number(rail[2]), RAIL_HOLES[type])}`;
    const hole = /^([a-j])(\d+)$/.exec(pin);
    return hole ? `${hole[2]}${hole[1] <= 'e' ? 't' : 'b'}.${hole[1]}` : pin;
  }
  return type === 'neopixel-matrix' ? MATRIX_PINS[pin] ?? pin : pin;
}

/** Our name for a Wokwi pin, or null if our part doesn't have it. */
function fromWokwiPin(type: string, wokwi: string, pin: string): string | null {
  const known = (name: string | undefined) => (name && PART_DEFS.get(type)?.pins.includes(name) ? name : null);
  if (type in RAIL_HOLES) {
    return known(pin.replace(/^([tb][pn])\.(\d+)$/, '$1$2').replace(/^(\d+)[tb]\.([a-j])$/, '$2$1'));
  }
  switch (wokwi) {
    case 'wokwi-led-matrix': return known({ VDD: 'VCC', VSS: 'GND' }[pin] ?? pin);
    case 'board-ssd1306': return known(OLED_PINS[pin] ?? pin);
    case 'board-esp32-devkit-c-v4': return known(ESP32_C_PINS[pin] ?? (/^\d+$/.test(pin) ? `D${pin}` : undefined));
    case 'wokwi-7segment': return known(pin === 'COM' ? 'COM.1' : pin);
    default: return known(normalizePinName(type, pin));
  }
}

// ── Settings ───────────────────────────────────────────────────────────────

/** Settings that are assumed when missing, where the two sides assume different values. */
const DEFAULTS: Record<string, { attr: string; here: string; wokwi: string }[]> = {
  resistor: [{ attr: 'value', here: '220', wokwi: '1000' }],
  hcsr04: [{ attr: 'distance', here: '100', wokwi: '400' }],
  dht22: [{ attr: 'humidity', here: '50', wokwi: '40' }],
  'gas-sensor': [{ attr: 'ppm', here: '100', wokwi: '400' }],
  'rgb-led': [{ attr: 'common', here: 'cathode', wokwi: 'anode' }],
  '7seg': [{ attr: 'common', here: 'cathode', wokwi: 'anode' }],
};
const GYRO: Record<string, string> = { gyroX: 'rotationX', gyroY: 'rotationY', gyroZ: 'rotationZ' };
const GYRO_BACK = Object.fromEntries(Object.entries(GYRO).map(([here, wokwi]) => [wokwi, here]));

function convertAttrs(part: Pick<Part, 'type' | 'attrs'>, assumed: 'here' | 'wokwi', names: Record<string, string>): Record<string, string> {
  const attrs = { ...Object.fromEntries((DEFAULTS[part.type] ?? []).map((d) => [d.attr, d[assumed]])), ...part.attrs };
  return part.type === 'mpu6050' ? Object.fromEntries(Object.entries(attrs).map(([k, v]) => [names[k] ?? k, v])) : attrs;
}

// ── Positions ──────────────────────────────────────────────────────────────

const round = (n: number) => Math.round(n * 100) / 100;

/** From our corner of a part to Wokwi's. Wokwi turns a part around its drawn center, and we around its nominal one. */
function cornerShift(type: string, rotation: number): Point {
  const drawn = drawnSize(type), nominal = partSize(type);
  const center = rotateLocalPoint(drawn.width / 2, drawn.height / 2, nominal.width, nominal.height, rotation);
  return { x: center.x - drawn.width / 2, y: center.y - drawn.height / 2 };
}

/** Horizontal and vertical moves along a route. */
function movesAlong(points: Point[]): string[] {
  const p = points.map(({ x, y }) => ({ x: round(x), y: round(y) }));
  return p.slice(1).flatMap((b, i) => {
    const dx = round(b.x - p[i].x), dy = round(b.y - p[i].y);
    return [...(dx ? [`h${dx}`] : []), ...(dy ? [`v${dy}`] : [])];
  });
}

/** The corners that Wokwi's moves describe between two pins. */
function cornersOf(moves: string[], from: Point, to: Point): Point[] {
  const walk = (start: Point, steps: string[]) => {
    let at = start;
    return steps.flatMap((step) => {
      const m = /^\s*([hv])\s*(-?\d+(?:\.\d+)?)\s*$/.exec(step);
      if (!m) return [];
      const distance = Number(m[2]);
      at = m[1] === 'h' ? { x: at.x + distance, y: at.y } : { x: at.x, y: at.y + distance };
      return [at];
    });
  };
  const star = moves.indexOf('*');
  const start = walk(from, star < 0 ? moves : moves.slice(0, star));
  // Moves after the star start at the target, the last one first.
  const end = star < 0 ? [] : walk(to, moves.slice(star + 1).reverse()).reverse();
  const near = (a: Point, b: Point) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5;
  const points = [from, ...start, ...end, to].filter((p, i, all) => i === 0 || !near(p, all[i - 1]));
  // Points along a straight stretch aren't corners.
  return points.slice(1, -1).filter((p, i) => {
    const before = points[i], after = points[i + 2];
    return !(Math.abs(before.x - p.x) < 0.5 && Math.abs(after.x - p.x) < 0.5)
      && !(Math.abs(before.y - p.y) < 0.5 && Math.abs(after.y - p.y) < 0.5);
  });
}

// ── Export ─────────────────────────────────────────────────────────────────

/** Join names for a message, cutting long lists short. */
const list = (names: string[]) => (names.length <= 4 ? names.join(', ') : `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`);

export function toWokwi({ parts, wires }: { parts: Part[]; wires: Wire[] }): { diagram: WokwiDiagram; warnings: string[] } {
  const ids = new Map<string, string>();
  const used = new Set<string>();
  for (const p of parts) {
    const base = p.label.trim().replace(/[^A-Za-z0-9_-]+/g, '_') || 'part';
    let id = base;
    for (let n = 2; used.has(id.toLowerCase()); n++) id = `${base}_${n}`;
    used.add(id.toLowerCase());
    ids.set(p.id, id);
  }
  const byId = new Map(parts.map((p) => [p.id, p]));

  const wokwiParts = parts.map((p): WokwiPart => {
    const shift = cornerShift(p.type, p.rotation);
    const attrs = convertAttrs(p, 'here', GYRO);
    if (isLed(p.type)) attrs.color = ledColor(p);
    // Wokwi takes plain ohms, not "4.7k".
    if (p.type === 'resistor') attrs.value = String(parseOhms(attrs.value, 220));
    const rotate = ((p.rotation % 360) + 360) % 360;
    return {
      type: wokwiType(p.type), id: ids.get(p.id)!, top: round(p.y + shift.y), left: round(p.x + shift.x), ...(rotate ? { rotate } : {}), attrs,
    };
  });

  // Only bent wires are written with their corners, but every wire has a say in where they run.
  const bent = wires.some((w) => w.bends);
  if (bent) parts.forEach((p) => ensureTypePins(p.type));
  const routes = bent ? projectRoutes(wires, parts) : null;

  const connections = wires.flatMap((w): WokwiConnection[] => {
    const a = byId.get(w.from.partId), b = byId.get(w.to.partId);
    if (!a || !b) return [];
    const moves = w.bends ? movesAlong(routes?.get(w)?.points ?? []) : [];
    return [[
      `${ids.get(a.id)}:${toWokwiPin(a.type, w.from.pin)}`, `${ids.get(b.id)}:${toWokwiPin(b.type, w.to.pin)}`,
      findWireColor(w.color)?.name.toLowerCase() ?? w.color, moves,
    ]];
  });

  const foreign = parts.filter((p) => p.type in ONLY_HERE).map((p) => p.label);
  return {
    diagram: { version: 1, author: 'SimuIDE', editor: 'wokwi', parts: wokwiParts, connections },
    warnings: foreign.length > 0 ? [`Wokwi has no battery or capacitor, so it won't simulate ${list(foreign)}`] : [],
  };
}

// ── Import ─────────────────────────────────────────────────────────────────

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const number = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export function isWokwiDiagram(raw: unknown): raw is { parts: unknown[]; connections: unknown[] } {
  return isObj(raw) && raw.format === undefined && Array.isArray(raw.parts) && Array.isArray(raw.connections);
}

export function fromWokwi(raw: unknown): { parts: Part[]; wires: Wire[]; warnings: string[] } {
  if (!isWokwiDiagram(raw)) throw new WokwiFormatError('This is not a Wokwi diagram.json.');
  const byId = new Map<string, { part: Part; wokwi: string }>();
  const unsupported = new Set<string>();
  const anodes: string[] = [];
  const i2cLcds: string[] = [];
  let malformed = 0;

  for (const p of raw.parts) {
    if (!isObj(p) || typeof p.id !== 'string' || typeof p.type !== 'string' || !p.id || !p.type || byId.has(p.id)) { malformed++; continue; }
    const type = FROM_WOKWI.get(p.type) ?? p.type;
    const rotation = ((number(p.rotate) % 360) + 360) % 360;
    const given = isObj(p.attrs) ? Object.fromEntries(Object.entries(p.attrs).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])) : {};
    const attrs = convertAttrs({ type, attrs: given }, 'wokwi', GYRO_BACK);
    const shift = cornerShift(type, rotation);
    byId.set(p.id, {
      wokwi: p.type,
      part: { id: newId(), type, label: p.id, x: round(number(p.left) - shift.x), y: round(number(p.top) - shift.y), rotation, attrs },
    });
    if (!isSupportedPart(type)) unsupported.add(p.type);
    if (attrs.common === 'anode' && DEFAULTS[type]?.some((d) => d.attr === 'common')) anodes.push(p.id);
    if (type.startsWith('lcd-') && attrs.pins === 'i2c') i2cLcds.push(p.id);
  }

  const wires: Wire[] = [];
  const missingPins: string[] = [];
  for (const c of raw.connections) {
    if (!Array.isArray(c) || typeof c[0] !== 'string' || typeof c[1] !== 'string') { malformed++; continue; }
    // Wokwi's own serial monitor isn't a part. Ours is always connected.
    if (c.slice(0, 2).some((end) => end.startsWith('$serialMonitor:'))) continue;
    const ends = [c[0], c[1]].map((end) => {
      const colon = end.indexOf(':');
      const owner = byId.get(end.slice(0, colon));
      if (!owner) return null;
      const name = end.slice(colon + 1);
      const pin = isSupportedPart(owner.part.type) ? fromWokwiPin(owner.part.type, owner.wokwi, name) : name;
      if (pin === null) missingPins.push(end);
      return { part: owner.part, pin };
    });
    const [a, b] = ends;
    if (!a || !b) { malformed++; continue; }
    if (a.pin === null || b.pin === null) continue;
    const typed = typeof c[2] === 'string' ? c[2].trim() : '';
    // Wokwi hides wires without a colour, such as a part's legs in a breadboard. Here every connection shows.
    const color = findWireColor(typed)?.value ?? (/^(#[0-9a-f]{3,8}|[a-z]+)$/i.test(typed) ? typed : wireColorFor(a.pin, b.pin));
    const moves = Array.isArray(c[3]) ? c[3].filter((m): m is string => typeof m === 'string' && !m.startsWith('$')) : [];
    let bends: Point[] = [];
    if (moves.length > 0) {
      ensureTypePins(a.part.type);
      ensureTypePins(b.part.type);
      const from = pinPosition(a.part, a.pin), to = pinPosition(b.part, b.pin);
      if (from && to) bends = cornersOf(moves, from, to).map((p) => ({ x: round(p.x), y: round(p.y) }));
    }
    wires.push(withBends({
      id: newId(), from: { partId: a.part.id, pin: a.pin }, to: { partId: b.part.id, pin: b.pin }, color,
    }, bends));
  }

  const warnings: string[] = [];
  if (unsupported.size > 0) warnings.push(`Not supported yet, so shown as grey boxes: ${list([...unsupported])}`);
  if (missingPins.length > 0) warnings.push(`Left out wires to pins these parts don't have here: ${list(missingPins)}`);
  if (anodes.length > 0) warnings.push(`Common anode in Wokwi, but simulated as common cathode here: ${list(anodes)}`);
  if (i2cLcds.length > 0) warnings.push(`I²C displays aren't simulated here: ${list(i2cLcds)}`);
  if (malformed > 0) warnings.push(`Skipped ${malformed} malformed part${malformed === 1 ? '' : 's'} or wire${malformed === 1 ? '' : 's'}`);
  return { parts: [...byId.values()].map((v) => v.part), wires, warnings };
}
