import { describe, expect, it } from 'vitest';
import { evaluateMultimeter } from './multimeter';

describe('evaluateMultimeter', () => {
  it('computes differential voltage and continuity between two driven pins', () => {
    const diff = evaluateMultimeter(
      { voltage: 5.0, floating: false },
      { voltage: 1.8, floating: false }
    );
    expect(diff.deltaV).toBeCloseTo(3.2, 2);
    expect(diff.deltaText).toBe('3.20 V');
    expect(diff.continuity).toBe(false);

    const eq = evaluateMultimeter(
      { voltage: 0.01, floating: false },
      { voltage: 0.0, floating: false }
    );
    expect(eq.continuity).toBe(true);
    expect(eq.status).toMatch(/Continuity/i);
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
