import { describe, expect, it, vi } from 'vitest';
import {
  createSandboxVoiceSession,
  formatSpokenReply,
  isStopCommand,
  type SpeechRecognitionLike,
  type SpeechSynthesisLike,
  type SpeechUtteranceLike,
} from './sandboxVoice';

class FakeRecognition implements SpeechRecognitionLike {
  static instances: FakeRecognition[] = [];
  continuous = false;
  interimResults = false;
  lang = 'en-US';
  onresult: SpeechRecognitionLike['onresult'] = null;
  onerror: SpeechRecognitionLike['onerror'] = null;
  onend: SpeechRecognitionLike['onend'] = null;
  started = false;
  aborted = false;

  constructor() {
    FakeRecognition.instances.push(this);
  }
  start() { this.started = true; }
  stop() { this.onend?.(); }
  abort() { this.aborted = true; }

  emitTranscript(text: string, isFinal = true) {
    this.onresult?.({
      resultIndex: 0,
      results: [{ isFinal, 0: { transcript: text } }],
    });
  }
}

describe('formatSpokenReply', () => {
  it('replaces code blocks, strips markdown, and truncates cleanly', () => {
    const out = formatSpokenReply('## Title\nUse **pin 13** with `digitalWrite`.\n```cpp\nvoid setup() {}\n```');
    expect(out).not.toContain('```');
    expect(out).not.toContain('**');
    expect(out).not.toContain('`');
    expect(out).toContain("I've placed the updated code in the editor.");

    const long = formatSpokenReply('First sentence is clear. Second sentence explains wiring clearly. Third sentence goes well past the limit here.', 60);
    expect(long.length).toBeLessThanOrEqual(61);
  });
});

describe('isStopCommand', () => {
  it('detects spoken exit phrases without matching normal questions', () => {
    expect(isStopCommand('stop listening')).toBe(true);
    expect(isStopCommand('end call')).toBe(true);
    expect(isStopCommand('hang up')).toBe(true);
    expect(isStopCommand('goodbye pico')).toBe(true);
    expect(isStopCommand('how do I wire a resistor to an LED?')).toBe(false);
  });
});

describe('createSandboxVoiceSession', () => {
  it('runs continuous listen -> think -> speak -> resume loop with Web Speech fallback', async () => {
    FakeRecognition.instances = [];
    const states: string[] = [];
    const spoken: string[] = [];
    const synth: SpeechSynthesisLike = {
      cancel: vi.fn(),
      speak: (u) => {
        spoken.push(u.text);
        u.onend?.();
      },
    };
    class FakeUtterance implements SpeechUtteranceLike {
      text: string;
      lang = 'en-US';
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) { this.text = text; }
    }

    const onAsk = vi.fn(async (q: string) => `Heard: ${q}`);
    const session = createSandboxVoiceSession({
      SpeechRecognitionCtor: FakeRecognition,
      speechSynthesis: synth,
      UtteranceCtor: FakeUtterance,
      fetchFn: vi.fn().mockResolvedValue({ ok: false, headers: { get: () => '' } }) as unknown as typeof fetch,
      silenceMs: 15,
      resumeDelayMs: 15,
      onAsk,
      onStateChange: (s) => states.push(s.state),
    });

    expect(session.start()).toBe(true);
    expect(session.getSnapshot().state).toBe('listening');

    FakeRecognition.instances[0].emitTranscript('check my wiring');
    await new Promise((r) => setTimeout(r, 90));

    expect(onAsk).toHaveBeenCalledWith('check my wiring');
    expect(spoken).toEqual(['Heard: check my wiring']);
    expect(states).toContain('thinking');
    expect(states).toContain('speaking');
    expect(session.getSnapshot().state).toBe('listening');
    expect(FakeRecognition.instances.length).toBeGreaterThanOrEqual(2);
    session.stop();
  });

  it('supports barge-in interrupt, mute, pause, stop command, and missing browser support', async () => {
    FakeRecognition.instances = [];
    let releaseSpeech: (() => void) | null = null;
    const queue: SpeechUtteranceLike[] = [];
    const synth: SpeechSynthesisLike = {
      cancel: vi.fn(() => { releaseSpeech?.(); releaseSpeech = null; }),
      speak: (u) => { queue.push(u); releaseSpeech = () => u.onend?.(); },
    };
    class FakeUtterance implements SpeechUtteranceLike {
      text: string;
      lang = 'en-US';
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) { this.text = text; }
    }

    const session = createSandboxVoiceSession({
      SpeechRecognitionCtor: FakeRecognition,
      speechSynthesis: synth,
      UtteranceCtor: FakeUtterance,
      fetchFn: null,
      silenceMs: 10,
      resumeDelayMs: 10,
      onAsk: async () => 'This is a long spoken explanation.',
    });

    expect(session.start()).toBe(true);
    FakeRecognition.instances[0].emitTranscript('explain this');
    await new Promise((r) => setTimeout(r, 40));
    expect(session.getSnapshot().state).toBe('speaking');

    expect(session.getSnapshot().playing).toBe(false);
    const startPlayback = queue[0].onstart;
    startPlayback?.();
    expect(session.getSnapshot().playing).toBe(true);

    // Barge-in interrupts speaking and resumes listening immediately
    session.interrupt();
    startPlayback?.(); // A late event from the old turn must not restart the glow.
    expect(session.getSnapshot().playing).toBe(false);
    expect(synth.cancel).toHaveBeenCalled();
    expect(session.getSnapshot().state).toBe('listening');

    // Mute & Pause
    expect(session.toggleMute()).toBe(true);
    expect(session.togglePause()).toBe(true);
    expect(session.getSnapshot().state).toBe('paused');
    expect(session.togglePause()).toBe(false);
    expect(session.getSnapshot().state).toBe('listening');

    // Spoken stop phrase ends the call
    FakeRecognition.instances[FakeRecognition.instances.length - 1].emitTranscript('stop listening');
    await new Promise((r) => setTimeout(r, 30));
    expect(session.getSnapshot().active).toBe(false);
    expect(session.getSnapshot().state).toBe('idle');

    // Missing SpeechRecognition fails gracefully
    const unsupported = createSandboxVoiceSession({
      SpeechRecognitionCtor: null,
      onAsk: async () => '',
    });
    expect(unsupported.start()).toBe(false);
    expect(unsupported.getSnapshot().lastError).toMatch(/SpeechRecognition/);
  });
});
