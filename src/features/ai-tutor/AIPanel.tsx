import { createElement, useEffect, useRef, useState } from 'react';
import { Code2, Mic, MicOff, PanelRightClose, Pause, Phone, PhoneOff, Play, RefreshCw, RotateCcw, Send, Undo2, VolumeX } from 'lucide-react';
import { useProjectStore } from '../../project/projectStore';
import { applyAiCircuit, describeSupportedParts, type AiCircuitPatch } from './aiCircuit';
import { checkTutorHealth, formatTutorFailure } from './aiHealth';
import { createSandboxVoiceSession, type SandboxVoiceSession, type VoiceSnapshot } from './sandboxVoice';
import type { Part, Wire } from '../../project/types';
import { useSimulationStore } from '../../store/simulationStore';
import { checkCircuit } from '../../sim/engine';

interface AIPanelProps {
  onBuild: () => void;
  onRun: () => void;
  onShowCanvas: () => void;
  onShowSketch: (id: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  darkMode?: boolean;
}

interface VoiceInput {
  start(): void;
  abort(): void;
  lang: string;
  onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
}
type VoiceConstructor = new () => VoiceInput;
const voiceWindow = window as Window & { SpeechRecognition?: VoiceConstructor; webkitSpeechRecognition?: VoiceConstructor };
const Recognition = voiceWindow.SpeechRecognition ?? voiceWindow.webkitSpeechRecognition;

interface TutorRequest {
  phase: 'connecting' | 'waiting' | 'answered' | 'local' | 'error';
  started: number;
  finished?: number;
  parts: number;
  wires: number;
}

interface ChatMsg {
  role: 'assistant' | 'user';
  text: string;
  code?: string;
  circuit?: AiCircuitPatch;
  retryPrompt?: string;
  isError?: boolean;
}

interface AiUndoState {
  code?: { id: string; before: string; after: string };
  circuit?: { beforeParts: Part[]; beforeWires: Wire[] };
}

function extractCppBlock(text: string): string | undefined {
  const m = text.match(/```(?:cpp|c\+\+|arduino|ino)?\s*([\s\S]*?)```/i);
  return m?.[1]?.trim() || undefined;
}

export function AIPanel({ onBuild, onRun, onShowCanvas, onShowSketch, collapsed, onToggleCollapse, darkMode = false }: AIPanelProps) {
  const dm = darkMode;
  const [geminiOnline, setGeminiOnline] = useState(false);
  const [geminiModel, setGeminiModel] = useState('gemini-2.5-flash');
  const [checkingHealth, setCheckingHealth] = useState(false);
  const microphone = useRef<VoiceInput | null>(null);
  const voiceSessionRef = useRef<SandboxVoiceSession | null>(null);
  const sendPromptRef = useRef<(overrideText?: string, opts?: { voiceMode?: boolean }) => Promise<string | null>>(async () => null);
  const [voiceSnap, setVoiceSnap] = useState<VoiceSnapshot>({
    state: 'idle',
    playing: false,
    active: false,
    muted: false,
    paused: false,
    interim: '',
    lastError: null,
  });
  const [listening, setListening] = useState(false);
  const [lastEdit, setLastEdit] = useState<AiUndoState | null>(null);
  const [input, setInput] = useState('');
  const [request, setRequest] = useState<TutorRequest | null>(null);
  const sending = request?.phase === 'connecting' || request?.phase === 'waiting';
  const voiceRequest = useRef<AbortController | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: 'assistant', text: 'Ask about your sandbox circuit, pin wiring, or sketch code.' },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  const refreshHealth = async () => {
    setCheckingHealth(true);
    const health = await checkTutorHealth();
    setGeminiOnline(health.online);
    setGeminiModel(health.model);
    setCheckingHealth(false);
    return health;
  };

  useEffect(() => {
    let mounted = true;
    void checkTutorHealth().then((health) => {
      if (!mounted) return;
      setGeminiOnline(health.online);
      setGeminiModel(health.model);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [messages]);

  const say = (text: string) => setMessages((prev) => [...prev, { role: 'assistant', text }]);

  const applyPatch = (circuit?: AiCircuitPatch, code?: string, switchTo: 'canvas' | 'code' = 'canvas') => {
    const store = useProjectStore.getState();
    const undo: AiUndoState = {};
    const notes: string[] = [];

    if (circuit) {
      undo.circuit = { beforeParts: store.parts, beforeWires: store.wires };
      const result = applyAiCircuit({ parts: store.parts, wires: store.wires }, circuit);
      store.applyCircuitSnapshot(result.parts, result.wires);
      useSimulationStore.getState().setProblems(checkCircuit(result.parts, result.wires));
      if (result.warnings.length > 0) notes.push(`Notes: ${result.warnings.join(' ')}`);
      window.dispatchEvent(new CustomEvent('simuide-reset-view'));
    }

    if (code) {
      const main = store.files.find((f) => f.id === store.mainFileId);
      if (main && main.content !== code) {
        undo.code = { id: main.id, before: main.content, after: code };
        store.setFileContent(main.id, code);
      }
    }

    if (undo.code || undo.circuit) setLastEdit(undo);
    if (switchTo === 'code') {
      const mainId = useProjectStore.getState().mainFileId;
      onShowSketch(mainId);
    } else {
      onShowCanvas();
    }
    if (notes.length > 0) say(notes.join(' '));
  };

  const undoWrite = () => {
    if (!lastEdit) return;
    const store = useProjectStore.getState();
    if (lastEdit.circuit) {
      store.applyCircuitSnapshot(lastEdit.circuit.beforeParts, lastEdit.circuit.beforeWires);
    }
    if (lastEdit.code) {
      const main = store.files.find((f) => f.id === store.mainFileId);
      if (main && lastEdit.code.id === main.id && main.content === lastEdit.code.after) {
        store.setFileContent(main.id, lastEdit.code.before);
      } else if (main && lastEdit.code.id === main.id) {
        say('Your sketch changed after my edit. Restored the circuit only and kept your latest code.');
      }
    }
    setLastEdit(null);
    say(lastEdit.circuit && lastEdit.code ? 'Restored your previous circuit and sketch.' : lastEdit.circuit ? 'Restored your previous circuit.' : 'Restored your previous sketch.');
  };

  const sendPrompt = async (overrideText?: string, opts?: { voiceMode?: boolean }): Promise<string | null> => {
    const q = (overrideText ?? input).trim();
    if (!q || sending || (listening && !overrideText)) return null;
    setInput('');
    const history = messages.slice(-10).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      text: m.text.slice(0, 400),
    }));
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    const started = performance.now();
    const turn = opts?.voiceMode ? new AbortController() : null;
    if (turn) voiceRequest.current = turn;

    const store = useProjectStore.getState();
    const main = store.files.find((f) => f.id === store.mainFileId);
    const problems = checkCircuit(store.parts, store.wires);
    const simProblems = useSimulationStore.getState().problems;
    const allProblems = [...problems, ...simProblems];

    const setPhase = (phase: TutorRequest['phase']) => {
      if (turn?.signal.aborted) return;
      const finished = phase === 'connecting' || phase === 'waiting' ? undefined : performance.now();
      if (turn && finished !== undefined) voiceRequest.current = null;
      setRequest({ phase, started, finished, parts: store.parts.length, wires: store.wires.length });
    };
    let online = geminiOnline;
    if (!online) {
      setPhase('connecting');
      const latestHealth = await refreshHealth();
      if (turn?.signal.aborted) return null;
      online = latestHealth.online;
    }

    if (online) {
      setPhase('waiting');
      try {
        const resp = await fetch('/api/tutor', {
          method: 'POST',
          signal: turn?.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: q,
            lessonId: 'sandbox',
            lessonTitle: store.name || 'Free Sandbox',
            board: 'wokwi-arduino-uno',
            language: 'arduino-cpp',
            parts: store.parts.map((p) => ({ id: p.id, label: p.label, type: p.type, x: p.x, y: p.y, rotation: p.rotation, attrs: p.attrs })),
            wires: store.wires.map((w) => ({ id: w.id, from: w.from, to: w.to })),
            pinPlan: store.wires.map((w) => `${w.from.partId}:${w.from.pin} -> ${w.to.partId}:${w.to.pin}`),
            supportedParts: describeSupportedParts(),
            wiringSummary: allProblems.map((p) => ({ level: p.level, message: p.message })),
            code: main?.content || '',
            voiceMode: Boolean(opts?.voiceMode),
            history,
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (turn?.signal.aborted) return null;
        const replyText = data?.text || data?.answer;
        if (resp.ok && replyText) {
          const code = typeof data.code === 'string' && data.code.trim() ? data.code : extractCppBlock(replyText);
          const circuit: AiCircuitPatch | undefined = data.circuit && typeof data.circuit === 'object' ? data.circuit : undefined;
          const latest = useProjectStore.getState();
          const currentFile = latest.files.find((f) => f.id === latest.mainFileId);
          const action = data.action as string | null;
          const isCircuitAction = action === 'build_circuit' || action === 'edit_circuit' || action === 'build_and_run';
          const isCodeAction = action === 'write_code' || action === 'write_and_run';
          let spoken = String(replyText);

          if ((isCircuitAction || isCodeAction) && (currentFile !== main || store.parts !== latest.parts || store.wires !== latest.wires)) {
            spoken = 'The circuit or sketch changed while I was working. Ask again to use the latest version.';
            say(spoken);
          } else if (action === 'build_and_run') {
            applyPatch(circuit, code, 'canvas');
            say(spoken);
            onRun();
          } else if (isCircuitAction && circuit) {
            applyPatch(circuit, code, 'canvas');
            say(spoken);
          } else if (isCodeAction && code && main) {
            applyPatch(undefined, code, 'code');
            say(spoken);
            if (action === 'write_and_run') onRun();
          } else if (action === 'run_code') {
            say(spoken);
            onRun();
          } else if (isCodeAction) {
            spoken = 'I did not receive a complete sketch. Your editor is unchanged.';
            say(spoken);
          } else {
            setMessages((prev) => [...prev, { role: 'assistant', text: spoken, code, circuit }]);
          }
          setPhase('answered');
          return spoken;
        }
        if (!resp.ok) {
          if (resp.status === 503) setGeminiOnline(false);
          const errMsg = formatTutorFailure(resp.status, data);
          setMessages((prev) => [
            ...prev,
            { role: 'assistant', text: errMsg, isError: true, retryPrompt: q },
          ]);
          setPhase('error');
          return errMsg;
        }
      } catch (err) {
        if (turn?.signal.aborted) return null;
        const message = formatTutorFailure(0, { error: err instanceof Error ? err.message : String(err) });
        setMessages((prev) => [...prev, { role: 'assistant', text: message, isError: true, retryPrompt: q }]);
        setPhase('error');
        return message;
      }
    }

    const summary = store.parts.length === 0
      ? 'No parts on canvas yet. Select or drag Arduino Uno, an LED, and a resistor from Components on the left.'
      : allProblems.length > 0
        ? `Circuit notes (${allProblems.length}): ${allProblems.map((p) => p.message).join(' ')}`
        : `${store.parts.length} parts and ${store.wires.length} wires. The wiring check found no faults. Local mode checks wiring. Connect Gemini to build circuits and generate code.`;
    setMessages((prev) => [...prev, { role: 'assistant', text: summary }]);
    setPhase('local');
    return summary;
  };

  useEffect(() => {
    sendPromptRef.current = sendPrompt;
  });

  useEffect(() => () => {
    const active = microphone.current;
    microphone.current = null;
    active?.abort();
    voiceSessionRef.current?.stop();
    voiceSessionRef.current = null;
  }, [collapsed]);

  const toggleVoiceCall = () => {
    if (voiceSessionRef.current?.getSnapshot().active) {
      voiceSessionRef.current.stop();
      return;
    }
    if (microphone.current) {
      microphone.current.abort();
      microphone.current = null;
      setListening(false);
    }
    if (!voiceSessionRef.current) {
      voiceSessionRef.current = createSandboxVoiceSession({
        onAsk: (transcript) => sendPromptRef.current(transcript, { voiceMode: true }),
        onStateChange: (snap) => {
          if (!snap.active && voiceRequest.current) {
            voiceRequest.current.abort();
            voiceRequest.current = null;
            setRequest(null);
          }
          setVoiceSnap(snap);
        },
      });
    }
    if (!voiceSessionRef.current.start()) {
      say(voiceSessionRef.current.getSnapshot().lastError || 'Voice conversation is unavailable in this browser.');
    }
  };

  const listen = () => {
    if (microphone.current) {
      microphone.current.abort();
      return;
    }
    if (!Recognition) {
      say('Voice input is unavailable in this browser. Type a question below.');
      return;
    }
    const voice = new Recognition();
    voice.lang = navigator.language || 'en-US';
    microphone.current = voice;
    voice.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript.trim();
      if (transcript && microphone.current === voice) void sendPrompt(transcript);
    };
    voice.onerror = (e) => {
      if (e.error !== 'aborted') say('I could not hear you. Check microphone access or type your request.');
    };
    voice.onend = () => {
      if (microphone.current === voice) microphone.current = null;
      if (!microphone.current) setListening(false);
    };
    try {
      setListening(true);
      voice.start();
    } catch {
      voice.onend();
      say('Could not start voice input. Type your request or try again.');
    }
  };

  if (collapsed) return null;

  return (
    <div
      data-speaking={voiceSnap.playing || undefined}
      className={`studio-chat w-[330px] shrink-0 flex flex-col overflow-hidden border-l ${dm ? 'bg-[#1f232a] border-white/10 text-[#e2e8f0]' : 'bg-[#fcfcfa] border-[#e1e3e2] text-[#191e25]'}`}
    >
      <div className={`flex items-center justify-between h-[48px] px-3.5 shrink-0 border-b ${dm ? 'border-white/10 bg-[#181b20]' : 'border-[#e1e3e2] bg-white'}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="studio-tv" aria-hidden="true"><span className="tv-shell" /></span>
          <div className="flex flex-col min-w-0">
            <span className="text-[13px] font-bold tracking-tight" style={{ fontFamily: "'Manrope', 'DM Sans', sans-serif" }}>Pico Sandbox</span>
            <span className={`text-[10px] font-mono truncate ${dm ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>
              {geminiOnline ? `Gemini (${geminiModel})` : 'Local check mode'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            className={`p-1.5 rounded-md transition-colors ${
              voiceSnap.active
                ? 'bg-[#c84b14] text-white hover:bg-[#ae3f0f]'
                : dm ? 'hover:bg-white/10 text-[#94a3b8] hover:text-white' : 'hover:bg-[#eef0ef] text-[#64748b] hover:text-[#191e25]'
            }`}
            onClick={toggleVoiceCall}
            aria-pressed={voiceSnap.active}
            title={voiceSnap.active ? 'End voice conversation' : 'Start hands-free voice conversation'}
            aria-label={voiceSnap.active ? 'End voice conversation' : 'Start hands-free voice conversation'}
          >
            {voiceSnap.active ? <PhoneOff size={14} /> : <Phone size={14} />}
          </button>
          <button
            className={`p-1.5 rounded-md transition-colors ${dm ? 'hover:bg-white/10 text-[#94a3b8] hover:text-white' : 'hover:bg-[#eef0ef] text-[#64748b] hover:text-[#191e25]'}`}
            onClick={() => { void refreshHealth(); }}
            disabled={checkingHealth}
            title="Refresh Gemini connection status"
            aria-label="Refresh Gemini connection status"
          >
            <RefreshCw size={14} className={checkingHealth ? 'animate-spin' : ''} />
          </button>
          <button
            className={`p-1.5 rounded-md transition-colors ${dm ? 'hover:bg-white/10 text-[#94a3b8] hover:text-white' : 'hover:bg-[#eef0ef] text-[#64748b] hover:text-[#191e25]'}`}
            onClick={onToggleCollapse}
            title="Collapse"
          >
            <PanelRightClose size={16} />
          </button>
        </div>
      </div>

      {voiceSnap.active && (
        <div
          role="status"
          className={`px-3 py-2 border-b text-[11px] flex flex-col gap-1.5 ${
            dm ? 'bg-[#252a32] border-white/10 text-[#e2e8f0]' : 'bg-[#fff7f2] border-[#f3c4ae] text-[#191e25]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold capitalize">{voiceSnap.state === 'thinking' ? 'Live voice' : `Voice: ${voiceSnap.state}`}</span>
            <div className="flex items-center gap-1">
              {voiceSnap.state === 'speaking' && (
                <button
                  type="button"
                  onClick={() => voiceSessionRef.current?.interrupt()}
                  className="px-1.5 py-0.5 rounded border border-current text-[10px] font-semibold"
                  title="Interrupt Pico and speak"
                >
                  Interrupt
                </button>
              )}
              <button
                type="button"
                onClick={() => voiceSessionRef.current?.toggleMute()}
                className="p-1 rounded hover:bg-black/10"
                title={voiceSnap.muted ? 'Unmute Pico voice' : 'Mute Pico voice'}
                aria-pressed={voiceSnap.muted}
              >
                {voiceSnap.muted ? <VolumeX size={12} /> : <Mic size={12} />}
              </button>
              <button
                type="button"
                onClick={() => voiceSessionRef.current?.togglePause()}
                className="p-1 rounded hover:bg-black/10"
                title={voiceSnap.paused ? 'Resume voice conversation' : 'Pause voice conversation'}
                aria-pressed={voiceSnap.paused}
              >
                {voiceSnap.paused ? <Play size={12} /> : <Pause size={12} />}
              </button>
              <button
                type="button"
                onClick={() => voiceSessionRef.current?.stop()}
                className="p-1 rounded hover:bg-black/10 text-[#c84b14]"
                title="End voice call"
              >
                <MicOff size={12} />
              </button>
            </div>
          </div>
          {voiceSnap.interim && <p className="opacity-75 truncate">“{voiceSnap.interim}”</p>}
          {voiceSnap.lastError && <p className="text-[#dc2626]">{voiceSnap.lastError}</p>}
        </div>
      )}

      <div role="log" className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {messages.map((m, i) => (
          <div key={i} className={`rounded-lg px-3 py-2 text-[12px] leading-relaxed border ${
            m.role === 'user'
              ? (dm ? 'bg-[#252a32] border-white/10 ml-5' : 'bg-[#fff1ea] border-[#f3c4ae] ml-5 text-[#191e25]')
              : m.isError
                ? (dm ? 'bg-[#2d1215] border-[#7f1d1d] mr-3 text-[#fca5a5]' : 'bg-[#fef2f2] border-[#fca5a5] mr-3 text-[#991b1b]')
                : (dm ? 'bg-[#181b20] border-white/10 mr-3' : 'bg-white border-[#e1e3e2] mr-3 text-[#191e25]')
          }`}>
            <p className="whitespace-pre-wrap">{m.text}</p>
            {(m.code || m.circuit) && (
              <button
                onClick={() => applyPatch(m.circuit, m.code, m.circuit ? 'canvas' : 'code')}
                className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-[#c84b14] text-white hover:bg-[#ae3f0f]"
              >
                <Play size={11} />
                {m.circuit && m.code ? 'Apply circuit & code' : m.circuit ? 'Apply circuit' : 'Apply code to sketch'}
              </button>
            )}
            {m.retryPrompt && (
              <button
                type="button"
                disabled={sending}
                onClick={() => { void sendPrompt(m.retryPrompt); }}
                className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold border border-current opacity-85 hover:opacity-100 disabled:opacity-40"
              >
                <RotateCcw size={11} /> Retry
              </button>
            )}
          </div>
        ))}
        {request && createElement('pico-thought', { key: request.started, ...request })}
        <div ref={endRef} />
      </div>

      <div className={`p-3 border-t space-y-2.5 ${dm ? 'border-white/10 bg-[#181b20]' : 'border-[#e1e3e2] bg-white'}`}>
        <div className="flex flex-wrap gap-1.5">
          {['Check wiring', 'Explain circuit', ...(geminiOnline ? ['Build blink circuit', 'Write code'] : [])].map((q) => (
            <button
              key={q} disabled={listening || sending}
              onClick={() => sendPrompt(q)}
              className={`text-[11px] px-2 py-1 rounded-md border font-medium transition-colors ${dm ? 'border-white/10 bg-[#252a32] text-[#cbd5e1] hover:border-[#f65b17]' : 'border-[#e1e3e2] bg-[#fcfcfa] text-[#475569] hover:border-[#c84b14] hover:text-[#191e25]'}`}
            >
              {q}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); sendPrompt(); }}
          className="flex items-center gap-1.5"
        >
          <input
            aria-label="Ask Pico"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={listening ? 'Listening…' : 'Ask about wiring or code…'}
            className={`flex-1 rounded-md px-2.5 py-1.5 text-[12px] border outline-none focus:border-[#c84b14] ${dm ? 'bg-[#252a32] border-white/10 text-white placeholder-[#64748b]' : 'bg-[#fcfcfa] border-[#d0d5d3] text-[#191e25] placeholder-[#94a3b8]'}`}
          />
          <button type="button" className="studio-tool" aria-pressed={listening} disabled={sending}
            title={listening ? 'Cancel voice input' : 'Ask Pico by voice'} onClick={listen}>
            <Mic />
          </button>
          <button
            type="submit"
            disabled={sending || listening || !input.trim()}
            className="p-2 rounded-md bg-[#c84b14] text-white hover:bg-[#ae3f0f] disabled:opacity-45 transition-colors"
            title="Send"
          >
            <Send size={13} />
          </button>
        </form>
        {lastEdit && (
          <button type="button" className="studio-tool" onClick={undoWrite}><Undo2 /> Undo AI edit</button>
        )}
        <button
          onClick={onBuild}
          className={`w-full h-[32px] flex items-center justify-center gap-1.5 rounded-md border text-[12px] font-semibold transition-colors ${
            dm ? 'bg-[#252a32] border-white/15 text-[#f1f4f9] hover:bg-white/10' : 'bg-[#fcfcfa] border-[#d0d5d3] text-[#191e25] hover:bg-[#eef0ef]'
          }`}
        >
          <Code2 size={13} />
          Verify Build
        </button>
      </div>
    </div>
  );
}
