import type { Part, Point, Wire } from '../../project/types';
import { BREADBOARD_SIZES } from './partVisuals';
import { drawnPartBounds, pinPosition } from './pins';
import { routeWire, type Route, type WireEnd } from './wireRouting';

/** Breadboards lie under everything, and wires run across them. */
export const isBreadboard = (p: Part) => p.type in BREADBOARD_SIZES;

/** What a wire at this pin has to leave. */
export const wireEnd = (part: Part, pin: Point): WireEnd => ({ pin, rect: isBreadboard(part) ? null : drawnPartBounds(part) });

/** The route a wire takes on the canvas, or null while its pins' positions are unknown. */
export function projectRoute(wire: Wire, parts: Part[]): Route | null {
  const a = parts.find((p) => p.id === wire.from.partId);
  const b = parts.find((p) => p.id === wire.to.partId);
  const from = a && pinPosition(a, wire.from.pin);
  const to = b && pinPosition(b, wire.to.pin);
  if (!a || !b || !from || !to) return null;
  return routeWire(wireEnd(a, from), wireEnd(b, to), wire.bends ?? [], parts.filter((p) => !isBreadboard(p)).map(drawnPartBounds));
}
