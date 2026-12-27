import type { Shift } from '../../project/wires';
import type { Rect } from './wireRouting';

/** How many steps Shift + arrow moves. */
const FAST_STEPS = 5;
/** Space kept between a part and the canvas edge, in screen pixels. */
const VIEW_MARGIN = 24;

const DIRECTIONS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** How far a key moves the selection, or null if it isn't an arrow key. */
export function nudge(key: string, fast: boolean, step: number): Shift | null {
  const direction = DIRECTIONS[key];
  if (!direction) return null;
  const distance = fast ? step * FAST_STEPS : step;
  // `|| 0` turns -0 into 0.
  return { dx: direction[0] * distance || 0, dy: direction[1] * distance || 0 };
}

/** The smallest pan along one axis that shows a part; its start wins if it doesn't fit. */
function panAxis(pan: number, start: number, size: number, scale: number, view: number): number {
  const low = VIEW_MARGIN - start * scale;
  const high = view - VIEW_MARGIN - (start + size) * scale;
  return Math.max(low, Math.min(high, pan));
}

/** The pan that brings a part into view, or the same object if it already is. */
export function panToShow(
  rect: Rect, pan: { x: number; y: number }, scale: number, view: { width: number; height: number }
): { x: number; y: number } {
  const x = panAxis(pan.x, rect.x, rect.w, scale, view.width);
  const y = panAxis(pan.y, rect.y, rect.h, scale, view.height);
  return x === pan.x && y === pan.y ? pan : { x, y };
}

/** Whether a part's own control, such as a knob, has the key. Those live in the element's shadow tree. */
export const isPartControl = (e: KeyboardEvent) => e.composedPath()[0] !== e.target;

/** Whether a dialog covers the canvas, so its shortcuts must not act. */
export const isDialogOpen = () => document.querySelector('dialog[open]') !== null;

export const CANVAS_ID = 'circuit-canvas-container';

/** Puts focus on the canvas if what had it is gone, for example after deleting a part. */
export function keepFocusOnCanvas(): void {
  requestAnimationFrame(() => {
    if (document.activeElement === document.body) document.getElementById(CANVAS_ID)?.focus({ preventScroll: true });
  });
}
