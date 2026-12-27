import { applyFemaleVoice } from './voicePicker';

export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused';

export interface VoiceSnapshot {
  state: VoiceState;
  active: boolean;
  paused: boolean;
  muted: boolean;
  cloudVoice: boolean;
  interim: string;
  lastError: string | null;
}

export interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: (() => void) | null;
  onresult: ((event: { resultIndex?: number; results: ArrayLike<{ isFinal?: boolean; 0?: { transcript?: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export interface VoiceSessionOptions {
  SpeechRecognitionCtor?: (new () => SpeechRecognitionLike) | null;
  speechSynthesis?: Pick<SpeechSynthesis, 'speak' | 'cancel'> | null;
  UtteranceCtor?: (new (text: string) => SpeechSynthesisUtterance) | null;
  fetchFn?: typeof fetch | null;
  createAudio?: (src: string) => HTMLAudioElement;
  lang?: string;
  silenceMs?: number;
  resumeDelayMs?: number;
  ttsTimeoutMs?: number;
  onAsk: (transcript: string, history: Array<{ role: 'user' | 'model'; text: string }>) => Promise<{ text?: string } | null>;
  onStateChange?: (snap: VoiceSnapshot) => void;
  getHistory?: () => Array<{ role: 'user' | 'model'; text: string }>;
}

const STOP_COMMAND_RE = /^(?:stop|end|exit|close|quit)\s+(?:voice|call|listening|conversation|chat)\b|\b(?:goodbye|bye)\s+pico\b|^hang\s+up\b/i;

export function formatSpokenReply(text: string, maxChars = 360): string {
  const clean = String(text || '')
    .replace(/```[\s\S]*?```/g, " I've placed the updated code in the editor. ")
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= maxChars) return clean;
  const clipped = clean.slice(0, maxChars);
  const lastStop = Math.max(clipped.lastIndexOf('. '), clipped.lastIndexOf('! '), clipped.lastIndexOf('? '));
  if (lastStop > maxChars * 0.45) return clipped.slice(0, lastStop + 1).trim();
  const lastSpace = clipped.lastIndexOf(' ');
  return (lastSpace > maxChars * 0.5 ? clipped.slice(0, lastSpace) : clipped).trim() + '…';
}

export function isStopCommand(transcript: string): boolean {
  return STOP_COMMAND_RE.test(String(transcript || '').trim());
}

export function createVoiceSession(opts: VoiceSessionOptions) {
  const win = typeof window !== 'undefined' ? (window as unknown as Record<string, unknown>) : {};
  const SpeechRecognitionCtor =
    opts.SpeechRecognitionCtor !== undefined
      ? opts.SpeechRecognitionCtor
      : ((win.SpeechRecognition || win.webkitSpeechRecognition || null) as (new () => SpeechRecognitionLike) | null);
  const synth = opts.speechSynthesis !== undefined ? opts.speechSynthesis : (typeof window !== 'undefined' ? window.speechSynthesis : null);
  const UtteranceCtor = opts.UtteranceCtor !== undefined ? opts.UtteranceCtor : (typeof window !== 'undefined' ? window.SpeechSynthesisUtterance : null);
  const fetchFn = opts.fetchFn !== undefined ? opts.fetchFn : (typeof fetch !== 'undefined' ? fetch : null);
  const createAudio = opts.createAudio ?? ((src: string) => new Audio(src));
  const lang = opts.lang ?? ((typeof navigator !== 'undefined' && navigator.language) || 'en-US');
  const silenceMs = opts.silenceMs ?? 900;
  const resumeDelayMs = opts.resumeDelayMs ?? 150;
  const ttsTimeoutMs = opts.ttsTimeoutMs ?? 3000;

  let state: VoiceState = 'idle';
  let active = false;
  let paused = false;
  let muted = false;
  let cloudVoice = false;
  let cloudRetryAfter = 0;
  let interim = '';
  let finalBuffer = '';
  let lastError: string | null = null;
  let turnSeq = 0;
  let speechSeq = 0;

  let recognition: SpeechRecognitionLike | null = null;
  let silenceTimer: ReturnType<typeof setTimeout> | null = null;
  let resumeTimer: ReturnType<typeof setTimeout> | null = null;
  let ttsAbort: AbortController | null = null;
  let activeAudio: HTMLAudioElement | null = null;
  let activeUrl: string | null = null;

  function emit() {
    opts.onStateChange?.({ state, active, paused, muted, cloudVoice, interim, lastError });
  }

  function clearTimers() {
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
    if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; }
  }

  function stopTts() {
    speechSeq += 1;
    if (ttsAbort) { try { ttsAbort.abort(); } catch { /* noop */ } ttsAbort = null; }
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.src = ''; } catch { /* noop */ }
      activeAudio = null;
    }
    if (activeUrl) {
      try { URL.revokeObjectURL(activeUrl); } catch { /* noop */ }
      activeUrl = null;
    }
    try { synth?.cancel(); } catch { /* noop */ }
  }

  function stopRec() {
    if (recognition) {
      const r = recognition;
      recognition = null;
      r.onresult = null;
      r.onerror = null;
      r.onend = null;
      try { r.abort(); } catch { /* noop */ }
    }
  }

  async function speakText(rawText: string): Promise<void> {
    const text = formatSpokenReply(rawText);
    if (!text || muted || !active) return;
    const mySeq = ++speechSeq;
    state = 'speaking';
    emit();

    if (fetchFn && Date.now() >= cloudRetryAfter) {
      try {
        const ac = new AbortController();
        ttsAbort = ac;
        const t = setTimeout(() => ac.abort(), ttsTimeoutMs);
        const resp = await fetchFn('/api/tutor/speech', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ac.signal,
          body: JSON.stringify({ text }),
        });
        clearTimeout(t);
        if (ttsAbort === ac) ttsAbort = null;
        if (mySeq !== speechSeq || !active || muted) return;
        if (resp.ok && typeof resp.blob === 'function') {
          const blob = await resp.blob();
          const url = URL.createObjectURL(blob);
          activeUrl = url;
          const audio = createAudio(url);
          activeAudio = audio;
          cloudVoice = true;
          emit();
          await new Promise<void>((resolve) => {
            audio.onended = () => resolve();
            audio.onerror = () => resolve();
            Promise.resolve(audio.play()).catch(() => resolve());
          });
          if (activeAudio === audio) activeAudio = null;
          if (activeUrl === url) { URL.revokeObjectURL(url); activeUrl = null; }
          return;
        }
        cloudRetryAfter = Date.now() + 60_000;
      } catch {
        cloudRetryAfter = Date.now() + 60_000;
      }
    }

    cloudVoice = false;
    if (mySeq !== speechSeq || !active || muted) return;
    if (synth && UtteranceCtor) {
      await new Promise<void>((resolve) => {
        const utt = new UtteranceCtor(text);
        applyFemaleVoice(utt, synth as { getVoices?: () => Array<{ name: string; lang: string }> }, lang);
        utt.onend = () => resolve();
        utt.onerror = () => resolve();
        synth.speak(utt);
      });
    }
  }

  async function commitTurn(transcript: string) {
    const clean = transcript.trim();
    if (!clean || !active) return;
    if (isStopCommand(clean)) {
      end();
      return;
    }
    const myTurn = ++turnSeq;
    stopRec();
    interim = '';
    finalBuffer = '';
    state = 'thinking';
    emit();

    try {
      const res = await opts.onAsk(clean, opts.getHistory?.() ?? []);
      if (myTurn !== turnSeq || !active) return;
      if (res?.text) {
        await speakText(res.text);
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Voice request failed';
    }
    if (myTurn !== turnSeq || !active) return;
    if (paused) {
      state = 'paused';
      emit();
      return;
    }
    resumeTimer = setTimeout(() => {
      if (active && !paused) beginListening();
    }, resumeDelayMs);
  }

  function beginListening() {
    if (!active || paused) return;
    if (!SpeechRecognitionCtor) {
      lastError = 'Speech recognition is unavailable in this browser.';
      active = false;
      state = 'idle';
      emit();
      return;
    }
    stopRec();
    const rec = new SpeechRecognitionCtor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;
    recognition = rec;
    state = 'listening';
    emit();

    rec.onresult = (event) => {
      if (recognition !== rec || !active) return;
      let latestInterim = '';
      for (let i = event.resultIndex ?? 0; i < event.results.length; i++) {
        const r = event.results[i];
        const txt = r?.[0]?.transcript || '';
        if (r?.isFinal) finalBuffer += (finalBuffer ? ' ' : '') + txt.trim();
        else latestInterim += txt;
      }
      interim = latestInterim.trim();
      emit();
      if (finalBuffer.trim()) {
        if (silenceTimer) clearTimeout(silenceTimer);
        silenceTimer = setTimeout(() => {
          if (finalBuffer.trim()) void commitTurn(finalBuffer);
        }, silenceMs);
      }
    };

    rec.onerror = (e) => {
      if (recognition !== rec) return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        lastError = 'Microphone permission denied.';
        end();
      } else if (e.error !== 'aborted' && e.error !== 'no-speech') {
        lastError = e.error;
        emit();
      }
    };

    rec.onend = () => {
      if (recognition !== rec) return;
      recognition = null;
      if (active && !paused && state === 'listening') {
        if (finalBuffer.trim()) {
          void commitTurn(finalBuffer);
        } else {
          resumeTimer = setTimeout(() => {
            if (active && !paused && state === 'listening') beginListening();
          }, resumeDelayMs);
        }
      }
    };

    try {
      rec.start();
    } catch {
      lastError = 'Could not start microphone.';
      end();
    }
  }

  function start() {
    if (active) return true;
    if (!SpeechRecognitionCtor) {
      lastError = 'Speech recognition is unavailable in this browser.';
      emit();
      return false;
    }
    lastError = null;
    active = true;
    paused = false;
    interim = '';
    finalBuffer = '';
    beginListening();
    return true;
  }

  function interrupt() {
    if (!active) return;
    stopTts();
    turnSeq += 1;
    paused = false;
    beginListening();
  }

  function togglePause() {
    if (!active) return;
    paused = !paused;
    if (paused) {
      clearTimers();
      stopRec();
      stopTts();
      state = 'paused';
      emit();
    } else {
      beginListening();
    }
  }

  function toggleMute() {
    muted = !muted;
    if (muted && state === 'speaking') {
      stopTts();
      if (active && !paused) beginListening();
    } else {
      emit();
    }
  }

  function end() {
    active = false;
    paused = false;
    interim = '';
    finalBuffer = '';
    turnSeq += 1;
    clearTimers();
    stopRec();
    stopTts();
    state = 'idle';
    emit();
  }

  return {
    start,
    end,
    interrupt,
    togglePause,
    toggleMute,
    getSnapshot: (): VoiceSnapshot => ({ state, active, paused, muted, cloudVoice, interim, lastError }),
  };
}
