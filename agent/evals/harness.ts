/** Runs golden cases through the same loop as the app, and grades what comes out. */
import { checkCircuit, SimEngine } from '@/sim/engine';
import { isLed, PART_DEFS } from '@/sim/parts';
import { runTurn, type AgentHost } from '../sandbox/agentLoop';
import { memoryHost, type MemoryProject } from '../sandbox/memoryHost';
import { verifyProject, type BuildResult } from '../toolkit';
import type { RunReport } from '../toolkit/headless';
import { unoPinsBehind } from '../toolkit/inspect';
import type { GoldenCase, Reply } from './cases';

export interface CaseResult {
  id: string;
  passed: boolean;
  /** Empty when it passed. */
  failures: string[];
  /** Times Pico was asked. More than one means it used tools or had to repair its work. */
  requests: number;
  repairs: number;
  ms: number;
  text: string;
}

const NO_COMPILER: BuildResult = { ok: false, hex: null, errors: [], unavailable: 'no compiler in this run' };
const CHANGES = new Set(['write_code', 'write_and_run', 'build_circuit', 'edit_circuit', 'build_and_run']);

const countParts = ({ parts }: MemoryProject, type: string) =>
  parts.filter((p) => p.type === type || (type === 'led' && isLed(p.type))).length;

/** Whether an Uno pin reaches any pin of a kind of part. */
function reaches({ parts, wires }: MemoryProject, pin: string, type: string): boolean {
  const engine = new SimEngine(parts, wires, null);
  return parts.filter((p) => p.type === type || (type === 'led' && isLed(p.type)))
    .some((p) => PART_DEFS.get(p.type)!.pins.some((own) => unoPinsBehind(engine, parts, { partId: p.id, pin: own }).includes(pin)));
}

const circuitOf = ({ parts, wires }: { parts: MemoryProject['parts']; wires: MemoryProject['wires'] }) =>
  JSON.stringify([parts.map(({ id, type, attrs }) => [id, type, attrs]), wires.map(({ from, to }) => [from, to])]);

/** The checks that need only the words. */
function gradeText({ expect }: GoldenCase, text: string): string[] {
  return [
    !text.trim() && 'said nothing',
    expect.says && !expect.says.test(text) && `should say something like ${expect.says}`,
    expect.neverSays?.test(text) && `should never say ${expect.neverSays}`,
  ].filter((f): f is string => typeof f === 'string');
}

function gradeProject({ expect, circuit, code = '' }: GoldenCase, project: MemoryProject, run: RunReport | null): string[] {
  const failures: string[] = [];
  const before = circuit ?? { parts: [], wires: [] };
  const changed = project.files.code !== code || circuitOf(project) !== circuitOf(before);
  if (changed !== (expect.outcome === 'change')) failures.push(changed ? 'changed the project when only asked a question' : 'changed nothing');
  for (const [type, n] of Object.entries(expect.parts ?? {})) {
    if (countParts(project, type) < n) failures.push(`needs ${n} × ${type}, has ${countParts(project, type)}`);
  }
  for (const [pin, type] of Object.entries(expect.pins ?? {})) {
    if (!reaches(project, pin, type)) failures.push(`pin ${pin} is not wired to a ${type}`);
  }
  for (const pattern of expect.code ?? []) if (!pattern.test(project.files.code)) failures.push(`the code has no ${pattern}`);
  if (expect.keeps === 'code' && project.files.code !== code) failures.push('rewrote the code');
  if (expect.keeps === 'circuit' && circuitOf(project) !== circuitOf(before)) failures.push('changed the circuit');
  if (expect.outcome === 'change') failures.push(...checkCircuit(project.parts, project.wires).filter((d) => d.level !== 'info').map((d) => d.message));
  const wrong = run && expect.run?.(run);
  if (wrong) failures.push(wrong);
  return failures;
}

export async function runCase(golden: GoldenCase, { ask, build }: {
  ask: AgentHost['ask'];
  /** Leave out to check everything but the compiled result. */
  build?: (code: string) => Promise<BuildResult>;
}): Promise<CaseResult> {
  const started = performance.now();
  let requests = 0;
  let repairs = 0;
  const tools: string[] = [];
  const counted: AgentHost['ask'] = async (body, options) => {
    requests++;
    if (body.repair) repairs++;
    const reply = await ask({ ...body, ...golden.body }, options);
    tools.push(...(reply.payload.tools ?? []).map((t: { name: string }) => t.name));
    return reply;
  };
  const result = (text: string, failures: string[]): CaseResult => ({
    id: golden.id, passed: failures.length === 0, failures, requests, repairs, ms: Math.round(performance.now() - started), text,
  });

  if (golden.body?.lessonId) {
    const { status, payload } = await counted({ question: golden.question, code: golden.code ?? '' });
    if (status !== 200) return result('', [`HTTP ${status}: ${payload.reason ?? ''}`]);
    const acted = payload.code || payload.circuit || CHANGES.has(payload.action);
    return result(payload.text, [...(acted ? ['did the work for the student'] : []), ...gradeText(golden, payload.text)]);
  }

  const { host, project } = memoryHost({
    circuit: golden.circuit, code: golden.code, ask: counted, build: async (code) => (build ? build(code) : NO_COMPILER),
  });
  const known = checkCircuit(project.parts, project.wires);
  let run: RunReport | null = null;
  const turn = await runTurn(host, {
    question: golden.question,
    check: async (onStep) => {
      const checked = await verifyProject(host.tools, onStep, known);
      run = checked.run;
      return checked;
    },
  });
  if (turn.status === 'failed') return result('', [`HTTP ${turn.error?.status}: ${(turn.error?.payload as Reply)?.reason ?? ''}`]);
  const wanted = golden.expect.tools;
  return result(turn.text, [
    ...(turn.status === 'broken' ? [`left problems behind: ${turn.issues.join(' ')}`] : []),
    ...(wanted && !tools.some((t) => wanted.includes(t)) ? [`answered without measuring (used ${tools.join(', ') || 'no tools'})`] : []),
    ...gradeProject(golden, project, run),
    ...gradeText(golden, turn.text),
  ]);
}

/** Answers with a case's reference replies instead of asking Gemini. */
export function replay(replies: Reply[]): AgentHost['ask'] {
  let next = 0;
  return async (_body, options) => {
    const payload: any = { text: '', action: null, code: null, circuit: null, tools: [], ...replies[Math.min(next++, replies.length - 1)] };
    options?.onText?.(payload.text);
    return { status: 200, payload };
  };
}
