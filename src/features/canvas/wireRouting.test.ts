import { describe, expect, it } from 'vitest';
import type { Part, Point } from '../../project/types';
import { drawnPartBounds, generateBreadboardPins } from './pins';
import { snapBend } from './useBendDrag';
import { findWireColor, WIRE_COLORS, wireOutline } from './wireColors';
import { nearestOnRoute, routeWire, segCrossesRect, type Rect, type Route } from './wireRouting';

const at = (x: number, y: number) => ({ pin: { x, y }, rect: null });
const segments = ({ points }: Route) => points.slice(1).map((b, i) => [points[i], b] as const);
const expectStraight = (route: Route) => {
  for (const [a, b] of segments(route)) expect(a.x === b.x || a.y === b.y, JSON.stringify(route.points)).toBe(true);
  expect(route.bendsBefore).toHaveLength(route.points.length - 1);
};
const crosses = (route: Route, r: Rect) => segments(route).some(([a, b]) => segCrossesRect(a, b, r));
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
    const run = () => {
      const start = performance.now();
      for (let i = 0; i < 60; i++) routeWire(pin(i, i % 2), pin(i * 7 + 12, (i + 1) % 2), [], rects);
      return performance.now() - start;
    };
    const times = Array.from({ length: 8 }, run);
    // The aim is 16 ms. CI machines are slower.
    expect(Math.min(...times)).toBeLessThan(120);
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
