import { afterEach, describe, expect, it, vi } from 'vitest';
import blinkHex from '@/sim/__fixtures__/blink.hex?raw';
import type { BuildResult } from '../toolkit';
import { runTurn as runWith, type AgentHost, type TurnOptions } from './agentLoop';
import { BLINK_CIRCUIT, blinkProject, testHost } from './testHost';

// Runs whole simulations, which takes a while on a busy computer.
vi.setConfig({ testTimeout: 60_000 });
afterEach(() => { vi.restoreAllMocks(); });

const OK: BuildResult = { ok: true, hex: blinkHex, errors: [] };
const BAD: BuildResult = { ok: false, hex: null, errors: [{ file: 'sketch.ino', line: 3, column: 1, message: "expected ';' before '}' token" }] };
/** Builds anything but the code "broken". */
const build = (code: string) => (code.startsWith('broken') ? BAD : OK);

/** Runs a turn that only builds a change. agent/toolkit/verify.test.ts covers the full check. */
const runTurn = (host: AgentHost, options: TurnOptions) => runWith(host, {
  check: async () => {
    const { hex, errors, unavailable } = await host.tools.build();
    if (unavailable) return { status: 'unchecked', issues: [], hex, run: null, reason: unavailable };
    return { status: hex ? 'passed' : 'failed', issues: errors.map((e) => `${e.file} line ${e.line}: ${e.message}`), hex, run: null };
  },
  ...options,
});

describe('runTurn', () => {
  it('answers a question without touching the project', async () => {
    const { host, project, requests } = testHost({ build, replies: [{ text: 'Current is charge per second.' }] });
    const onText = vi.fn();
    const turn = await runTurn(host, { question: 'What is current?', onText });
    expect(turn).toMatchObject({ status: 'answered', text: 'Current is charge per second.', run: false, offer: null });
    expect(onText).toHaveBeenCalledWith('Current is charge per second.');
    expect(requests[0]).toMatchObject({ question: 'What is current?', useTools: true, code: 'old' });
    expect(project.files.code).toBe('old');
  });

  it('measures before it answers', async () => {
    const steps: string[] = [];
    const { host, requests } = testHost({
      build, circuit: blinkProject(),
      replies: [
        { text: 'Measuring', tools: [{ name: 'measure_voltage', args: { red: 'U1:5V' } }, { name: 'trace_pin', args: { pin: 'D9:A' } }] },
        (body) => ({ text: `The reading was: ${body.toolResults[0].result}` }),
      ],
    });
    const turn = await runTurn(host, { question: 'Is 5V OK?', onStep: (s) => steps.push(`${s.ok} ${s.label}`) });
    expect(turn.text).toMatch(/U1:5V reads a steady 5\.00 V/);
    expect(steps).toEqual(['true Measured U1:5V', 'false Traced D9:A']);
    expect(requests[1].stepsLeft).toBe(requests[0].stepsLeft - 1);
  });

  it('builds, repairs its own compile error, and only then reports success', async () => {
    const { host, project, requests } = testHost({
      build,
      replies: [
        { text: 'Built a blink circuit.', action: 'build_and_run', circuit: BLINK_CIRCUIT, code: 'broken' },
        { text: 'Added the missing semicolon.', action: 'write_code', code: 'good' },
      ],
    });
    const turn = await runTurn(host, { question: 'Build blink' });
    expect(turn).toMatchObject({ status: 'changed', run: true, hex: blinkHex, issues: [] });
    expect(turn.text).toBe('Built a blink circuit.\n\nAdded the missing semicolon.');
    expect(requests[1].repair).toEqual({ attempt: 1, issues: ["sketch.ino line 3: expected ';' before '}' token"] });
    expect(project.files.code).toBe('good');
    expect(project.parts).toHaveLength(3);
  });

  it('repairs a circuit that builds but does nothing', async () => {
    // Stops the clock that cuts runs short, so a slow computer gets the same results.
    vi.spyOn(performance, 'now').mockReturnValue(0);
    const { host, requests } = testHost({
      build,
      replies: [
        {
          text: 'Built it.', action: 'build_circuit', code: 'good',
          circuit: { ...BLINK_CIRCUIT, wires: [{ from: { partId: 'uno', pin: '7' }, to: { partId: 'r', pin: '1' } }, ...BLINK_CIRCUIT.wires.slice(1)] },
        },
        { text: 'Moved the LED to pin 13.', action: 'edit_circuit', circuit: BLINK_CIRCUIT },
      ],
    });
    const steps: string[] = [];
    const turn = await runWith(host, { question: 'Build blink', onStep: (s) => steps.push(s.label) });
    expect(requests[1].repair.issues.join()).toMatch(/Pin 7 is an input|never lit/);
    expect(steps.slice(-3)).toEqual(['Wiring checked', 'Sketch built', 'Simulated 3 s']);
    expect(turn).toMatchObject({ status: 'changed', run: false });
  });

  it('accepts a dark LED that Pico explains, but never code that does not build', async () => {
    const dark = testHost({
      build, circuit: blinkProject('7'),
      replies: [{ text: 'Wrote it.', action: 'write_code', code: 'good' }, { text: 'It stays off until it is dark in the room.' }],
    });
    const check: TurnOptions['check'] = async () => ({ status: 'failed', issues: ['D1 never lit during a 10 s run.'], hex: blinkHex, run: null });
    expect(await runTurn(dark.host, { question: 'Write a night light', check })).toMatchObject({ status: 'changed', issues: [] });

    const broken = testHost({ build, replies: [{ text: 'Wrote it.', action: 'write_and_run', code: 'broken' }, { text: 'That is fine.' }] });
    const turn = await runTurn(broken.host, { question: 'Write it' });
    expect(turn).toMatchObject({ status: 'broken', run: false });
    expect(turn.text).toMatch(/still has a problem: sketch.ino line 3/);
  });

  it('gives up after two repairs and says what is left', async () => {
    const { host, requests } = testHost({
      build, replies: ['broken', 'broken 2', 'broken 3', 'good'].map((code) => ({ text: 'Try this.', action: 'write_code', code })),
    });
    const turn = await runTurn(host, { question: 'Write it' });
    expect(turn.status).toBe('broken');
    expect(requests).toHaveLength(3);
  });

  it("doesn't overwrite what the student did meanwhile", async () => {
    const whileAsking = testHost({ build, replies: [() => { whileAsking.project.files = { code: 'mine' }; return { text: 'Done', action: 'write_code', code: 'good' }; }] });
    expect((await runTurn(whileAsking.host, { question: 'x' })).status).toBe('edited');
    expect(whileAsking.project.files.code).toBe('mine');

    const whileChecking = testHost({ build, replies: [{ text: 'Done', action: 'write_code', code: 'broken' }] });
    const turn = await runTurn(whileChecking.host, {
      question: 'x',
      check: async () => { whileChecking.project.files = { code: 'mine' }; return { status: 'failed', issues: ['x'], hex: null, run: null }; },
    });
    expect(turn).toMatchObject({ status: 'edited', run: false });
    expect(whileChecking.requests).toHaveLength(1);
  });

  it('is not disturbed by a part being moved', async () => {
    const t = testHost({ build, circuit: blinkProject(), replies: [() => {
      t.project.parts = t.project.parts.map((p) => ({ ...p, x: p.x + 20 }));
      return { text: 'Done', action: 'write_code', code: 'good' };
    }] });
    expect((await runTurn(t.host, { question: 'x' })).status).toBe('changed');
  });

  it('offers code nobody asked to have written, but not a snippet', async () => {
    const ask = async (text: string) => (await runTurn(testHost({ build, replies: [{ text }] }).host, { question: 'x' })).offer;
    expect(await ask('Like this:\n```cpp\nvoid setup() {}\nvoid loop() {}\n```')).toMatchObject({ code: 'void setup() {}\nvoid loop() {}' });
    expect(await ask('Use ```cpp\ndigitalWrite(13, HIGH);\n```')).toBeNull();
  });

  it('reports a server failure, a missing compiler and a stop', async () => {
    const down = testHost({ build, replies: [{ status: 429, reason: 'quota' }] });
    expect(await runTurn(down.host, { question: 'x' })).toMatchObject({ status: 'failed', error: { status: 429, payload: { reason: 'quota' } } });

    const noCli = testHost({ build: () => ({ ok: false, hex: null, errors: [], unavailable: 'arduino-cli not found.' }), replies: [{ text: 'Done.', action: 'write_code', code: 'good' }] });
    const turn = await runTurn(noCli.host, { question: 'x' });
    expect(turn.status).toBe('unchecked');
    expect(turn.text).toMatch(/couldn't compile and test this: arduino-cli not found/);

    const stop = new AbortController();
    const stopped = testHost({ build, replies: [() => { stop.abort(); return { text: 'x', action: 'write_code', code: 'good' }; }] });
    await expect(runTurn(stopped.host, { question: 'x', signal: stop.signal })).rejects.toThrow();
    expect(stopped.project.files.code).toBe('old');
  });
});
