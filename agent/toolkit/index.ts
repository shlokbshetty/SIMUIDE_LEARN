/**
 * Pico's toolkit: one function per tool in agent/core/protocol.mjs, and the
 * check that every AI change goes through. `ToolContext` supplies the project,
 * so the same code runs in the Sandbox, the tests and the evals.
 */
import type { Part, PinRef, Wire } from '@/project/types';
import { checkCircuit, type Diagnostic, type SimEngine } from '@/sim/engine';
import type { CompileError } from './build';
import { exerciseInputs, runHeadless, VoltageMeter, type HeadlessInput, type RunReport, type VoltageReport } from './headless';
import { explainPart, parsePin, tracePin } from './inspect';

export interface BuildResult {
  ok: boolean;
  hex: string | null;
  errors: CompileError[];
  /** Set when the compiler itself couldn't run, which no code change will fix. */
  unavailable?: string;
}

export interface ToolContext {
  circuit: () => { parts: Part[]; wires: Wire[] };
  /** Build the current sketch. */
  build: () => Promise<BuildResult>;
  /** Read the engine of the simulation on the canvas, or null when it is stopped. */
  live: <T>(read: (engine: SimEngine) => T) => T | null;
  serial: () => string;
  signal?: AbortSignal;
}

export interface ToolCall {
  name: string;
  args: Record<string, unknown>;
}

const LIVE_SAMPLES = 12;
const LIVE_SAMPLE_MS = 50;
const MEASURE_SECONDS = 2;
const VERIFY_SECONDS = 3;
const MAX_SERIAL = 1200;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const round = (n: number) => Math.round(n * 100) / 100;

/** Info is only worth acting on when it says something is wired backwards. */
const isFault = (d: Diagnostic) => d.level !== 'info' || d.key.startsWith('led-reversed');

function describeVoltage(name: string, v: VoltageReport | null): string {
  if (!v) return `${name}: no reading.`;
  if (v.floating) return `${name} is floating: nothing sets its voltage.`;
  if (v.max - v.min < 0.05) return `${name} reads a steady ${v.average.toFixed(2)} V.`;
  return `${name} changes between ${v.min.toFixed(2)} V and ${v.max.toFixed(2)} V, averaging ${v.average.toFixed(2)} V.`;
}

/** Where a reading came from when there was no program to run. */
const wiringAlone = (built: BuildResult) => `the wiring alone, because ${
  built.unavailable ? `I could not build the sketch: ${built.unavailable.replace(/\.$/, '')}` : 'the sketch does not build'}`;

/** Measure while the canvas simulation runs, or in a run of its own when it is stopped. */
async function measure(ctx: ToolContext, red: PinRef, black: PinRef | null): Promise<{ reading: VoltageReport | null; from: string }> {
  const meter = new VoltageMeter();
  for (let i = 0; i < LIVE_SAMPLES; i++) {
    const running = ctx.live((e) => { meter.sample(e, { red, black }); return true; });
    if (!running) break;
    await wait(LIVE_SAMPLE_MS);
    ctx.signal?.throwIfAborted();
  }
  const live = meter.report();
  if (live) return { reading: live, from: 'the running simulation' };
  const built = await ctx.build();
  const run = await runHeadless({ ...ctx.circuit(), hex: built.hex, seconds: MEASURE_SECONDS, probes: [{ red, black }], signal: ctx.signal });
  return { reading: run.probes[0], from: built.hex ? `a ${MEASURE_SECONDS} s test run` : wiringAlone(built) };
}

export async function measureVoltage(ctx: ToolContext, red: PinRef, black: PinRef | null = null): Promise<string> {
  const { parts } = ctx.circuit();
  const name = (r: PinRef) => `${parts.find((p) => p.id === r.partId)?.label}:${r.pin}`;
  const { reading, from } = await measure(ctx, red, black);
  return `${describeVoltage(black ? `${name(red)} relative to ${name(black)}` : name(red), reading)} (From ${from}.)`;
}

export async function inspectPart(ctx: ToolContext, part: Part): Promise<string> {
  const circuit = ctx.circuit();
  const live = ctx.live((e) => explainPart(e, circuit, part, true));
  if (live) return live;
  const built = await ctx.build();
  let answer = '';
  await runHeadless({
    ...circuit, hex: built.hex, seconds: 1, signal: ctx.signal,
    atEnd: (e) => { answer = explainPart(e, circuit, part, built.hex !== null); },
  });
  return built.hex ? answer : `${answer} (From ${wiringAlone(built)}.)`;
}

/** Test-run input from the model: parts by label, values as numbers. */
function readInputs(raw: unknown, parts: Part[]): HeadlessInput[] {
  if (!Array.isArray(raw)) return exerciseInputs(parts);
  return raw.slice(0, 20).flatMap((i) => {
    const part = parts.find((p) => p.label.toLowerCase() === String(i?.part).toLowerCase() || p.id === i?.part);
    const value = Number(i?.value);
    if (!part || !Number.isFinite(value)) return [];
    return [{ partId: part.id, value, channel: typeof i.channel === 'string' ? i.channel : undefined, at: Number(i.at) || 0 }];
  });
}

/** A test run, small enough to send back to the model. */
export function summarizeRun(run: RunReport) {
  return {
    seconds: run.seconds, ...(run.cutShort ? { cutShort: 'The computer was too slow to finish the run.' } : {}),
    leds: run.leds.map((l) => ({
      led: l.label, flashes: l.flashes, brightest: round(l.peak), litForSeconds: round(l.onFraction * run.seconds),
    })),
    servos: run.servos, buzzersHz: run.buzzers, displays: run.displays,
    serial: run.serial.slice(-MAX_SERIAL),
    problems: run.problems.map((p) => p.message),
  };
}

export const describeError = (e: CompileError) =>
  `${e.file} line ${e.line}: ${e.message}${e.suggestion ? ` (did you mean ${e.suggestion}?)` : ''}`;

const HANDLERS: Record<string, (ctx: ToolContext, args: Record<string, unknown>) => unknown> = {
  check_wiring: (ctx) => {
    const { parts, wires } = ctx.circuit();
    const problems = checkCircuit(parts, wires);
    return problems.length > 0 ? problems.map((p) => `${p.level}: ${p.message}`) : 'No wiring problems found.';
  },
  trace_pin: async (ctx, { pin }) => {
    const { parts, wires } = ctx.circuit();
    const ref = parsePin(String(pin ?? ''), { parts });
    if (!ref) return { error: `There is no pin "${pin}". Use a label and pin such as "D1:A".` };
    let joined: string[] = [];
    await runHeadless({ parts, wires, hex: null, seconds: 0.1, atEnd: (e) => { joined = tracePin(e, parts, ref); } });
    return joined.length > 0 ? { connectedTo: joined } : 'Nothing is connected to this pin.';
  },
  measure_voltage: async (ctx, { red, black }) => {
    const circuit = ctx.circuit();
    const r = parsePin(String(red ?? ''), circuit);
    const b = black ? parsePin(String(black), circuit) : null;
    if (!r || (black && !b)) return { error: `There is no pin "${r ? black : red}". Use a label and pin such as "D1:A".` };
    return measureVoltage(ctx, r, b);
  },
  inspect_part: async (ctx, { part }) => {
    const found = ctx.circuit().parts.find((p) => p.id === part || p.label.toLowerCase() === String(part ?? '').toLowerCase());
    return found ? inspectPart(ctx, found) : { error: `There is no part labelled "${part}".` };
  },
  compile_sketch: async (ctx) => {
    const built = await ctx.build();
    if (built.unavailable) return { error: built.unavailable };
    return built.ok ? 'The sketch builds.' : { errors: built.errors.map(describeError) };
  },
  run_simulation: async (ctx, { seconds, inputs }) => {
    const built = await ctx.build();
    if (!built.hex) return { error: built.unavailable ?? 'The sketch does not build.', errors: built.errors.map(describeError) };
    const { parts, wires } = ctx.circuit();
    return summarizeRun(await runHeadless({
      parts, wires, hex: built.hex, seconds: Number(seconds) || VERIFY_SECONDS, inputs: readInputs(inputs, parts), signal: ctx.signal,
    }));
  },
  read_serial: (ctx) => ctx.serial().slice(-MAX_SERIAL) || 'The Serial Monitor is empty.',
};

export const TOOL_NAMES = Object.keys(HANDLERS);

/** What a tool call did, for the list of steps in the chat. */
export function describeTool({ name, args }: ToolCall): string {
  switch (name) {
    case 'check_wiring': return 'Checked the wiring';
    case 'trace_pin': return `Traced ${args.pin ?? 'a pin'}`;
    case 'measure_voltage': return `Measured ${args.red ?? 'a pin'}${args.black ? ` against ${args.black}` : ''}`;
    case 'inspect_part': return `Looked at ${args.part ?? 'a part'}`;
    case 'compile_sketch': return 'Built the sketch';
    case 'run_simulation': return 'Ran the circuit';
    case 'read_serial': return 'Read the Serial output';
    default: return name;
  }
}

/** Run one tool. A tool that fails reports it, so the model can try something else. */
export async function runTool(ctx: ToolContext, { name, args }: ToolCall): Promise<unknown> {
  try {
    return await HANDLERS[name](ctx, args);
  } catch (err) {
    if (ctx.signal?.aborted) throw err;
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ── Checking a change ────────────────────────────────────────────────────────

export interface CheckStep {
  label: string;
  ok: boolean;
}

export interface Verification {
  /** 'unchecked' means the compiler couldn't run, so only the wiring was looked at. */
  status: 'passed' | 'failed' | 'unchecked';
  issues: string[];
  hex: string | null;
  run: RunReport | null;
  reason?: string;
}

/** Which of these LEDs and displays never did anything, even with every button pressed. */
function idleOutputs(run: RunReport, parts: Part[]): string[] {
  const peaks = new Map<string, number>();
  for (const led of run.leds) {
    const label = led.label.split(':')[0];
    peaks.set(label, Math.max(peaks.get(label) ?? 0, led.peak));
  }
  const dark = parts.filter((p) => (peaks.get(p.label) ?? 1) < 0.02).map((p) => p.label);
  const blank = parts.filter((p) => /^lcd|^ssd1306/.test(p.type))
    .filter((p) => !run.displays[p.label] || /^\(blank\)|^0 pixels/.test(run.displays[p.label])).map((p) => p.label);
  return [
    ...dark.map((l) => `${l} never lit during a ${run.seconds} s run, even with the buttons pressed and knobs turned.`),
    ...blank.map((l) => `${l} never showed anything during a ${run.seconds} s run.`),
  ];
}

/**
 * Check the wiring, build the sketch and run both, stopping at the first stage
 * that fails. `known` holds the wiring faults from before the change, which
 * aren't its fault.
 */
export async function verifyProject(
  ctx: ToolContext,
  onStep: (step: CheckStep) => void = () => {},
  known: Diagnostic[] = [],
): Promise<Verification> {
  const { parts, wires } = ctx.circuit();
  const old = new Set(known.map((d) => d.key));
  const faults = checkCircuit(parts, wires).filter(isFault);
  const wiring = faults.filter((d) => !old.has(d.key));
  onStep({ label: wiring.length ? `Wiring: ${wiring.length} problem${wiring.length === 1 ? '' : 's'}` : 'Wiring checked', ok: wiring.length === 0 });
  const failed = (issues: string[], rest: Partial<Verification> = {}): Verification =>
    ({ status: 'failed', issues, hex: null, run: null, ...rest });
  if (wiring.some((d) => d.level === 'error')) return failed(wiring.map((d) => d.message));

  const built = await ctx.build();
  ctx.signal?.throwIfAborted();
  if (built.unavailable) {
    onStep({ label: 'Could not build the sketch', ok: false });
    if (wiring.length > 0) return failed(wiring.map((d) => d.message));
    return { status: 'unchecked', issues: [], hex: null, run: null, reason: built.unavailable };
  }
  onStep({ label: built.ok ? 'Sketch built' : `Build: ${built.errors.length} error${built.errors.length === 1 ? '' : 's'}`, ok: built.ok });
  if (!built.ok || !built.hex) return failed([...wiring.map((d) => d.message), ...built.errors.map(describeError)]);

  // A part with a wiring fault can't be expected to work, and the fault is already reported.
  const working = parts.filter((p) => !faults.some((d) => d.partId === p.id));
  // The canvas refuses to run a circuit with errors, so a sketch written for one is only built.
  if (faults.some((d) => d.level === 'error')) return { status: 'passed', issues: [], hex: built.hex, run: null };

  const run = await runHeadless({
    parts, wires, hex: built.hex, seconds: VERIFY_SECONDS, inputs: exerciseInputs(parts), signal: ctx.signal,
    // A traffic light can take a while to reach its last LED, so look longer before calling one dead.
    needsLonger: (soFar) => idleOutputs(soFar, working).length > 0,
  });
  const seen = new Set(faults.map((d) => d.key));
  const issues = [
    ...wiring.map((d) => d.message),
    ...run.problems.filter((d) => isFault(d) && !seen.has(d.key)).map((d) => d.message),
    ...(run.cutShort ? [] : idleOutputs(run, working)),
  ];
  onStep({ label: `Simulated ${run.seconds} s${issues.length ? `: ${issues.length} problem${issues.length === 1 ? '' : 's'}` : ''}`, ok: issues.length === 0 });
  return { status: issues.length > 0 ? 'failed' : 'passed', issues, hex: built.hex, run };
}
