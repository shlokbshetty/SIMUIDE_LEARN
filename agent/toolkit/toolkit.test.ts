import { describe, expect, it, vi } from 'vitest';
import { TOOLS } from '../core/protocol.mjs';
import { part, wire } from '@/sim/testCircuits';
import blinkHex from '@/sim/__fixtures__/blink.hex?raw';
import { SimEngine } from '@/sim/engine';
import { runHeadless } from './headless';
import { findParts, findPins } from './inspect';
import { inspectPart, runTool, TOOL_NAMES } from './index';
import { built, context, ledOn } from './testContext';

// Runs whole simulations, which takes a while on a busy computer.
vi.setConfig({ testTimeout: 60_000 });

describe('toolkit', () => {
  it('has code for exactly the tools the model is told about', () => {
    expect([...TOOL_NAMES].sort()).toEqual(TOOLS.map((t) => t.name).sort());
  });

  it('reports what a sketch did in a headless run', async () => {
    const c = ledOn('13');
    const report = await runHeadless({ ...c, hex: blinkHex, seconds: 1, probes: [{ red: { partId: c.d.id, pin: 'A' } }] });
    // 100 ms on, 100 ms off.
    expect(report.leds[0].flashes).toBeGreaterThanOrEqual(4);
    expect(report.leds[0].onFraction).toBeCloseTo(0.5, 1);
    expect(report.serial).toContain('ready');
    expect(report.probes[0]!.min).toBeLessThan(0.1);
    expect(report.probes[0]!.max).toBeGreaterThan(1.5);
  });

  it('stops a run when asked', async () => {
    const stop = new AbortController();
    stop.abort(new Error('stopped'));
    await expect(runHeadless({ ...ledOn('13'), hex: blinkHex, seconds: 10, signal: stop.signal })).rejects.toThrow('stopped');
  });

  it("doesn't keep the student waiting on a slow computer", async () => {
    const report = await runHeadless({ ...ledOn('13'), hex: blinkHex, seconds: 10, maxWaitMs: 50 });
    expect(report.cutShort).toBe(true);
    expect(report.seconds).toBeLessThan(5);
  });

  it('finds the pins and parts a question is about', () => {
    const c = ledOn('13');
    const green = part('led-green', {}, 'D2');
    const circuit = { parts: [...c.parts, green] };
    expect(findPins('what is the voltage at D1 anode and pin 13?', circuit)).toEqual([
      { partId: c.d.id, pin: 'A' }, { partId: c.uno.id, pin: '13' }]);
    // D1 is an LED here, D7 is a digital pin.
    expect(findPins('is D1 off because of D7?', circuit)).toEqual([{ partId: c.uno.id, pin: '7' }]);
    expect(findParts('why is D1 off', circuit)).toEqual([c.d]);
    expect(findParts('the green led is dark', circuit)).toEqual([green]);
    expect(findParts('explain ohms law', circuit)).toEqual([]);
  });

  it('measures and traces through the tools', async () => {
    const c = ledOn('13');
    const ctx = context(c, built(blinkHex));
    expect(await runTool(ctx, { name: 'measure_voltage', args: { red: 'U1:13' } })).toMatch(/^U1:13 changes between 0\.\d+ V and 4\.\d+ V/);
    expect(await runTool(ctx, { name: 'measure_voltage', args: { red: 'U1:5V', black: 'U1:GND' } })).toMatch(/^U1:5V relative to U1:GND\.1 reads a steady 5\.00 V/);
    expect(await runTool(ctx, { name: 'trace_pin', args: { pin: 'D1:A' } })).toEqual({ connectedTo: ['R1:2'] });
    expect(await runTool(ctx, { name: 'measure_voltage', args: { red: 'D9:A' } })).toHaveProperty('error');
    expect(await runTool(ctx, { name: 'inspect_part', args: {} })).toHaveProperty('error');
  });

  it('measures on the running simulation when there is one', async () => {
    const c = ledOn('13');
    const engine = new SimEngine(c.parts, c.wires, null);
    engine.step();
    const ctx = context(c, built(blinkHex), { live: (read) => read(engine), build: async () => { throw new Error('should not build'); } });
    expect(await runTool(ctx, { name: 'measure_voltage', args: { red: 'U1:5V' } })).toMatch(/running simulation/);
  });

  it.each([
    ['no ground wire', ledOn('13', { ground: false }), /cathode \(C\) isn't connected/],
    ['wrong way round', ledOn('5V', { reversed: true }), /wrong way round/],
    ['on a pin the sketch never uses', ledOn('7'), /leaves that pin as an INPUT.*pinMode\(7, OUTPUT\)/],
    ['always on', ledOn('5V'), /lit now/],
  ])('explains an LED with %s', async (_name, c, expected) => {
    expect(await inspectPart(context(c, built(blinkHex)), c.d)).toMatch(expected);
  });

  it('blames the sketch only when the compiler found errors in it', async () => {
    const c = ledOn('13');
    const failed = { ok: false, hex: null, errors: [] };
    const broken = context(c, failed), noCompiler = context(c, { ...failed, unavailable: 'arduino-cli took too long.' });
    const measure = { name: 'measure_voltage', args: { red: 'D1:A' } };
    expect(await runTool(broken, measure)).toMatch(/because the sketch does not build\.\)/);
    expect(await runTool(noCompiler, measure)).toMatch(/because I could not build the sketch: arduino-cli took too long\.\)/);
    expect(await inspectPart(noCompiler, c.d)).toMatch(/pin 13.*could not build the sketch/);
  });

  it('explains a module without power', async () => {
    const uno = part('arduino-uno', {}, 'U1'), dht = part('dht22', {}, 'S1');
    const c = { parts: [uno, dht], wires: [wire(uno, '2', dht, 'SDA'), wire(uno, '5V', dht, 'VCC')] };
    expect(await inspectPart(context(c, built(blinkHex)), dht)).toMatch(/isn't powered: its GND pin/);
  });
});
