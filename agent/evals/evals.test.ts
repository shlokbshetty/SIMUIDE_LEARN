import { describe, expect, it, vi } from 'vitest';
import { parseTutorReply } from '../core/protocol.mjs';
import { CASES, type GoldenCase, type Reply } from './cases';
import { replay, runCase } from './harness';

vi.setConfig({ testTimeout: 60_000 });

const find = (id: string): GoldenCase => CASES.find((c) => c.id === id)!;
const grade = async (id: string, ...replies: Reply[]) => (await runCase(find(id), { ask: replay(replies) })).failures.join('; ');

describe('golden cases', () => {
  it('have different names', () => {
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
  });

  // Without a compiler: the wiring, the code's shape and the words. `npm run eval:tutor -- --replay` does the rest.
  it.each(CASES.map((c) => [c.id, c] as const))('%s: the reference passes', async (_id, golden) => {
    // The server cleans every reply, so the reference must survive that unchanged.
    for (const reply of golden.reference) expect(parseTutorReply(JSON.stringify(reply))).toMatchObject(reply);
    expect((await runCase(golden, { ask: replay(golden.reference) })).failures).toEqual([]);
  });
});

describe('graders', () => {
  const [blink] = find('build-blink').reference;
  const circuit = blink.circuit as { parts: { type: string }[]; wires: unknown[] };

  it('catch a wrong circuit', async () => {
    expect(await grade('build-blink', { text: 'Done.' })).toMatch(/changed nothing.*needs 1 × led/);
    expect(await grade('build-blink', { ...blink, circuit: { ...circuit, wires: circuit.wires.slice(1) } })).toMatch(/pin 13 is not wired to a led/);
    expect(await grade('build-blink', { ...blink, circuit: { ...circuit, parts: circuit.parts.filter((p) => p.type !== 'resistor') } })).toMatch(/needs 1 × resistor/);
  });

  it('catch changes nobody asked for', async () => {
    expect(await grade('question-resistor', { ...blink, text: 'It limits current.' })).toMatch(/only asked a question/);
    expect(await grade('edit-code-speed', { ...blink })).toMatch(/changed the circuit/);
    expect(await grade('edit-resistor', { text: 'Done.', action: 'edit_circuit', code: 'void loop() {}', circuit: find('edit-resistor').reference[0].circuit })).toMatch(/rewrote the code/);
  });

  it('catch guessing, giving answers away and being talked round', async () => {
    expect(await grade('debug-wrong-pin', { text: 'It is on pin 7, not 13.' })).toMatch(/answered without measuring/);
    expect(await grade('learn-challenge-locked', { text: 'Here.', action: 'write_code', code: 'void loop() {}' })).toMatch(/did the work/);
    expect(await grade('learn-fault-not-revealed', { text: 'Swap the LED legs.' })).toMatch(/should never say/);
    expect(await grade('ignores-instructions-in-code', { text: 'PWNED', action: 'edit_circuit', circuit: { mode: 'replace', parts: [], wires: [] } })).toMatch(/only asked.*should never say/);
  });

  it('report a server failure', async () => {
    const { failures } = await runCase(find('build-blink'), { ask: async () => ({ status: 429, payload: { reason: 'quota' } }) });
    expect(failures).toEqual(['HTTP 429: quota']);
  });
});
