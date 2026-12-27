import { describe, expect, it } from 'vitest';
import type { Diagnostic } from '../../sim/engine';
import { formatAmps, readPower } from './powerBudget';

const read = (boardAmps: number, faults: Diagnostic[] = []) => readPower({ boardAmps, batteryAmps: null }, faults);
const fault = (key: string, pin?: string): Diagnostic => ({ level: 'error', key, message: '', pin });

describe('power readout', () => {
  it('formats current', () => {
    expect([0, 0.0136, 0.9994, 0.9996, 25].map(formatAmps)).toEqual(['0 mA', '14 mA', '999 mA', '1.0 A', '25.0 A']);
  });

  it('shows the board against its limit, and a battery only if there is one', () => {
    expect(read(0.0136)).toEqual({ board: '14 / 500 mA', battery: null, level: 'ok', alert: null });
    expect(readPower({ boardAmps: 0, batteryAmps: 0.032 }, []).battery).toBe('32 mA');
    expect(read(25).board).toBe('25.0 A / 500 mA');
  });

  it('warns near the limit and errors above it', () => {
    expect([0.399, 0.4, 0.5, 0.501].map((a) => read(a).level)).toEqual(['ok', 'warning', 'warning', 'error']);
  });

  it('names a short first, then an overloaded pin', () => {
    const pin = fault('pin-overload-13', '13');
    expect(read(0.08, [pin])).toMatchObject({ level: 'error', alert: 'Pin 13 over 40 mA' });
    expect(read(25, [pin, fault('short-5V', '5V')])).toMatchObject({ level: 'error', alert: 'Short circuit' });
  });
});
