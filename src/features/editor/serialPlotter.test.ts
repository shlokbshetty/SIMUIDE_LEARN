import { describe, expect, it } from 'vitest';
import { extractPlotSeries, parseSerialLine } from './serialPlotter';

describe('parseSerialLine', () => {
  it('parses single numeric values', () => {
    expect(parseSerialLine('512')).toEqual({ ch1: 512 });
    expect(parseSerialLine('  -3.14  ')).toEqual({ ch1: -3.14 });
  });

  it('parses comma, tab, and space separated numbers', () => {
    expect(parseSerialLine('120, 450')).toEqual({ ch1: 120, ch2: 450 });
    expect(parseSerialLine('1\t2\t3')).toEqual({ ch1: 1, ch2: 2, ch3: 3 });
    expect(parseSerialLine('10 20')).toEqual({ ch1: 10, ch2: 20 });
  });

  it('parses labeled key:value and key=value samples', () => {
    expect(parseSerialLine('temp:24.5, hum:60')).toEqual({ temp: 24.5, hum: 60 });
    expect(parseSerialLine('x=1.5 y=-2.5')).toEqual({ x: 1.5, y: -2.5 });
  });

  it('ignores blank and non-numeric text lines', () => {
    expect(parseSerialLine('')).toBeNull();
    expect(parseSerialLine('Hello world!')).toBeNull();
    expect(parseSerialLine('A0 = 2.5 V')).toBeNull();
  });
});

describe('extractPlotSeries', () => {
  it('skips sent messages, preserves order, caps length, and auto-scales min/max', () => {
    const entries = [
      { type: 'sent', text: '999\n' },
      { type: 'received', text: 'temp:20,hum:50\ntemp:22,hum:55\n' },
      { type: 'received', text: 'status ok\n' },
      { type: 'received', text: 'temp:25,hum:60\n' },
    ];
    const data = extractPlotSeries(entries, 2);
    expect(data.series.map((s) => s.name)).toEqual(['temp', 'hum']);
    expect(data.series[0].values).toEqual([22, 25]);
    expect(data.series[1].values).toEqual([55, 60]);
    expect(data.min).toBe(22);
    expect(data.max).toBe(60);
  });

  it('pads range when all values are equal', () => {
    const data = extractPlotSeries([{ type: 'received', text: '5\n5\n' }]);
    expect(data.min).toBe(4);
    expect(data.max).toBe(6);
  });
});
