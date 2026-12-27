/**
 * Full 15-tool Sandbox executor for Pico. Every mutating tool goes through the
 * exact same ProjectStore / SimulationStore / ArduinoStore actions as manual editing.
 */
import { rotatedPartBounds, pinPosition, wireColorFor } from '@/features/canvas/pins';
import { partSize } from '@/features/canvas/partVisuals';
import { useProjectStore } from '@/project/projectStore';
import type { Part, PinRef, SketchFile, Wire } from '@/project/types';
import { checkCircuit, type Diagnostic, type SimEngine } from '@/sim/engine';
import { isLed, isSupportedPart, PART_DEFS } from '@/sim/parts';
import { useArduinoStore } from '@/store/arduinoStore';
import { useSimulationStore } from '@/store/simulationStore';
import type { BuildResult } from './index';
import { describeSupportedParts, normalizePinName } from './circuit';
import { exerciseInputs, runHeadless, VoltageMeter, type HeadlessInput, type RunReport } from './headless';

export const SERIAL_PINS = new Set(['0', '1']);
export const SAFE_DIGITAL_PINS = Array.from({ length: 12 }, (_, i) => String(i + 2)); // "2".."13"

const GRID = 20;
const PLACE_PAD = 28;
const snap = (n: number) => Math.round(n / GRID) * GRID;

export interface SandboxToolCall {
  id?: string;
  name: string;
  args: Record<string, unknown>;
}

export interface SandboxStoreAdapter {
  getParts: () => Part[];
  getWires: () => Wire[];
  getFiles: () => SketchFile[];
  getMainFileId: () => string;
  addPart: (type: string, x: number, y: number, attrs?: Record<string, string>) => Part;
  removeParts: (ids: string[]) => void;
  placeParts: (positions: ReadonlyMap<string, { x: number; y: number }>) => void;
  editPart: (id: string, edit: { label?: string; rotation?: number; attrs?: Record<string, string> }) => void;
  addWire: (from: PinRef, to: PinRef, color: string) => Wire | null;
  removeWires: (ids: string[]) => void;
  setFileContent: (id: string, content: string) => void;
  build: () => Promise<BuildResult>;
  isRunning: () => boolean;
  startSimulation: (hex: string) => void;
  stopSimulation: () => void;
  publishBuild: (hex: string) => void;
  setProblems: (problems: Diagnostic[]) => void;
  live: <T>(read: (engine: SimEngine) => T) => T | null;
  serial: () => string;
  onCircuitChange?: () => void;
  onCodeChange?: (fileId: string) => void;
  signal?: AbortSignal;
}

/** Resolve a part by exact id or case-insensitive label. */
export function findPartRef(parts: Part[], ref: string): Part | undefined {
  const target = String(ref || '').trim();
  if (!target) return undefined;
  const lower = target.toLowerCase();
  return parts.find((p) => p.id === target)
    ?? parts.find((p) => p.label.toLowerCase() === lower);
}

/** Uno digital pins 2–13 that currently have no wire attached (always skips serial pins 0 and 1). */
export function findFreeDigitalPins(parts: Part[], wires: Wire[]): string[] {
  const uno = parts.find((p) => p.type === 'arduino-uno');
  if (!uno) return [...SAFE_DIGITAL_PINS];
  const used = new Set<string>();
  for (const w of wires) {
    if (w.from.partId === uno.id) used.add(w.from.pin);
    if (w.to.partId === uno.id) used.add(w.to.pin);
  }
  return SAFE_DIGITAL_PINS.filter((pin) => !used.has(pin));
}

function rectsOverlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
  pad = PLACE_PAD
): boolean {
  return !(
    a.x + a.w + pad <= b.x
    || b.x + b.w + pad <= a.x
    || a.y + a.h + pad <= b.y
    || b.y + b.h + pad <= a.y
  );
}

function wireSegmentBounds(parts: Part[], wire: Wire): { x: number; y: number; w: number; h: number } | null {
  const fromPart = parts.find((p) => p.id === wire.from.partId);
  const toPart = parts.find((p) => p.id === wire.to.partId);
  if (!fromPart || !toPart) return null;
  const a = pinPosition(fromPart, wire.from.pin) ?? { x: fromPart.x + 20, y: fromPart.y + 20 };
  const b = pinPosition(toPart, wire.to.pin) ?? { x: toPart.x + 20, y: toPart.y + 20 };
  const minX = Math.min(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  return { x: minX, y: minY, w: Math.max(8, Math.abs(b.x - a.x)), h: Math.max(8, Math.abs(b.y - a.y)) };
}

/** Find a clean grid-snapped position that does not overlap any existing part or wire bounding box. */
export function findNonOverlappingPosition(
  parts: Part[],
  wires: Wire[],
  type: string,
  preferredX?: number,
  preferredY?: number,
  rotation = 0
): { x: number; y: number } {
  const { width: w, height: h } = partSize(type);
  const temp: Part = { id: '__probe__', type, label: '__probe__', x: 0, y: 0, rotation, attrs: {} };
  const obstacles = [
    ...parts.map((p) => rotatedPartBounds(p)),
    ...wires.map((wire) => wireSegmentBounds(parts, wire)).filter((r): r is { x: number; y: number; w: number; h: number } => Boolean(r)),
  ];

  const isFree = (x: number, y: number) => {
    const candidate = rotatedPartBounds({ ...temp, x, y });
    return obstacles.every((obs) => !rectsOverlap(candidate, obs));
  };

  if (typeof preferredX === 'number' && Number.isFinite(preferredX) && typeof preferredY === 'number' && Number.isFinite(preferredY)) {
    const sx = snap(preferredX);
    const sy = snap(preferredY);
    if (isFree(sx, sy)) return { x: sx, y: sy };
  }

  // Default starting area to the right of existing Uno (or at 120, 120 for empty canvas).
  const baseX = typeof preferredX === 'number' && Number.isFinite(preferredX) ? snap(preferredX) : 440;
  const baseY = typeof preferredY === 'number' && Number.isFinite(preferredY) ? snap(preferredY) : 80;

  for (let row = 0; row < 20; row++) {
    for (let col = 0; col < 10; col++) {
      const cx = snap(baseX + col * (Math.max(w, 120) + 40));
      const cy = snap(baseY + row * (Math.max(h, 60) + 40));
      if (isFree(cx, cy)) return { x: cx, y: cy };
    }
  }
  return { x: snap(baseX), y: snap(baseY + 400) };
}

/** Check LED series resistor rule and serial pin 0/1 avoidance. */
export function checkLedResistorAndPinRules(parts: Part[], wires: Wire[]): string[] {
  const issues: string[] = [];
  const uno = parts.find((p) => p.type === 'arduino-uno');
  const resistorUse = new Map<string, string[]>();

  if (uno) {
    for (const w of wires) {
      const unoPin = w.from.partId === uno.id ? w.from.pin : w.to.partId === uno.id ? w.to.pin : null;
      if (unoPin && SERIAL_PINS.has(unoPin)) {
        issues.push(`Avoid Arduino Uno pin ${unoPin} (reserved for Serial RX/TX); use a free pin from 2–13.`);
      }
    }
  }

  const neighbors = (partId: string, pin: string) =>
    wires.flatMap((w) => {
      if (w.from.partId === partId && w.from.pin === pin) return [w.to];
      if (w.to.partId === partId && w.to.pin === pin) return [w.from];
      return [];
    });

  for (const part of parts) {
    if (!isLed(part.type)) continue;
    const connected = [...neighbors(part.id, 'A'), ...neighbors(part.id, 'C')];
    if (connected.length === 0) continue;
    const seriesResistors = connected
      .map((ref) => parts.find((p) => p.id === ref.partId && p.type === 'resistor'))
      .filter((p): p is Part => Boolean(p));

    if (seriesResistors.length === 0) {
      issues.push(`${part.label} must have its own series resistor (e.g. 220 Ω) wired to its anode or cathode.`);
    } else {
      for (const r of seriesResistors) {
        const list = resistorUse.get(r.id) ?? [];
        list.push(part.label);
        resistorUse.set(r.id, list);
      }
    }
  }

  for (const [rId, ledLabels] of resistorUse.entries()) {
    if (ledLabels.length > 1) {
      const rLabel = parts.find((p) => p.id === rId)?.label ?? rId;
      issues.push(`Resistor ${rLabel} is shared by multiple LEDs (${ledLabels.join(', ')}); give each LED its own series resistor.`);
    }
  }

  return issues;
}

const formatRun = (run: RunReport) => ({
  seconds: run.seconds,
  ...(run.cutShort ? { cutShort: true } : {}),
  leds: run.leds.map((l) => ({
    label: l.label,
    peak: Math.round(l.peak * 100) / 100,
    flashes: l.flashes,
    onFraction: Math.round(l.onFraction * 100) / 100,
  })),
  ledSequence: run.ledSequence,
  pinStates: run.pinStates,
  servos: run.servos,
  buzzers: run.buzzers,
  displays: run.displays,
  serial: run.serial.slice(-1200),
  problems: run.problems.map((d) => `${d.level}: ${d.message}`),
});

function parseInputs(raw: unknown, parts: Part[]): HeadlessInput[] {
  if (!Array.isArray(raw)) return exerciseInputs(parts);
  return raw.slice(0, 20).flatMap((item) => {
    const rec = item as Record<string, unknown>;
    const found = findPartRef(parts, String(rec?.part ?? ''));
    const value = Number(rec?.value);
    if (!found || !Number.isFinite(value)) return [];
    return [{
      partId: found.id,
      value,
      channel: typeof rec.channel === 'string' ? rec.channel : undefined,
      at: Number(rec.at) || 0,
    }];
  });
}

function summarizeWire(parts: Part[], w: Wire) {
  const fromPart = parts.find((p) => p.id === w.from.partId);
  const toPart = parts.find((p) => p.id === w.to.partId);
  return {
    id: w.id,
    from: { partId: w.from.partId, label: fromPart?.label ?? w.from.partId, pin: w.from.pin },
    to: { partId: w.to.partId, label: toPart?.label ?? w.to.partId, pin: w.to.pin },
    color: w.color,
  };
}

function getFile(adapter: SandboxStoreAdapter, fileName?: string): SketchFile | undefined {
  const files = adapter.getFiles();
  if (fileName && fileName.trim()) {
    const lower = fileName.trim().toLowerCase();
    return files.find((f) => f.name.toLowerCase() === lower);
  }
  return files.find((f) => f.id === adapter.getMainFileId()) ?? files[0];
}

/** Execute one of the 15 Sandbox tools using the exact editor store adapter. */
export async function executeSandboxTool(
  adapter: SandboxStoreAdapter,
  call: SandboxToolCall
): Promise<Record<string, unknown>> {
  const args = call.args ?? {};
  try {
    switch (call.name) {
      case 'get_circuit': {
        const parts = adapter.getParts();
        const wires = adapter.getWires();
        const diagnostics = checkCircuit(parts, wires).map((d) => ({ level: d.level, message: d.message }));
        const ruleIssues = checkLedResistorAndPinRules(parts, wires);
        return {
          parts: parts.map((p) => ({
            id: p.id,
            label: p.label,
            type: p.type,
            x: p.x,
            y: p.y,
            rotation: p.rotation,
            attrs: p.attrs,
            pins: PART_DEFS.get(p.type)?.pins ?? [],
          })),
          wires: wires.map((w) => summarizeWire(parts, w)),
          freeDigitalPins: findFreeDigitalPins(parts, wires),
          diagnostics,
          ruleIssues,
        };
      }

      case 'list_parts': {
        return { parts: describeSupportedParts() };
      }

      case 'add_component': {
        const type = String(args.type ?? '').trim();
        if (!isSupportedPart(type)) {
          return { error: `Unsupported part type "${type}". Call list_parts to see supported types.` };
        }
        const parts = adapter.getParts();
        const wires = adapter.getWires();
        const rotation = typeof args.rotation === 'number' && Number.isFinite(args.rotation) ? args.rotation : 0;
        const pos = findNonOverlappingPosition(
          parts,
          wires,
          type,
          typeof args.x === 'number' ? args.x : undefined,
          typeof args.y === 'number' ? args.y : undefined,
          rotation
        );
        const attrs = args.attrs && typeof args.attrs === 'object'
          ? Object.fromEntries(Object.entries(args.attrs as Record<string, unknown>).map(([k, v]) => [k, String(v)]))
          : {};
        const added = adapter.addPart(type, pos.x, pos.y, attrs);
        if (typeof args.label === 'string' && args.label.trim()) {
          adapter.editPart(added.id, { label: args.label.trim(), rotation });
        } else if (rotation !== 0) {
          adapter.editPart(added.id, { rotation });
        }
        adapter.onCircuitChange?.();
        const fresh = adapter.getParts().find((p) => p.id === added.id) ?? added;
        return {
          ok: true,
          part: {
            id: fresh.id,
            label: fresh.label,
            type: fresh.type,
            x: fresh.x,
            y: fresh.y,
            rotation: fresh.rotation,
            attrs: fresh.attrs,
            pins: PART_DEFS.get(fresh.type)?.pins ?? [],
          },
          freeDigitalPins: findFreeDigitalPins(adapter.getParts(), adapter.getWires()),
        };
      }

      case 'remove_component': {
        const part = findPartRef(adapter.getParts(), String(args.id ?? ''));
        if (!part) return { error: `Part "${String(args.id ?? '')}" not found.` };
        const removedWires = adapter.getWires().filter((w) => w.from.partId === part.id || w.to.partId === part.id).length;
        adapter.removeParts([part.id]);
        adapter.onCircuitChange?.();
        return { ok: true, removedPart: part.label, removedId: part.id, removedWires };
      }

      case 'move_component': {
        const part = findPartRef(adapter.getParts(), String(args.id ?? ''));
        if (!part) return { error: `Part "${String(args.id ?? '')}" not found.` };
        const x = Number(args.x);
        const y = Number(args.y);
        if (!Number.isFinite(x) || !Number.isFinite(y)) return { error: 'x and y must be finite numbers.' };
        const posMap = new Map([[part.id, { x: snap(x), y: snap(y) }]]);
        adapter.placeParts(posMap);
        if (typeof args.rotation === 'number' && Number.isFinite(args.rotation)) {
          adapter.editPart(part.id, { rotation: args.rotation });
        }
        adapter.onCircuitChange?.();
        return { ok: true, id: part.id, label: part.label, x: snap(x), y: snap(y) };
      }

      case 'connect_pins': {
        const parts = adapter.getParts();
        const fromPart = findPartRef(parts, String(args.from_part ?? ''));
        const toPart = findPartRef(parts, String(args.to_part ?? ''));
        if (!fromPart) return { error: `Source part "${String(args.from_part ?? '')}" not found.` };
        if (!toPart) return { error: `Target part "${String(args.to_part ?? '')}" not found.` };
        const fromPin = normalizePinName(fromPart.type, String(args.from_pin ?? ''));
        const toPin = normalizePinName(toPart.type, String(args.to_pin ?? ''));
        const fromDef = PART_DEFS.get(fromPart.type);
        const toDef = PART_DEFS.get(toPart.type);
        if (!fromDef?.pins.includes(fromPin)) {
          return { error: `Invalid pin "${fromPin}" on ${fromPart.label} (${fromPart.type}). Valid: ${fromDef?.pins.join(', ')}` };
        }
        if (!toDef?.pins.includes(toPin)) {
          return { error: `Invalid pin "${toPin}" on ${toPart.label} (${toPart.type}). Valid: ${toDef?.pins.join(', ')}` };
        }
        if ((fromPart.type === 'arduino-uno' && SERIAL_PINS.has(fromPin)) || (toPart.type === 'arduino-uno' && SERIAL_PINS.has(toPin))) {
          return {
            error: `Pin 0 and pin 1 are reserved for Serial RX/TX. Choose a free digital pin from: ${findFreeDigitalPins(parts, adapter.getWires()).join(', ') || 'none'}.`,
          };
        }
        const color = typeof args.color === 'string' && args.color.trim() ? args.color.trim() : wireColorFor(fromPin, toPin);
        const wire = adapter.addWire({ partId: fromPart.id, pin: fromPin }, { partId: toPart.id, pin: toPin }, color);
        if (!wire) return { error: `Wire already exists or connects the same pin (${fromPart.label}:${fromPin} -> ${toPart.label}:${toPin}).` };
        adapter.onCircuitChange?.();
        return { ok: true, wire: summarizeWire(parts, wire) };
      }

      case 'disconnect_wire': {
        const wires = adapter.getWires();
        const parts = adapter.getParts();
        if (typeof args.id === 'string' && args.id.trim()) {
          const match = wires.find((w) => w.id === args.id);
          if (!match) return { error: `Wire "${args.id}" not found.` };
          adapter.removeWires([match.id]);
          adapter.onCircuitChange?.();
          return { ok: true, removedWireId: match.id };
        }
        const fromPart = findPartRef(parts, String(args.from_part ?? ''));
        const toPart = findPartRef(parts, String(args.to_part ?? ''));
        if (!fromPart || !toPart) return { error: 'Provide wire id or valid from_part/from_pin/to_part/to_pin.' };
        const fromPin = normalizePinName(fromPart.type, String(args.from_pin ?? ''));
        const toPin = normalizePinName(toPart.type, String(args.to_pin ?? ''));
        const match = wires.find((w) =>
          (w.from.partId === fromPart.id && w.from.pin === fromPin && w.to.partId === toPart.id && w.to.pin === toPin)
          || (w.from.partId === toPart.id && w.from.pin === toPin && w.to.partId === fromPart.id && w.to.pin === fromPin));
        if (!match) return { error: `No wire connects ${fromPart.label}:${fromPin} and ${toPart.label}:${toPin}.` };
        adapter.removeWires([match.id]);
        adapter.onCircuitChange?.();
        return { ok: true, removedWireId: match.id };
      }

      case 'set_property': {
        const part = findPartRef(adapter.getParts(), String(args.id ?? ''));
        if (!part) return { error: `Part "${String(args.id ?? '')}" not found.` };
        const edit: { label?: string; rotation?: number; attrs?: Record<string, string> } = {};
        if (typeof args.label === 'string' && args.label.trim()) edit.label = args.label.trim();
        if (typeof args.rotation === 'number' && Number.isFinite(args.rotation)) edit.rotation = args.rotation;
        if (args.attrs && typeof args.attrs === 'object') {
          edit.attrs = {
            ...part.attrs,
            ...Object.fromEntries(Object.entries(args.attrs as Record<string, unknown>).map(([k, v]) => [k, String(v)])),
          };
        }
        adapter.editPart(part.id, edit);
        adapter.onCircuitChange?.();
        const updated = adapter.getParts().find((p) => p.id === part.id) ?? part;
        return { ok: true, part: { id: updated.id, label: updated.label, rotation: updated.rotation, attrs: updated.attrs } };
      }

      case 'read_code': {
        const file = getFile(adapter, typeof args.file === 'string' ? args.file : undefined);
        if (!file) return { error: `Sketch file "${String(args.file ?? '')}" not found.` };
        return {
          file: file.name,
          code: file.content,
          otherFiles: adapter.getFiles().filter((f) => f.id !== file.id).map((f) => f.name),
        };
      }

      case 'write_code': {
        const code = String(args.code ?? '');
        if (!code.trim()) return { error: 'Code cannot be empty.' };
        const file = getFile(adapter, typeof args.file === 'string' ? args.file : undefined);
        if (!file) return { error: `Sketch file "${String(args.file ?? '')}" not found.` };
        adapter.setFileContent(file.id, code);
        adapter.onCodeChange?.(file.id);
        return { ok: true, file: file.name, bytes: code.length };
      }

      case 'verify_build': {
        const parts = adapter.getParts();
        const wires = adapter.getWires();
        const diagnostics = checkCircuit(parts, wires);
        const ruleIssues = checkLedResistorAndPinRules(parts, wires);
        adapter.setProblems(diagnostics);
        const built = await adapter.build();
        if (built.ok && built.hex) adapter.publishBuild(built.hex);
        const wiringErrors = diagnostics.filter((d) => d.level === 'error').map((d) => d.message);
        const compileErrors = built.errors.map((e) => `${e.file}:${e.line}: ${e.message}`);
        return {
          ok: built.ok && wiringErrors.length === 0 && ruleIssues.length === 0,
          wiringProblems: diagnostics.map((d) => ({ level: d.level, message: d.message })),
          ruleIssues,
          compileErrors,
          ...(built.unavailable ? { unavailable: built.unavailable } : {}),
          hexAvailable: Boolean(built.hex),
        };
      }

      case 'run_simulation': {
        const built = await adapter.build();
        if (!built.ok || !built.hex) {
          return {
            ok: false,
            error: built.unavailable ?? 'Sketch failed to compile.',
            compileErrors: built.errors.map((e) => `${e.file}:${e.line}: ${e.message}`),
          };
        }
        const parts = adapter.getParts();
        const wires = adapter.getWires();
        const seconds = Math.min(10, Math.max(0.5, Number(args.seconds) || 3));
        const run = await runHeadless({
          parts,
          wires,
          hex: built.hex,
          seconds,
          inputs: parseInputs(args.inputs, parts),
          signal: adapter.signal,
        });
        if (args.start_canvas !== false) {
          adapter.publishBuild(built.hex);
          adapter.setProblems(checkCircuit(parts, wires));
          adapter.startSimulation(built.hex);
        }
        return { ok: true, ...formatRun(run) };
      }

      case 'stop_simulation': {
        adapter.stopSimulation();
        return { ok: true, running: false };
      }

      case 'read_pin': {
        const parts = adapter.getParts();
        const wires = adapter.getWires();
        const target = findPartRef(parts, String(args.part ?? ''));
        if (!target) return { error: `Part "${String(args.part ?? '')}" not found.` };
        const pin = normalizePinName(target.type, String(args.pin ?? ''));
        if (!PART_DEFS.get(target.type)?.pins.includes(pin)) {
          return { error: `Invalid pin "${pin}" on ${target.label}.` };
        }
        const refPart = args.reference_part ? findPartRef(parts, String(args.reference_part)) : undefined;
        const refPin = refPart && args.reference_pin ? normalizePinName(refPart.type, String(args.reference_pin)) : undefined;
        const red: PinRef = { partId: target.id, pin };
        const black: PinRef | null = refPart && refPin ? { partId: refPart.id, pin: refPin } : null;

        const meter = new VoltageMeter();
        const hadLive = adapter.live((engine) => { meter.sample(engine, { red, black }); return true; });
        if (hadLive) {
          return { ok: true, part: target.label, pin, source: 'live', reading: meter.report() };
        }
        const built = await adapter.build();
        const seconds = Math.min(5, Math.max(0.2, Number(args.seconds) || 1));
        const run = await runHeadless({ parts, wires, hex: built.hex, seconds, probes: [{ red, black }], signal: adapter.signal });
        return { ok: true, part: target.label, pin, source: built.hex ? 'headless' : 'wiring_only', reading: run.probes[0] };
      }

      case 'read_serial': {
        return { ok: true, serial: adapter.serial().slice(-1500) || '(empty)' };
      }

      default:
        return { error: `Unknown tool "${call.name}".` };
    }
  } catch (err) {
    if (adapter.signal?.aborted) throw err;
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

/** Describe a tool call succinctly for chat progress pills. */
export function describeSandboxTool(call: SandboxToolCall): string {
  const a = call.args ?? {};
  switch (call.name) {
    case 'get_circuit': return 'Read current circuit';
    case 'list_parts': return 'Listed supported parts';
    case 'add_component': return `Added ${String(a.type ?? 'part')}${a.label ? ` (${String(a.label)})` : ''}`;
    case 'remove_component': return `Removed ${String(a.id ?? 'part')}`;
    case 'move_component': return `Moved ${String(a.id ?? 'part')}`;
    case 'connect_pins': return `Wired ${String(a.from_part)}:${String(a.from_pin)} → ${String(a.to_part)}:${String(a.to_pin)}`;
    case 'disconnect_wire': return 'Disconnected wire';
    case 'set_property': return `Updated ${String(a.id ?? 'part')}`;
    case 'read_code': return `Read ${String(a.file ?? 'sketch')}`;
    case 'write_code': return `Updated ${String(a.file ?? 'sketch')}`;
    case 'verify_build': return 'Verified wiring & build';
    case 'run_simulation': return 'Ran simulation';
    case 'stop_simulation': return 'Stopped simulation';
    case 'read_pin': return `Read ${String(a.part)}:${String(a.pin)}`;
    case 'read_serial': return 'Read Serial output';
    default: return call.name;
  }
}

/** Adapter backed by the real Sandbox Zustand stores (exact same actions as manual editing). */
export function createProjectStoreAdapter(opts: {
  build: () => Promise<BuildResult>;
  onCircuitChange?: () => void;
  onCodeChange?: (fileId: string) => void;
  signal?: AbortSignal;
}): SandboxStoreAdapter {
  return {
    getParts: () => useProjectStore.getState().parts,
    getWires: () => useProjectStore.getState().wires,
    getFiles: () => useProjectStore.getState().files,
    getMainFileId: () => useProjectStore.getState().mainFileId,
    addPart: (type, x, y, attrs) => useProjectStore.getState().addPart(type, x, y, attrs),
    removeParts: (ids) => useProjectStore.getState().removeParts(ids),
    placeParts: (positions) => useProjectStore.getState().placeParts(positions),
    editPart: (id, edit) => useProjectStore.getState().editPart(id, edit),
    addWire: (from, to, color) => useProjectStore.getState().addWire(from, to, color),
    removeWires: (ids) => useProjectStore.getState().removeWires(ids),
    setFileContent: (id, content) => useProjectStore.getState().setFileContent(id, content),
    build: opts.build,
    isRunning: () => useSimulationStore.getState().isRunning,
    startSimulation: (hex) => {
      if (typeof requestAnimationFrame === 'undefined') return;
      const sim = useSimulationStore.getState();
      sim.start(hex);
      useArduinoStore.getState().addLog('▶ Simulation started by Pico', 'success');
    },
    stopSimulation: () => useSimulationStore.getState().stop(),
    publishBuild: (hex) => {
      const arduino = useArduinoStore.getState();
      arduino.clearLog();
      arduino.addLog('✓ Compiled successfully.', 'success');
      useArduinoStore.setState({ compileStatus: 'success', lastCompiledHex: hex });
    },
    setProblems: (problems) => useSimulationStore.getState().setProblems(problems),
    live: (read) => useSimulationStore.getState().inspect(read),
    serial: () => useSimulationStore.getState().serialLog.map((e) => (e.type === 'sent' ? `> ${e.text}\n` : e.text)).join(''),
    onCircuitChange: opts.onCircuitChange,
    onCodeChange: opts.onCodeChange,
    signal: opts.signal,
  };
}
