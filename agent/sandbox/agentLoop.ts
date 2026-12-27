/**
 * One question to Pico, from start to finish:
 *
 *   ask → use tools → ask again → change the project → check it → repair → …
 *
 * A change is wired, compiled and simulated before the student is told it is
 * done. If that fails, the problems go back to Pico, a limited number of times.
 * No React and no stores here; `AgentHost` supplies both.
 */
import { checkCircuit } from '@/sim/engine';
import type { Part, Wire } from '@/project/types';
import type { askTutor } from '../core/client.mjs';
import type { AiCircuitPatch } from '../toolkit/circuit';
import { describeTool, runTool, verifyProject, type CheckStep, type ToolCall, type ToolContext, type Verification } from '../toolkit';

/** Most times to ask Pico in one turn, counting tool use and repairs. */
const MAX_STEPS = 7;
const MAX_REPAIRS = 2;

export interface ProjectChange {
  circuit?: AiCircuitPatch;
  code?: string;
}

/** What the project looked like at one moment, to notice the student editing it. */
export interface Revision {
  parts: Part[];
  wires: Wire[];
  files: unknown;
}

export interface AgentHost {
  tools: ToolContext;
  revision: () => Revision;
  /** The project as Pico sees it, read afresh for every request. */
  describe: () => Record<string, unknown>;
  /** Change the project. Returns notes about anything that was left out. */
  apply: (change: ProjectChange) => string[];
  ask: typeof askTutor;
}

export interface TurnOptions {
  question: string;
  history?: { role: string; text: string }[];
  voiceMode?: boolean;
  signal?: AbortSignal;
  /** What the compiler said about the code as it is now. */
  compilerErrors?: string[];
  /** How to check a change. The default checks the wiring, builds and simulates. */
  check?: (onStep: (step: CheckStep) => void) => Promise<Verification>;
  onText?: (textSoFar: string) => void;
  onStep?: (step: CheckStep) => void;
}

export interface TurnResult {
  /**
   * answered: nothing was changed. changed: a change was made and passed its checks.
   * unchecked: changed, but the compiler wasn't available. broken: changed, and problems remain.
   * edited: stopped because the student changed the project. failed: the request failed.
   */
  status: 'answered' | 'changed' | 'unchecked' | 'broken' | 'edited' | 'failed';
  text: string;
  /** The student asked for it to be run. */
  run: boolean;
  /** The compiled program, when the last build worked. */
  hex: string | null;
  issues: string[];
  /** Offered for the student to apply, because Pico wasn't asked to change anything. */
  offer: ProjectChange | null;
  error?: { status: number; payload: unknown };
}

const CIRCUIT_ACTIONS = new Set(['build_circuit', 'edit_circuit', 'build_and_run']);
const CODE_ACTIONS = new Set(['write_code', 'write_and_run', 'build_and_run', 'build_circuit', 'edit_circuit']);
const RUN_ACTIONS = new Set(['run_code', 'write_and_run', 'build_and_run']);

/** Moving a part doesn't matter to Pico; changing the circuit or the code does. */
function sameProject(a: Revision, b: Revision): boolean {
  return a.files === b.files && a.wires === b.wires && a.parts.length === b.parts.length
    && a.parts.every((p, i) => p.id === b.parts[i].id && p.type === b.parts[i].type && p.attrs === b.parts[i].attrs);
}

/** A whole sketch in the text of a reply. A short snippet is only an example, and must not replace the student's file. */
function sketchIn(text: string): string | undefined {
  const code = /```(?:cpp|c\+\+|arduino|ino)?\s*([\s\S]*?)```/i.exec(text)?.[1].trim();
  return code && /\bvoid\s+loop\s*\(/.test(code) ? code : undefined;
}

/** Runs one turn. Rejects only if it is aborted or the server can't be reached. */
export async function runTurn(host: AgentHost, options: TurnOptions): Promise<TurnResult> {
  const { question, history = [], voiceMode = false, signal, onText, onStep = () => {} } = options;
  const start = host.revision();
  const known = checkCircuit(start.parts, start.wires);
  const check = options.check ?? ((step) => verifyProject(host.tools, step, known));

  const toolResults: { tool: string; args: unknown; result: unknown }[] = [];
  let repair: { attempt: number; issues: string[] } | null = null;
  let changeText = '';
  let notes: string[] = [];
  let checked: Verification | null = null;
  let run = false;

  const finish = (status: TurnResult['status'], text: string, rest: Partial<TurnResult> = {}): TurnResult => ({
    status, text, run: run && status !== 'broken', hex: checked?.hex ?? null, issues: checked?.issues ?? [], offer: null, ...rest,
  });
  /** What was built, then what the last repair changed. */
  const story = (last: string) => [changeText, last !== changeText && last, ...notes].filter(Boolean).join('\n\n');
  const broken = (last = '') => finish('broken', `${story(last)}\n\nThis still has a problem: ${checked!.issues.join(' ')}`.trim());

  for (let stepsLeft = MAX_STEPS - 1; stepsLeft >= 0; stepsLeft--) {
    const before = host.revision();
    const { status, payload } = await host.ask({
      ...host.describe(), question, history, voiceMode, useTools: true, stepsLeft,
      ...(toolResults.length > 0 ? { toolResults } : {}),
      ...(repair ? { repair } : options.compilerErrors ? { compilerDiagnostics: options.compilerErrors } : {}),
    }, { onText, signal });
    signal?.throwIfAborted();

    if (status !== 200) {
      // An earlier change is still there, so report on that as well as the failure.
      return checked ? { ...broken(), error: { status, payload } } : finish('failed', '', { error: { status, payload } });
    }

    const text = String(payload.text || payload.answer || '');
    const action: string | null = payload.action ?? null;
    const calls: ToolCall[] = action ? [] : payload.tools ?? [];
    if (calls.length > 0 && stepsLeft > 0) {
      for (const call of calls) {
        const result = await runTool(host.tools, call);
        signal?.throwIfAborted();
        toolResults.push({ tool: call.name, args: call.args, result });
        onStep({ label: describeTool(call), ok: !(result as { error?: unknown } | null)?.error });
      }
      continue;
    }

    const circuit: AiCircuitPatch | undefined = payload.circuit ?? undefined;
    const code: string | undefined = payload.code ?? sketchIn(text);
    const change: ProjectChange = {
      ...(circuit && CIRCUIT_ACTIONS.has(action!) ? { circuit } : {}),
      ...(code && CODE_ACTIONS.has(action!) ? { code } : {}),
    };
    if (RUN_ACTIONS.has(action!)) run = true;

    if (!change.circuit && !change.code) {
      if (!checked) {
        if (CODE_ACTIONS.has(action!)) {
          return finish('answered', 'I did not get a complete change to make, so your project is as it was. Try asking again.', { run: false });
        }
        return finish('answered', text || 'I have no answer to that. Try asking it another way.', { offer: circuit || code ? { circuit, code } : null });
      }
      // Pico says the remaining issue is how the design should behave. A sketch that doesn't build never is.
      return checked.hex ? finish('changed', story(text), { issues: [] }) : broken(text);
    }

    if (!sameProject(before, host.revision())) {
      return finish('edited', checked
        ? `${changeText}\n\nYou edited the project while I was still checking it, so I stopped there.`.trim()
        : 'The circuit or sketch changed while I was working. Ask again to use the latest version.', { run: false });
    }

    notes = host.apply(change);
    changeText ||= text;
    const applied = host.revision();
    checked = await check(onStep);
    signal?.throwIfAborted();
    if (!sameProject(applied, host.revision())) {
      return finish('edited', `${story(text)}\n\nYou edited the project while I was checking it, so the check doesn't cover your latest version.`, { run: false, hex: null });
    }
    if (checked.status === 'passed') return finish('changed', story(text));
    if (checked.status === 'unchecked') return finish('unchecked', `${story(text)}\n\nI couldn't compile and test this: ${checked.reason}`);

    const attempt: number = (repair?.attempt ?? 0) + 1;
    if (attempt > MAX_REPAIRS || stepsLeft === 0) return broken(text);
    repair = { attempt, issues: checked.issues };
    // Readings from before the change no longer hold.
    toolResults.length = 0;
  }
  return checked ? broken() : finish('answered', 'I ran out of steps before finding an answer. Ask about one part or pin at a time.', { run: false });
}
