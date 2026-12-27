import { describe, expect, it } from 'vitest';
import { nudge, panToShow } from './keyboard';

describe('nudge', () => {
  it('moves one step, or five with Shift', () => {
    expect(nudge('ArrowRight', false, 20)).toEqual({ dx: 20, dy: 0 });
    expect(nudge('ArrowUp', false, 1)).toEqual({ dx: 0, dy: -1 });
    expect(nudge('ArrowLeft', true, 20)).toEqual({ dx: -100, dy: 0 });
    expect(nudge('ArrowDown', true, 1)).toEqual({ dx: 0, dy: 5 });
  });

  it('ignores other keys', () => {
    expect(nudge('Enter', false, 20)).toBeNull();
  });
});

describe('panToShow', () => {
  const view = { width: 800, height: 600 };
  const at = (x: number, y: number, w = 100, h = 50) => ({ x, y, w, h });

  it('leaves the view alone when the part is visible', () => {
    const pan = { x: 40, y: 40 };
    expect(panToShow(at(100, 100), pan, 1, view)).toBe(pan);
  });

  it('pans just far enough, whatever the zoom', () => {
    expect(panToShow(at(1000, 100), { x: 0, y: 0 }, 1, view)).toEqual({ x: 800 - 24 - 1100, y: 0 });
    expect(panToShow(at(-200, -100), { x: 0, y: 0 }, 2, view)).toEqual({ x: 424, y: 224 });
  });

  it('shows the top left of a part that does not fit', () => {
    expect(panToShow(at(0, 0, 2000, 50), { x: -500, y: 30 }, 1, view)).toEqual({ x: 24, y: 30 });
  });
});
