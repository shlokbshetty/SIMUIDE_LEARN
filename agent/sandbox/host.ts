/** Connects the agent to the real project: the stores, the compiler and the running simulation. */
import { compileSketch, ensureArduinoServerReachable } from '@/api/arduino';
import { sketchFilesForBuild, useProjectStore } from '@/project/projectStore';
import type { Part, Wire } from '@/project/types';
import { checkCircuit } from '@/sim/engine';
import { useArduinoStore } from '@/store/arduinoStore';
import { useSimulationStore } from '@/store/simulationStore';
import { askTutor } from '../core/client.mjs';
import type { BuildResult, ToolContext } from '../toolkit';
import { parseCompileErrors, type SourceFile } from '../toolkit/build';
import { applyAiCircuit, describeSupportedParts } from '../toolkit/circuit';
import { liveSummary } from '../toolkit/inspect';
import type { AgentHost } from './agentLoop';
import type { FixHost } from './fixBuild';

const mainFile = () => {
  const { files, mainFileId } = useProjectStore.getState();
  return files.find((f) => f.id === mainFileId) ?? files[0];
};

// ── Building ─────────────────────────────────────────────────────────────────

/** The last few builds, so checking the same code twice doesn't wait twice. */
const builds = new Map<string, BuildResult>();
const MAX_BUILDS = 8;

/** Build without writing to the Output panel, which belongs to the student's own builds. */
export async function buildFiles(files: SourceFile[]): Promise<BuildResult> {
  const { fqbn } = useArduinoStore.getState().selectedBoard;
  const key = JSON.stringify([fqbn, files]);
  const known = builds.get(key);
  if (known) return known;
  const unavailable = (why: string): BuildResult => ({ ok: false, hex: null, errors: [], unavailable: why });
  let result: BuildResult;
  try {
    await ensureArduinoServerReachable();
    const res = await compileSketch(files, fqbn);
    const errors = parseCompileErrors(res.error ?? '', files.map((f) => f.name));
    if (res.success) result = res.hex ? { ok: true, hex: res.hex, errors: [] } : unavailable('the compiler returned no program to run.');
    // A failure that names no line in the sketch isn't the sketch's fault.
    else if (errors.length === 0) return unavailable((res.error ?? '').trim().split('\n').pop() || 'the compiler failed without saying why.');
    else result = { ok: false, hex: null, errors };
  } catch (err) {
    return unavailable(err instanceof Error ? err.message : String(err));
  }
  if (builds.size >= MAX_BUILDS) builds.delete(builds.keys().next().value!);
  builds.set(key, result);
  return result;
}

/** Show a build the agent made as the current one, clearing the errors it fixed. */
export function publishBuild(hex: string): void {
  const arduino = useArduinoStore.getState();
  arduino.clearLog();
  arduino.addLog('✓ Compiled successfully.', 'success');
  useArduinoStore.setState({ compileStatus: 'success', lastCompiledHex: hex });
}

/** Start the simulation on the canvas with a program that is already built. */
export function runBuilt(hex: string): void {
  const { parts, wires } = useProjectStore.getState();
  const sim = useSimulationStore.getState();
  publishBuild(hex);
  sim.setProblems(checkCircuit(parts, wires));
  sim.start(hex);
  useArduinoStore.getState().addLog('▶ Simulation started (ATmega328P @ 16 MHz)', 'success');
}

// ── Reading and changing the project ─────────────────────────────────────────

export const toolContext = (signal?: AbortSignal): ToolContext => ({
  circuit: () => { const { parts, wires } = useProjectStore.getState(); return { parts, wires }; },
  build: () => buildFiles(sketchFilesForBuild()),
  live: (read) => useSimulationStore.getState().inspect(read),
  serial: () => useSimulationStore.getState().serialLog.map((e) => (e.type === 'sent' ? `> ${e.text}\n` : e.text)).join(''),
  signal,
});

/** Everything one turn changed, so a single click takes it all back. */
export interface UndoState {
  circuit?: { parts: Part[]; wires: Wire[] };
  /** File id → its text before and after. */
  files: Map<string, { before: string; after: string }>;
}

export const newUndo = (): UndoState => ({ files: new Map() });
export const hasChanges = (undo: UndoState) => Boolean(undo.circuit) || undo.files.size > 0;

function writeFile(id: string, content: string, undo: UndoState): void {
  const file = useProjectStore.getState().files.find((f) => f.id === id);
  if (!file || file.content === content) return;
  undo.files.set(id, { before: undo.files.get(id)?.before ?? file.content, after: content });
  useProjectStore.getState().setFileContent(id, content);
}

/** Put the project back. Files the student has edited since keep their edits. */
export function undoChanges(undo: UndoState): { circuit: boolean; files: number; kept: string[] } {
  const store = useProjectStore.getState();
  if (undo.circuit) store.applyCircuitSnapshot(undo.circuit.parts, undo.circuit.wires);
  const kept: string[] = [];
  let files = 0;
  for (const [id, { before, after }] of undo.files) {
    const file = store.files.find((f) => f.id === id);
    if (!file) continue;
    if (file.content === after) { store.setFileContent(id, before); files++; } else kept.push(file.name);
  }
  return { circuit: Boolean(undo.circuit), files, kept };
}

export interface HostOptions {
  undo: UndoState;
  /** Which file Pico's code replaces. The main sketch unless said otherwise. */
  fileName?: string;
  signal?: AbortSignal;
  /** Called after each change. `circuit` stays true once a turn has changed the circuit. */
  onChange?: (circuit: boolean, fileId: string) => void;
}

export function createHost({ undo, fileName, signal, onChange }: HostOptions): AgentHost {
  const target = () => useProjectStore.getState().files.find((f) => f.name === fileName) ?? mainFile();
  const tools = toolContext(signal);
  return {
    tools,
    revision: () => { const { parts, wires, files } = useProjectStore.getState(); return { parts, wires, files }; },
    describe: () => {
      const { name, parts, wires, files } = useProjectStore.getState();
      const file = target();
      const problems = [...checkCircuit(parts, wires), ...useSimulationStore.getState().problems];
      return {
        lessonId: 'sandbox',
        lessonTitle: name || 'Free Sandbox',
        board: 'wokwi-arduino-uno',
        language: 'arduino-cpp',
        parts: parts.map(({ id, label, type, x, y, rotation, attrs }) => ({ id, label, type, x, y, rotation, attrs })),
        wires: wires.map(({ id, from, to }) => ({ id, from, to })),
        supportedParts: describeSupportedParts(),
        wiringSummary: [...new Map(problems.map((p) => [p.key, { level: p.level, message: p.message }])).values()],
        code: file.content,
        codeFile: file.name,
        otherFiles: files.filter((f) => f.id !== file.id).map((f) => ({ name: f.name, content: f.content })),
        live: tools.live((engine) => liveSummary(engine, { parts })) ?? { running: false },
      };
    },
    apply: ({ circuit, code }) => {
      const store = useProjectStore.getState();
      let notes: string[] = [];
      const fileId = target().id;
      if (circuit) {
        undo.circuit ??= { parts: store.parts, wires: store.wires };
        const result = applyAiCircuit(store, circuit);
        store.applyCircuitSnapshot(result.parts, result.wires);
        useSimulationStore.getState().setProblems(checkCircuit(result.parts, result.wires));
        notes = result.warnings;
      }
      if (code) writeFile(fileId, code, undo);
      onChange?.(Boolean(undo.circuit), fileId);
      return notes;
    },
    ask: askTutor,
  };
}

export function createFixHost(options: HostOptions & { online: boolean }): FixHost {
  const { undo } = options;
  return {
    files: sketchFilesForBuild,
    build: buildFiles,
    write: (files) => {
      for (const { name, content } of files) {
        const file = useProjectStore.getState().files.find((f) => f.name === name);
        if (!file) continue;
        const changed = file.content !== content;
        writeFile(file.id, content, undo);
        if (changed) options.onChange?.(false, file.id);
      }
    },
    revert: () => { undoChanges(undo); undo.files.clear(); },
    agent: (fileName) => createHost({ ...options, fileName }),
    online: options.online,
  };
}
