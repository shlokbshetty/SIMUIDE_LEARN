import { describe, expect, it, vi } from 'vitest';
import { levelOf, startMicMeter } from './micMeter';
import { createSandboxVoiceSession, type AudioLike, type SpeechUtteranceLike } from './sandboxVoice';
import { toTranscript } from './transcript';
import { DEFAULT_VOICE, loadVoiceSettings, saveVoiceSettings } from './voiceSettings';

const memory = (value: string | null = null) => ({ value, getItem: () => value, setItem(_: string, v: string) { value = v; } });

describe('voice settings', () => {
  it('remembers a choice and ignores ones it no longer offers', () => {
    const store = memory();
    saveVoiceSettings({ voice: 'Puck', tone: 'calm', speed: 1.25 }, store);
    expect(loadVoiceSettings(store)).toEqual({ voice: 'Puck', tone: 'calm', speed: 1.25 });
    expect(loadVoiceSettings(memory('{"voice":"Nobody","tone":"toString","speed":9}'))).toEqual(DEFAULT_VOICE);
    expect(loadVoiceSettings(memory('not json'))).toEqual(DEFAULT_VOICE);
    expect(loadVoiceSettings(memory('null'))).toEqual(DEFAULT_VOICE);
  });

  /** Speaks one reply and returns what was asked for and played. */
  async function speak(cloud: boolean) {
    const audio: AudioLike = { onended: null, onerror: null, play() { setTimeout(() => this.onended?.()); }, pause() {} };
    const spoken: SpeechUtteranceLike[] = [];
    const fetchFn = vi.fn(async () => (cloud ? new Response('x', { headers: { 'content-type': 'audio/wav' } }) : new Response('', { status: 503 })));
    const rec: any = { start() {}, stop() {}, abort() {} };
    const session = createSandboxVoiceSession({
      SpeechRecognitionCtor: class { constructor() { return rec; } } as any,
      speechSynthesis: { cancel() {}, speak: (u) => { spoken.push(u); setTimeout(() => u.onend?.()); } },
      UtteranceCtor: class { constructor(public text: string) {} } as any,
      fetchFn: fetchFn as any, createAudio: () => audio, createObjectURL: () => 'blob:x', revokeObjectURL: () => {},
      silenceMs: 1, getSettings: () => ({ voice: 'Puck', tone: 'upbeat', speed: 1.5 }),
      onAsk: async () => 'Hello there.',
    });
    session.start();
    rec.onresult({ results: [{ isFinal: true, 0: { transcript: 'hi' } }] });
    await vi.waitFor(() => expect(cloud ? audio.playbackRate : spoken.length).toBeTruthy());
    session.stop();
    return { request: JSON.parse((fetchFn.mock.calls as any)[0][1].body), audio, spoken };
  }

  it('sends the voice and tone to Gemini and plays at the chosen speed', async () => {
    const { request, audio } = await speak(true);
    expect(request).toEqual({ text: 'Hello there.', voice: 'Puck', tone: 'upbeat' });
    expect(audio.playbackRate).toBe(1.5);
  });

  it("gives the browser's voice the same speed and tone", async () => {
    expect((await speak(false)).spoken[0]).toMatchObject({ rate: 1.5, pitch: 1.15 });
  });
});

describe('microphone level', () => {
  const buffer = (amplitude: number) => Uint8Array.from({ length: 512 }, (_, i) => 128 + amplitude * Math.sin(i / 5));

  it('rises with loudness and stays between 0 and 1', () => {
    const [silence, quiet, loud, shout] = [0, 4, 30, 127].map((a) => levelOf(buffer(a)));
    expect(silence).toBe(0);
    expect(quiet).toBeGreaterThan(0.2);
    expect(loud).toBeGreaterThan(quiet);
    expect(shout).toBe(1);
  });

  function fakeMic() {
    const track = { stop: vi.fn() };
    const context = {
      createAnalyser: () => ({ fftSize: 512, getByteTimeDomainData: (b: Uint8Array) => b.set(buffer(30)) }),
      createMediaStreamSource: () => ({ connect() {} }),
      close: vi.fn(async () => {}),
    };
    return { track, context, stream: { getTracks: () => [track] } as unknown as MediaStream };
  }

  it('releases the microphone when stopped, even before permission is given', async () => {
    const mic = fakeMic();
    const onLevel = vi.fn();
    const frames = { requestFrame: () => 1, cancelFrame: () => {}, createContext: () => mic.context as unknown as AudioContext };
    const stop = startMicMeter({ onLevel, getUserMedia: async () => mic.stream, ...frames });
    await vi.waitFor(() => expect(onLevel).toHaveBeenCalled());
    expect(onLevel.mock.calls[0][0]).toBeGreaterThan(0.5);
    stop();
    expect(mic.track.stop).toHaveBeenCalledOnce();
    expect(mic.context.close).toHaveBeenCalledOnce();
    expect(onLevel).toHaveBeenLastCalledWith(0);

    const late = fakeMic();
    let allow: (s: MediaStream) => void = () => {};
    startMicMeter({ onLevel, getUserMedia: () => new Promise((r) => { allow = r; }), ...frames })();
    allow(late.stream);
    await vi.waitFor(() => expect(late.track.stop).toHaveBeenCalledOnce());
  });

  it('says so when the microphone is blocked', async () => {
    const onError = vi.fn();
    startMicMeter({ onLevel: () => {}, onError, getUserMedia: async () => { throw new Error('denied'); }, cancelFrame: () => {} });
    await vi.waitFor(() => expect(onError).toHaveBeenCalledWith(expect.stringMatching(/Check microphone access/)));
  });
});

describe('transcript', () => {
  it('includes who said what, the checks and any code', () => {
    const at = new Date(2026, 0, 31, 9, 5).getTime();
    const text = toTranscript([
      { id: 1, role: 'user', text: 'Build blink', at, spoken: true },
      { id: 2, role: 'assistant', text: 'Here it is.', at, steps: [{ label: 'Sketch built', ok: true }], offer: { code: 'void loop() {}\n' } },
      { id: 3, role: 'assistant', text: '', at, pending: true },
    ], 'My lamp', at);
    expect(text).toMatch(/^# Pico chat: My lamp\n/);
    expect(text).toMatch(/## You · .*05.* · by voice\n\nBuild blink/);
    expect(text).toMatch(/## Pico · [^\n]*\n\nHere it is\.\n\n- ✓ Sketch built\n\n```cpp\nvoid loop\(\) \{\}\n```/);
    expect(text.match(/^## /gm)).toHaveLength(2);
  });
});
