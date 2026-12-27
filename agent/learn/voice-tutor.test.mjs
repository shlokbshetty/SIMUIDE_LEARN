import test from 'node:test';
import assert from 'node:assert/strict';
import '../../public/curriculum/preview/voice-tutor.js';
import { requestGeminiTutor } from '../../server/services/compiler-server.mjs';

const { createVoiceSession, formatSpokenReply, isStopCommand, normalizeHistory } = globalThis.PicoVoiceSession;

class MockRecognition {
  static instances = [];
  constructor() {
    this.started = false;
    this.aborted = false;
    this.onresult = null;
    this.onerror = null;
    this.onend = null;
    MockRecognition.instances.push(this);
  }
  start() { this.started = true; }
  stop() { this.started = false; this.onend?.(); }
  abort() { this.aborted = true; this.started = false; }
  emitResult(transcript, isFinal) {
    this.onresult?.({
      resultIndex: 0,
      results: [{ isFinal, 0: { transcript } }],
    });
  }
}

class MockUtterance {
  constructor(text) {
    this.text = text;
    this.onstart = null;
    this.onend = null;
    this.onerror = null;
  }
}

function createMockSynth() {
  const spoken = [];
  let cancelled = 0;
  return {
    spoken,
    get cancelled() { return cancelled; },
    getVoices() { return [{ name: 'Google US English', lang: 'en-US', localService: true }]; },
    speak(utt) {
      spoken.push(utt);
      utt.onstart?.();
    },
    cancel() { cancelled++; },
  };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test('formatSpokenReply strips code blocks/markdown and caps length cleanly', () => {
  const raw = '**Great job!** Connect `D13` to the LED.\n```cpp\nvoid loop() {}\n```';
  const out = formatSpokenReply(raw);
  assert.doesNotMatch(out, /```|\*\*|`/);
  assert.match(out, /Great job!/);
  assert.match(out, /updated code in the editor/i);

  const longText = 'Sentence one explains Ohm law clearly. '.repeat(20);
  const clipped = formatSpokenReply(longText, 120);
  assert.ok(clipped.length <= 121);
});

test('isStopCommand detects spoken exit commands without matching normal questions', () => {
  assert.equal(isStopCommand('stop voice'), true);
  assert.equal(isStopCommand('Goodbye Pico!'), true);
  assert.equal(isStopCommand('end call'), true);
  assert.equal(isStopCommand('How do I stop an LED from blinking?'), false);
  assert.equal(isStopCommand('Which pin goes to the resistor?'), false);
});

test('normalizeHistory maps roles, drops blanks, and keeps last maxTurns', () => {
  const history = normalizeHistory([
    { role: 'tutor', text: 'Welcome' },
    { role: 'user', text: '   ' },
    { role: 'user', text: 'Hi Pico' },
    { role: 'assistant', text: 'Hello!' },
  ], 2);
  assert.deepEqual(history, [
    { role: 'user', text: 'Hi Pico' },
    { role: 'model', text: 'Hello!' },
  ]);
});

test('createVoiceSession runs continuous listen -> think -> speak -> resume loop', async () => {
  MockRecognition.instances = [];
  const synth = createMockSynth();
  const states = [];
  const asks = [];
  const playback = [];

  const session = createVoiceSession({
    SpeechRecognitionCtor: MockRecognition,
    speechSynthesis: synth,
    UtteranceCtor: MockUtterance,
    silenceMs: 25,
    resumeDelayMs: 20,
    enableMicMeter: false,
    getHistory: () => [{ role: 'user', text: 'Earlier turn' }],
    onAsk: async (text, meta) => {
      asks.push({ text, meta });
      return { text: 'Connect the resistor to pin D8.' };
    },
    onStateChange: (s) => states.push(s.state),
    onSpeakingChange: (value) => playback.push(value),
  });

  assert.equal(session.start(), true);
  assert.equal(session.getState().state, 'listening');
  const rec1 = MockRecognition.instances[0];
  rec1.emitResult('where does', false);
  assert.equal(session.getState().interim, 'where does');
  rec1.emitResult('Where does the resistor go?', true);

  await wait(80);
  assert.equal(asks.length, 1);
  assert.equal(asks[0].text, 'Where does the resistor go?');
  assert.equal(asks[0].meta.voiceMode, true);
  assert.deepEqual(asks[0].meta.history, [{ role: 'user', text: 'Earlier turn' }]);
  assert.equal(session.getState().state, 'speaking');
  assert.equal(synth.spoken.length, 1);

  assert.deepEqual(playback, [true]);
  synth.spoken[0].onend?.();
  assert.deepEqual(playback, [true, false]);
  await wait(50);
  assert.equal(session.getState().state, 'listening');
  assert.ok(MockRecognition.instances.length >= 2);
  assert.ok(states.includes('thinking') && states.includes('speaking'));
  session.stop();
  assert.equal(session.getState().state, 'idle');
});

test('interrupt (barge-in), pause, mute, stop phrase, and missing browser support work cleanly', async () => {
  MockRecognition.instances = [];
  const synth = createMockSynth();
  const errors = [];
  const session = createVoiceSession({
    SpeechRecognitionCtor: MockRecognition,
    speechSynthesis: synth,
    UtteranceCtor: MockUtterance,
    silenceMs: 20,
    resumeDelayMs: 10,
    enableMicMeter: false,
    onAsk: async () => ({ text: 'Here is a long spoken explanation.' }),
    onStateChange: (s) => { if (s.error) errors.push(s.error); },
  });

  session.start();
  MockRecognition.instances[0].emitResult('explain this', true);
  await wait(60);
  assert.equal(session.getState().state, 'speaking');

  session.interrupt();
  assert.ok(synth.cancelled >= 1);
  assert.equal(session.getState().state, 'listening');

  session.togglePause();
  assert.equal(session.getState().state, 'paused');
  session.togglePause();
  assert.equal(session.getState().state, 'listening');

  session.toggleMute();
  assert.equal(session.getState().muted, true);

  MockRecognition.instances.at(-1).emitResult('goodbye Pico', true);
  await wait(50);
  assert.equal(session.getState().state, 'idle');

  const unsupported = createVoiceSession({
    SpeechRecognitionCtor: null,
    enableMicMeter: false,
    onStateChange: (s) => { if (s.error) errors.push(s.error); },
  });
  assert.equal(unsupported.start(), false);
  assert.equal(unsupported.getState().state, 'idle');
  assert.ok(errors.some((e) => /unavailable/i.test(e)));
});

test('requestGeminiTutor returns honest 503 when key is unset even in voiceMode', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const res = await requestGeminiTutor({
      question: 'Why a resistor?',
      voiceMode: true,
      history: [{ role: 'user', text: 'Hi' }, { role: 'model', text: 'Hello!' }],
    });
    assert.equal(res.status, 503);
    assert.equal(res.payload.configured, false);
  } finally {
    if (prev !== undefined) process.env.GEMINI_API_KEY = prev;
  }
});

test('requestGeminiTutor returns validated build_and_run circuit + code and forwards history/voiceMode', async () => {
  const prev = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'test-key';
  try {
    let capturedBody = null;
    const res = await requestGeminiTutor(
      {
        question: 'Build and run a blink circuit',
        lessonId: 'sandbox',
        voiceMode: true,
        supportedParts: [{ type: 'arduino-uno', pins: ['13', 'GND.1'] }, { type: 'led', pins: ['A', 'C'] }],
        history: [{ role: 'user', text: 'Hi' }, { role: 'model', text: 'Ready!' }],
      },
      async (_url, opts) => {
        capturedBody = JSON.parse(opts.body);
        return {
          ok: true,
          json: async () => ({
            candidates: [{
              content: {
                parts: [{
                  text: JSON.stringify({
                    text: 'Built a blink circuit on D13 and started it.',
                    action: 'build_and_run',
                    code: 'void setup(){pinMode(13,OUTPUT);}void loop(){}',
                    circuit: { mode: 'replace', parts: [{ id: 'u1', type: 'arduino-uno' }], wires: [] },
                  }),
                }],
              },
            }],
          }),
        };
      }
    );
    assert.equal(res.status, 200);
    assert.equal(res.payload.ok, true);
    assert.equal(res.payload.action, 'build_and_run');
    assert.equal(res.payload.circuit.mode, 'replace');
    assert.match(res.payload.code, /pinMode/);
    assert.equal(capturedBody.contents.length, 3);
    assert.match(capturedBody.systemInstruction.parts[0].text, /Voice conversation mode/);
    assert.match(capturedBody.systemInstruction.parts[0].text, /build_and_run/);
  } finally {
    if (prev !== undefined) process.env.GEMINI_API_KEY = prev;
    else delete process.env.GEMINI_API_KEY;
  }
});
