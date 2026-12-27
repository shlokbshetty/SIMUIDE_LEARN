import { describe, expect, it } from 'vitest';
import { CPU_HZ } from './avr';
import { levelBefore, LogicCapture, measure } from './logicCapture';

/** Record a square wave on pin 9, starting with a rising edge at cycle 0. */
function square(capture: LogicCapture, hz: number, duty: number, periods: number): void {
  const period = CPU_HZ / hz;
  for (let i = 0; i < periods; i++) {
    capture.record('9', true, i * period);
    capture.record('9', false, (i + duty) * period);
  }
  capture.advance(periods * period);
}

describe('LogicCapture', () => {
  it('keeps only level changes on digital pins', () => {
    const c = new LogicCapture();
    for (const [high, cycle] of [[false, 5], [true, 10], [true, 20], [false, 30]] as const) c.record('9', high, cycle);
    c.record('A0', true, 10);
    const t = c.trace('9')!;
    expect(Array.from({ length: t.count }, (_, i) => t.at(i))).toEqual([10, 30]);
    expect([0, 1, 2].map((i) => levelBefore(t, i))).toEqual([false, true, false]);
    expect(c.trace('A0')).toBeUndefined();
  });

  it('drops the oldest transitions once full, and says from when it is complete', () => {
    const c = new LogicCapture(4);
    for (let i = 1; i <= 7; i++) c.record('9', i % 2 === 1, i * 10);
    const t = c.trace('9')!;
    expect(t.count).toBe(4);
    expect([0, 1, 2, 3].map((i) => t.at(i))).toEqual([40, 50, 60, 70]);
    expect(t.since).toBe(30);
    expect(t.high).toBe(true);
    expect(levelBefore(t, 0)).toBe(true); // it rose at 30
  });

  it('takes snapshots that later recording does not change', () => {
    const c = new LogicCapture(4);
    square(c, 1000, 0.5, 2);
    const s = c.snapshot();
    square(c, 500, 0.5, 9);
    c.clear();
    expect(s.trace('9')!.count).toBe(4);
    expect(s.trace('9')!.at(3)).toBe(24000);
    expect(s.now).toBe(32000);
  });

  it('forgets the history but not the level when cleared', () => {
    const c = new LogicCapture();
    c.record('9', true, 10);
    c.advance(50);
    c.clear();
    expect(c.trace('9')).toMatchObject({ count: 0, high: true, since: 50 });
  });
});

describe('measure', () => {
  const read = (hz: number, duty: number, periods: number) => {
    const c = new LogicCapture();
    square(c, hz, duty, periods);
    return measure(c.trace('9')!, c.now);
  };

  it('measures PWM and slow blinks alike', () => {
    expect(read(490, 0.25, 100)?.hz).toBeCloseTo(490, 3);
    expect(read(490, 0.25, 100)?.duty).toBeCloseTo(0.25, 5);
    expect(read(0.5, 0.5, 2)?.hz).toBeCloseTo(0.5, 5);
    expect(read(0.5, 0.5, 2)?.duty).toBeCloseTo(0.5, 5);
  });

  it('follows a duty cycle that changes, using only recent periods', () => {
    const c = new LogicCapture();
    square(c, 1000, 0.1, 100);
    for (let i = 100; i < 160; i++) {
      c.record('9', true, i * 16000);
      c.record('9', false, (i + 0.8) * 16000);
    }
    expect(measure(c.trace('9')!, 160 * 16000)?.duty).toBeCloseTo(0.8, 5);
  });

  it('gives nothing for a pin that is steady, has not completed a period, or has stopped', () => {
    const c = new LogicCapture();
    expect(measure(c.trace('9')!, 1e6)).toBeNull();
    expect(read(100, 0.5, 1)).toBeNull();
    square(c, 1000, 0.5, 10);
    expect(measure(c.trace('9')!, c.now)).not.toBeNull();
    expect(measure(c.trace('9')!, c.now + CPU_HZ * 0.01)).toBeNull();
  });
});
