import type { Part } from '../../project/types';

/** A pin position relative to its part's top-left corner. */
export interface LocalPin {
  name: string;
  x: number;
  y: number;
}

/** A pin position on the canvas. */
export interface CanvasPin {
  partId: string;
  pin: string;
  x: number;
  y: number;
}

export const SNAP_THRESHOLD = 20;

// ── Breadboard layout ────────────────────────────────────────────────────────
// Power rails (top + bottom), rows a–e above the channel and f–j below it.
export const BB_PITCH = 7.2; // ~2.54 mm
export const BB_MARGIN_X = 12;
export const BB_MARGIN_TOP = 10;
export const BB_POWER_H = 14;
export const BB_GAP = 10;
export const BB_ROWS_TOP = ['a', 'b', 'c', 'd', 'e'];
export const BB_ROWS_BOTTOM = ['f', 'g', 'h', 'i', 'j'];

export function breadboardGeometry() {
  const topPowerPlusY = BB_MARGIN_TOP + 3;
  const topPowerMinusY = topPowerPlusY + BB_PITCH;
  const mainStartY = BB_MARGIN_TOP + BB_POWER_H + BB_GAP;
  const channelY = mainStartY + 5 * BB_PITCH;
  const bottomStartY = channelY + BB_GAP;
  const bottomPowerPlusY = bottomStartY + 5 * BB_PITCH + BB_GAP + 3;
  const bottomPowerMinusY = bottomPowerPlusY + BB_PITCH;
  return { topPowerPlusY, topPowerMinusY, mainStartY, channelY, bottomStartY, bottomPowerPlusY, bottomPowerMinusY };
}

/** Pin names: tp/tn/bp/bn + column for the rails, row letter + column for the strips. */
export function generateBreadboardPins(cols: number): LocalPin[] {
  const g = breadboardGeometry();
  const pins: LocalPin[] = [];
  for (let c = 0; c < cols; c++) {
    const x = BB_MARGIN_X + c * BB_PITCH;
    pins.push({ name: `tp${c + 1}`, x, y: g.topPowerPlusY });
    pins.push({ name: `tn${c + 1}`, x, y: g.topPowerMinusY });
    pins.push({ name: `bp${c + 1}`, x, y: g.bottomPowerPlusY });
    pins.push({ name: `bn${c + 1}`, x, y: g.bottomPowerMinusY });
    BB_ROWS_TOP.forEach((r, i) => pins.push({ name: `${r}${c + 1}`, x, y: g.mainStartY + i * BB_PITCH }));
    BB_ROWS_BOTTOM.forEach((r, i) => pins.push({ name: `${r}${c + 1}`, x, y: g.bottomStartY + i * BB_PITCH }));
  }
  return pins;
}

// ── Pin cache ────────────────────────────────────────────────────────────────
// Wokwi elements publish their pins as `pinInfo` once upgraded; the canvas
// records them per part type the first time it sees one.
const pinCache = new Map<string, LocalPin[]>([
  ['breadboard', generateBreadboardPins(63)],
  ['breadboard-half', generateBreadboardPins(30)],
]);

export function getTypePins(type: string): LocalPin[] | undefined {
  return pinCache.get(type);
}

/** Returns true when this type's pins were not known before. */
export function recordTypePins(type: string, pinInfo: unknown): boolean {
  if (pinCache.has(type) || !Array.isArray(pinInfo) || pinInfo.length === 0) return false;
  pinCache.set(
    type,
    pinInfo.map((p: { name: string; x: number; y: number }) => ({ name: String(p.name), x: Number(p.x), y: Number(p.y) }))
  );
  return true;
}

export function partPins(part: Part, offset = { dx: 0, dy: 0 }): CanvasPin[] {
  const pins = pinCache.get(part.type);
  if (!pins) return [];
  return pins.map((p) => ({ partId: part.id, pin: p.name, x: part.x + offset.dx + p.x, y: part.y + offset.dy + p.y }));
}

export function pinPosition(part: Part, pin: string, offset = { dx: 0, dy: 0 }): { x: number; y: number } | null {
  const p = pinCache.get(part.type)?.find((x) => x.name === pin);
  return p ? { x: part.x + offset.dx + p.x, y: part.y + offset.dy + p.y } : null;
}

export function findNearestPin(pos: { x: number; y: number }, pins: CanvasPin[]): CanvasPin | null {
  let best: CanvasPin | null = null;
  let bestDist = SNAP_THRESHOLD;
  for (const pin of pins) {
    const d = Math.hypot(pin.x - pos.x, pin.y - pos.y);
    if (d < bestDist) {
      bestDist = d;
      best = pin;
    }
  }
  return best;
}

/** Wokwi-style wire colour from the pins it joins. */
export function wireColorFor(a: string, b: string): string {
  const names = [a.toUpperCase(), b.toUpperCase()];
  if (names.some((n) => n === 'GND' || n.startsWith('GND.') || n.startsWith('TN') || n.startsWith('BN'))) return '#000000';
  if (names.some((n) => ['VCC', '5V', '3.3V', 'VIN', 'V+'].includes(n))) return '#ff0000';
  return '#1b9e1b';
}
