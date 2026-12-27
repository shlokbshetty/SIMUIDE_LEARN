import { describe, expect, it, vi } from 'vitest';
import blinkHex from '@/sim/__fixtures__/blink.hex?raw';
import type { ToolContext } from '../toolkit';
import { answerOffline } from './offline';
import { blinkProject } from './testHost';

// Runs whole simulations, which takes a while on a busy computer.
vi.setConfig({ testTimeout: 60_000 });

const context = (circuit = blinkProject(), extra: Partial<ToolContext> = {}): ToolContext => ({
  circuit: () => circuit, build: async () => ({ ok: true, hex: blinkHex, errors: [] }), live: () => null, serial: () => '', ...extra,
});

describe('answerOffline', () => {
  it.each([
    ['What is the voltage at 5V?', /U1:5V reads a steady 5\.00 V/],
    ['measure the voltage across U1:5V and U1:GND', /U1:5V relative to U1:GND\.1 reads a steady 5\.00 V/],
    ['does it compile?', /builds without errors/],
    ['check wiring', /found no faults/],
  ])('%s', async (question, expected) => {
    expect(await answerOffline(question, context())).toMatch(expected);
  });

  it('explains a dark LED', async () => {
    expect(await answerOffline('why is D1 off?', context(blinkProject('7')))).toMatch(/pinMode\(7, OUTPUT\)/);
    expect(await answerOffline("why won't the LED light up?", context(blinkProject('7')))).toMatch(/pinMode\(7, OUTPUT\)/);
  });

  it('explains compiler errors and an empty canvas', async () => {
    const errors = [{ file: 'sketch.ino', line: 2, column: 1, message: "expected ';' before '}' token" }];
    expect(await answerOffline("why doesn't it compile", context(undefined, { build: async () => ({ ok: false, hex: null, errors }) })))
      .toMatch(/line 2: A semicolon is missing/);
    expect(await answerOffline('check wiring', context({ parts: [], wires: [] }))).toMatch(/No parts on canvas yet/);
  });

  it('never answers a build/edit request with a voltage reading when offline', async () => {
    const reply = await answerOffline(
      'can you add multiple leds of different color and make them loop in a different order, light up and off',
      context(blinkProject('13'))
    );
    expect(reply).toMatch(/unavailable/i);
    expect(reply).not.toMatch(/reads\s+\d+\.\d+\s*V/i);
    expect(reply).not.toMatch(/D1's anode/i);
  });
});
