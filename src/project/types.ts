/**
 * The project model: the single source of truth for what is on the canvas and
 * in the editor. Everything that shows, saves, builds or simulates a project
 * reads it from the project store (src/project/projectStore.ts).
 */

export interface Part {
  id: string;
  /** Part type, e.g. "arduino-uno", "led". Behaviour comes from the type, never from the id. */
  type: string;
  /** Reference designator shown on the canvas, e.g. "R1". */
  label: string;
  x: number;
  y: number;
  rotation: number;
  /** Part settings such as a resistor's value in ohms. */
  attrs: Record<string, string>;
}

export interface Point {
  x: number;
  y: number;
}

export interface PinRef {
  partId: string;
  pin: string;
}

export interface Wire {
  id: string;
  from: PinRef;
  to: PinRef;
  color: string;
  /** Points on the canvas the wire goes through, in order. Left out when there are none. */
  bends?: Point[];
}

export interface SketchFile {
  id: string;
  name: string;
  content: string;
}

export interface Project {
  version: 1;
  name: string;
  parts: Part[];
  wires: Wire[];
  files: SketchFile[];
  mainFileId: string;
}

/** What one undo step restores. Batched agent turns include sketch files too. */
export interface CircuitSnapshot {
  parts: Part[];
  wires: Wire[];
  files?: SketchFile[];
  mainFileId?: string;
}
