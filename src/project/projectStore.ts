import { create } from 'zustand';
import type { CircuitSnapshot, Part, PinRef, Point, Project, SketchFile, Wire } from './types';
import { newId } from './ids';
import { nextLabel } from './labels';
import { shiftBends, withBends, type Shift } from './wires';
import { emptyProject, starterProject } from './starter';

const MAX_HISTORY = 100;
/** Positions closer than this are the same: rotated bounds carry rounding errors. */
const SAME_POSITION = 1e-6;
/** How far a copy lands from its original. */
const COPY_OFFSET = 40;

export interface Clipboard {
  parts: Part[];
  wires: Wire[];
}

/** The cloud copy this project was last saved to or opened from. */
export interface CloudLink {
  id: string;
  name: string;
}

/** Changes to one part's own properties. */
export interface PartEdit {
  label?: string;
  rotation?: number;
  attrs?: Record<string, string>;
}

export interface ProjectState extends Project {
  /** Not part of the project file: a file opened from disk has no cloud copy. */
  cloud: CloudLink | null;
  /** Selected part ids. UI state: not saved and not part of undo history. */
  selectedIds: string[];
  /** The selected wire. Parts and a wire are never selected together. */
  selectedWireId: string | null;
  past: CircuitSnapshot[];
  future: CircuitSnapshot[];
  clipboard: Clipboard | null;
  /** Goes up each time another circuit takes the place of this one, unlike when it is edited. Not saved. */
  replaced: number;

  // Parts and wires (each call is one undo step)
  addPart: (type: string, x: number, y: number, attrs?: Record<string, string>) => Part;
  /** Moves in a row that share a `gesture`, such as arrow key presses, are one undo step. */
  moveParts: (ids: string[], dx: number, dy: number, gesture?: string) => void;
  /** Put parts at new positions, by part id. */
  placeParts: (positions: ReadonlyMap<string, { x: number; y: number }>) => void;
  /** Edits in a row that share a `gesture`, such as one slider drag, are one undo step. */
  editPart: (id: string, edit: PartEdit, gesture?: string) => void;
  rotatePart: (id: string, degrees?: number) => void;
  rotateParts: (ids: string[], degrees?: number) => void;
  removeParts: (ids: string[]) => void;
  addWire: (from: PinRef, to: PinRef, color: string, bends?: Point[]) => Wire | null;
  editWire: (id: string, edit: { color?: string; bends?: Point[] }) => void;
  removeWires: (ids: string[]) => void;
  applyCircuitSnapshot: (parts: Part[], wires: Wire[]) => void;
  /** Like `applyCircuitSnapshot`, for a circuit that has nothing to do with the current one, such as a template. */
  replaceCircuit: (parts: Part[], wires: Wire[]) => void;
  clearCircuit: () => void;

  // Selection and clipboard
  select: (ids: string[]) => void;
  selectWire: (id: string | null) => void;
  /** Add a part to the selection, or take it out. */
  toggleSelect: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  copySelection: () => number;
  cutSelection: () => number;
  paste: (offset?: number) => number;
  /** Copy the selected parts in place, leaving the clipboard alone. */
  duplicateSelection: () => number;

  // Sketch files
  addFile: (name: string, content?: string) => SketchFile;
  renameFile: (id: string, name: string) => void;
  deleteFile: (id: string) => void;
  setFileContent: (id: string, content: string) => void;

  // History and whole-project operations
  beginBatch: () => void;
  commitBatch: () => void;
  abortBatch: () => void;
  undo: () => boolean;
  redo: () => boolean;
  loadProject: (project: Project) => void;
  newProject: () => void;
  setName: (name: string) => void;
  setCloud: (cloud: CloudLink | null) => void;
  getProject: () => Project;
}

function snapshot(s: CircuitSnapshot, includeFiles = false): CircuitSnapshot {
  return includeFiles && s.files
    ? { parts: s.parts, wires: s.wires, files: s.files, mainFileId: s.mainFileId }
    : { parts: s.parts, wires: s.wires };
}

function projectFields(p: Project) {
  return {
    version: 1 as const, name: p.name, parts: p.parts, wires: p.wires, files: p.files, mainFileId: p.mainFileId,
  };
}

export const useProjectStore = create<ProjectState>((set, get) => {
  /** The selected wire's id while the wire exists. */
  const keepWire = (id: string | null, wires: Wire[]) => (wires.some((w) => w.id === id) ? id : null);

  /** The wires after parts moved, by part id. */
  const wiresAfterMove = (moved: ReadonlyMap<string, Shift>): Wire[] => {
    const still = { dx: 0, dy: 0 };
    const { wires } = get();
    const next = wires.map((w) => shiftBends(w, moved.get(w.from.partId) ?? still, moved.get(w.to.partId) ?? still));
    return next.some((w, i) => w !== wires[i]) ? next : wires;
  };

  /** Snapshot taken when an atomic multi-tool batch begins (e.g. one Pico turn). */
  let activeBatch: CircuitSnapshot | null = null;

  /** Apply a circuit change as one undo step (or defer history push during an active batch). */
  const commit = (next: Partial<CircuitSnapshot>, extra: Partial<ProjectState> = {}) => {
    const s = get();
    set({
      ...next,
      selectedWireId: keepWire(s.selectedWireId, next.wires ?? s.wires),
      ...(extra.selectedIds?.length ? { selectedWireId: null } : {}),
      ...extra,
      ...(activeBatch ? {} : {
        past: [...s.past, snapshot(s)].slice(-MAX_HISTORY),
        future: [],
      }),
    });
  };

  /** The circuit the last edit with a gesture left behind. */
  let lastEdit: (CircuitSnapshot & { gesture: string }) | null = null;

  /** Like `commit`, but edits in a row that share a gesture are one undo step. */
  const commitGesture = (next: Partial<CircuitSnapshot>, gesture?: string) => {
    const s = get();
    // Any other change to the circuit, including undo, replaces these arrays and ends the gesture.
    const continues = gesture !== undefined && lastEdit?.gesture === gesture && lastEdit.parts === s.parts && lastEdit.wires === s.wires;
    if (continues) set({ ...next, future: [] });
    else commit(next);
    lastEdit = gesture === undefined ? null : { gesture, ...snapshot(get()) };
  };

  /** Add copies of parts and the wires between them as one undo step, and select them. */
  const addCopies = ({ parts, wires }: Clipboard, offset: number): Clipboard => {
    const s = get();
    const idMap = new Map<string, string>();
    const placed: Part[] = [...s.parts];
    const newParts = parts.map((p) => {
      const id = newId();
      idMap.set(p.id, id);
      const part = { ...p, id, label: nextLabel(p.type, placed), x: p.x + offset, y: p.y + offset };
      placed.push(part);
      return part;
    });
    const shift = { dx: offset, dy: offset };
    const newWires = wires.map((w) => ({
      ...shiftBends(w, shift, shift),
      id: newId(),
      from: { ...w.from, partId: idMap.get(w.from.partId)! },
      to: { ...w.to, partId: idMap.get(w.to.partId)! },
    }));
    commit({ parts: placed, wires: [...s.wires, ...newWires] }, { selectedIds: newParts.map((p) => p.id) });
    return { parts: newParts, wires: newWires };
  };

  /** The selected parts and the wires between them. */
  const selection = (): Clipboard => {
    const s = get();
    const ids = new Set(s.selectedIds);
    return {
      parts: s.parts.filter((p) => ids.has(p.id)),
      wires: s.wires.filter((w) => ids.has(w.from.partId) && ids.has(w.to.partId)),
    };
  };

  const sameEnd = (a: PinRef, b: PinRef) => a.partId === b.partId && a.pin === b.pin;

  return {
    ...projectFields(starterProject()),
    cloud: null,
    selectedIds: [],
    selectedWireId: null,
    past: [],
    future: [],
    clipboard: null,
    replaced: 0,

    addPart: (type, x, y, attrs = {}) => {
      const s = get();
      const part: Part = { id: newId(), type, label: nextLabel(type, s.parts), x, y, rotation: 0, attrs };
      commit({ parts: [...s.parts, part] }, { selectedIds: [part.id] });
      return part;
    },

    moveParts: (ids, dx, dy, gesture) => {
      if (ids.length === 0 || (dx === 0 && dy === 0)) return;
      const move = new Set(ids);
      const s = get();
      commitGesture({
        parts: s.parts.map((p) => (move.has(p.id) ? { ...p, x: p.x + dx, y: p.y + dy } : p)),
        wires: wiresAfterMove(new Map(ids.map((id) => [id, { dx, dy }]))),
      }, gesture);
    },

    placeParts: (positions) => {
      const moved = new Map<string, Shift>();
      const parts = get().parts.map((p) => {
        const to = positions.get(p.id);
        if (!to || (Math.abs(to.x - p.x) < SAME_POSITION && Math.abs(to.y - p.y) < SAME_POSITION)) return p;
        moved.set(p.id, { dx: to.x - p.x, dy: to.y - p.y });
        return { ...p, x: to.x, y: to.y };
      });
      if (moved.size > 0) commit({ parts, wires: wiresAfterMove(moved) });
    },

    editPart: (id, { label, rotation, attrs = {} }, gesture) => {
      const s = get();
      const part = s.parts.find((p) => p.id === id);
      if (!part) return;
      const next: Part = { ...part, label: label ?? part.label, rotation: rotation ?? part.rotation, attrs: { ...part.attrs, ...attrs } };
      const same = next.label === part.label && next.rotation === part.rotation
        && Object.entries(attrs).every(([k, v]) => part.attrs[k] === v);
      if (same) return;
      commitGesture({ parts: s.parts.map((p) => (p === part ? next : p)) }, gesture);
    },

    rotatePart: (id, degrees = 90) => {
      const s = get();
      commit({
        parts: s.parts.map((p) =>
          p.id === id ? { ...p, rotation: (((p.rotation + degrees) % 360) + 360) % 360 } : p
        ),
      });
    },

    rotateParts: (ids, degrees = 90) => {
      if (ids.length === 0) return;
      const rot = new Set(ids);
      const s = get();
      commit({
        parts: s.parts.map((p) =>
          rot.has(p.id) ? { ...p, rotation: (((p.rotation + degrees) % 360) + 360) % 360 } : p
        ),
      });
    },

    removeParts: (ids) => {
      if (ids.length === 0) return;
      const gone = new Set(ids);
      const s = get();
      commit(
        {
          parts: s.parts.filter((p) => !gone.has(p.id)),
          // A part's wires go with it.
          wires: s.wires.filter((w) => !gone.has(w.from.partId) && !gone.has(w.to.partId)),
        },
        { selectedIds: s.selectedIds.filter((id) => !gone.has(id)) }
      );
    },

    addWire: (from, to, color, bends = []) => {
      const s = get();
      if (sameEnd(from, to)) return null;
      const exists = s.wires.some((w) => (sameEnd(w.from, from) && sameEnd(w.to, to)) || (sameEnd(w.from, to) && sameEnd(w.to, from)));
      if (exists) return null;
      const wire = withBends({ id: newId(), from, to, color }, bends);
      commit({ wires: [...s.wires, wire] });
      return wire;
    },

    editWire: (id, { color, bends }) => {
      const { wires } = get();
      const wire = wires.find((w) => w.id === id);
      if (!wire) return;
      const next = withBends({ ...wire, color: color ?? wire.color }, bends ?? wire.bends ?? []);
      if (next.color === wire.color && JSON.stringify(next.bends) === JSON.stringify(wire.bends)) return;
      commit({ wires: wires.map((w) => (w === wire ? next : w)) });
    },

    removeWires: (ids) => {
      if (!get().wires.some((w) => ids.includes(w.id))) return;
      const gone = new Set(ids);
      commit({ wires: get().wires.filter((w) => !gone.has(w.id)) });
    },

    applyCircuitSnapshot: (parts, wires) => commit({ parts, wires }, { selectedIds: [] }),

    replaceCircuit: (parts, wires) => commit({ parts, wires }, { selectedIds: [], replaced: get().replaced + 1 }),

    clearCircuit: () => commit({ parts: [], wires: [] }, { selectedIds: [] }),

    select: (ids) => set({ selectedIds: ids, selectedWireId: null }),
    selectWire: (id) => set({ selectedWireId: id, selectedIds: [] }),
    toggleSelect: (id) => {
      const sel = get().selectedIds;
      set({ selectedIds: sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id], selectedWireId: null });
    },
    selectAll: () => set({ selectedIds: get().parts.map((p) => p.id), selectedWireId: null }),
    clearSelection: () => set({ selectedIds: [], selectedWireId: null }),

    copySelection: () => {
      const copied = selection();
      if (copied.parts.length > 0) set({ clipboard: copied });
      return copied.parts.length;
    },

    cutSelection: () => {
      const n = get().copySelection();
      if (n > 0) get().removeParts(get().selectedIds);
      return n;
    },

    paste: (offset = COPY_OFFSET) => {
      const clip = get().clipboard;
      if (!clip || clip.parts.length === 0) return 0;
      // Paste again lands further along.
      set({ clipboard: addCopies(clip, offset) });
      return clip.parts.length;
    },

    duplicateSelection: () => {
      const selected = selection();
      if (selected.parts.length > 0) addCopies(selected, COPY_OFFSET);
      return selected.parts.length;
    },

    addFile: (name, content = `// ${name}\n`) => {
      const file: SketchFile = { id: newId(), name, content };
      set({ files: [...get().files, file] });
      return file;
    },

    renameFile: (id, name) => set({ files: get().files.map((f) => (f.id === id ? { ...f, name } : f)) }),

    deleteFile: (id) => {
      const s = get();
      if (s.files.length <= 1) return; // a sketch always has a file
      const files = s.files.filter((f) => f.id !== id);
      const mainFileId = s.mainFileId === id ? (files.find((f) => f.name.endsWith('.ino')) ?? files[0]).id : s.mainFileId;
      set({ files, mainFileId });
    },

    setFileContent: (id, content) => {
      set({ files: get().files.map((f) => (f.id === id ? { ...f, content } : f)) });
    },

    beginBatch: () => {
      if (activeBatch) return;
      const s = get();
      activeBatch = { parts: s.parts, wires: s.wires, files: s.files, mainFileId: s.mainFileId };
    },

    commitBatch: () => {
      if (!activeBatch) return;
      const before = activeBatch;
      activeBatch = null;
      const s = get();
      const changed = s.parts !== before.parts || s.wires !== before.wires
        || s.files !== before.files || s.mainFileId !== before.mainFileId;
      if (!changed) return;
      set({
        past: [...s.past, before].slice(-MAX_HISTORY),
        future: [],
      });
    },

    abortBatch: () => {
      if (!activeBatch) return;
      const before = activeBatch;
      activeBatch = null;
      const s = get();
      const ids = new Set(before.parts.map((p) => p.id));
      set({
        parts: before.parts,
        wires: before.wires,
        ...(before.files ? { files: before.files, mainFileId: before.mainFileId ?? s.mainFileId } : {}),
        selectedWireId: keepWire(s.selectedWireId, before.wires),
        selectedIds: s.selectedIds.filter((id) => ids.has(id)),
      });
    },

    undo: () => {
      const s = get();
      const prev = s.past[s.past.length - 1];
      if (!prev) return false;
      activeBatch = null;
      const ids = new Set(prev.parts.map((p) => p.id));
      const restoreFiles = Boolean(prev.files);
      set({
        parts: prev.parts,
        wires: prev.wires,
        ...(restoreFiles ? { files: prev.files, mainFileId: prev.mainFileId ?? s.mainFileId } : {}),
        past: s.past.slice(0, -1),
        future: [snapshot(s, restoreFiles), ...s.future],
        selectedWireId: keepWire(s.selectedWireId, prev.wires),
        selectedIds: s.selectedIds.filter((id) => ids.has(id)),
      });
      return true;
    },

    redo: () => {
      const s = get();
      const next = s.future[0];
      if (!next) return false;
      activeBatch = null;
      const ids = new Set(next.parts.map((p) => p.id));
      const restoreFiles = Boolean(next.files);
      set({
        parts: next.parts,
        wires: next.wires,
        ...(restoreFiles ? { files: next.files, mainFileId: next.mainFileId ?? s.mainFileId } : {}),
        past: [...s.past, snapshot(s, restoreFiles)],
        future: s.future.slice(1),
        selectedWireId: keepWire(s.selectedWireId, next.wires),
        selectedIds: s.selectedIds.filter((id) => ids.has(id)),
      });
      return true;
    },

    loadProject: (project) => {
      activeBatch = null;
      set({ ...projectFields(project), cloud: null, selectedIds: [], selectedWireId: null, past: [], future: [], replaced: get().replaced + 1 });
    },
    newProject: () => get().loadProject(emptyProject()),
    setName: (name) => set({ name }),
    setCloud: (cloud) => set({ cloud }),
    getProject: () => projectFields(get()),
  };
});

/** Files to send to the compiler, read at the moment of the click. */
export function sketchFilesForBuild(): { name: string; content: string }[] {
  return useProjectStore.getState().files.map((f) => ({ name: f.name, content: f.content }));
}
