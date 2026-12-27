/**
 * Native tool-calling agent loop for SimuIDE Sandbox:
 *   understand -> plan -> call tools -> verify_build -> run_simulation
 *   -> check pin states & LED sequence over time -> self-repair (up to 3 attempts).
 *
 * All mutations run inside a single batch transaction so ONE Ctrl+Z undoes the whole turn.
 */
import { checkCircuit } from '@/sim/engine';
import { DESTRUCTIVE_TOOLS, MUTATING_TOOLS } from '../core/protocol.mjs';
import type { CheckStep } from '../toolkit';
import {
  describeSandboxTool,
  executeSandboxTool,
  type SandboxStoreAdapter,
  type SandboxToolCall,
} from '../toolkit/sandboxTools';

const MAX_ITERATIONS = 14;
const MAX_REPAIR_ATTEMPTS = 3;

const DELETE_INTENT_RE = /\b(?:remov(?:e|ing)|delet(?:e|ing)|clear(?:ing)?|replac(?:e|ing)|swap(?:\s+out)?|drop|take\s+out|disconnect|unwire|reset)\b/i;

export const explicitlyAllowsDeletion = (question: string): boolean => DELETE_INTENT_RE.test(String(question || ''));

export interface SandboxTurnMessage {
  role: 'assistant' | 'tool' | 'user';
  id?: string;
  name?: string;
  text?: string;
  toolCalls?: SandboxToolCall[];
  result?: unknown;
}

export interface SandboxAgentHost {
  adapter: SandboxStoreAdapter;
  board: () => string;
  describeErrors: () => { level: string; message: string }[];
  compilerDiagnostics: () => string[];
  beginBatch: () => void;
  commitBatch: () => void;
  abortBatch: () => void;
  ask: (
    body: Record<string, unknown>,
    options?: { signal?: AbortSignal }
  ) => Promise<{ status: number; payload: Record<string, unknown> }>;
}

export interface SandboxAgentOptions {
  question: string;
  history?: { role: string; text: string }[];
  voiceMode?: boolean;
  confirmed?: boolean;
  signal?: AbortSignal;
  onStep?: (step: CheckStep) => void;
}

export interface SandboxAgentResult {
  status: 'answered' | 'changed' | 'failed' | 'needs_confirmation' | 'broken';
  text: string;
  mutated: boolean;
  verified: boolean;
  repairAttempts: number;
  toolCallsExecuted: SandboxToolCall[];
  pendingDescription?: string;
  error?: { status: number; payload: unknown };
}

function summarizeIssues(verifyRes: Record<string, unknown>, simRes: Record<string, unknown> | null): string[] {
  const issues: string[] = [];
  const wiring = Array.isArray(verifyRes.wiringProblems) ? verifyRes.wiringProblems : [];
  for (const w of wiring) {
    const rec = w as { level?: string; message?: string };
    if (rec.level === 'error' && rec.message) issues.push(`Wiring error: ${rec.message}`);
  }
  if (Array.isArray(verifyRes.ruleIssues)) {
    for (const r of verifyRes.ruleIssues) issues.push(`Rule: ${String(r)}`);
  }
  if (Array.isArray(verifyRes.compileErrors)) {
    for (const c of verifyRes.compileErrors) issues.push(`Compile error: ${String(c)}`);
  }
  if (simRes) {
    if (simRes.ok === false && typeof simRes.error === 'string') {
      issues.push(`Simulation error: ${simRes.error}`);
    }
    const simProblems = Array.isArray(simRes.problems) ? simRes.problems : [];
    for (const p of simProblems) {
      const s = String(p);
      if (/^error:/i.test(s) && !issues.some((i) => i.includes(s))) issues.push(s);
    }
  }
  return issues;
}

export async function runSandboxAgent(
  host: SandboxAgentHost,
  options: SandboxAgentOptions
): Promise<SandboxAgentResult> {
  const { question, history = [], voiceMode = false, confirmed = false, signal, onStep = () => {} } = options;
  const allowDelete = confirmed || explicitlyAllowsDeletion(question);

  const initialPartIds = new Set(host.adapter.getParts().map((p) => p.id));
  const initialPartLabels = new Set(host.adapter.getParts().map((p) => p.label.toLowerCase()));
  const initialWireIds = new Set(host.adapter.getWires().map((w) => w.id));

  const turnMessages: SandboxTurnMessage[] = [];
  const toolCallsExecuted: SandboxToolCall[] = [];
  let mutated = false;
  let needsVerification = false;
  let lastVerifyOk = false;
  let lastSimOk = false;
  let repairAttempts = 0;
  let batchOpen = false;
  let lastText = '';

  const ensureBatch = () => {
    if (!batchOpen) {
      host.beginBatch();
      batchOpen = true;
    }
  };
  const closeBatch = (commit: boolean) => {
    if (!batchOpen) return;
    batchOpen = false;
    if (commit) host.commitBatch();
    else host.abortBatch();
  };

  try {
    for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
      signal?.throwIfAborted();
      const parts = host.adapter.getParts();
      const wires = host.adapter.getWires();
      const files = host.adapter.getFiles();
      const mainFile = files.find((f) => f.id === host.adapter.getMainFileId()) ?? files[0];

      const { status, payload } = await host.ask({
        mode: 'sandbox_tools',
        question,
        history,
        voiceMode,
        board: host.board(),
        circuit: {
          parts: parts.map((p) => ({ id: p.id, label: p.label, type: p.type, x: p.x, y: p.y, rotation: p.rotation, attrs: p.attrs })),
          wires: wires.map((w) => ({ id: w.id, from: w.from, to: w.to, color: w.color })),
        },
        codeFile: mainFile?.name ?? 'sketch.ino',
        code: mainFile?.content ?? '',
        otherFiles: files.filter((f) => f.id !== mainFile?.id).map((f) => ({ name: f.name, content: f.content })),
        wiringSummary: host.describeErrors(),
        compilerDiagnostics: host.compilerDiagnostics(),
        serial: host.adapter.serial(),
        turnMessages,
      }, { signal });
      signal?.throwIfAborted();

      if (status !== 200) {
        closeBatch(mutated);
        return {
          status: 'failed',
          text: lastText,
          mutated,
          verified: false,
          repairAttempts,
          toolCallsExecuted,
          error: { status, payload },
        };
      }

      const text = typeof payload.text === 'string' ? payload.text.trim() : '';
      if (text) lastText = text;
      const calls: SandboxToolCall[] = Array.isArray(payload.toolCalls) ? (payload.toolCalls as SandboxToolCall[]) : [];

      if (calls.length > 0) {
        // Guardrail: ask before deleting pre-existing user parts/wires unless explicitly requested or confirmed.
        if (!allowDelete) {
          for (const call of calls) {
            if (!DESTRUCTIVE_TOOLS.has(call.name)) continue;
            const rawTarget = String(call.args?.id ?? '');
            const hitsExistingPart = call.name === 'remove_component'
              && (initialPartIds.has(rawTarget) || initialPartLabels.has(rawTarget.toLowerCase()));
            const hitsExistingWire = call.name === 'disconnect_wire'
              && (initialWireIds.has(rawTarget) || !rawTarget);
            if (hitsExistingPart || hitsExistingWire) {
              closeBatch(false);
              const desc = call.name === 'remove_component'
                ? `remove existing component "${rawTarget}" and its attached wires`
                : 'disconnect an existing wire from your circuit';
              return {
                status: 'needs_confirmation',
                text: `I need your confirmation to ${desc}. Click Confirm to proceed or Cancel to keep your circuit as it is.`,
                pendingDescription: desc,
                mutated: false,
                verified: false,
                repairAttempts,
                toolCallsExecuted,
              };
            }
          }
        }

        turnMessages.push({ role: 'assistant', text, toolCalls: calls });

        for (const call of calls) {
          signal?.throwIfAborted();
          if (MUTATING_TOOLS.has(call.name)) {
            ensureBatch();
          }
          const result = await executeSandboxTool(host.adapter, call);
          toolCallsExecuted.push(call);
          const ok = !(result as { error?: unknown }).error && (call.name !== 'verify_build' || result.ok !== false);
          onStep({ label: describeSandboxTool(call), ok });
          turnMessages.push({
            role: 'tool',
            id: call.id || `call_${call.name}`,
            name: call.name,
            result,
          });

          if (MUTATING_TOOLS.has(call.name) && !(result as { error?: unknown }).error) {
            mutated = true;
            needsVerification = true;
            lastVerifyOk = false;
            lastSimOk = false;
          }
          if (call.name === 'verify_build') {
            lastVerifyOk = Boolean(result.ok);
          }
          if (call.name === 'run_simulation') {
            lastSimOk = Boolean(result.ok);
          }
        }
        continue;
      }

      // Model finished calling tools — verify every mutation before claiming success!
      if (mutated && needsVerification && (!lastVerifyOk || !lastSimOk)) {
        const verifyCall: SandboxToolCall = { name: 'verify_build', args: {} };
        const verifyRes = await executeSandboxTool(host.adapter, verifyCall);
        toolCallsExecuted.push(verifyCall);
        lastVerifyOk = Boolean(verifyRes.ok);
        onStep({ label: 'Verified wiring & build', ok: lastVerifyOk });

        let simRes: Record<string, unknown> | null = null;
        const canSimulate = Boolean(verifyRes.hexAvailable) && !(Array.isArray(verifyRes.compileErrors) && verifyRes.compileErrors.length > 0);
        if (canSimulate) {
          const simCall: SandboxToolCall = { name: 'run_simulation', args: { seconds: 3, start_canvas: true } };
          simRes = await executeSandboxTool(host.adapter, simCall);
          toolCallsExecuted.push(simCall);
          lastSimOk = Boolean(simRes.ok);
          onStep({ label: 'Simulated 3 s', ok: lastSimOk });
        }

        const issues = summarizeIssues(verifyRes, simRes);
        if (issues.length === 0 && lastVerifyOk && lastSimOk) {
          needsVerification = false;
          closeBatch(true);
          return {
            status: 'changed',
            text: lastText || 'Updated the circuit and code, verified the build, and started the simulation.',
            mutated: true,
            verified: true,
            repairAttempts,
            toolCallsExecuted,
          };
        }

        // Self-repair up to 3 attempts
        if (repairAttempts < MAX_REPAIR_ATTEMPTS && iter < MAX_ITERATIONS - 1) {
          repairAttempts++;
          turnMessages.push({ role: 'assistant', text: lastText });
          turnMessages.push({
            role: 'user',
            text: `Verification failed (attempt ${repairAttempts}/${MAX_REPAIR_ATTEMPTS}). Fix these exact issues using the tools, then verify and run again:\n- ${issues.join('\n- ')}`,
          });
          continue;
        }

        closeBatch(true);
        const remaining = issues.length > 0 ? issues.join(' ') : 'Build or simulation did not pass.';
        const finalMsg = verifyRes.unavailable
          ? `${lastText}\n\nChanges were applied, but I could not verify the build because the compiler is unavailable: ${String(verifyRes.unavailable)}`.trim()
          : `${lastText}\n\nI could not verify a clean run after ${repairAttempts} repair attempt(s): ${remaining}`.trim();
        return {
          status: 'broken',
          text: finalMsg,
          mutated: true,
          verified: false,
          repairAttempts,
          toolCallsExecuted,
        };
      }

      closeBatch(mutated);
      // Ensure diagnostics stay fresh after edits
      if (mutated) {
        const fresh = checkCircuit(host.adapter.getParts(), host.adapter.getWires());
        host.adapter.setProblems(fresh);
      }
      return {
        status: mutated ? 'changed' : 'answered',
        text: lastText || (mutated ? 'Applied the requested changes.' : 'I did not receive an answer. Try rephrasing your request.'),
        mutated,
        verified: mutated ? (lastVerifyOk && lastSimOk) : true,
        repairAttempts,
        toolCallsExecuted,
      };
    }

    closeBatch(mutated);
    return {
      status: mutated ? 'broken' : 'answered',
      text: lastText
        ? `${lastText}\n\nReached the step limit before finishing verification.`
        : 'I reached the step limit before finishing. Try breaking your request into smaller steps.',
      mutated,
      verified: false,
      repairAttempts,
      toolCallsExecuted,
    };
  } catch (err) {
    closeBatch(false);
    throw err;
  }
}
