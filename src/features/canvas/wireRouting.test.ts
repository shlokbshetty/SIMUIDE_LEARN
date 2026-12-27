import { describe, expect, it } from 'vitest';
import type { Part, Point } from '../../project/types';
import { drawnPartBounds, generateBreadboardPins } from './pins';
import { snapBend } from './useBendDrag';
import { findWireColor, WIRE_COLORS, wireOutline } from './wireColors';
import { nearestOnRoute, routeWire, routeWires, segCrossesRect, WireLines, type Rect, type Route } from './wireRouting';

const at = (x: number, y: number) => ({ pin: { x, y }, rect: null });
const segments = ({ points }: Route) => points.slice(1).map((b, i) => [points[i], b] as const);
const expectStraight = (route: Route) => {
  for (const [a, b] of segments(route)) expect(a.x === b.x || a.y === b.y, JSON.stringify(route.points)).toBe(true);
  expect(route.bendsBefore).toHaveLength(route.points.length - 1);
};
const crosses = (route: Route, r: Rect) => segments(route).some(([a, b]) => segCrossesRect(a, b, r));
/** How far two wires run along the same line. */
const shared = (a: Pick<Route, 'points'>, b: Pick<Route, 'points'>) => {
  const lines = new WireLines();
  lines.add(a.points);
  return lines.shared(b.points);
};
/** Whether any segment goes back over the one before it. */
const doublesBack = (route: Route) => segments(route).some(([a, b], i, all) => {
  if (i === 0) return false;
  const [p] = all[i - 1];
  return (a.x - p.x) * (b.x - a.x) < 0 || (a.y - p.y) * (b.y - a.y) < 0;
});

describe('routeWire', () => {
  it('goes straight, or with one corner, when nothing is in the way', () => {
    expect(routeWire(at(0, 0), at(100, 0), [], []).points).toEqual([{ x: 0, y: 0 }, { x: 100, y: 0 }]);
    const route = routeWire(at(0, 0), at(100, 50), [], []);
    expectStraight(route);
    expect(route.points).toHaveLength(3);
  });

  it('goes around one part and around several', () => {
    const wall = { x: 100, y: -50, w: 40, h: 100 };
    const one = routeWire(at(0, 0), at(300, 0), [], [wall]);
    expectStraight(one);
    expect(crosses(one, wall)).toBe(false);

    // The way around the first part leads into the second.
    const walls = [wall, { x: 60, y: 50, w: 200, h: 40 }, { x: 160, y: -120, w: 40, h: 150 }];
    const several = routeWire(at(0, 0), at(300, 0), [], walls);
    expectStraight(several);
    for (const w of walls) expect(crosses(several, w)).toBe(false);
  });

  it('leaves a part across its nearest edge, past a part right beside it', () => {
    const own = { x: 0, y: 0, w: 100, h: 60 }, beside = { x: 110, y: 0, w: 60, h: 60 };
    const route = routeWire({ pin: { x: 50, y: 55 }, rect: own }, at(300, 30), [], [own, beside]);
    expectStraight(route);
    expect(route.points[1].x).toBe(50);
    expect(route.points[1].y).toBeGreaterThan(60);
    expect(crosses(route, beside)).toBe(false);
  });

  it('still reaches a boxed-in pin', () => {
    const box = [{ x: -40, y: -40, w: 80, h: 20 }, { x: -40, y: 20, w: 80, h: 20 }, { x: -40, y: -40, w: 20, h: 80 }, { x: 20, y: -40, w: 20, h: 80 }];
    const route = routeWire(at(0, 0), at(200, 0), [], box);
    expectStraight(route);
    expect(route.points[route.points.length - 1]).toEqual({ x: 200, y: 0 });
  });

  it('turns around when the target is behind the pin', () => {
    const own = { x: 0, y: 0, w: 40, h: 40 };
    const route = routeWire({ pin: { x: 40, y: 20 }, rect: own }, at(-100, 20), [], [own]);
    expectStraight(route);
    expect(crosses({ ...route, points: route.points.slice(1) }, own)).toBe(false);
    expect(doublesBack(route)).toBe(false);
  });

  it('goes through its bends in order without doubling back', () => {
    const own = { x: -20, y: -10, w: 20, h: 20 };
    const cases: Point[][] = [
      [{ x: 100, y: 50 }],
      [{ x: 100, y: 50 }, { x: 40, y: 120 }],
      [{ x: 100, y: 0 }, { x: 60, y: 0 }],
      [{ x: 50, y: 50 }, { x: 50, y: 50 }],
      [{ x: 200, y: 0 }],
    ];
    for (const bends of cases) {
      const route = routeWire({ pin: { x: 0, y: 0 }, rect: own }, at(200, 100), bends, [own]);
      expectStraight(route);
      expect(doublesBack(route), JSON.stringify(route.points)).toBe(false);
      const found = bends.map((b) => route.points.findIndex((p) => p.x === b.x && p.y === b.y));
      expect(found.every((n, i) => n > 0 && (i === 0 || n >= found[i - 1])), JSON.stringify(route.points)).toBe(true);
      expect(route.bendsBefore[0]).toBe(0);
      expect(route.bendsBefore[route.bendsBefore.length - 1]).toBe(bends.length);
    }
  });

  it('leaves a resistor along its lead', () => {
    const r: Part = { id: 'r', type: 'resistor', label: 'R1', x: 0, y: 0, rotation: 0, attrs: {} };
    const rect = drawnPartBounds(r);
    const route = routeWire({ pin: { x: 58.8, y: 5.65 }, rect }, at(200, 5.65), [], [rect]);
    expect(route.points).toEqual([{ x: 58.8, y: 5.65 }, { x: 200, y: 5.65 }]);
  });

  it('joins breadboard holes directly', () => {
    const pins = generateBreadboardPins(30);
    const hole = (name: string) => ({ pin: pins.find((p) => p.name === name)!, rect: null });
    expect(routeWire(hole('a1'), hole('a20'), [], []).points).toHaveLength(2);
    expect(routeWire(hole('b3'), hole('h9'), [], []).points).toHaveLength(3);
  });

  it('is fast enough to follow a drag', () => {
    const rects = Array.from({ length: 25 }, (_, i) => ({ x: (i % 5) * 200, y: Math.floor(i / 5) * 160, w: 120, h: 90 }));
    const pin = (i: number, side: number) => {
      const r = rects[i % 25];
      return { pin: { x: r.x + 20 + (i % 9) * 9, y: side ? r.y + r.h : r.y }, rect: r };
    };
    const wires = Array.from({ length: 60 }, (_, i) => ({ from: pin(i, i % 2), to: pin(i * 7 + 12, (i + 1) % 2), bends: [] }));
    const run = () => {
      const start = performance.now();
      routeWires(wires, rects);
      return performance.now() - start;
    };
    const times = Array.from({ length: 8 }, run);
    // The aim is 16 ms. CI machines are slower.
    expect(Math.min(...times)).toBeLessThan(120);
  });
});

describe('routeWires', () => {
  // The starter circuit: a resistor and an LED to the upper right of the Uno.
  const uno = { x: 100, y: 160, w: 280, h: 200 }, resistor = { x: 420, y: 100, w: 59, h: 11 }, led = { x: 580, y: 60, w: 40, h: 50 };
  const parts = [uno, resistor, led];
  const starter = [
    { from: { pin: { x: 215.5, y: 169 }, rect: uno }, to: { pin: { x: 420, y: 105.65 }, rect: resistor }, bends: [] as Point[] },
    { from: { pin: { x: 478.8, y: 105.65 }, rect: resistor }, to: { pin: { x: 605, y: 102 }, rect: led }, bends: [] as Point[] },
    { from: { pin: { x: 595, y: 102 }, rect: led }, to: { pin: { x: 206, y: 169 }, rect: uno }, bends: [] as Point[] },
  ];

  it('keeps wires off each other', () => {
    const alone = starter.map((w) => routeWire(w.from, w.to, w.bends, parts));
    expect(shared(alone[1], alone[2]), 'the case this is for').toBeGreaterThan(50);

    const routes = routeWires(starter, parts);
    for (const route of routes) {
      expectStraight(route);
      expect(doublesBack(route)).toBe(false);
    }
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) expect(shared(routes[i], routes[j]), `wires ${i} and ${j}`).toBe(0);
  });

  it('spreads out wires that take the same way', () => {
    const wires = Array.from({ length: 4 }, (_, i) => ({ from: at(i * 10, 0), to: at(300 + i * 10, 0), bends: [] }));
    const wall = { x: 100, y: -50, w: 40, h: 100 };
    const routes = routeWires(wires, [wall]);
    routes.forEach((a, i) => {
      expect(crosses(a, wall)).toBe(false);
      // At its pins a wire has no choice: they are on one line here.
      routes.slice(i + 1).forEach((b) => expect(shared(a, b)).toBeLessThanOrEqual(60));
    });
  });

  it('leaves wires with bends where they are, and returns routes in order', () => {
    const bends = [{ x: 150, y: 40 }];
    const wires = [{ from: at(0, 0), to: at(300, 40), bends: [] as Point[] }, { from: at(0, 40), to: at(300, 80), bends }];
    const routes = routeWires(wires, []);
    expect(routes[1]).toEqual(routeWire(wires[1].from, wires[1].to, bends, []));
    expect(routes[1].points).toContainEqual(bends[0]);
    expect(routes[0].points[0]).toEqual({ x: 0, y: 0 });
    expect(shared(routes[0], routes[1])).toBe(0);
  });

  it('would sooner share a line than go through a part', () => {
    // One gap, only wide enough for a single line.
    const walls = [{ x: 100, y: -200, w: 40, h: 190 }, { x: 100, y: 10, w: 40, h: 190 }];
    const routes = routeWires([{ from: at(0, 0), to: at(300, 0), bends: [] }, { from: at(0, 20), to: at(300, 20), bends: [] }], walls);
    for (const route of routes) for (const wall of walls) expect(crosses(route, wall)).toBe(false);
  });

  it('counts only what lies on one line', () => {
    const line = (x1: number, y1: number, x2: number, y2: number) => ({ points: [{ x: x1, y: y1 }, { x: x2, y: y2 }] });
    expect(shared(line(0, 0, 100, 0), line(60, 0, 200, 0))).toBe(40);
    expect(shared(line(0, 0, 100, 0), line(200, 3, 60, 3))).toBe(40);
    expect(shared(line(0, 4, 100, 4), line(0, 6, 100, 6)), 'in different bands').toBe(100);
    expect(shared(line(0, 0, 100, 0), line(0, 8, 100, 8))).toBe(0);
    expect(shared(line(0, 0, 100, 0), line(50, -50, 50, 50))).toBe(0);
    expect(shared(line(5, 0, 5, 30), line(5, 20, 5, 90))).toBe(10);
  });
});

describe('editing helpers', () => {
  it('finds where on the wire a new bend goes', () => {
    const route = routeWire(at(0, 0), at(200, 100), [{ x: 100, y: 50 }], []);
    expect(nearestOnRoute(route, { x: 0, y: 3 }).index).toBe(0);
    expect(nearestOnRoute(route, { x: 199, y: 99 }).index).toBe(1);
  });

  it('lines bends up with neighbours, then with the grid', () => {
    const neighbours = [{ x: 33.4, y: 0 }, { x: 200, y: 71.2 }];
    expect(snapBend({ x: 36, y: 68 }, neighbours, 20)).toEqual({ x: 33.4, y: 71.2 });
    expect(snapBend({ x: 92, y: 31 }, neighbours, 20)).toEqual({ x: 100, y: 40 });
  });
});

describe('wire colours', () => {
  it('has eight colours with their own keys, found by value or name', () => {
    expect(new Set(WIRE_COLORS.map((c) => c.key)).size).toBe(8);
    expect(findWireColor('#FF0000')?.name).toBe('Red');
    expect(findWireColor('blue')?.name).toBe('Blue');
    expect(findWireColor('#123456')).toBeUndefined();
  });

  it('outlines only wires that fade into the canvas', () => {
    expect(wireOutline('#000000', true)).not.toBeNull();
    expect(wireOutline('black', true)).not.toBeNull();
    expect(wireOutline('#000000', false)).toBeNull();
    expect(wireOutline('#ffffff', false)).not.toBeNull();
    expect(wireOutline('#ffffff', true)).toBeNull();
    expect(wireOutline('#2563eb', true)).toBeNull();
  });
});
