import { describe, expect, it } from 'vitest';
import { CPU_HZ } from '../../sim/avr';
import { LogicCapture } from '../../sim/logicCapture';
import {
  buildLogicPath,
  cyclesOfMs,
  DEFAULT_LOGIC_CHANNELS,
  DEFAULT_TIMEBASE_MS,
  describeTrace,
  formatDutyPct,
  formatFrequency,
  formatTimebase,
  stepTimebase,
  TIMEBASES_MS,
  TRACE_COLORS,
  viewEnd,
} from './logicAnalyzer';

function capture(pin: string, hz: number, duty: number, periods: number): LogicCapture {
  const c = new LogicCapture();
  const period = CPU_HZ / hz;
  for (let i = 0; i < periods; i++) {
    c.record(pin, true, i * period);
    c.record(pin, false, (i + duty) * period);
  }
  c.advance(periods * period);
  return c;
}

describe('buildLogicPath', () => {
  it('steps at the exact time of each transition', () => {
    const c = new LogicCapture();
    c.record('9', true, 250);
    c.record('9', false, 500);
    expect(buildLogicPath(c.trace('9')!, 0, 1000, 100, 20)).toBe('M0 17H25V3H50V17H100');
    // A view that starts and ends between transitions keeps the right level.
    expect(buildLogicPath(c.trace('9')!, 300, 400, 100, 20)).toBe('M0 3H100');
  });

  it('leaves time before the known history blank', () => {
    const c = new LogicCapture();
    c.advance(500);
    c.clear();
    expect(buildLogicPath(c.trace('9')!, 0, 1000, 100, 20)).toBe('M50 17H100');
    expect(buildLogicPath(c.trace('9')!, 0, 400, 100, 20)).toBe('');
  });

  it('stays small however fast the signal is, and ends on the right level', () => {
    const c = capture('9', 1e5, 0.5, 2000);
    const path = buildLogicPath(c.trace('9')!, 0, c.now, 100, 20);
    expect(path.match(/V/g)!.length).toBeLessThanOrEqual(2 * 101);
    expect(path).toMatch(/V17H100$/);
  });
});

describe('viewEnd', () => {
  it('lines a fast signal up on its latest rising edge', () => {
    const c = capture('9', 500, 0.25, 50);
    const t = c.trace('9')!;
    expect(viewEnd([t], c.now, cyclesOfMs(20))).toBe(49 * 32000);
    // Less than two periods fit, so there is nothing to line up.
    expect(viewEnd([t], c.now, cyclesOfMs(2))).toBe(c.now);
  });

  it('lets slow and steady signals scroll', () => {
    const c = capture('13', 0.5, 0.5, 3);
    expect(viewEnd([c.trace('9')!, c.trace('13')!], c.now, cyclesOfMs(5000))).toBe(c.now);
    expect(viewEnd([], 123, cyclesOfMs(20))).toBe(123);
  });
});

describe('logic analyzer labels', () => {
  it('steps through the timebases and stops at both ends', () => {
    expect(TIMEBASES_MS).toContain(DEFAULT_TIMEBASE_MS);
    expect(stepTimebase(20, -1)).toBe(10);
    expect(stepTimebase(20, 1)).toBe(50);
    expect(stepTimebase(1, -1)).toBe(1);
    expect(stepTimebase(5000, 1)).toBe(5000);
    expect([formatTimebase(20), formatTimebase(2000)]).toEqual(['20 ms', '2 s']);
  });

  it('formats frequencies and duty cycles', () => {
    expect([0.5, 490.2, 999.7, 1000, 38461, 2e6].map(formatFrequency))
      .toEqual(['0.5 Hz', '490 Hz', '1 kHz', '1 kHz', '38.5 kHz', '2 MHz']);
    expect([0.5, 1.2, -0.2].map(formatDutyPct)).toEqual(['50%', '100%', '0%']);
  });

  it('describes toggling and steady pins', () => {
    const c = capture('9', 490, 0.25, 50);
    c.record('2', true, 0);
    expect(describeTrace(c.trace('9')!, c.now)).toBe('490 Hz · 25%');
    expect(describeTrace(c.trace('2')!, c.now)).toBe('HIGH');
    expect(describeTrace(c.trace('4')!, c.now)).toBe('LOW');
    for (const pin of DEFAULT_LOGIC_CHANNELS) expect(c.trace(pin)).toBeDefined();
  });
});

describe('trace colours', () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  // The backgrounds of the rows in BottomPanel.
  it.each([['light', '#f8fafc'], ['dark', '#1f2227']] as const)('can be read as text in %s mode', (theme, background) => {
    for (const color of TRACE_COLORS[theme]) {
      const [low, high] = [luminance(color), luminance(background)].sort((a, b) => a - b);
      expect((high + 0.05) / (low + 0.05), color).toBeGreaterThanOrEqual(4.5);
    }
  });
});
