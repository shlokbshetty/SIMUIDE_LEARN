import type { Part, Point, Project, SketchFile, Wire } from './types';
import { newId } from './ids';
import { withBends } from './wires';
import { BLINK_SKETCH } from './starter';

/** Marks a SimuIDE project file. */
export const PROJECT_FORMAT = 'simuide-project';
export const PROJECT_VERSION = 1;
export const PROJECT_FILE_EXTENSION = '.simuide.json';

export interface ProjectFile {
  format: typeof PROJECT_FORMAT;
  version: typeof PROJECT_VERSION;
  name: string;
  parts: Part[];
  wires: Wire[];
  files: SketchFile[];
  mainFileId: string;
}

export interface LoadResult {
  project: Project;
  /** Things the user should know, e.g. wires that were dropped. */
  warnings: string[];
}

export class ProjectFormatError extends Error {}

export function toJSON(project: Project): ProjectFile {
  return {
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    name: project.name,
    parts: project.parts,
    wires: project.wires,
    files: project.files,
    mainFileId: project.mainFileId,
  };
}

export function stringifyProject(project: Project): string {
  return JSON.stringify(toJSON(project), null, 2);
}

export function parseProject(text: string): LoadResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new ProjectFormatError('The file is not valid JSON.');
  }
  return fromJSON(raw);
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : v == null ? fallback : String(v));
const num = (v: unknown, fallback = 0): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const attrsOf = (v: unknown): Record<string, string> =>
  isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, val]) => [k, str(val)])) : {};

const bendsOf = (v: unknown): Point[] =>
  (Array.isArray(v) ? v : []).flatMap((b) => (isObj(b) && Number.isFinite(b.x) && Number.isFinite(b.y) ? [{ x: b.x as number, y: b.y as number }] : []));

/**
 * Read any project SimuIDE has saved: the current format, the old canvas JSON
 * ({components, wires}) and old cloud documents ({components, connections, code}).
 */
export function fromJSON(raw: unknown): LoadResult {
  if (!isObj(raw)) throw new ProjectFormatError('This is not a SimuIDE project.');
  if (raw.format === PROJECT_FORMAT) return readCurrent(raw);
  if (isObj(raw.project) && (raw.project as Obj).format === PROJECT_FORMAT) return readCurrent(raw.project as Obj);
  if (Array.isArray(raw.components) && Array.isArray(raw.connections)) return readOldCloud(raw);
  if (Array.isArray(raw.components) && Array.isArray(raw.wires)) return readOldCanvas(raw);
  throw new ProjectFormatError('This is not a SimuIDE project.');
}

function readCurrent(raw: Obj): LoadResult {
  const version = num(raw.version, NaN);
  if (version > PROJECT_VERSION) {
    throw new ProjectFormatError('This project was saved by a newer version of SimuIDE.');
  }
  if (version !== PROJECT_VERSION) throw new ProjectFormatError(`Unknown project version "${str(raw.version)}".`);
  if (!Array.isArray(raw.parts) || !Array.isArray(raw.wires) || !Array.isArray(raw.files)) {
    throw new ProjectFormatError('The project is missing its parts, wires or files.');
  }
  const parts = raw.parts.map((p, i) => {
    if (!isObj(p) || typeof p.id !== 'string' || typeof p.type !== 'string') {
      throw new ProjectFormatError(`Part ${i + 1} is malformed.`);
    }
    return {
      id: p.id, type: p.type, label: str(p.label, p.type),
      x: num(p.x), y: num(p.y), rotation: num(p.rotation), attrs: attrsOf(p.attrs),
    } satisfies Part;
  });
  const wires = raw.wires.map((w, i) => {
    if (!isObj(w) || !isObj(w.from) || !isObj(w.to)) throw new ProjectFormatError(`Wire ${i + 1} is malformed.`);
    return withBends({
      id: str(w.id) || newId(),
      from: { partId: str(w.from.partId), pin: str(w.from.pin) },
      to: { partId: str(w.to.partId), pin: str(w.to.pin) },
      color: str(w.color, '#1b9e1b'),
    }, bendsOf(w.bends));
  });
  const files = raw.files.map((f, i) => {
    if (!isObj(f) || typeof f.name !== 'string') throw new ProjectFormatError(`File ${i + 1} is malformed.`);
    return { id: str(f.id) || newId(), name: f.name, content: str(f.content) } satisfies SketchFile;
  });
  return finish({ name: str(raw.name, 'Untitled'), parts, wires, files, mainFileId: str(raw.mainFileId) }, []);
}

function readOldCanvas(raw: Obj): LoadResult {
  const parts = (raw.components as unknown[]).filter(isObj).map((c) => ({
    id: str(c.id) || newId(), type: str(c.type), label: str(c.label, str(c.type)),
    x: num(c.x), y: num(c.y), rotation: num(c.rotation), attrs: attrsOf(c.attrs),
  }));
  const wires = (raw.wires as unknown[]).filter(isObj).map((w) => ({
    id: str(w.id) || newId(),
    from: { partId: str(w.fromComponentId), pin: str(w.fromPinName) },
    to: { partId: str(w.toComponentId), pin: str(w.toPinName) },
    color: str(w.color, '#1b9e1b'),
  }));
  const warnings = ['This file was saved without its sketch, so the Blink sketch was added.'];
  const file = { id: newId(), name: 'sketch.ino', content: BLINK_SKETCH };
  return finish({ name: str(raw.name, 'Imported circuit'), parts, wires, files: [file], mainFileId: file.id }, warnings);
}

function readOldCloud(raw: Obj): LoadResult {
  const parts = (raw.components as unknown[]).filter(isObj).map((c) => {
    const props = isObj(c.properties) ? c.properties : {};
    const { rotation, ...rest } = props;
    const pos = isObj(c.position) ? c.position : {};
    return {
      id: str(c.nodeId) || newId(), type: str(c.componentType), label: str(c.label, str(c.componentType)),
      x: num(pos.x), y: num(pos.y), rotation: num(rotation), attrs: attrsOf(rest),
    };
  });
  const wires = (raw.connections as unknown[]).filter(isObj).map((c) => {
    const from = isObj(c.from) ? c.from : {};
    const to = isObj(c.to) ? c.to : {};
    const type = str(c.type);
    return {
      id: str(c.edgeId) || newId(),
      from: { partId: str(from.nodeId), pin: str(from.handle) },
      to: { partId: str(to.nodeId), pin: str(to.handle) },
      color: type && type !== 'connection' ? type : '#1b9e1b',
    };
  });
  const code = str(raw.code);
  const warnings: string[] = [];
  const file = { id: newId(), name: 'sketch.ino', content: code || BLINK_SKETCH };
  if (!code) warnings.push('This project was saved without its sketch, so the Blink sketch was added.');
  return finish({ name: str(raw.projectName, 'Cloud project'), parts, wires, files: [file], mainFileId: file.id }, warnings);
}

/** Shared clean-up: unique ids, no wires to missing parts, a valid main file. */
function finish(p: Omit<Project, 'version'>, warnings: string[]): LoadResult {
  const seen = new Set<string>();
  const parts = p.parts.map((part) => {
    const id = seen.has(part.id) || !part.id ? newId() : part.id;
    seen.add(id);
    return id === part.id ? part : { ...part, id };
  });
  const ids = new Set(parts.map((x) => x.id));
  const wires = p.wires.filter((w) => ids.has(w.from.partId) && ids.has(w.to.partId) && w.from.pin && w.to.pin);
  const dropped = p.wires.length - wires.length;
  if (dropped > 0) {
    warnings.push(`${dropped} wire${dropped === 1 ? '' : 's'} pointed at missing parts or pins and ${dropped === 1 ? 'was' : 'were'} removed.`);
  }
  let files = p.files;
  if (files.length === 0) {
    files = [{ id: newId(), name: 'sketch.ino', content: BLINK_SKETCH }];
    warnings.push('The project had no sketch, so the Blink sketch was added.');
  }
  let mainFileId = p.mainFileId;
  if (!files.some((f) => f.id === mainFileId)) {
    mainFileId = (files.find((f) => f.name.endsWith('.ino')) ?? files[0]).id;
  }
  return { project: { version: 1, name: p.name, parts, wires, files, mainFileId }, warnings };
}
