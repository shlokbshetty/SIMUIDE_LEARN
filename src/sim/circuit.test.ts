import { describe, expect, it } from 'vitest';
import { checkCircuit, SimEngine } from './engine';
import { parseOhms } from './parts';
import { part, wire } from './testCircuits';

/** A circuit with no sketch: Uno pins are inputs, 5V/GND are live. */
const run = (parts: ReturnType<typeof part>[], wires: ReturnType<typeof wire>[]) => {
  const engine = new SimEngine(parts, wires, null);
  return { engine, view: engine.step(1) };
};

describe('circuit solving', () => {
  it('lights an LED from 5V through 220 Ω at about 14 mA', () => {
    const uno = part('arduino-uno'), r = part('resistor', { value: '220' }), d = part('led');
    const { view, engine } = run([uno, r, d], [wire(uno, '5V', r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', uno, 'GND.2')]);
    // (5 − 1.8) / (220 + 15) ≈ 13.6 mA → full brightness at ≥ 10 mA
    expect(view.leds[d.id]).toBe(1);
    expect(engine.diagnostics).toEqual([]);
  });

  it('keeps the LED dark with no ground wire', () => {
    const uno = part('arduino-uno'), r = part('resistor', { value: '220' }), d = part('led');
    const { view } = run([uno, r, d], [wire(uno, '5V', r, '1'), wire(r, '2', d, 'A')]);
    expect(view.leds[d.id]).toBe(0);
  });

  it('warns about an LED with no resistor', () => {
    const uno = part('arduino-uno'), d = part('led', {}, 'D1');
    const { view, engine } = run([uno, d], [wire(uno, '5V', d, 'A'), wire(d, 'C', uno, 'GND.1')]);
    expect(view.leds[d.id]).toBe(1);
    expect(engine.diagnostics.map((x) => x.key)).toContain(`led-current-${d.id}`);
  });

  it('keeps an LED dark when it is the wrong way round, and says so', () => {
    const uno = part('arduino-uno'), r = part('resistor'), d = part('led');
    const { view, engine } = run([uno, r, d], [wire(uno, '5V', r, '1'), wire(r, '2', d, 'C'), wire(d, 'A', uno, 'GND.1')]);
    expect(view.leds[d.id]).toBe(0);
    expect(engine.diagnostics.map((x) => x.key)).toContain(`led-reversed-${d.id}`);
  });

  it('works through breadboard strips but not across the channel', () => {
    const uno = part('arduino-uno'), bb = part('breadboard'), r = part('resistor'), d = part('led');
    const base = [wire(uno, '5V', bb, 'tp1'), wire(bb, 'tp5', r, '1'), wire(r, '2', bb, 'a10'), wire(uno, 'GND.1', bb, 'tn1')];
    const ok = run([uno, bb, r, d], [...base, wire(d, 'A', bb, 'c10'), wire(d, 'C', bb, 'tn20')]);
    expect(ok.view.leds[d.id]).toBe(1);
    const across = run([uno, bb, r, d], [...base, wire(d, 'A', bb, 'f10'), wire(d, 'C', bb, 'tn20')]);
    expect(across.view.leds[d.id]).toBe(0);
  });

  it('reports a wire from 5V straight to GND', () => {
    const uno = part('arduino-uno');
    const diags = checkCircuit([uno], [wire(uno, '5V', uno, 'GND.1')]);
    expect(diags[0]).toMatchObject({ level: 'error', key: 'short-5V' });
  });

  it('needs an Uno, and flags unconnected and unsupported parts', () => {
    const r = part('resistor', {}, 'R1'), unk = part('unknown-part', {}, 'U2');
    const keys = checkCircuit([r, unk], []).map((d) => d.key);
    expect(keys).toEqual(['no-uno', `unconnected-${r.id}`, `unsupported-${unk.id}`]);
  });

  it('parses resistor values', () => {
    expect(parseOhms('220', 1)).toBe(220);
    expect(parseOhms('4.7k', 1)).toBe(4700);
    expect(parseOhms('1M', 1)).toBe(1e6);
    expect(parseOhms('nonsense', 330)).toBe(330);
  });
});
