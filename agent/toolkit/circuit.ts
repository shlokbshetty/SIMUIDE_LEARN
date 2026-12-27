import type { Part, Wire } from '../../project/types';
import { newId } from '../../project/ids';
import { nextLabel } from '../../project/labels';
import { PART_DEFS } from '../../sim/parts';
import { wireColorFor } from '../canvas/pins';

export interface AiPartInput {
  id?: string;
  type: string;
  label?: string;
  x?: number;
  y?: number;
  rotation?: number;
  attrs?: Record<string, string | number | boolean>;
}

export interface AiWireInput {
  from: { partId: string; pin: string };
  to: { partId: string; pin: string };
  color?: string;
}

export interface AiPartUpdate {
  id: string;
  x?: number;
  y?: number;
  rotation?: number;
  label?: string;
  attrs?: Record<string, string | number | boolean>;
}

export interface AiCircuitPatch {
  mode?: 'replace' | 'patch';
  parts?: AiPartInput[];
  wires?: AiWireInput[];
  removePartIds?: string[];
  removeWireIds?: string[];
  updateParts?: AiPartUpdate[];
}

export interface SupportedPartSummary {
  type: string;
  pins: string[];
  attrs?: string[];
}

const DEFAULT_ATTRS: Record<string, string[]> = {
  resistor: ['value'],
  potentiometer: ['resistance'],
  led: ['color'],
  'photoresistor-sensor': ['lux'],
  'ntc-sensor': ['temperature'],
  'gas-sensor': ['ppm'],
  'flame-sensor': ['flame'],
  'sound-sensor': ['level'],
  hcsr04: ['distance'],
  dht22: ['temperature', 'humidity'],
  mpu6050: ['accelX', 'accelY', 'accelZ', 'gyroX', 'gyroY', 'gyroZ', 'temperature'],
};

/** Compact schema of supported part types and exact pin names for Gemini prompts. */
export function describeSupportedParts(): SupportedPartSummary[] {
  return [...PART_DEFS.values()].map((def) => {
    const isBreadboard = def.type.startsWith('breadboard');
    const pins = isBreadboard ? ['tp1..tpN', 'tn1..tnN', 'bp1..bpN', 'bn1..bnN', 'a1..eN', 'f1..jN'] : def.pins;
    const attrs = DEFAULT_ATTRS[def.type];
    return attrs ? { type: def.type, pins, attrs } : { type: def.type, pins };
  });
}

const PIN_ALIASES: Record<string, Record<string, string>> = {
  'arduino-uno': { GND: 'GND.1', VCC: '5V', SDA: 'A4', SCL: 'A5', RX: '0', TX: '1' },
  led: { anode: 'A', '+': 'A', cathode: 'C', '-': 'C' },
  'led-green': { anode: 'A', '+': 'A', cathode: 'C', '-': 'C' },
  'led-blue': { anode: 'A', '+': 'A', cathode: 'C', '-': 'C' },
  'led-yellow': { anode: 'A', '+': 'A', cathode: 'C', '-': 'C' },
  resistor: { a: '1', b: '2', p1: '1', p2: '2' },
  pushbutton: { '1': '1.l', '2': '2.r' },
  servo: { vcc: 'V+', '+': 'V+', sig: 'PWM', signal: 'PWM', '-': 'GND' },
  buzzer: { '+': '2', '-': '1' },
};

/** Normalize common LLM pin aliases into the exact pin name used by PART_DEFS. */
export function normalizePinName(partType: string, rawPin: string): string {
  const def = PART_DEFS.get(partType);
  const pin = String(rawPin || '').trim();
  if (!def || !pin) return pin;
  if (def.pins.includes(pin)) return pin;

  if (partType === 'arduino-uno') {
    const dMatch = /^D(\d{1,2})$/i.exec(pin);
    if (dMatch && def.pins.includes(dMatch[1])) return dMatch[1];
  }
  const table = PIN_ALIASES[partType];
  if (table) {
    const exact = table[pin] ?? table[pin.toLowerCase()] ?? table[pin.toUpperCase()];
    if (exact && def.pins.includes(exact)) return exact;
  }
  const upper = def.pins.find((p) => p.toLowerCase() === pin.toLowerCase());
  return upper ?? pin;
}

const snap = (n: number) => Math.round(n / 20) * 20;
const toAttrs = (attrs?: Record<string, string | number | boolean>): Record<string, string> =>
  attrs ? Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, String(v)])) : {};
const normRot = (r: number | undefined) => (typeof r === 'number' && Number.isFinite(r) ? (((r % 360) + 360) % 360) : 0);

/** Validate and apply an AI-generated circuit patch against the current canvas. */
export function applyAiCircuit(
  current: { parts: Part[]; wires: Wire[] },
  patch: AiCircuitPatch
): { parts: Part[]; wires: Wire[]; warnings: string[] } {
  const warnings: string[] = [];
  const mode = patch.mode === 'replace' ? 'replace' : 'patch';
  const parts: Part[] = mode === 'replace' ? [] : current.parts.map((p) => ({ ...p, attrs: { ...p.attrs } }));
  let wires: Wire[] = mode === 'replace' ? [] : current.wires.map((w) => ({ ...w, from: { ...w.from }, to: { ...w.to } }));

  const idMap = new Map<string, string>();
  const registerLookup = (part: Part, alias?: string) => {
    idMap.set(part.id, part.id);
    idMap.set(part.label, part.id);
    idMap.set(part.label.toLowerCase(), part.id);
    if (alias) {
      idMap.set(alias, part.id);
      idMap.set(alias.toLowerCase(), part.id);
    }
  };
  const resolveId = (raw: string | undefined): string | undefined => {
    if (!raw) return undefined;
    return idMap.get(raw) ?? idMap.get(raw.toLowerCase());
  };

  for (const existing of parts) registerLookup(existing);

  if (mode === 'patch') {
    const removeParts = new Set((patch.removePartIds ?? []).map((id) => resolveId(id) ?? id));
    if (removeParts.size > 0) {
      for (let i = parts.length - 1; i >= 0; i--) {
        if (removeParts.has(parts[i].id)) parts.splice(i, 1);
      }
      wires = wires.filter((w) => !removeParts.has(w.from.partId) && !removeParts.has(w.to.partId));
    }
    const removeWires = new Set(patch.removeWireIds ?? []);
    if (removeWires.size > 0) {
      wires = wires.filter((w) => !removeWires.has(w.id));
    }
    for (const upd of patch.updateParts ?? []) {
      const targetId = resolveId(upd.id);
      const target = targetId ? parts.find((p) => p.id === targetId) : undefined;
      if (!target) {
        warnings.push(`Could not find part "${upd.id}" to update.`);
        continue;
      }
      if (typeof upd.x === 'number' && Number.isFinite(upd.x)) target.x = snap(upd.x);
      if (typeof upd.y === 'number' && Number.isFinite(upd.y)) target.y = snap(upd.y);
      if (typeof upd.rotation === 'number') target.rotation = normRot(upd.rotation);
      if (typeof upd.label === 'string' && upd.label.trim()) target.label = upd.label.trim();
      if (upd.attrs) target.attrs = { ...target.attrs, ...toAttrs(upd.attrs) };
    }
  }

  for (const input of patch.parts ?? []) {
    if (!input || typeof input.type !== 'string' || !PART_DEFS.has(input.type)) {
      warnings.push(`Skipped unsupported part type "${String(input?.type ?? '')}".`);
      continue;
    }
    const idx = parts.length;
    const x = typeof input.x === 'number' && Number.isFinite(input.x) ? snap(input.x) : 80 + (idx % 4) * 180;
    const y = typeof input.y === 'number' && Number.isFinite(input.y) ? snap(input.y) : 120 + Math.floor(idx / 4) * 140;
    const part: Part = {
      id: newId(),
      type: input.type,
      label: typeof input.label === 'string' && input.label.trim() ? input.label.trim() : nextLabel(input.type, parts),
      x,
      y,
      rotation: normRot(input.rotation),
      attrs: toAttrs(input.attrs),
    };
    parts.push(part);
    registerLookup(part, input.id);
  }

  const partById = new Map(parts.map((p) => [p.id, p]));
  const sameEnd = (a: Wire['from'], b: Wire['from']) => a.partId === b.partId && a.pin === b.pin;

  for (const w of patch.wires ?? []) {
    const fromId = resolveId(w?.from?.partId);
    const toId = resolveId(w?.to?.partId);
    const fromPart = fromId ? partById.get(fromId) : undefined;
    const toPart = toId ? partById.get(toId) : undefined;
    if (!fromPart || !toPart) {
      warnings.push(`Skipped wire referencing missing part (${String(w?.from?.partId)} -> ${String(w?.to?.partId)}).`);
      continue;
    }
    const fromPin = normalizePinName(fromPart.type, w.from.pin);
    const toPin = normalizePinName(toPart.type, w.to.pin);
    const fromValid = PART_DEFS.get(fromPart.type)?.pins.includes(fromPin);
    const toValid = PART_DEFS.get(toPart.type)?.pins.includes(toPin);
    if (!fromValid || !toValid) {
      warnings.push(`Skipped wire with invalid pin (${fromPart.label}:${w.from.pin} -> ${toPart.label}:${w.to.pin}).`);
      continue;
    }
    const from = { partId: fromPart.id, pin: fromPin };
    const to = { partId: toPart.id, pin: toPin };
    if (sameEnd(from, to)) continue;
    const exists = wires.some((x) => (sameEnd(x.from, from) && sameEnd(x.to, to)) || (sameEnd(x.from, to) && sameEnd(x.to, from)));
    if (exists) continue;
    wires.push({
      id: newId(),
      from,
      to,
      color: typeof w.color === 'string' && w.color.trim() ? w.color.trim() : wireColorFor(fromPin, toPin),
    });
  }

  return { parts, wires, warnings };
}
