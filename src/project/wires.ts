import type { Point, Wire } from './types';

export interface Shift { dx: number; dy: number }

/** Shifts closer than this are the same: aligned positions carry rounding errors. */
const SAME_SHIFT = 1e-6;

/** The wire with these bends. */
export function withBends(wire: Wire, bends: Point[]): Wire {
  const next = { ...wire, bends };
  if (bends.length === 0) delete (next as Wire).bends;
  return next;
}

/** Bends move along when both ends of the wire move by the same amount. */
export function shiftBends(wire: Wire, from: Shift, to: Shift): Wire {
  if (!wire.bends || (from.dx === 0 && from.dy === 0)) return wire;
  if (Math.abs(from.dx - to.dx) > SAME_SHIFT || Math.abs(from.dy - to.dy) > SAME_SHIFT) return wire;
  return { ...wire, bends: wire.bends.map((b) => ({ x: b.x + from.dx, y: b.y + from.dy })) };
}
