import { createElement, useEffect, useRef, useState } from 'react';
import { Check, Code2, Download, Mic, MicOff, PanelRightClose, Pause, Phone, PhoneOff, Play, RefreshCw, RotateCcw, Send, SlidersHorizontal, Square, Undo2, VolumeX, X } from 'lucide-react';
import { useProjectStore } from '@/project/projectStore';
import { MicLevel } from './MicLevel';
import { createSandboxVoiceSession, type SandboxVoiceSession, type VoiceSnapshot } from './sandboxVoice';
import { downloadTranscript } from './transcript';
import { useTutor } from './useTutor';
import { loadVoiceSettings, saveVoiceSettings, type VoiceSettings } from './voiceSettings';
import { VoiceSettingsBar } from './VoiceSettingsBar';

interface AIPanelProps {
  onBuild: () => void;
  onRun: () => void;
  onShowCanvas: () => void;
  onShowSketch: (id: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  darkMode?: boolean;
  /** Goes up by one each time "Fix with Pico" is clicked. */
  fixRequests?: number;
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

export function AIPanel({ onBuild, onRun, onShowCanvas, onShowSketch, collapsed, onToggleCollapse, darkMode = false, fixRequests = 0 }: AIPanelProps) {
  const dm = darkMode;
  const tutor = useTutor({ onRun, onShowCanvas, onShowSketch });
  const { messages, request, working, health, checkingHealth, say } = tutor;
  const microphone = useRef<VoiceInput | null>(null);
  const voiceSessionRef = useRef<SandboxVoiceSession | null>(null);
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
  const [input, setInput] = useState('');
  const [voiceSettings, setVoiceSettings] = useState(loadVoiceSettings);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const replying = messages[messages.length - 1]?.pending;

  // The voice session outlives a render, so it reads these when it needs them.
  const latest = useRef({ ask: tutor.ask, stop: tutor.stop, voiceSettings });
  useEffect(() => { latest.current = { ask: tutor.ask, stop: tutor.stop, voiceSettings }; });

  const changeVoice = (settings: VoiceSettings) => {
    setVoiceSettings(settings);
    saveVoiceSettings(settings);
  };

  useEffect(() => {
    const still = replying || matchMedia('(prefers-reduced-motion: reduce)').matches;
    endRef.current?.scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
  }, [messages, replying]);

  const { fixBuild } = tutor;
  useEffect(() => {
    if (fixRequests > 0) void fixBuild();
  }, [fixRequests, fixBuild]);

  const send = (question: string) => {
    if (working || listening) return;
    setInput('');
    void tutor.ask(question);
  };

  useEffect(() => () => {
    const active = microphone.current;
    microphone.current = null;
    active?.abort();
    voiceSessionRef.current?.stop();
    voiceSessionRef.current = null;
  }, [collapsed]);

  const asking = useRef(false);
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
        onAsk: async (transcript) => {
          asking.current = true;
          try {
            return await latest.current.ask(transcript, { voiceMode: true });
          } finally {
            asking.current = false;
          }
        },
        getSettings: () => latest.current.voiceSettings,
        onStateChange: (snap) => {
          // Hanging up also drops the question being answered.
          if (asking.current && !snap.active) latest.current.stop();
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
      if (transcript && microphone.current === voice) void tutor.ask(transcript);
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
              {health.online
                ? `${health.provider === 'openai' ? 'OpenAI' : 'Gemini'} (${health.model})`
                : 'AI offline (no key)'}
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
            onClick={() => setVoiceMenuOpen((o) => !o)}
            aria-expanded={voiceMenuOpen}
            title="Voice, tone and speed"
            aria-label="Voice, tone and speed"
          >
            <SlidersHorizontal size={14} />
          </button>
          <button
            className={`p-1.5 rounded-md transition-colors disabled:opacity-40 ${dm ? 'hover:bg-white/10 text-[#94a3b8] hover:text-white' : 'hover:bg-[#eef0ef] text-[#64748b] hover:text-[#191e25]'}`}
            onClick={() => downloadTranscript(messages, useProjectStore.getState().name)}
            disabled={messages.length < 2}
            title="Save this chat as a file"
            aria-label="Save this chat as a file"
          >
            <Download size={14} />
          </button>
          <button
            className={`p-1.5 rounded-md transition-colors ${dm ? 'hover:bg-white/10 text-[#94a3b8] hover:text-white' : 'hover:bg-[#eef0ef] text-[#64748b] hover:text-[#191e25]'}`}
            onClick={() => { void tutor.refreshHealth(); }}
            disabled={checkingHealth}
            title="Refresh AI connection status"
            aria-label="Refresh AI connection status"
          >
            <RefreshCw size={14} className={checkingHealth ? 'animate-spin' : ''} />
          </button>
          <button
            className={`p-1.5 rounded-md transition-colors ${dm ? 'hover:bg-white/10 text-[#94a3b8] hover:text-white' : 'hover:bg-[#eef0ef] text-[#64748b] hover:text-[#191e25]'}`}
            onClick={onToggleCollapse}
            title="Collapse"
            aria-label="Collapse"
          >
            <PanelRightClose size={16} />
          </button>
        </div>
      </div>

      {voiceMenuOpen && <VoiceSettingsBar settings={voiceSettings} onChange={changeVoice} cloudVoices={health.speech} darkMode={dm} />}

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
          <MicLevel active={voiceSnap.state === 'listening'} />
          {voiceSnap.interim && <p className="opacity-75 truncate">“{voiceSnap.interim}”</p>}
          {voiceSnap.lastError && <p className="text-[#dc2626]">{voiceSnap.lastError}</p>}
        </div>
      )}

      <div role="log" className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {messages.map((m) => (m.pending && !m.text && !m.steps ? null : (
          <div key={m.id} className={`rounded-lg px-3 py-2 text-[12px] leading-relaxed border ${
            m.role === 'user'
              ? (dm ? 'bg-[#252a32] border-white/10 ml-5' : 'bg-[#fff1ea] border-[#f3c4ae] ml-5 text-[#191e25]')
              : m.isError
                ? (dm ? 'bg-[#2d1215] border-[#7f1d1d] mr-3 text-[#fca5a5]' : 'bg-[#fef2f2] border-[#fca5a5] mr-3 text-[#991b1b]')
                : (dm ? 'bg-[#181b20] border-white/10 mr-3' : 'bg-white border-[#e1e3e2] mr-3 text-[#191e25]')
          }`}>
            {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
            {m.steps && (
              <ul className={`space-y-0.5 text-[11px] ${m.text ? 'mt-2' : ''}`} aria-label="What Pico checked">
                {m.steps.map((step, i) => (
                  <li key={i} className="flex items-center gap-1.5 opacity-80">
                    {step.ok
                      ? <Check size={11} className="shrink-0 text-[#16a34a]" aria-label="OK" />
                      : <X size={11} className="shrink-0 text-[#dc2626]" aria-label="Problem" />}
                    {step.label}
                  </li>
                ))}
              </ul>
            )}
            {m.offer && (
              <button
                disabled={working}
                onClick={() => { void tutor.applyOffer(m); }}
                className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-[#c84b14] text-white hover:bg-[#ae3f0f] disabled:opacity-45"
              >
                <Play size={11} />
                {m.offer.circuit && m.offer.code ? 'Apply circuit & code' : m.offer.circuit ? 'Apply circuit' : 'Apply code to sketch'}
              </button>
            )}
            {m.confirmQuestion && (
              <div className="mt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={working}
                  onClick={() => { void tutor.confirmAction(m); }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-[#c84b14] text-white hover:bg-[#ae3f0f] disabled:opacity-45"
                >
                  <Check size={11} /> Confirm
                </button>
                <button
                  type="button"
                  disabled={working}
                  onClick={() => tutor.cancelAction(m)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold border border-current opacity-80 hover:opacity-100 disabled:opacity-45"
                >
                  Cancel
                </button>
              </div>
            )}
            {m.retry && (
              <button
                type="button"
                disabled={working}
                onClick={() => send(m.retry!)}
                className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold border border-current opacity-85 hover:opacity-100 disabled:opacity-40"
              >
                <RotateCcw size={11} /> Retry
              </button>
            )}
          </div>
        )))}
        {request && createElement('pico-thought', { key: request.started, ...request })}
        <div ref={endRef} />
      </div>

      <div className={`p-3 border-t space-y-2.5 ${dm ? 'border-white/10 bg-[#181b20]' : 'border-[#e1e3e2] bg-white'}`}>
        <div className="flex flex-wrap gap-1.5">
          {['Check wiring', 'Explain circuit', ...(health.online ? ['Build blink circuit', 'Write code'] : [])].map((q) => (
            <button
              key={q} disabled={listening || working}
              onClick={() => send(q)}
              className={`text-[11px] px-2 py-1 rounded-md border font-medium transition-colors ${dm ? 'border-white/10 bg-[#252a32] text-[#cbd5e1] hover:border-[#f65b17]' : 'border-[#e1e3e2] bg-[#fcfcfa] text-[#475569] hover:border-[#c84b14] hover:text-[#191e25]'}`}
            >
              {q}
            </button>
          ))}
        </div>
        <MicLevel active={listening} />
        <form
          onSubmit={(e) => { e.preventDefault(); send(input); }}
          className="flex items-center gap-1.5"
        >
          <input
            aria-label="Ask Pico"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={listening ? 'Listening…' : 'Ask about wiring or code…'}
            className={`flex-1 rounded-md px-2.5 py-1.5 text-[12px] border outline-none focus:border-[#c84b14] ${dm ? 'bg-[#252a32] border-white/10 text-white placeholder-[#64748b]' : 'bg-[#fcfcfa] border-[#d0d5d3] text-[#191e25] placeholder-[#94a3b8]'}`}
          />
          <button type="button" className="studio-tool" aria-pressed={listening} disabled={working}
            title={listening ? 'Cancel voice input' : 'Ask Pico by voice'} onClick={listen}>
            <Mic />
          </button>
          {working ? (
            <button type="button" onClick={tutor.stop} className="p-2 rounded-md bg-[#c84b14] text-white hover:bg-[#ae3f0f] transition-colors" title="Stop" aria-label="Stop">
              <Square size={13} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={listening || !input.trim()}
              className="p-2 rounded-md bg-[#c84b14] text-white hover:bg-[#ae3f0f] disabled:opacity-45 transition-colors"
              title="Send"
              aria-label="Send"
            >
              <Send size={13} />
            </button>
          )}
        </form>
        {tutor.undo && (
          <button type="button" className="studio-tool" disabled={working} onClick={tutor.undo}><Undo2 /> Undo AI edit</button>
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
