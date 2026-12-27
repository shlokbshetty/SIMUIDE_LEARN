import type { Part } from '../../project/types';
import type { Shift } from '../../project/wires';
import { partsInRect } from './arrange';
import { drawnSize } from './partVisuals';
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

/** Space kept around a part that is placed without a mouse. */
const PLACE_GAP = 20;
/** How far from the middle a free spot is looked for, in gaps. */
const PLACE_REACH = 40;

/** Where a new part fits without touching another, as near to a point as possible. */
export function freeSpot(type: string, parts: Part[], middle: { x: number; y: number }, step: number): { x: number; y: number } {
  const { width, height } = drawnSize(type);
  const snap = (n: number) => Math.round(n / step) * step;
  const start = { x: snap(middle.x - width / 2), y: snap(middle.y - height / 2) };
  const isFree = ({ x, y }: { x: number; y: number }) =>
    partsInRect(parts, { x: x - PLACE_GAP, y: y - PLACE_GAP, w: width + PLACE_GAP * 2, h: height + PLACE_GAP * 2 }).length === 0;
  // Rings around the start, the nearest first.
  for (let ring = 0; ring <= PLACE_REACH; ring++) {
    const found: { x: number; y: number }[] = [];
    for (let i = -ring; i <= ring; i++) {
      for (const [dx, dy] of [[i, -ring], [i, ring], [-ring, i], [ring, i]]) {
        const spot = { x: start.x + snap(dx * PLACE_GAP), y: start.y + snap(dy * PLACE_GAP) };
        if (isFree(spot)) found.push(spot);
      }
    }
    const distance = (p: { x: number; y: number }) => Math.hypot(p.x - start.x, p.y - start.y);
    if (found.length > 0) return found.sort((a, b) => distance(a) - distance(b))[0];
  }
  return start;
}

const PLACE_PART_EVENT = 'simuide-place-part';

/** Ask the canvas to place a part where there is room, for people who don't use a mouse. */
export const requestPlace = (type: string) => window.dispatchEvent(new CustomEvent(PLACE_PART_EVENT, { detail: type }));

/** Calls back with the part type of each request. Returns how to stop. */
export function onPlaceRequest(place: (type: string) => void): () => void {
  const listener = (e: Event) => place((e as CustomEvent<string>).detail);
  window.addEventListener(PLACE_PART_EVENT, listener);
  return () => window.removeEventListener(PLACE_PART_EVENT, listener);
}

/** Whether a part's own control, such as a knob, has the key. Those live in the element's shadow tree. */
export const isPartControl = (e: KeyboardEvent) => e.composedPath()[0] !== e.target;

/** Whether a dialog covers the canvas, so its shortcuts must not act. */
export const isDialogOpen = () => document.querySelector('dialog[open]') !== null;

export const CANVAS_ID = 'circuit-canvas-container';

/** Goes past the parts list, to the first part or to an empty canvas. */
export function focusCircuit(): void {
  const canvas = document.getElementById(CANVAS_ID);
  (canvas?.querySelector<SVGElement>('[data-part-id]') ?? canvas)?.focus();
}

/** Puts focus on the canvas if what had it is gone, for example after deleting a part. */
export function keepFocusOnCanvas(): void {
  requestAnimationFrame(() => {
    if (document.activeElement === document.body) document.getElementById(CANVAS_ID)?.focus({ preventScroll: true });
  });
}
