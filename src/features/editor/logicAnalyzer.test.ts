import { describe, expect, it } from 'vitest';
import {
  ALL_LOGIC_CHANNELS,
  appendLogicSample,
  buildStepWavePoints,
  DEFAULT_LOGIC_CHANNELS,
  formatDutyPct,
} from './logicAnalyzer';

describe('logicAnalyzer helpers', () => {
  it('bounds logic sample ring buffer length', () => {
    let samples = appendLogicSample([], { '13': { high: true, duty: 1, edges: 0 } }, 2);
    samples = appendLogicSample(samples, { '13': { high: false, duty: 0, edges: 1 } }, 2);
    samples = appendLogicSample(samples, { '13': { high: true, duty: 0.5, edges: 2 } }, 2);
    expect(samples.length).toBe(2);
    expect(samples[0]['13'].high).toBe(false);
    expect(samples[1]['13'].duty).toBe(0.5);
  });

  it('builds stepped SVG polyline points for transitions', () => {
    const pts = buildStepWavePoints([false, true, false], 100, 20);
    expect(pts).toBe('0,17 50.0,17 50.0,3 100.0,3 100.0,17');
    expect(buildStepWavePoints([], 100, 20)).toBe('');
    expect(buildStepWavePoints([true], 100, 20)).toBe('0,3 100,3');
  });

  it('formats duty cycles and defines Uno digital channels', () => {
    expect(formatDutyPct(0.5)).toBe('50%');
    expect(formatDutyPct(1.2)).toBe('100%');
    expect(formatDutyPct(-0.2)).toBe('0%');
    expect(DEFAULT_LOGIC_CHANNELS).toContain('13');
    expect(ALL_LOGIC_CHANNELS.length).toBe(14);
  });
});
