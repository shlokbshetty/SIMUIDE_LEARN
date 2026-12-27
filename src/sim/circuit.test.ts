import { describe, expect, it } from 'vitest';
import { checkCircuit, SimEngine } from './engine';
import { parseOhms, wiredPins } from './parts';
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

describe('supply current', () => {
  /** An LED with 220 Ω between two pins of a source part. */
  const branch = (from: ReturnType<typeof part>, plus: string, minus: string) => {
    const r = part('resistor', { value: '220' }), d = part('led');
    return { parts: [r, d], wires: [wire(from, plus, r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', from, minus)] };
  };

  it('adds up what the branches draw from 5V', () => {
    const uno = part('arduino-uno');
    const a = branch(uno, '5V', 'GND.1'), b = branch(uno, '5V', 'GND.2');
    expect(run([uno], []).view.power.boardAmps).toBeCloseTo(0, 5);
    expect(run([uno, ...a.parts], a.wires).view.power).toEqual({ boardAmps: expect.closeTo(0.0136, 4), batteryAmps: null });
    const both = run([uno, ...a.parts, ...b.parts], [...a.wires, ...b.wires]);
    expect(both.view.power.boardAmps).toBeCloseTo(0.0272, 3);
    expect(both.view.faults).toEqual([]);
  });

  it('includes the 3.3V pin', () => {
    const uno = part('arduino-uno'), r = part('resistor', { value: '330' });
    const { view } = run([uno, r], [wire(uno, '3.3V', r, '1'), wire(r, '2', uno, 'GND.1')]);
    expect(view.power.boardAmps).toBeCloseTo(0.01, 4);
  });

  it('counts battery current apart from the board', () => {
    const uno = part('arduino-uno'), bat = part('battery', { voltage: '9' });
    const b = branch(bat, '+', '-');
    const { view } = run([uno, bat, ...b.parts], b.wires);
    expect(view.power.boardAmps).toBeCloseTo(0, 5);
    // (9 − 1.8) / (220 + 15 + 2 × 0.5)
    expect(view.power.batteryAmps).toBeCloseTo(0.0305, 3);
  });
});

describe('live faults', () => {
  it('marks both ends of a short, and clears them once the wire is gone', () => {
    const uno = part('arduino-uno');
    const { engine, view } = run([uno], [wire(uno, '5V', uno, 'GND.1')]);
    expect(view.faults.map((f) => [f.partId, f.pin])).toEqual([[uno.id, '5V'], [uno.id, 'GND.1']]);
    engine.setCircuit([uno], []);
    expect(engine.step(1).faults).toEqual([]);
    expect(engine.diagnostics.map((d) => d.key)).not.toContain('short-5V');
  });

  it('finds the wired pins among those joined inside a part', () => {
    const uno = part('arduino-uno');
    const wires = [wire(uno, '5V', uno, 'GND.2')];
    expect(wiredPins(uno, 'GND.1', wires)).toEqual(['GND.2']);
    expect(wiredPins(uno, '5V', wires)).toEqual(['5V']);
    expect(wiredPins(uno, 'GND.1', [])).toEqual(['GND.1']);
  });

  it('holds a fault briefly after it ends', () => {
    const uno = part('arduino-uno'), btn = part('pushbutton');
    const { engine } = run([uno, btn], [wire(uno, '5V', btn, '1.l'), wire(btn, '2.l', uno, 'GND.1')]);
    engine.setInput(btn.id, 1);
    expect(engine.step().faults).toHaveLength(2);
    engine.setInput(btn.id, 0);
    expect(engine.step().faults).toHaveLength(2);
    for (let i = 0; i < 31; i++) engine.step();
    expect(engine.step().faults).toEqual([]);
  });

  it('marks each of two shorted batteries', () => {
    const uno = part('arduino-uno'), a = part('battery'), b = part('battery');
    const { view } = run([uno, a, b], [wire(a, '+', a, '-'), wire(b, '+', b, '-')]);
    expect(view.faults.filter((f) => f.pin === '+').map((f) => f.partId)).toEqual([a.id, b.id]);
  });

  it('leaves out a reversed LED, which overloads nothing', () => {
    const uno = part('arduino-uno'), r = part('resistor'), d = part('led');
    const { view } = run([uno, r, d], [wire(uno, '5V', r, '1'), wire(r, '2', d, 'C'), wire(d, 'A', uno, 'GND.1')]);
    expect(view.faults).toEqual([]);
  });
});
