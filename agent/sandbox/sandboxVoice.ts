import { TONES } from '../core/voices.mjs';
import { DEFAULT_VOICE, type VoiceSettings } from './voiceSettings';
import { applyFemaleVoice } from '../../src/features/ai-tutor/voicePicker';

export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused';

export interface VoiceSnapshot {
  state: VoiceState;
  // A speaking turn also includes audio preparation and the gap before mic resume.
  playing: boolean;
  active: boolean;
  muted: boolean;
  paused: boolean;
  interim: string;
  lastError: string | null;
}

export interface SpeechResultItem {
  isFinal?: boolean;
  0?: { transcript?: string };
}

export interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechResultItem>;
  resultIndex?: number;
}

export interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export interface SpeechUtteranceLike {
  onstart?: (() => void) | null;
  text: string;
  lang: string;
  rate?: number;
  pitch?: number;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

export interface SpeechSynthesisLike {
  cancel(): void;
  speak(utterance: SpeechUtteranceLike): void;
}

export interface AudioLike {
  onplaying?: (() => void) | null;
  onended: (() => void) | null;
  onerror: (() => void) | null;
  play(): Promise<void> | void;
  pause(): void;
  currentTime?: number;
  playbackRate?: number;
}

export interface SandboxVoiceOptions {
  SpeechRecognitionCtor?: (new () => SpeechRecognitionLike) | null;
  speechSynthesis?: SpeechSynthesisLike | null;
  UtteranceCtor?: (new (text: string) => SpeechUtteranceLike) | null;
  fetchFn?: typeof fetch | null;
  createAudio?: (src: string) => AudioLike;
  createObjectURL?: (blob: Blob) => string;
  revokeObjectURL?: (url: string) => void;
  lang?: string;
  silenceMs?: number;
  resumeDelayMs?: number;
  useCloudTts?: boolean;
  /** Read before each reply, so a change applies from the next sentence on. */
  getSettings?: () => VoiceSettings;
  onAsk: (transcript: string) => Promise<string | null>;
  onStateChange?: (snapshot: VoiceSnapshot) => void;
}

export interface SandboxVoiceSession {
  start(): boolean;
  stop(): void;
  interrupt(): void;
  toggleMute(): boolean;
  togglePause(): boolean;
  getSnapshot(): VoiceSnapshot;
}

const STOP_COMMAND_RE = /^(?:stop|end|exit|close|quit)\s+(?:voice|call|listening|conversation|chat)\b|\b(?:goodbye|bye)\s+pico\b|^hang\s+up\b/i;

/** Convert a markdown/code assistant reply into concise speech-friendly text. */
export function formatSpokenReply(text: string, maxChars = 360): string {
  let clean = String(text || '');
  clean = clean.replace(/```[\s\S]*?```/g, " I've placed the updated code in the editor. ");
  clean = clean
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
  return `${(lastSpace > maxChars * 0.5 ? clipped.slice(0, lastSpace) : clipped).trim()}…`;
}

/** Detect spoken exit phrases without matching ordinary hardware questions. */
export function isStopCommand(transcript: string): boolean {
  return STOP_COMMAND_RE.test(String(transcript || '').trim());
}

/**
 * Continuous hands-free voice conversation loop for Pico in Sandbox:
 * listen -> interim -> silence commit -> think -> speak (cloud TTS w/ Web Speech fallback) -> resume.
 */
export function createSandboxVoiceSession(opts: SandboxVoiceOptions): SandboxVoiceSession {
  const win = typeof window !== 'undefined'
    ? (window as Window & {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      SpeechSynthesisUtterance?: new (text: string) => SpeechUtteranceLike;
    })
    : undefined;

  const SpeechRecognitionCtor = opts.SpeechRecognitionCtor !== undefined
    ? opts.SpeechRecognitionCtor
    : (win?.SpeechRecognition ?? win?.webkitSpeechRecognition ?? null);
  const speechSynthesis: SpeechSynthesisLike | null = opts.speechSynthesis !== undefined
    ? opts.speechSynthesis
    : ((win?.speechSynthesis as unknown as SpeechSynthesisLike | undefined) ?? null);
  const UtteranceCtor = opts.UtteranceCtor !== undefined
    ? opts.UtteranceCtor
    : (win?.SpeechSynthesisUtterance ?? null);
  const fetchFn = opts.fetchFn !== undefined ? opts.fetchFn : (typeof fetch !== 'undefined' ? fetch : null);
  const createAudio = opts.createAudio ?? ((src: string) => new Audio(src) as unknown as AudioLike);
  const createObjectURL = opts.createObjectURL ?? ((blob: Blob) => URL.createObjectURL(blob));
  const revokeObjectURL = opts.revokeObjectURL ?? ((url: string) => URL.revokeObjectURL(url));
  const lang = opts.lang ?? (typeof navigator !== 'undefined' ? navigator.language : 'en-US') ?? 'en-US';
  const silenceMs = opts.silenceMs ?? 900;
  const resumeDelayMs = opts.resumeDelayMs ?? 200;
  const useCloudTts = opts.useCloudTts ?? true;
  const getSettings = opts.getSettings ?? (() => DEFAULT_VOICE);

  let state: VoiceState = 'idle';
  let playing = false;
  let active = false;
  let muted = false;
  let paused = false;
  let interim = '';
  let finalBuffer = '';
  let lastError: string | null = null;
  let turnSeq = 0;

  let recognition: SpeechRecognitionLike | null = null;
  let activeAudio: AudioLike | null = null;
  let activeAudioUrl: string | null = null;
  let silenceTimer: ReturnType<typeof setTimeout> | null = null;
  let resumeTimer: ReturnType<typeof setTimeout> | null = null;

  const getSnapshot = (): VoiceSnapshot => ({ state, playing, active, muted, paused, interim, lastError });
  const emit = () => opts.onStateChange?.(getSnapshot());
  const setState = (next: VoiceState) => {
    state = next;
    emit();
  };

  const clearTimers = () => {
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
    if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; }
  };

  const markPlaying = (seq: number) => {
    if (seq !== turnSeq || !active || paused || muted || playing) return;
    playing = true;
    emit();
  };

  const stopAudio = () => {
    playing = false;
    if (activeAudio) {
      activeAudio.onplaying = null;
      activeAudio.onended = null;
      activeAudio.onerror = null;
      try { activeAudio.pause(); } catch { /* ignore */ }
      activeAudio = null;
    }
    if (activeAudioUrl) {
      try { revokeObjectURL(activeAudioUrl); } catch { /* ignore */ }
      activeAudioUrl = null;
    }
    try { speechSynthesis?.cancel(); } catch { /* ignore */ }
  };

  const stopRecognition = () => {
    if (!recognition) return;
    const rec = recognition;
    recognition = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    try { rec.abort(); } catch { /* ignore */ }
  };

  const scheduleResume = () => {
    if (!active || paused) return;
    if (resumeTimer) clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      resumeTimer = null;
      if (active && !paused) startListening();
    }, resumeDelayMs);
  };

  const speakWithWebSpeech = (text: string, seq: number): Promise<void> => new Promise((resolve) => {
    if (!speechSynthesis || !UtteranceCtor || seq !== turnSeq) {
      resolve();
      return;
    }
    try {
      const utter = new UtteranceCtor(text);
      applyFemaleVoice(utter as unknown as { voice?: unknown; lang: string; rate?: number; pitch?: number }, speechSynthesis as unknown as { getVoices?: () => Array<{ name: string; lang: string }> }, lang);
      const { speed, tone } = getSettings();
      utter.rate = speed;
      utter.pitch = TONES[tone].pitch;
      utter.onstart = () => markPlaying(seq);
      utter.onend = utter.onerror = () => {
        utter.onstart = null;
        resolve();
      };
      speechSynthesis.speak(utter);
    } catch {
      resolve();
    }
  });

  const speakReply = async (rawText: string, seq: number): Promise<void> => {
    if (muted || !active || paused || seq !== turnSeq) return;
    const spoken = formatSpokenReply(rawText);
    if (!spoken) return;

    setState('speaking');
    const { voice, tone, speed } = getSettings();
    if (useCloudTts && fetchFn) {
      try {
        const resp = await fetchFn('/api/tutor/speech', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: spoken, voice, tone }),
        });
        if (seq !== turnSeq || !active || paused || muted) return;
        if (resp.ok && resp.headers.get('content-type')?.includes('audio')) {
          const blob = await resp.blob();
          if (seq !== turnSeq || !active || paused || muted) return;
          const url = createObjectURL(blob);
          activeAudioUrl = url;
          await new Promise<void>((resolve) => {
            const audio = createAudio(url);
            activeAudio = audio;
            // Browsers keep the pitch when they change the speed.
            audio.playbackRate = speed;
            const done = () => {
              if (activeAudio === audio) stopAudio();
              resolve();
            };
            audio.onplaying = () => markPlaying(seq);
            audio.onended = done;
            audio.onerror = done;
            Promise.resolve(audio.play()).catch(done);
          });
          return;
        }
      } catch {
        // Fall through to browser Web Speech synthesis
      }
    }
    if (seq !== turnSeq || !active || paused || muted) return;
    await speakWithWebSpeech(spoken, seq);
  };

  const commitTurn = async (text: string) => {
    const clean = text.trim();
    finalBuffer = '';
    interim = '';
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
    if (!clean || !active || paused) return;

    if (isStopCommand(clean)) {
      stop();
      return;
    }

    const seq = ++turnSeq;
    stopRecognition();
    setState('thinking');

    try {
      const reply = await opts.onAsk(clean);
      if (seq !== turnSeq || !active || paused) return;
      if (reply) await speakReply(reply, seq);
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }

    if (seq === turnSeq && active && !paused) {
      playing = false;
      emit();
      scheduleResume();
    }
  };

  function startListening() {
    if (!active || paused || !SpeechRecognitionCtor) return;
    stopRecognition();
    finalBuffer = '';
    interim = '';

    const rec = new SpeechRecognitionCtor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;
    recognition = rec;

    rec.onresult = (event) => {
      if (recognition !== rec || !active || paused) return;
      let nextInterim = '';
      for (let i = event.resultIndex ?? 0; i < event.results.length; i++) {
        const res = event.results[i];
        const piece = res?.[0]?.transcript ?? '';
        if (res?.isFinal) finalBuffer += `${piece} `;
        else nextInterim += piece;
      }
      interim = `${finalBuffer}${nextInterim}`.trim();
      emit();
      if (silenceTimer) clearTimeout(silenceTimer);
      if (interim) {
        silenceTimer = setTimeout(() => {
          void commitTurn(interim);
        }, silenceMs);
      }
    };

    rec.onerror = (event) => {
      if (recognition !== rec || event.error === 'aborted') return;
      if (event.error === 'no-speech') return;
      lastError = `Microphone error: ${event.error}`;
      emit();
    };

    rec.onend = () => {
      if (recognition !== rec) return;
      recognition = null;
      if (active && !paused && state === 'listening') {
        if (finalBuffer.trim() || interim.trim()) void commitTurn(interim || finalBuffer);
        else scheduleResume();
      }
    };

    try {
      setState('listening');
      rec.start();
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Could not start microphone.';
      recognition = null;
      active = false;
      setState('idle');
    }
  }

  const start = (): boolean => {
    if (active) return true;
    if (!SpeechRecognitionCtor) {
      lastError = 'Hands-free voice requires browser SpeechRecognition support.';
      emit();
      return false;
    }
    active = true;
    paused = false;
    lastError = null;
    startListening();
    return true;
  };

  const stop = () => {
    turnSeq++;
    active = false;
    paused = false;
    interim = '';
    finalBuffer = '';
    clearTimers();
    stopAudio();
    stopRecognition();
    setState('idle');
  };

  const interrupt = () => {
    if (!active) return;
    turnSeq++;
    clearTimers();
    stopAudio();
    if (!paused) startListening();
  };

  const toggleMute = (): boolean => {
    muted = !muted;
    if (muted && state === 'speaking') {
      turnSeq++;
      stopAudio();
      if (active && !paused) startListening();
    }
    emit();
    return muted;
  };

  const togglePause = (): boolean => {
    if (!active) return paused;
    paused = !paused;
    if (paused) {
      turnSeq++;
      clearTimers();
      stopAudio();
      stopRecognition();
      setState('paused');
    } else {
      startListening();
    }
    return paused;
  };

  return { start, stop, interrupt, toggleMute, togglePause, getSnapshot };
}
