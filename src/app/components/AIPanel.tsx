import { useEffect, useRef, useState } from 'react';
import { Code2, Mic, PanelRightClose, Play, Send, Undo2 } from 'lucide-react';
import { useProjectStore } from '../../project/projectStore';
import { useSimulationStore } from '../../store/simulationStore';
import { checkCircuit } from '../../sim/engine';

interface AIPanelProps {
  onBuild: () => void;
  onRun: () => void;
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

interface ChatMsg {
  role: 'assistant' | 'user';
  text: string;
  code?: string;
}

function extractCppBlock(text: string): string | undefined {
  const m = text.match(/```(?:cpp|c\+\+|arduino|ino)?\s*([\s\S]*?)```/i);
  return m?.[1]?.trim() || undefined;
}

export function AIPanel({ onBuild, onRun, onShowSketch, collapsed, onToggleCollapse, darkMode = false }: AIPanelProps) {
  const dm = darkMode;
  const [geminiOnline, setGeminiOnline] = useState(false);
  const [geminiModel, setGeminiModel] = useState('gemini-2.5-flash');
  const microphone = useRef<VoiceInput | null>(null);
  const [listening, setListening] = useState(false);
  const [lastEdit, setLastEdit] = useState<{ id: string; before: string; after: string } | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: 'assistant', text: 'Ask about your sandbox circuit, pin wiring, or sketch code.' },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    fetch('/api/learn/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!mounted || !d) return;
        setGeminiOnline(Boolean(d.gemini?.configured ?? d.geminiConfigured));
        if (d.gemini?.model) setGeminiModel(String(d.gemini.model));
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const say = (text: string) => setMessages(prev => [...prev, { role: 'assistant', text }]);

  const applyCodeToMain = (code: string) => {
    const store = useProjectStore.getState();
    const main = store.files.find(f => f.id === store.mainFileId);
    if (!main) return;
    if (main.content !== code) {
      setLastEdit({ id: main.id, before: main.content, after: code });
      store.setFileContent(main.id, code);
    }
    onShowSketch(main.id);
  };

  const undoWrite = () => {
    const store = useProjectStore.getState();
    const main = store.files.find(f => f.id === store.mainFileId);
    if (!main || lastEdit?.id !== main.id || main.content !== lastEdit.after) {
      say('Your sketch changed after my edit. I kept your latest version.');
      return;
    }
    store.setFileContent(main.id, lastEdit.before);
    setLastEdit(null);
    onShowSketch(main.id);
    say('Restored your previous sketch.');
  };

  const sendPrompt = async (overrideText?: string) => {
    const q = (overrideText ?? input).trim();
    if (!q || sending || (listening && !overrideText)) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setSending(true);

    const store = useProjectStore.getState();
    const main = store.files.find((f) => f.id === store.mainFileId);
    const problems = checkCircuit(store.parts, store.wires);
    const simProblems = useSimulationStore.getState().problems;
    const allProblems = [...problems, ...simProblems];

    if (geminiOnline) {
      try {
        const resp = await fetch('/api/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: q,
            lessonId: 'sandbox',
            lessonTitle: store.name || 'Free Sandbox',
            board: store.parts.some((p) => p.type === 'esp32') ? 'wokwi-esp32-devkit-v1' : 'wokwi-arduino-uno',
            language: 'arduino-cpp',
            pinPlan: store.wires.map((w) => `${w.from.partId}:${w.from.pin} -> ${w.to.partId}:${w.to.pin}`),
            wiringSummary: allProblems.map((p) => ({ level: p.level, message: p.message })),
            code: main?.content || '',
          }),
        });
        const data = await resp.json().catch(() => ({}));
        const replyText = data?.text || data?.answer;
        if (resp.ok && replyText) {
          const code = typeof data.code === 'string' && data.code.trim() ? data.code : extractCppBlock(replyText);
          const latest = useProjectStore.getState();
          const currentFile = latest.files.find(f => f.id === latest.mainFileId);
          const writing = data.action === 'write_code' || data.action === 'write_and_run';
          if (currentFile !== main || store.parts !== latest.parts || store.wires !== latest.wires) {
            say('The circuit or sketch changed while I was working. Ask again to use the latest version.');
          } else if (writing && code && main) {
            applyCodeToMain(code);
            say(replyText);
            if (data.action === 'write_and_run') onRun();
          } else if (writing) {
            say('I did not receive a complete sketch. Your editor is unchanged.');
          } else {
            setMessages(prev => [...prev, { role: 'assistant', text: replyText, code }]);
          }
          setSending(false);
          return;
        }
      } catch {
        // Fall through to honest deterministic local helper
      }
    }

    // Honest local circuit summary when Gemini API key is not configured
    const summary = store.parts.length === 0
      ? 'No parts on canvas yet. Select or drag Arduino Uno, an LED, and a resistor from Components on the left.'
      : allProblems.length > 0
        ? `Circuit notes (${allProblems.length}): ${allProblems.map((p) => p.message).join(' ')}`
        : `${store.parts.length} parts and ${store.wires.length} wires. The wiring check found no faults.` +
          (geminiOnline ? ' I couldn’t reach Gemini just now.' : ' Local mode checks wiring. Connect Gemini to generate code.');
    setMessages((prev) => [...prev, { role: 'assistant', text: summary }]);
    setSending(false);
  };

  useEffect(() => () => {
    const active = microphone.current;
    microphone.current = null;
    active?.abort();
  }, [collapsed]);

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
    voice.onresult = e => {
      const transcript = e.results[0]?.[0]?.transcript.trim();
      if (transcript && microphone.current === voice) void sendPrompt(transcript);
    };
    voice.onerror = e => {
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
      className={`studio-chat w-[330px] shrink-0 flex flex-col overflow-hidden border-l ${dm ? 'bg-[#1f232a] border-white/10 text-[#e2e8f0]' : 'bg-[#fcfcfa] border-[#e1e3e2] text-[#191e25]'}`}
    >
      <div className={`flex items-center justify-between h-[48px] px-3.5 shrink-0 border-b ${dm ? 'border-white/10 bg-[#181b20]' : 'border-[#e1e3e2] bg-white'}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="studio-tv" aria-hidden="true" />
          <div className="flex flex-col min-w-0">
            <span className="text-[13px] font-bold tracking-tight" style={{ fontFamily: "'Manrope', 'DM Sans', sans-serif" }}>Pico Sandbox</span>
            <span className={`text-[10px] font-mono truncate ${dm ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>
              {geminiOnline ? `Gemini (${geminiModel})` : 'Local check mode'}
            </span>
          </div>
        </div>
        <button
          className={`p-1.5 rounded-md transition-colors ${dm ? 'hover:bg-white/10 text-[#94a3b8] hover:text-white' : 'hover:bg-[#eef0ef] text-[#64748b] hover:text-[#191e25]'}`}
          onClick={onToggleCollapse}
          title="Collapse"
        >
          <PanelRightClose size={16} />
        </button>
      </div>

      <div role="log" className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {messages.map((m, i) => (
          <div key={i} className={`rounded-lg px-3 py-2 text-[12px] leading-relaxed border ${
            m.role === 'user'
              ? (dm ? 'bg-[#252a32] border-white/10 ml-5' : 'bg-[#fff1ea] border-[#f3c4ae] ml-5 text-[#191e25]')
              : (dm ? 'bg-[#181b20] border-white/10 mr-3' : 'bg-white border-[#e1e3e2] mr-3 text-[#191e25]')
          }`}>
            <p className="whitespace-pre-wrap">{m.text}</p>
            {m.code && (
              <button
                onClick={() => applyCodeToMain(m.code!)}
                className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-[#c84b14] text-white hover:bg-[#ae3f0f]"
              >
                <Play size={11} /> Apply code to sketch
              </button>
            )}
          </div>
        ))}
        {sending && <p role="status">Checking your circuit…</p>}
        <div ref={endRef} />
      </div>

      <div className={`p-3 border-t space-y-2.5 ${dm ? 'border-white/10 bg-[#181b20]' : 'border-[#e1e3e2] bg-white'}`}>
        <div className="flex flex-wrap gap-1.5">
          {['Check wiring', 'Explain circuit', ...(geminiOnline ? ['Write code'] : [])].map((q) => (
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
            placeholder={listening ? "Listening…" : "Ask about wiring or code…"}
            className={`flex-1 rounded-md px-2.5 py-1.5 text-[12px] border outline-none focus:border-[#c84b14] ${dm ? 'bg-[#252a32] border-white/10 text-white placeholder-[#64748b]' : 'bg-[#fcfcfa] border-[#d0d5d3] text-[#191e25] placeholder-[#94a3b8]'}`}
          />
          <button type="button" className="studio-tool" aria-pressed={listening} disabled={sending}
            title={listening ? "Cancel voice input" : "Ask Pico by voice"} onClick={listen}>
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
          <button type="button" className="studio-tool" onClick={undoWrite}><Undo2 /> Undo AI write</button>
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
