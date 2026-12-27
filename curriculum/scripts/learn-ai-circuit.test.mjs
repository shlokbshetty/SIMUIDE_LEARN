import test from 'node:test';
import assert from 'node:assert/strict';
import '../../public/curriculum/preview/learn-ai-circuit.js';
import { createLocalTutor } from '../../public/src/sim/interfaces.mjs';

const { normalizeLearnPin, applyLearnCircuitPatch } = globalThis.LearnAiCircuit;

const sampleParts = [
  { id: 'uno', type: 'wokwi-arduino-uno', label: 'UNO1' },
  { id: 'r1', type: 'wokwi-resistor', label: 'R1' },
  { id: 'led1', type: 'wokwi-led', label: 'LED1' },
];

test('normalizeLearnPin resolves common Uno, LED, and resistor aliases', () => {
  assert.equal(normalizeLearnPin('wokwi-arduino-uno', 'D8'), '8');
  assert.equal(normalizeLearnPin('wokwi-arduino-uno', 'GND'), 'GND.1');
  assert.equal(normalizeLearnPin('wokwi-arduino-uno', '3v3'), '3.3V');
  assert.equal(normalizeLearnPin('wokwi-led', 'anode'), 'A');
  assert.equal(normalizeLearnPin('wokwi-led', 'cathode'), 'C');
  assert.equal(normalizeLearnPin('wokwi-resistor', 'L1'), '1');
});

test('applyLearnCircuitPatch blocks direct edits during challenge and planted fault steps', () => {
  const existing = [['uno:8', 'r1:1', 'green']];
  const challengeRes = applyLearnCircuitPatch({
    parts: sampleParts,
    wires: existing,
    patch: { mode: 'replace', wires: [] },
    activeStep: 'challenge',
    faultPlanted: false,
  });
  assert.equal(challengeRes.blocked, true);
  assert.match(challengeRes.reason, /locked/i);
  assert.deepEqual(challengeRes.wires, existing);

  const faultRes = applyLearnCircuitPatch({
    parts: sampleParts,
    wires: existing,
    patch: { mode: 'patch', addWires: [{ from: 'led1:C', to: 'uno:GND', color: 'black' }] },
    activeStep: 'fixFault',
    faultPlanted: true,
  });
  assert.equal(faultRes.blocked, true);
  assert.deepEqual(faultRes.wires, existing);
});

test('applyLearnCircuitPatch supports replace and patch modes with deduplication and warnings', () => {
  const replaced = applyLearnCircuitPatch({
    parts: sampleParts,
    wires: [['uno:2', 'r1:1', 'blue']],
    patch: {
      mode: 'replace',
      wires: [
        { from: 'uno:D8', to: 'r1:1', color: 'green' },
        { from: 'r1:2', to: 'led1:anode', color: 'green' },
        { from: 'r1:2', to: 'led1:A', color: 'green' }, // duplicate
        { from: 'ghost:1', to: 'led1:C', color: 'black' }, // unknown part
      ],
    },
    activeStep: 'wire',
  });
  assert.equal(replaced.blocked, false);
  assert.equal(replaced.addedCount, 2);
  assert.equal(replaced.removedCount, 1);
  assert.equal(replaced.warnings.length, 1);
  assert.deepEqual(replaced.wires, [
    ['uno:8', 'r1:1', 'green'],
    ['r1:2', 'led1:A', 'green'],
  ]);

  const patched = applyLearnCircuitPatch({
    parts: sampleParts,
    wires: replaced.wires,
    patch: {
      mode: 'patch',
      removeWires: [['uno:8', 'r1:1']],
      addWires: [['led1:C', 'uno:GND', 'black']],
    },
    activeStep: 'wire',
  });
  assert.equal(patched.blocked, false);
  assert.equal(patched.removedCount, 1);
  assert.equal(patched.addedCount, 1);
  assert.deepEqual(patched.wires, [
    ['r1:2', 'led1:A', 'green'],
    ['led1:C', 'uno:GND.1', 'black'],
  ]);
});

test('createLocalTutor.explainAsync forwards parts/wires and returns circuit patch', async () => {
  const origFetch = globalThis.fetch;
  const captured = [];
  globalThis.fetch = async (url, init) => {
    captured.push({ url, body: JSON.parse(init?.body || '{}') });
    if (String(url).includes('/health')) {
      return { ok: true, status: 200, json: async () => ({ gemini: { configured: true, model: 'gemini-2.5-flash' } }) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        text: 'Wired LED to D8.',
        action: 'edit_circuit',
        circuit: { mode: 'patch', addWires: [{ from: 'led1:C', to: 'uno:GND.1', color: 'black' }] },
      }),
    };
  };
  try {
    const tutor = createLocalTutor();
    await tutor.syncHealth();
    const reply = await tutor.explainAsync({
      lesson: { id: 'm1-l1', title: 'Blink' },
      question: 'Add the ground wire',
      parts: sampleParts,
      wires: [['uno:8', 'r1:1', 'green']],
    });
    assert.equal(reply.source, 'gemini');
    assert.equal(reply.action, 'edit_circuit');
    assert.deepEqual(reply.circuit, { mode: 'patch', addWires: [{ from: 'led1:C', to: 'uno:GND.1', color: 'black' }] });
    assert.equal(captured[1].body.parts.length, 3);
    assert.equal(captured[1].body.wires.length, 1);
  } finally {
    globalThis.fetch = origFetch;
  }
});
