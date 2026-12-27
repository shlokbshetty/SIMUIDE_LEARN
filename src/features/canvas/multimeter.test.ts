import { describe, expect, it } from 'vitest';
import { evaluateMultimeter } from './multimeter';

describe('evaluateMultimeter', () => {
  it('computes the differential voltage between two driven pins', () => {
    const diff = evaluateMultimeter(
      { voltage: 5.0, floating: false },
      { voltage: 1.8, floating: false }
    );
    expect(diff.deltaV).toBeCloseTo(3.2, 2);
    expect(diff.deltaText).toBe('3.20 V');
    expect(diff.continuity).toBe(false);

  });

  it('reports continuity only when the pins are connected, not when their voltages match', () => {
    const red = { voltage: 0.01, floating: false };
    const black = { voltage: 0, floating: false };

    const apart = evaluateMultimeter(red, black, false);
    expect(apart.deltaText).toBe('0.01 V');
    expect(apart.continuity).toBe(false);
    expect(apart.status).toMatch(/not connected/i);

    const joined = evaluateMultimeter(red, black, true);
    expect(joined.continuity).toBe(true);
    expect(joined.status).toMatch(/^Continuity/);
  });

  it('reports continuity between connected floating pins while still labelling them', () => {
    const pin = { voltage: 0, floating: true };
    const joined = evaluateMultimeter(pin, pin, true);
    expect(joined.deltaText).toBe('FLOAT');
    expect(joined.continuity).toBe(true);
    expect(joined.status).toMatch(/Continuity.*floating/);
    expect(evaluateMultimeter(pin, pin, false).continuity).toBe(false);
  });

  it('flags floating pins instead of reporting misleading 0 V differences', () => {
    const f = evaluateMultimeter(
      { voltage: 0, floating: true },
      { voltage: 0, floating: false }
    );
    expect(f.deltaV).toBeNull();
    expect(f.deltaText).toBe('FLOAT');
    expect(f.continuity).toBe(false);
    expect(f.status).toMatch(/Red probe pin is floating/i);
  });

  it('handles missing probes gracefully', () => {
    expect(evaluateMultimeter(null, null).deltaText).toBe('—');
    expect(evaluateMultimeter({ voltage: 3.3, floating: false }, null).deltaText).toBe('3.30 V');
  });
});
