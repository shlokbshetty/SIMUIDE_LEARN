import { useCallback, useEffect, useState } from 'react';
import type React from 'react';
import type { Point, Wire } from '../../project/types';

/** Screen pixels the mouse moves before a press on a handle or part becomes a drag. */
export const DRAG_MIN_PX = 3;
/** How close to line up with a neighbouring bend or pin, in canvas units. */
const ALIGN_DIST = 6;

/** Line a bend up with its neighbours where it is close to them, and with the grid otherwise. */
export function snapBend(p: Point, neighbours: Point[], step: number): Point {
  const snap = (axis: 'x' | 'y') => {
    const near = neighbours.map((n) => n[axis]).sort((a, b) => Math.abs(a - p[axis]) - Math.abs(b - p[axis]))[0];
    return near !== undefined && Math.abs(near - p[axis]) <= ALIGN_DIST ? near : Math.round(p[axis] / step) * step;
  };
  return { x: snap('x'), y: snap('y') };
}

interface BendDrag {
  wireId: string;
  bends: Point[];
  index: number;
  neighbours: Point[];
  clientX: number;
  clientY: number;
  moved: boolean;
}

/** Drags a bend of a wire. The wire only changes when the mouse is let go, as one undo step. */
export function useBendDrag(
  toCanvas: (x: number, y: number) => Point,
  step: number,
  /** Gets the new bends, or null when nothing changed. */
  onEnd: (wireId: string, bends: Point[] | null) => void
) {
  const [drag, setDrag] = useState<BendDrag | null>(null);

  const start = useCallback((e: React.MouseEvent, wire: Wire, ends: [Point, Point], index: number, added?: Point) => {
    const bends = [...(wire.bends ?? [])];
    if (added) bends.splice(index, 0, added);
    const neighbours = [bends[index - 1] ?? ends[0], bends[index + 1] ?? ends[1]];
    setDrag({ wireId: wire.id, bends, index, neighbours, clientX: e.clientX, clientY: e.clientY, moved: false });
  }, []);

  // Follow the mouse on the window, so the drag survives leaving the canvas.
  useEffect(() => {
    if (!drag) return;
    const finish = () => {
      setDrag(null);
      onEnd(drag.wireId, drag.moved ? drag.bends : null);
    };
    const move = (e: MouseEvent) => {
      // The button was released outside the browser window.
      if (!(e.buttons & 1)) { finish(); return; }
      if (!drag.moved && Math.hypot(e.clientX - drag.clientX, e.clientY - drag.clientY) < DRAG_MIN_PX) return;
      const point = snapBend(toCanvas(e.clientX, e.clientY), drag.neighbours, step);
      setDrag({ ...drag, moved: true, bends: drag.bends.map((b, i) => (i === drag.index ? point : b)) });
    };
    const cancel = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setDrag(null);
      onEnd(drag.wireId, null);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', finish);
    window.addEventListener('keydown', cancel);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', finish);
      window.removeEventListener('keydown', cancel);
    };
  }, [drag, toCanvas, step, onEnd]);

  return { bendDrag: drag?.moved ? drag : null, isBending: drag !== null, startBend: start };
}
