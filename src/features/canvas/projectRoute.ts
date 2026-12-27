import type { Part, Point, Wire } from '../../project/types';
import { BREADBOARD_SIZES } from './partVisuals';
import { drawnPartBounds, pinPosition } from './pins';
import { routeWires, type Route, type WireEnd } from './wireRouting';

/** Breadboards lie under everything, and wires run across them. */
export const isBreadboard = (p: Part) => p.type in BREADBOARD_SIZES;

/** What a wire at this pin has to leave. */
export const wireEnd = (part: Part, pin: Point): WireEnd => ({ pin, rect: isBreadboard(part) ? null : drawnPartBounds(part) });

/** The routes wires take on the canvas. Wires to pins whose positions are unknown have none. */
export function projectRoutes(wires: Wire[], parts: Part[]): Map<Wire, Route> {
  const byId = new Map(parts.map((p) => [p.id, p]));
  const known = wires.flatMap((w) => {
    const a = byId.get(w.from.partId), b = byId.get(w.to.partId);
    const from = a && pinPosition(a, w.from.pin), to = b && pinPosition(b, w.to.pin);
    return a && b && from && to ? [{ wire: w, from: wireEnd(a, from), to: wireEnd(b, to), bends: w.bends ?? [] }] : [];
  });
  const routes = routeWires(known, parts.filter((p) => !isBreadboard(p)).map(drawnPartBounds));
  return new Map(known.map((w, i) => [w.wire, routes[i]]));
}
