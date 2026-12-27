import type { Point } from '../../project/types';

export interface Rect { x: number; y: number; w: number; h: number; }

/** How far a wire goes past its part's edge before it may turn. */
const EXIT_DIST = 12;
/** Space kept between a wire and the parts it goes around. */
const WIRE_PAD = 6;
/** How much longer a route may be to save one corner. */
const CORNER_COST = 30;
/** Cost of each pixel across a part, so that it only happens when there is no way around. */
const CROSSING_COST = 50;
/** Wires this close on parallel lines look like one wire. */
const SAME_LINE = 5;
/** Space between wires that run side by side. */
const WIRE_GAP = 8;
/** Cost of each pixel along another wire. Going through a part stays worse. */
const OVERLAP_COST = 10;
/** Lines tried on each side when a stretch of wire moves off another wire. */
const LANES = 10;
/** Most wires that join a search for another way, which keeps it small. */
const MAX_IN_SEARCH = 6;
/** Most wires that get such a search, so that a crowded circuit still follows a drag. */
const MAX_SEARCHES = 8;

/** Headings, clockwise from right. Opposite headings are two apart. */
const HEADINGS = [{ dx: 1, dy: 0 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 0, dy: -1 }];
const opposite = (h: number) => (h + 2) % 4;

/** The heading in which a wire leaves a pin: across the nearest edge of its part. */
export function exitHeading(pin: Point, r: Rect): number {
  const distances = [r.x + r.w - pin.x, r.y + r.h - pin.y, pin.x - r.x, pin.y - r.y];
  // On a tie, up and down come first.
  return [3, 1, 2, 0].reduce((best, h) => (distances[h] < distances[best] ? h : best));
}

function exitPoint(pin: Point, r: Rect, heading: number, next?: Point): Point {
  // A bend straight ahead, before the usual exit, is where the wire turns.
  const { dx, dy } = HEADINGS[heading];
  if (next) {
    const ahead = (next.x - pin.x) * dx + (next.y - pin.y) * dy, aside = (next.x - pin.x) * dy + (next.y - pin.y) * dx;
    const exit = exitPoint(pin, r, heading);
    if (Math.abs(aside) < 1e-6 && ahead > 0 && ahead < (exit.x - pin.x) * dx + (exit.y - pin.y) * dy) return pin;
  }
  switch (heading) {
    case 0: return { x: r.x + r.w + EXIT_DIST, y: pin.y };
    case 1: return { x: pin.x, y: r.y + r.h + EXIT_DIST };
    case 2: return { x: r.x - EXIT_DIST, y: pin.y };
    default: return { x: pin.x, y: r.y - EXIT_DIST };
  }
}

/** Whether a horizontal or vertical segment passes through a rect. Running along its edge doesn't count. */
export function segCrossesRect(a: Point, b: Point, r: Rect): boolean {
  return Math.max(a.x, b.x) > r.x && Math.min(a.x, b.x) < r.x + r.w
    && Math.max(a.y, b.y) > r.y && Math.min(a.y, b.y) < r.y + r.h;
}

const same = (a: Point, b: Point) => Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6;
/** Heading of a horizontal or vertical segment. */
const headingOf = (a: Point, b: Point) => (Math.abs(b.x - a.x) > Math.abs(b.y - a.y) ? (b.x > a.x ? 0 : 2) : (b.y > a.y ? 1 : 3));

export interface WireEnd {
  pin: Point;
  /** The part the wire has to leave, or null on a breadboard or at the mouse. */
  rect: Rect | null;
}

export interface Route {
  points: Point[];
  /** For each segment, how many bends come before it. */
  bendsBefore: number[];
}

const isFlat = (a: Point, b: Point) => Math.abs(a.y - b.y) < 1e-6;

/** A stretch of wire: its y if it is horizontal or its x if it is vertical, and where it starts and ends. */
interface Run { line: number; low: number; high: number }

/** The lines that wires already run along. */
export class WireLines {
  /** Runs by direction, then by line in bands of `SAME_LINE`, so that finding the ones nearby is quick. */
  private readonly flat = new Map<number, Run[]>();
  private readonly upright = new Map<number, Run[]>();

  add(points: Point[]): void {
    for (let i = 1; i < points.length; i++) {
      const { bands, run } = this.runOf(points[i - 1], points[i]);
      const band = Math.floor(run.line / SAME_LINE);
      const runs = bands.get(band);
      if (runs) runs.push(run);
      else bands.set(band, [run]);
    }
  }

  /** How far a path runs along these wires. Only crossing them doesn't count. */
  shared(points: Point[]): number {
    let sum = 0;
    this.eachShared(points, (_flat, _run, length) => { sum += length; });
    return sum;
  }

  /** Calls back for each wire run that a path shares a line with. */
  eachShared(points: Point[], found: (flat: boolean, run: Run, length: number) => void): void {
    for (let i = 1; i < points.length; i++) {
      const { bands, run } = this.runOf(points[i - 1], points[i]);
      const band = Math.floor(run.line / SAME_LINE);
      for (let n = band - 1; n <= band + 1; n++) {
        for (const other of bands.get(n) ?? []) {
          const length = Math.min(run.high, other.high) - Math.max(run.low, other.low);
          if (length > 0 && Math.abs(run.line - other.line) < SAME_LINE) found(bands === this.flat, other, length);
        }
      }
    }
  }

  private runOf(a: Point, b: Point): { bands: Map<number, Run[]>; run: Run } {
    return isFlat(a, b)
      ? { bands: this.flat, run: { line: a.y, low: Math.min(a.x, b.x), high: Math.max(a.x, b.x) } }
      : { bands: this.upright, run: { line: a.x, low: Math.min(a.y, b.y), high: Math.max(a.y, b.y) } };
  }
}

/** Runs for a search to stay beside. */
interface Beside { flat: Run[]; upright: Run[] }

/**
 * Route a wire in horizontal and vertical segments through its bends, around
 * the parts and beside the wires that are already there. The obstacles include
 * the parts at its own ends.
 */
export function routeWire(
  from: WireEnd, to: WireEnd, bends: Point[], obstacles: Rect[], wires = new WireLines(), searches = { left: 1 }
): Route {
  const out = from.rect ? exitHeading(from.pin, from.rect) : null;
  const back = to.rect ? exitHeading(to.pin, to.rect) : null;
  const first = from.rect && out !== null ? exitPoint(from.pin, from.rect, out, bends[0]) : from.pin;
  const last = to.rect && back !== null ? exitPoint(to.pin, to.rect, back, bends[bends.length - 1]) : to.pin;
  const padded = obstacles.map((r) => ({ x: r.x - WIRE_PAD, y: r.y - WIRE_PAD, w: r.w + WIRE_PAD * 2, h: r.h + WIRE_PAD * 2 }));
  const stops = [first, ...bends, last];
  const finish = (between: Point[]) => moveOffWires(tidy([from.pin, ...between, to.pin], bends), bends, padded, wires);

  const route = finish((bends.length === 0 && directRoute(first, out, last, back, padded)) || searchRoute(stops, out, back, padded));
  // The way out of a pin is fixed, so sharing that much with another wire is as good as it gets.
  const shared = wires.shared(route.points);
  if (shared <= EXIT_DIST || searches.left === 0) return route;
  searches.left--;
  const inTheWay: { flat: boolean; run: Run; length: number }[] = [];
  wires.eachShared(route.points, (flat, run, length) => inTheWay.push({ flat, run, length }));
  const most = inTheWay.sort((a, b) => b.length - a.length).slice(0, MAX_IN_SEARCH);
  const runs = (flat: boolean) => most.filter((m) => m.flat === flat).map((m) => m.run);
  const around = finish(searchRoute(stops, out, back, padded, { flat: runs(true), upright: runs(false) }));
  return wires.shared(around.points) < shared ? around : route;
}

/** Slide the stretches of a route that lie on other wires sideways to a free line. Pins and bends stay where they are. */
function moveOffWires(route: Route, bends: Point[], obstacles: Rect[], wires: WireLines): Route {
  const points = [...route.points];
  const fixed = (p: Point) => bends.some((b) => same(b, p));
  const crossings = (path: Point[]) => path.reduce((n, p, i) => (i === 0 ? 0 : n + obstacles.filter((r) => segCrossesRect(path[i - 1], p, r)).length), 0);
  for (let i = 1; i < points.length - 2; i++) {
    const [before, a, b, after] = points.slice(i - 1, i + 3);
    if (fixed(a) || fixed(b) || wires.shared([a, b]) === 0) continue;
    const across = isFlat(a, b) ? 'y' : 'x';
    const crossed = crossings([before, a, b, after]);
    let least = wires.shared([before, a, b, after]);
    for (let lane = 1; lane <= LANES && least > 0; lane++) {
      for (const by of [lane * WIRE_GAP, -lane * WIRE_GAP]) {
        const moved = [before, { ...a, [across]: a[across] + by }, { ...b, [across]: b[across] + by }, after];
        // The stretches on either side must not turn around or disappear.
        if ((a[across] - before[across]) * (moved[1][across] - before[across]) <= 0) continue;
        if ((b[across] - after[across]) * (moved[2][across] - after[across]) <= 0) continue;
        const shared = wires.shared(moved);
        if (shared >= least || crossings(moved) > crossed) continue;
        least = shared;
        [, points[i], points[i + 1]] = moved;
      }
    }
  }
  return { ...route, points };
}

export interface WireToRoute { from: WireEnd; to: WireEnd; bends: Point[] }

/** Route wires so that they don't lie on top of each other. Those with bends keep to them, so they go first. */
export function routeWires(wires: WireToRoute[], obstacles: Rect[]): Route[] {
  const routes = new Array<Route>(wires.length);
  const lines = new WireLines();
  const searches = { left: MAX_SEARCHES };
  const route = (i: number) => {
    const { from, to, bends } = wires[i];
    routes[i] = routeWire(from, to, bends, obstacles, lines, searches);
    lines.add(routes[i].points);
  };
  wires.forEach((w, i) => { if (w.bends.length > 0) route(i); });
  wires.forEach((w, i) => { if (w.bends.length === 0) route(i); });
  return routes;
}

/** The straight or L-shaped route with the fewest corners, if one is clear. */
function directRoute(a: Point, out: number | null, b: Point, back: number | null, obstacles: Rect[]): Point[] | null {
  let best: Point[] | null = null;
  let fewest = Infinity;
  for (const corner of [{ x: b.x, y: a.y }, { x: a.x, y: b.y }]) {
    const points = [a, corner, b].filter((p, i, all) => i === 0 || !same(p, all[i - 1]));
    const headings = points.slice(1).map((p, i) => headingOf(points[i], p));
    if (headings.length > 0) {
      if (out !== null && headings[0] === opposite(out)) continue;
      if (back !== null && headings[headings.length - 1] === back) continue;
    } else if (out !== null && back !== null && out === back) continue;
    if (points.some((p, i) => i > 0 && obstacles.some((r) => segCrossesRect(points[i - 1], p, r)))) continue;
    const turns = [...(out === null ? [] : [out]), ...headings, ...(back === null ? [] : [opposite(back)])];
    const corners = turns.filter((h, i) => i > 0 && h !== turns[i - 1]).length;
    if (corners < fewest) { best = points; fewest = corners; }
  }
  return best;
}

const sortedUnique = (values: number[]) => values.sort((a, b) => a - b).filter((v, i, all) => i === 0 || v - all[i - 1] > 1e-6);
const indexOf = (values: number[], v: number) => values.findIndex((x) => Math.abs(x - v) <= 1e-6);

/** A priority queue of numbers, lowest cost first. */
class Queue {
  private readonly items: number[] = [];
  private readonly costs: number[] = [];
  get size() { return this.items.length; }

  push(item: number, cost: number): void {
    let i = this.items.length;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.costs[parent] <= cost) break;
      this.items[i] = this.items[parent];
      this.costs[i] = this.costs[parent];
      i = parent;
    }
    this.items[i] = item;
    this.costs[i] = cost;
  }

  pop(): number {
    const top = this.items[0];
    const item = this.items.pop()!;
    const cost = this.costs.pop()!;
    const n = this.items.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        let child = 2 * i + 1;
        if (child >= n) break;
        if (child + 1 < n && this.costs[child + 1] < this.costs[child]) child++;
        if (this.costs[child] >= cost) break;
        this.items[i] = this.items[child];
        this.costs[i] = this.costs[child];
        i = child;
      }
      this.items[i] = item;
      this.costs[i] = cost;
    }
    return top;
  }
}

/**
 * The cheapest route through the stops in order, by A* on a grid of the lines
 * along the parts' edges, beside the other wires and through the stops. A
 * state is a grid point, the heading the wire arrived with and the number of
 * stops behind it.
 */
function searchRoute(stops: Point[], out: number | null, back: number | null, obstacles: Rect[], beside: Beside = { flat: [], upright: [] }): Point[] {
  // The lines beside each stop leave room to turn around.
  const xs = sortedUnique([
    ...stops.flatMap((s) => [s.x - EXIT_DIST, s.x, s.x + EXIT_DIST]), ...obstacles.flatMap((r) => [r.x, r.x + r.w]),
    ...beside.upright.flatMap((r) => [r.line - WIRE_GAP, r.line + WIRE_GAP]), ...beside.flat.flatMap((r) => [r.low - WIRE_GAP, r.high + WIRE_GAP]),
  ]);
  const ys = sortedUnique([
    ...stops.flatMap((s) => [s.y - EXIT_DIST, s.y, s.y + EXIT_DIST]), ...obstacles.flatMap((r) => [r.y, r.y + r.h]),
    ...beside.flat.flatMap((r) => [r.line - WIRE_GAP, r.line + WIRE_GAP]), ...beside.upright.flatMap((r) => [r.low - WIRE_GAP, r.high + WIRE_GAP]),
  ]);
  const nx = xs.length, nodes = nx * ys.length;

  // Grid steps through a part, to the right of and below each point. Part edges are grid lines, so a step is all in or all out.
  const partRight = new Uint8Array(nodes), partBelow = new Uint8Array(nodes);
  for (const r of obstacles) {
    const x0 = indexOf(xs, r.x), x1 = indexOf(xs, r.x + r.w), y0 = indexOf(ys, r.y), y1 = indexOf(ys, r.y + r.h);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (y > y0 && y < y1 && x < x1) partRight[y * nx + x] = 1;
        if (x > x0 && x < x1 && y < y1) partBelow[y * nx + x] = 1;
      }
    }
  }

  // Grid steps along another wire, in the same way.
  const wireRight = new Uint8Array(nodes), wireBelow = new Uint8Array(nodes);
  const mark = (runs: Run[], along: number[], across: number[], set: (n: number, i: number) => void) => {
    for (const { line, low, high } of runs) {
      for (let n = 0; n < across.length; n++) {
        if (Math.abs(across[n] - line) >= SAME_LINE) continue;
        for (let i = 0; i < along.length - 1; i++) if (along[i] < high && along[i + 1] > low) set(n, i);
      }
    }
  };
  mark(beside.flat, xs, ys, (y, x) => { wireRight[y * nx + x] = 1; });
  mark(beside.upright, ys, xs, (x, y) => { wireBelow[y * nx + x] = 1; });

  const stopNodes = stops.map((s) => indexOf(ys, s.y) * nx + indexOf(xs, s.x));
  /** Distance from each stop through the rest. */
  const rest = stops.map(() => 0);
  for (let i = stops.length - 2; i >= 0; i--) rest[i] = rest[i + 1] + Math.abs(stops[i].x - stops[i + 1].x) + Math.abs(stops[i].y - stops[i + 1].y);

  const layer = nodes * 4;
  const cost = new Float64Array(layer * stops.length).fill(Infinity);
  const cameFrom = new Int32Array(layer * stops.length).fill(-1);
  const queue = new Queue();
  /** Moves past any further stops at the same point. */
  const passed = (node: number, stop: number) => {
    let next = stop;
    while (next < stops.length && stopNodes[next] === node) next++;
    return next;
  };
  const visit = (node: number, heading: number, stop: number, g: number, previous: number) => {
    let next = passed(node, stop);
    // The last stop only counts if the wire can go on into the pin.
    if (next === stops.length && back !== null && heading === back) next--;
    if (next === stops.length) {
      const total = g + (back !== null && heading !== opposite(back) ? CORNER_COST : 0);
      if (total < goal.cost) { goal.cost = total; goal.node = node; goal.previous = previous; }
      queue.push(-1, total);
      return;
    }
    const state = next * layer + node * 4 + heading;
    if (g >= cost[state]) return;
    cost[state] = g;
    cameFrom[state] = previous;
    const target = stops[next];
    queue.push(state, g + Math.abs(xs[node % nx] - target.x) + Math.abs(ys[Math.floor(node / nx)] - target.y) + rest[next]);
  };
  const goal = { cost: Infinity, node: stopNodes[stops.length - 1], previous: -1 };

  for (const h of out === null ? [0, 1, 2, 3] : [out]) visit(stopNodes[0], h, 0, 0, -1);
  while (queue.size > 0) {
    const state = queue.pop();
    if (state === -1) break;
    const stop = Math.floor(state / layer);
    const heading = state % 4;
    const node = (state % layer - heading) / 4;
    const x = node % nx, y = Math.floor(node / nx);
    for (let h = 0; h < 4; h++) {
      if (h === opposite(heading)) continue;
      const toX = x + HEADINGS[h].dx, toY = y + HEADINGS[h].dy;
      if (toX < 0 || toY < 0 || toX >= nx || toY >= ys.length) continue;
      const length = Math.abs(xs[toX] - xs[x]) + Math.abs(ys[toY] - ys[y]);
      const corner = Math.min(y, toY) * nx + Math.min(x, toX);
      const crosses = h % 2 === 0 ? partRight[corner] : partBelow[corner];
      const follows = h % 2 === 0 ? wireRight[corner] : wireBelow[corner];
      const perPixel = crosses ? CROSSING_COST : follows ? OVERLAP_COST : 1;
      visit(toY * nx + toX, h, stop, cost[state] + length * perPixel + (h === heading ? 0 : CORNER_COST), state);
    }
  }

  const pointAt = (node: number) => ({ x: xs[node % nx], y: ys[Math.floor(node / nx)] });
  const points = [pointAt(goal.node)];
  for (let state = goal.previous; state !== -1; state = cameFrom[state]) points.push(pointAt(Math.floor((state % layer) / 4)));
  return points.reverse();
}

/** Drop repeated points and points along straight stretches, keeping the bends. */
function tidy(raw: Point[], bends: Point[]): Route {
  const points: Point[] = [];
  const bendsBefore: number[] = [];
  let passed = 0;
  /** Whether the last point is a bend. */
  let fixed = false;
  for (const p of raw) {
    const before = passed;
    while (passed < bends.length && same(p, bends[passed])) passed++;
    const last = points[points.length - 1];
    if (last && same(last, p)) { fixed ||= passed > before; continue; }
    const previous = points[points.length - 2];
    if (previous && !fixed && headingOf(previous, last) === headingOf(last, p)) points[points.length - 1] = p;
    else {
      if (last) bendsBefore.push(before);
      points.push(p);
    }
    fixed = passed > before;
  }
  return { points, bendsBefore };
}

/** The place on a route nearest to a point, and how many bends come before it. */
export function nearestOnRoute({ points, bendsBefore }: Route, p: Point): { point: Point; index: number } {
  let best = { point: points[0], index: 0 };
  let distance = Infinity;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const point = {
      x: Math.min(Math.max(p.x, Math.min(a.x, b.x)), Math.max(a.x, b.x)),
      y: Math.min(Math.max(p.y, Math.min(a.y, b.y)), Math.max(a.y, b.y)),
    };
    const d = Math.hypot(point.x - p.x, point.y - p.y);
    if (d < distance) { distance = d; best = { point, index: bendsBefore[i - 1] }; }
  }
  return best;
}

/** SVG path through the points, with rounded corners. */
export function buildPath(pts: Point[]): string {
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
