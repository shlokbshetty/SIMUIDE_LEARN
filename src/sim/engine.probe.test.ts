import { describe, expect, it } from 'vitest';
import { SimEngine } from './engine';
import { part, wire } from './testCircuits';

describe('SimEngine.probeNetVoltage', () => {
  it('measures 5V, 0V, and midpoint ~2.5V across a voltage divider', () => {
    const uno = part('arduino-uno');
    const r1 = part('resistor', { value: '10k' });
    const r2 = part('resistor', { value: '10k' });
    const engine = new SimEngine([uno, r1, r2], [
      wire(uno, '5V', r1, '1'),
      wire(r1, '2', r2, '1'),
      wire(r2, '2', uno, 'GND.1'),
    ], null);
    engine.step(1);

    const v5 = engine.probeNetVoltage(uno.id, '5V');
    const gnd = engine.probeNetVoltage(uno.id, 'GND.1');
    const mid = engine.probeNetVoltage(r1.id, '2');

    expect(v5?.floating).toBe(false);
    expect(v5?.voltage).toBeCloseTo(5, 1);
    expect(gnd?.floating).toBe(false);
    expect(gnd?.voltage).toBeCloseTo(0, 1);
    expect(mid?.floating).toBe(false);
    expect(mid?.voltage).toBeCloseTo(2.5, 1);
  });

  it('reports floating pins and returns null for unknown pins', () => {
    const uno = part('arduino-uno');
    const r = part('resistor', { value: '1k' });
    const engine = new SimEngine([uno, r], [], null);
    engine.step(1);

    const floating = engine.probeNetVoltage(r.id, '1');
    expect(floating?.floating).toBe(true);
    expect(engine.probeNetVoltage('missing', '1')).toBeNull();
  });
});
