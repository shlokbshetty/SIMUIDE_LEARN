/** The Sandbox chat: its messages, and one turn at a time with Pico. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { sketchFilesForBuild, useProjectStore } from '@/project/projectStore';
import { checkCircuit } from '@/sim/engine';
import { useArduinoStore } from '@/store/arduinoStore';
import { useSimulationStore } from '@/store/simulationStore';
import { askTutor } from '../core/client.mjs';
import { verifyProject, type CheckStep } from '../toolkit';
import { createProjectStoreAdapter } from '../toolkit/sandboxTools';
import type { ProjectChange } from './agentLoop';
import { checkTutorHealth, DEFAULT_TUTOR_HEALTH, formatTutorFailure } from './aiHealth';
import { fixBuild as runFix } from './fixBuild';
import { buildFiles, createFixHost, createHost, hasChanges, newUndo, publishBuild, undoChanges, type UndoState } from './host';
import { MODEL_UNAVAILABLE_MESSAGE } from './offline';
import { runSandboxAgent } from './sandboxAgent';

export interface ChatMessage {
  id: number;
  role: 'assistant' | 'user';
  text: string;
  /** When it was sent, in milliseconds. */
  at: number;
  /** Said aloud in a voice conversation. */
  spoken?: boolean;
  /** Still being written. */
  pending?: boolean;
  /** What Pico measured and checked for this answer. */
  steps?: CheckStep[];
  /** A circuit or sketch the student can choose to use. */
  offer?: ProjectChange | null;
  /** Original question awaiting confirmation before removing/replacing existing user work. */
  confirmQuestion?: string;
  /** The question to send again after a failure. */
  retry?: string;
  isError?: boolean;
}

/** Drives the "Pico is thinking" line under the chat. */
export interface TutorRequest {
  phase: 'connecting' | 'waiting' | 'answered' | 'local' | 'error';
  started: number;
  finished?: number;
  parts: number;
  wires: number;
}

type Outcome = Pick<ChatMessage, 'text' | 'offer' | 'retry' | 'isError' | 'confirmQuestion'> & { phase: 'answered' | 'local' | 'error' };

interface Turn {
  signal: AbortSignal;
  undo: UndoState;
  onText: (text: string) => void;
  onStep: (step: CheckStep) => void;
  /** Whether the AI can be reached, checked again if it couldn't be last time. */
  connect: () => Promise<boolean>;
}

export interface TutorOptions {
  onRun: () => void;
  onShowCanvas: () => void;
  onShowSketch: (fileId: string) => void;
}

const GREETING = 'Ask Pico to build circuits, edit wiring or code, or diagnose why something isn’t working.';
const HISTORY = 10;
const HISTORY_CHARS = 400;

export function useTutor(options: TutorOptions) {
  const ui = useRef(options);
  useEffect(() => { ui.current = options; });

  const nextId = useRef(1);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [{ id: 0, role: 'assistant', text: GREETING, at: Date.now() }]);
  const latestMessages = useRef(messages);
  useEffect(() => { latestMessages.current = messages; });
  const [request, setRequest] = useState<TutorRequest | null>(null);
  const [lastChange, setLastChange] = useState<UndoState | null>(null);
  const turn = useRef<AbortController | null>(null);

  const [health, setHealth] = useState(DEFAULT_TUTOR_HEALTH);
  const online = useRef(false);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const refreshHealth = useCallback(async () => {
    setCheckingHealth(true);
    const next = await checkTutorHealth();
    online.current = next.online;
    setHealth(next);
    setCheckingHealth(false);
    return next.online;
  }, []);
  useEffect(() => { void refreshHealth(); }, [refreshHealth]);
  useEffect(() => () => turn.current?.abort(), []);

  const add = useCallback((message: Omit<ChatMessage, 'id' | 'at'>) => {
    const id = nextId.current++;
    setMessages((all) => [...all, { ...message, id, at: Date.now() }]);
    return id;
  }, []);
  const say = useCallback((text: string) => { add({ role: 'assistant', text }); }, [add]);

  /** Runs one job in the chat. Resolves with what Pico said, or null if it was stopped. */
  const takeTurn = useCallback(async (job: (turn: Turn) => Promise<Outcome>, { spoken = false, retry }: { spoken?: boolean; retry?: string } = {}) => {
    const controller = new AbortController();
    turn.current = controller;
    const { signal } = controller;
    const undo = newUndo();
    const id = add({ role: 'assistant', text: '', pending: true, spoken });
    const update = (change: (m: ChatMessage) => Partial<ChatMessage>) =>
      setMessages((all) => all.map((m) => (m.id === id ? { ...m, ...change(m) } : m)));

    const { parts, wires } = useProjectStore.getState();
    const started = performance.now();
    const setPhase = (phase: TutorRequest['phase'], finished?: number) =>
      setRequest({ phase, started, finished, parts: parts.length, wires: wires.length });
    setPhase('waiting');

    const finish = ({ phase, ...outcome }: Outcome) => {
      update(() => ({ pending: false, ...outcome }));
      setPhase(phase, performance.now());
      return outcome.text;
    };
    try {
      return finish(await job({
        signal, undo,
        onText: (text) => update(() => ({ text })),
        onStep: (step) => update((m) => ({ steps: [...(m.steps ?? []), step] })),
        connect: async () => {
          if (online.current) return true;
          setPhase('connecting');
          const reachable = await refreshHealth();
          signal.throwIfAborted();
          setPhase('waiting');
          return reachable;
        },
      }));
    } catch (err) {
      if (signal.aborted) {
        update((m) => ({ pending: false, text: m.text || 'Stopped.' }));
        setRequest(null);
        return null;
      }
      return finish({ phase: 'error', text: formatTutorFailure(0, { error: err instanceof Error ? err.message : String(err) }), isError: true, retry });
    } finally {
      if (turn.current === controller) turn.current = null;
      if (hasChanges(undo)) setLastChange(undo);
    }
  }, [add, refreshHealth]);

  const showChange = useCallback((circuit: boolean, fileId: string) => {
    if (!circuit) { ui.current.onShowSketch(fileId); return; }
    window.dispatchEvent(new CustomEvent('simuide-reset-view'));
    ui.current.onShowCanvas();
  }, []);

  const failure = useCallback((error: { status: number; payload: unknown }) => {
    if (error.status === 503) { online.current = false; setHealth((h) => ({ ...h, online: false })); }
    return formatTutorFailure(error.status, error.payload);
  }, []);

  const ask = useCallback(async (question: string, { voiceMode = false, confirmed = false } = {}): Promise<string | null> => {
    const q = question.trim();
    if (!q || turn.current) return null;
    const history = latestMessages.current.filter((m) => m.text && !m.isError).slice(-HISTORY)
      .map((m) => ({ role: m.role === 'user' ? 'user' : 'model', text: m.text.slice(0, HISTORY_CHARS) }));
    if (!confirmed) add({ role: 'user', text: q, spoken: voiceMode });
    return takeTurn(async ({ signal, onStep, connect }) => {
      if (!await connect()) {
        return { phase: 'error', isError: true, retry: q, text: MODEL_UNAVAILABLE_MESSAGE };
      }

      const adapter = createProjectStoreAdapter({
        build: () => buildFiles(sketchFilesForBuild()),
        onCircuitChange: () => {
          window.dispatchEvent(new CustomEvent('simuide-reset-view'));
          ui.current.onShowCanvas();
        },
        onCodeChange: (fileId) => ui.current.onShowSketch(fileId),
        signal,
      });

      const result = await runSandboxAgent({
        adapter,
        board: () => useArduinoStore.getState().selectedBoard.fqbn || 'arduino:avr:uno',
        describeErrors: () => {
          const { parts, wires } = useProjectStore.getState();
          const all = [...checkCircuit(parts, wires), ...useSimulationStore.getState().problems];
          return [...new Map(all.map((p) => [p.key, { level: p.level, message: p.message }])).values()];
        },
        compilerDiagnostics: () =>
          useArduinoStore.getState().outputLog
            .filter((l) => l.type === 'error' || l.type === 'stderr')
            .map((l) => l.text)
            .slice(-10),
        beginBatch: () => useProjectStore.getState().beginBatch(),
        commitBatch: () => useProjectStore.getState().commitBatch(),
        abortBatch: () => useProjectStore.getState().abortBatch(),
        ask: (body, opts) => askTutor(body, { signal: opts?.signal }),
      }, { question: q, history, voiceMode, confirmed, signal, onStep });

      if (result.error) {
        return { phase: 'error', isError: true, retry: q, text: [result.text, failure(result.error)].filter(Boolean).join('\n\n') };
      }
      if (result.status === 'needs_confirmation') {
        return { phase: 'answered', text: result.text, confirmQuestion: q };
      }
      if (result.mutated) {
        // Trigger UI Undo availability via projectStore's unified Ctrl+Z snapshot
        setLastChange(null);
      }
      return { phase: result.status === 'broken' ? 'error' : 'answered', isError: result.status === 'broken', text: result.text };
    }, { spoken: voiceMode, retry: q });
  }, [add, takeTurn, failure]);

  const confirmAction = useCallback(async ({ id, confirmQuestion }: ChatMessage) => {
    if (!confirmQuestion || turn.current) return;
    setMessages((all) => all.map((m) => (m.id === id ? { ...m, confirmQuestion: undefined } : m)));
    await ask(confirmQuestion, { confirmed: true });
  }, [ask]);

  const cancelAction = useCallback(({ id }: ChatMessage) => {
    setMessages((all) => all.map((m) => (m.id === id ? { ...m, confirmQuestion: undefined, text: 'Cancelled — your circuit was left unchanged.' } : m)));
  }, []);

  const fixBuild = useCallback(async () => {
    if (turn.current) return;
    add({ role: 'user', text: 'Fix the build errors' });
    await takeTurn(async ({ signal, undo, onText, onStep, connect }) => {
      const reachable = await connect();
      const result = await runFix(createFixHost({ undo, signal, online: reachable, onChange: showChange }), { signal, onText, onStep });
      if (result.hex) publishBuild(result.hex);
      if (result.error) return { phase: 'error', isError: true, text: `${result.text}\n\n${failure(result.error)}` };
      return { phase: reachable ? 'answered' : 'local', text: result.text };
    });
  }, [add, takeTurn, showChange, failure]);

  /** Use a circuit or sketch Pico offered, and check it like any other change. */
  const applyOffer = useCallback(async ({ id, offer }: ChatMessage) => {
    if (!offer || turn.current) return;
    setMessages((all) => all.map((m) => (m.id === id ? { ...m, offer: null } : m)));
    await takeTurn(async ({ signal, undo, onStep }) => {
      const host = createHost({ undo, signal, onChange: showChange });
      const { parts, wires } = useProjectStore.getState();
      const notes = host.apply(offer);
      const checked = await verifyProject(host.tools, onStep, checkCircuit(parts, wires));
      const verdict = {
        passed: 'Applied. It builds, and I found no problems.',
        failed: `Applied, but there is a problem: ${checked.issues.join(' ')}`,
        unchecked: `Applied. I couldn't compile and test it: ${checked.reason}`,
      }[checked.status];
      return { phase: 'local', text: [verdict, ...notes].join('\n\n') };
    });
  }, [takeTurn, showChange]);

  const undoLast = useCallback(() => {
    if (turn.current) return;
    if (lastChange) {
      const { circuit, files, kept } = undoChanges(lastChange);
      setLastChange(null);
      const restored = [circuit && 'circuit', files > 0 && 'sketch'].filter(Boolean).join(' and ');
      say([
        restored && `Restored your previous ${restored}.`,
        kept.length > 0 && `You have edited ${kept.join(' and ')} since, so I kept your version.`,
      ].filter(Boolean).join(' '));
      return;
    }
    if (useProjectStore.getState().undo()) {
      say('Undid Pico’s last change.');
    }
  }, [lastChange, say]);

  const stop = useCallback(() => turn.current?.abort(), []);

  return {
    messages, request, health, checkingHealth, refreshHealth,
    working: request?.phase === 'connecting' || request?.phase === 'waiting',
    ask, fixBuild, applyOffer, confirmAction, cancelAction, say, stop,
    undo: lastChange ? undoLast : null,
  };
}
