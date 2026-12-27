import { describe, expect, it } from 'vitest';
import type { Part } from '../../project/types';
import { alignParts, distributeParts, partsInRect, rectBetween, type AlignEdge, type Positions } from './arrange';
import { drawnPartBounds } from './pins';
import { partSize } from './partVisuals';

const part = (id: string, type: string, x: number, y: number, rotation = 0): Part => ({ id, type, label: id, x, y, rotation, attrs: {} });
const apply = (parts: Part[], to: Positions) => parts.map((p) => ({ ...p, ...to.get(p.id) }));
const boxes = (parts: Part[]) => parts.map((p) => drawnPartBounds(p));

describe('selection box', () => {
  it('is the same whichever way it is dragged', () => {
    const box = { x: 10, y: 20, w: 30, h: 40 };
    const [l, r, t, b] = [10, 40, 20, 60];
    for (const [ax, ay, bx, by] of [[l, t, r, b], [r, b, l, t], [r, t, l, b], [l, b, r, t]]) {
      expect(rectBetween({ x: ax, y: ay }, { x: bx, y: by })).toEqual(box);
    }
  });

  it('picks parts it touches even partly, and no others', () => {
    const battery = part('b', 'battery', 100, 100);
    const { width, height } = partSize('battery');
    expect(partsInRect([battery], { x: 0, y: 0, w: 101, h: 101 })).toEqual(['b']);
    expect(partsInRect([battery], { x: 100 + width - 1, y: 100 + height - 1, w: 50, h: 50 })).toEqual(['b']);
    expect(partsInRect([battery], { x: 110, y: 110, w: 2, h: 2 })).toEqual(['b']);
    expect(partsInRect([battery], { x: 0, y: 0, w: 99, h: 400 })).toEqual([]);
    expect(partsInRect([battery], { x: 0, y: 100 + height + 1, w: 400, h: 50 })).toEqual([]);
  });

  it('uses the outline of a rotated part', () => {
    // Above the part while it lies flat, but inside it once it stands on end.
    const above = { x: 66, y: -40, w: 2, h: 2 };
    expect(partsInRect([part('r', 'resistor', 0, 0)], above)).toEqual([]);
    expect(partsInRect([part('r', 'resistor', 0, 0, 90)], above)).toEqual(['r']);
  });

  it('goes by the drawing, not the wider box a resistor is given', () => {
    const resistor = part('r', 'resistor', 0, 0);
    expect(partsInRect([resistor], { x: 50, y: 0, w: 5, h: 5 })).toEqual(['r']);
    expect(partsInRect([resistor], { x: 70, y: 0, w: 40, h: 20 })).toEqual([]);
  });
});

describe('alignment', () => {
  const parts = [part('u', 'arduino-uno', 0, 40), part('r', 'resistor', 330, 7, 90), part('b', 'battery', 60, 300)];
  const lines: Record<AlignEdge, (b: { x: number; y: number; w: number; h: number }) => number> = {
    left: (b) => b.x, center: (b) => b.x + b.w / 2, right: (b) => b.x + b.w,
    top: (b) => b.y, middle: (b) => b.y + b.h / 2, bottom: (b) => b.y + b.h,
  };

  it.each(Object.keys(lines) as AlignEdge[])('lines different sizes up on the %s of their outer box', (edge) => {
    const before = boxes(parts);
    const x = Math.min(...before.map((b) => b.x)), y = Math.min(...before.map((b) => b.y));
    const outer = { x, y, w: Math.max(...before.map((b) => b.x + b.w)) - x, h: Math.max(...before.map((b) => b.y + b.h)) - y };
    const moved = apply(parts, alignParts(parts, edge));
    for (const b of boxes(moved)) expect(lines[edge](b)).toBeCloseTo(lines[edge](outer), 6);
    // The other direction stays as it was.
    const across = ['left', 'center', 'right'].includes(edge) ? 'y' : 'x';
    expect(moved.map((p) => p[across])).toEqual(parts.map((p) => p[across]));
  });
});

describe('distribution', () => {
  const gaps = (parts: Part[], at: 'x' | 'y', size: 'w' | 'h') => {
    const b = boxes(parts).sort((p, q) => p[at] - q[at]);
    return b.slice(1).map((box, i) => box[at] - b[i][at] - b[i][size]);
  };

  it.each([['horizontal', 'x', 'w'], ['vertical', 'y', 'h']] as const)('makes %s gaps equal and keeps the outer parts', (axis, at, size) => {
    const parts = [part('c', 'battery', 700, 900), part('a', 'resistor', 0, 0), part('d', 'led', 130, 150), part('b', 'resistor', 300, 420, 90)];
    const moved = apply(parts, distributeParts(parts, axis));
    const g = gaps(moved, at, size);
    for (const gap of g) expect(gap).toBeCloseTo(g[0], 6);
    expect(moved.slice(0, 2)).toEqual(parts.slice(0, 2));
  });

  it('spreads parts evenly even when they overlap', () => {
    const parts = [part('a', 'battery', 0, 0), part('b', 'battery', 5, 0), part('c', 'battery', 40, 0)];
    expect(apply(parts, distributeParts(parts, 'horizontal')).map((p) => p.x)).toEqual([0, 20, 40]);
  });

  it('leaves fewer than three parts alone', () => {
    expect(distributeParts([part('a', 'led', 0, 0), part('b', 'led', 90, 0)], 'horizontal').size).toBe(0);
  });
});
