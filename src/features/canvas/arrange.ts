import type { Part } from '../../project/types';
import { drawnPartBounds } from './pins';
import type { Rect } from './wireRouting';

interface Point { x: number; y: number }

/** New top-left positions by part id. */
export type Positions = Map<string, Point>;

export type AlignEdge = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
export type Axis = 'horizontal' | 'vertical';

/** Menu and selection bar actions, by the label they share. */
export const ALIGN_ACTIONS: Record<string, AlignEdge> = {
  'Align Left': 'left',
  'Align Center': 'center',
  'Align Right': 'right',
  'Align Top': 'top',
  'Align Middle': 'middle',
  'Align Bottom': 'bottom',
};
export const DISTRIBUTE_ACTIONS: Record<string, Axis> = {
  'Distribute Horizontally': 'horizontal',
  'Distribute Vertically': 'vertical',
};

/** The box between two corners, whichever way it was dragged. */
export function rectBetween(a: Point, b: Point): Rect {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

/** Ids of the parts that a box touches, even partly. */
export function partsInRect(parts: Part[], rect: Rect): string[] {
  return parts.filter((p) => {
    const b = drawnPartBounds(p);
    return b.x <= rect.x + rect.w && b.x + b.w >= rect.x && b.y <= rect.y + rect.h && b.y + b.h >= rect.y;
  }).map((p) => p.id);
}

/** Line parts up on one edge or center line of the box around them all. */
export function alignParts(parts: Part[], edge: AlignEdge): Positions {
  const boxes = parts.map((p) => drawnPartBounds(p));
  const left = Math.min(...boxes.map((b) => b.x)), right = Math.max(...boxes.map((b) => b.x + b.w));
  const top = Math.min(...boxes.map((b) => b.y)), bottom = Math.max(...boxes.map((b) => b.y + b.h));
  return new Map(parts.map((p, i) => {
    const b = boxes[i];
    let dx = 0, dy = 0;
    switch (edge) {
      case 'left': dx = left - b.x; break;
      case 'center': dx = (left + right - b.w) / 2 - b.x; break;
      case 'right': dx = right - b.w - b.x; break;
      case 'top': dy = top - b.y; break;
      case 'middle': dy = (top + bottom - b.h) / 2 - b.y; break;
      case 'bottom': dy = bottom - b.h - b.y; break;
    }
    return [p.id, { x: p.x + dx, y: p.y + dy }];
  }));
}

/** Make the gaps between parts equal. The first and last part stay where they are. */
export function distributeParts(parts: Part[], axis: Axis): Positions {
  if (parts.length < 3) return new Map();
  const items = parts.map((part) => {
    const b = drawnPartBounds(part);
    return axis === 'horizontal' ? { part, start: b.x, size: b.w } : { part, start: b.y, size: b.h };
  }).sort((a, b) => a.start + a.size / 2 - (b.start + b.size / 2));
  const first = items[0], last = items[items.length - 1], middle = items.slice(1, -1);
  const room = last.start - (first.start + first.size) - middle.reduce((sum, i) => sum + i.size, 0);
  const gap = room / (items.length - 1);
  const positions: Positions = new Map();
  let next = first.start + first.size + gap;
  for (const { part, start, size } of middle) {
    const d = next - start;
    positions.set(part.id, axis === 'horizontal' ? { x: part.x + d, y: part.y } : { x: part.x, y: part.y + d });
    next += size + gap;
  }
  return positions;
}
