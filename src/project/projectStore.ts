import { create } from 'zustand';
import type { CircuitSnapshot, Part, PinRef, Project, SketchFile, Wire } from './types';
import { newId } from './ids';
import { nextLabel } from './labels';
import { emptyProject, starterProject } from './starter';

const MAX_HISTORY = 100;

export interface Clipboard {
  parts: Part[];
  wires: Wire[];
}

/** The cloud copy this project was last saved to or opened from. */
export interface CloudLink {
  id: string;
  name: string;
}

export interface ProjectState extends Project {
  /** Not part of the project file: a file opened from disk has no cloud copy. */
  cloud: CloudLink | null;
  /** Selected part ids. UI state: not saved and not part of undo history. */
  selectedIds: string[];
  past: CircuitSnapshot[];
  future: CircuitSnapshot[];
  clipboard: Clipboard | null;

  // Parts and wires (each call is one undo step)
  addPart: (type: string, x: number, y: number, attrs?: Record<string, string>) => Part;
  moveParts: (ids: string[], dx: number, dy: number) => void;
  setPartAttrs: (id: string, attrs: Record<string, string>) => void;
  rotatePart: (id: string, degrees?: number) => void;
  rotateParts: (ids: string[], degrees?: number) => void;
  removeParts: (ids: string[]) => void;
  addWire: (from: PinRef, to: PinRef, color: string) => Wire | null;
  removeWires: (ids: string[]) => void;
  applyCircuitSnapshot: (parts: Part[], wires: Wire[]) => void;
  clearCircuit: () => void;

  // Selection and clipboard
  select: (ids: string[]) => void;
  toggleSelect: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  copySelection: () => number;
  cutSelection: () => number;
  paste: (offset?: number) => number;

  // Sketch files
  addFile: (name: string, content?: string) => SketchFile;
  renameFile: (id: string, name: string) => void;
  deleteFile: (id: string) => void;
  setFileContent: (id: string, content: string) => void;

  // History and whole-project operations
  undo: () => boolean;
  redo: () => boolean;
  loadProject: (project: Project) => void;
  newProject: () => void;
  setName: (name: string) => void;
  setCloud: (cloud: CloudLink | null) => void;
  getProject: () => Project;
}

function snapshot(s: CircuitSnapshot): CircuitSnapshot {
  return { parts: s.parts, wires: s.wires };
}

function projectFields(p: Project) {
  return {
    version: 1 as const, name: p.name, parts: p.parts, wires: p.wires, files: p.files, mainFileId: p.mainFileId,
  };
}

export const useProjectStore = create<ProjectState>((set, get) => {
  /** Apply a circuit change as one undo step. */
  const commit = (next: Partial<CircuitSnapshot>, extra: Partial<ProjectState> = {}) => {
    const s = get();
    set({
      ...next,
      ...extra,
      past: [...s.past, snapshot(s)].slice(-MAX_HISTORY),
      future: [],
    });
  };

  const sameEnd = (a: PinRef, b: PinRef) => a.partId === b.partId && a.pin === b.pin;

  return {
    ...projectFields(starterProject()),
    cloud: null,
    selectedIds: [],
    past: [],
    future: [],
    clipboard: null,

    addPart: (type, x, y, attrs = {}) => {
      const s = get();
      const part: Part = { id: newId(), type, label: nextLabel(type, s.parts), x, y, rotation: 0, attrs };
      commit({ parts: [...s.parts, part] }, { selectedIds: [part.id] });
      return part;
    },

    moveParts: (ids, dx, dy) => {
      if (ids.length === 0 || (dx === 0 && dy === 0)) return;
      const move = new Set(ids);
      const s = get();
      commit({ parts: s.parts.map((p) => (move.has(p.id) ? { ...p, x: p.x + dx, y: p.y + dy } : p)) });
    },

    setPartAttrs: (id, attrs) => {
      const s = get();
      commit({ parts: s.parts.map((p) => (p.id === id ? { ...p, attrs: { ...p.attrs, ...attrs } } : p)) });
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

    addWire: (from, to, color) => {
      const s = get();
      if (sameEnd(from, to)) return null;
      const exists = s.wires.some((w) => (sameEnd(w.from, from) && sameEnd(w.to, to)) || (sameEnd(w.from, to) && sameEnd(w.to, from)));
      if (exists) return null;
      const wire: Wire = { id: newId(), from, to, color };
      commit({ wires: [...s.wires, wire] });
      return wire;
    },

    removeWires: (ids) => {
      if (ids.length === 0) return;
      const gone = new Set(ids);
      commit({ wires: get().wires.filter((w) => !gone.has(w.id)) });
    },

    applyCircuitSnapshot: (parts, wires) => commit({ parts, wires }, { selectedIds: [] }),

    clearCircuit: () => commit({ parts: [], wires: [] }, { selectedIds: [] }),

    select: (ids) => set({ selectedIds: ids }),
    toggleSelect: (id) => {
      const sel = get().selectedIds;
      set({ selectedIds: sel.length === 1 && sel[0] === id ? [] : [id] });
    },
    selectAll: () => set({ selectedIds: get().parts.map((p) => p.id) }),
    clearSelection: () => set({ selectedIds: [] }),

    copySelection: () => {
      const s = get();
      const ids = new Set(s.selectedIds);
      const parts = s.parts.filter((p) => ids.has(p.id));
      if (parts.length === 0) return 0;
      const wires = s.wires.filter((w) => ids.has(w.from.partId) && ids.has(w.to.partId));
      set({ clipboard: { parts, wires } });
      return parts.length;
    },

    cutSelection: () => {
      const n = get().copySelection();
      if (n > 0) get().removeParts(get().selectedIds);
      return n;
    },

    paste: (offset = 40) => {
      const s = get();
      const clip = s.clipboard;
      if (!clip || clip.parts.length === 0) return 0;
      const idMap = new Map<string, string>();
      const placed: Part[] = [...s.parts];
      const parts = clip.parts.map((p) => {
        const id = newId();
        idMap.set(p.id, id);
        const part = { ...p, id, label: nextLabel(p.type, placed), x: p.x + offset, y: p.y + offset };
        placed.push(part);
        return part;
      });
      const wires = clip.wires.map((w) => ({
        ...w,
        id: newId(),
        from: { ...w.from, partId: idMap.get(w.from.partId)! },
        to: { ...w.to, partId: idMap.get(w.to.partId)! },
      }));
      commit({ parts: placed, wires: [...s.wires, ...wires] }, { selectedIds: parts.map((p) => p.id) });
      // Paste again lands further along.
      set({ clipboard: { parts: parts, wires } });
      return parts.length;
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

    undo: () => {
      const s = get();
      const prev = s.past[s.past.length - 1];
      if (!prev) return false;
      const ids = new Set(prev.parts.map((p) => p.id));
      set({
        ...prev,
        past: s.past.slice(0, -1),
        future: [snapshot(s), ...s.future],
        selectedIds: s.selectedIds.filter((id) => ids.has(id)),
      });
      return true;
    },

    redo: () => {
      const s = get();
      const next = s.future[0];
      if (!next) return false;
      const ids = new Set(next.parts.map((p) => p.id));
      set({
        ...next,
        past: [...s.past, snapshot(s)],
        future: s.future.slice(1),
        selectedIds: s.selectedIds.filter((id) => ids.has(id)),
      });
      return true;
    },

    loadProject: (project) => set({ ...projectFields(project), cloud: null, selectedIds: [], past: [], future: [] }),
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
