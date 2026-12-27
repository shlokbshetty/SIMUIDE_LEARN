import { describe, expect, it, vi } from 'vitest';
import { createVoiceSession, formatSpokenReply, isStopCommand, type SpeechRecognitionLike } from './voiceSession';

class FakeRecognition implements SpeechRecognitionLike {
  continuous = false;
  interimResults = false;
  lang = 'en-US';
  onstart: (() => void) | null = null;
  onresult: SpeechRecognitionLike['onresult'] = null;
  onerror: SpeechRecognitionLike['onerror'] = null;
  onend: (() => void) | null = null;
  static instances: FakeRecognition[] = [];

  start() {
    FakeRecognition.instances.push(this);
    this.onstart?.();
  }
  stop() { this.onend?.(); }
  abort() { this.onend?.(); }

  emitFinal(transcript: string) {
    this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript } }] });
  }
}

describe('voiceSession (#20)', () => {
  it('strips code blocks/markdown for speech and detects stop commands', () => {
    expect(formatSpokenReply('**Done!** ```cpp\nvoid setup(){}\n```')).toContain('updated code in the editor');
    expect(isStopCommand('stop voice')).toBe(true);
    expect(isStopCommand('goodbye pico')).toBe(true);
    expect(isStopCommand('build a blink circuit')).toBe(false);
  });

  it('runs continuous listen -> think -> speak -> resume loop with Web Speech fallback', async () => {
    FakeRecognition.instances = [];
    const states: string[] = [];
    const spoken: string[] = [];
    class FakeUtterance {
      lang = '';
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public text: string) {}
    }
    const synth = {
      speak: (u: SpeechSynthesisUtterance) => {
        spoken.push((u as unknown as FakeUtterance).text);
        setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 5);
      },
      cancel: vi.fn(),
    };

    const session = createVoiceSession({
      SpeechRecognitionCtor: FakeRecognition,
      speechSynthesis: synth,
      UtteranceCtor: FakeUtterance as unknown as typeof SpeechSynthesisUtterance,
      fetchFn: null,
      silenceMs: 10,
      resumeDelayMs: 10,
      onAsk: async (text) => ({ text: `Built ${text}` }),
      onStateChange: (s) => states.push(s.state),
    });

    expect(session.start()).toBe(true);
    expect(FakeRecognition.instances.length).toBe(1);
    FakeRecognition.instances[0].emitFinal('build a blink circuit');

    await vi.waitFor(() => {
      expect(FakeRecognition.instances.length).toBeGreaterThanOrEqual(2);
    }, { timeout: 1000 });
    expect(spoken).toEqual(['Built build a blink circuit']);
    expect(states).toContain('listening');
    expect(states).toContain('thinking');
    expect(states).toContain('speaking');
    session.end();
    expect(session.getSnapshot().state).toBe('idle');
  });

  it('supports pause, mute, and barge-in interrupt()', async () => {
    FakeRecognition.instances = [];
    const cancel = vi.fn();
    const session = createVoiceSession({
      SpeechRecognitionCtor: FakeRecognition,
      speechSynthesis: { speak: vi.fn(), cancel },
      UtteranceCtor: class { onend = null; onerror = null; } as unknown as typeof SpeechSynthesisUtterance,
      fetchFn: null,
      silenceMs: 10,
      resumeDelayMs: 10,
      onAsk: async () => ({ text: 'Long answer' }),
    });

    session.start();
    session.togglePause();
    expect(session.getSnapshot().state).toBe('paused');
    session.togglePause();
    expect(session.getSnapshot().state).toBe('listening');

    session.toggleMute();
    expect(session.getSnapshot().muted).toBe(true);
    session.interrupt();
    expect(cancel).toHaveBeenCalled();
    expect(session.getSnapshot().state).toBe('listening');
    session.end();
  });
});
