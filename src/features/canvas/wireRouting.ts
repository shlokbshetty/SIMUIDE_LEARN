export interface Rect { x: number; y: number; w: number; h: number; }
export interface Pt { x: number; y: number; }

const ESCAPE_DIST = 18;
const WIRE_PAD = 6;

/** Which edge of a rect a pin is closest to → the direction a wire leaves it. */
export function escapeDir(px: number, py: number, r: Rect): { dx: number; dy: number } {
  const dl = px - r.x, dr = r.x + r.w - px, dt = py - r.y, db = r.y + r.h - py;
  const m = Math.min(dl, dr, dt, db);
  if (m === dt) return { dx: 0, dy: -1 };
  if (m === db) return { dx: 0, dy: 1 };
  if (m === dl) return { dx: -1, dy: 0 };
  return { dx: 1, dy: 0 };
}

/** Whether an axis-aligned segment passes through a rect. */
export function segCrossesRect(ax: number, ay: number, bx: number, by: number, r: Rect): boolean {
  const xMin = Math.min(ax, bx), xMax = Math.max(ax, bx);
  const yMin = Math.min(ay, by), yMax = Math.max(ay, by);
  if (xMax <= r.x || xMin >= r.x + r.w || yMax <= r.y || yMin >= r.y + r.h) return false;
  if (Math.abs(ay - by) < 0.5) return ay > r.y && ay < r.y + r.h;
  if (Math.abs(ax - bx) < 0.5) return ax > r.x && ax < r.x + r.w;
  return false;
}

/** SVG path through the points, with rounded corners. */
export function buildPath(pts: Pt[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], c = pts[i], n = pts[i + 1];
    if (n) {
      const dx1 = c.x - p.x, dy1 = c.y - p.y;
      const dx2 = n.x - c.x, dy2 = n.y - c.y;
      const l1 = Math.hypot(dx1, dy1), l2 = Math.hypot(dx2, dy2);
      const radius = Math.min(5, l1 / 2, l2 / 2);
      if (radius > 0.5 && l1 > 1 && l2 > 1) {
        d += ` L ${c.x - (dx1 / l1) * radius} ${c.y - (dy1 / l1) * radius}`;
        d += ` Q ${c.x} ${c.y} ${c.x + (dx2 / l2) * radius} ${c.y + (dy2 / l2) * radius}`;
        continue;
      }
    }
    d += ` L ${c.x} ${c.y}`;
  }
  return d;
}

const pathLength = (pts: Pt[]) =>
  pts.slice(1).reduce((len, p, i) => len + Math.abs(p.x - pts[i].x) + Math.abs(p.y - pts[i].y), 0);

/**
 * Route a wire that leaves each pin perpendicular to its part's edge, then
 * goes between the escape points around the other parts.
 */
export function routeWire(
  x1: number, y1: number, x2: number, y2: number,
  rect1: Rect | null, rect2: Rect | null, others: Rect[]
): string {
  let e1 = { x: x1, y: y1 };
  let e2 = { x: x2, y: y2 };
  if (rect1) {
    const d = escapeDir(x1, y1, rect1);
    e1 = { x: x1 + d.dx * ESCAPE_DIST, y: y1 + d.dy * ESCAPE_DIST };
  }
  if (rect2) {
    const d = escapeDir(x2, y2, rect2);
    e2 = { x: x2 + d.dx * ESCAPE_DIST, y: y2 + d.dy * ESCAPE_DIST };
  }
  const start = { x: x1, y: y1 };
  const end = { x: x2, y: y2 };
  const allRects = [rect1, rect2, ...others].filter((r): r is Rect => Boolean(r));
  const obs = allRects.map((r) => ({ x: r.x - WIRE_PAD, y: r.y - WIRE_PAD, w: r.w + WIRE_PAD * 2, h: r.h + WIRE_PAD * 2 }));

  if (Math.abs(e1.x - e2.x) < 2 || Math.abs(e1.y - e2.y) < 2) return buildPath([start, e1, e2, end]);

  const hvMid = { x: e2.x, y: e1.y };
  const hvBlocked = obs.some((r) => segCrossesRect(e1.x, e1.y, hvMid.x, hvMid.y, r) || segCrossesRect(hvMid.x, hvMid.y, e2.x, e2.y, r));
  if (!hvBlocked) return buildPath([start, e1, hvMid, e2, end]);

  const vhMid = { x: e1.x, y: e2.y };
  const vhBlocked = obs.some((r) => segCrossesRect(e1.x, e1.y, vhMid.x, vhMid.y, r) || segCrossesRect(vhMid.x, vhMid.y, e2.x, e2.y, r));
  if (!vhBlocked) return buildPath([start, e1, vhMid, e2, end]);

  const blocker =
    obs.find((r) => segCrossesRect(e1.x, e1.y, e2.x, e1.y, r) || segCrossesRect(e2.x, e1.y, e2.x, e2.y, r)) ||
    obs.find((r) => segCrossesRect(e1.x, e1.y, e1.x, e2.y, r) || segCrossesRect(e1.x, e2.y, e2.x, e2.y, r));
  if (blocker) {
    const detours: Pt[][] = [
      [{ x: e1.x, y: blocker.y - 2 }, { x: e2.x, y: blocker.y - 2 }],
      [{ x: e1.x, y: blocker.y + blocker.h + 2 }, { x: e2.x, y: blocker.y + blocker.h + 2 }],
      [{ x: blocker.x - 2, y: e1.y }, { x: blocker.x - 2, y: e2.y }],
      [{ x: blocker.x + blocker.w + 2, y: e1.y }, { x: blocker.x + blocker.w + 2, y: e2.y }],
    ];
    let best: Pt[] | null = null;
    for (const [a, b] of detours) {
      const pts = [start, e1, a, b, e2, end];
      if (!best || pathLength(pts) < pathLength(best)) best = pts;
    }
    if (best) return buildPath(best);
  }
  return buildPath([start, e1, hvMid, e2, end]);
}
