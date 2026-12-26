import { describe, expect, it } from 'vitest';
import type { Part, Wire } from '../project/types';
import { SimEngine } from './engine';
import { BAR_SEGMENTS } from './parts';
import { part, wire } from './testCircuits';

/** The circuit with no sketch: the Uno only supplies 5V and GND. */
const engineFor = (parts: Part[], wires: Wire[]) => new SimEngine(parts, wires, null);
/** An LED that shows whether `pin` is high. */
const probe = (p: Part, pin: string, uno: Part) => {
  const r = part('resistor'), d = part('led');
  return { d, parts: [r, d], wires: [wire(p, pin, r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', uno, 'GND.1')] };
};

describe('switches', () => {
  it('joins the slide switch\'s middle pin to the side its handle is on', () => {
    const uno = part('arduino-uno'), sw = part('slide-switch');
    const left = probe(sw, '1', uno), right = probe(sw, '3', uno);
    const engine = engineFor([uno, sw, ...left.parts, ...right.parts], [wire(uno, '5V', sw, '2'), ...left.wires, ...right.wires]);
    let { leds } = engine.step(1);
    expect([leds[left.d.id] > 0, leds[right.d.id] > 0]).toEqual([true, false]);
    engine.setInput(sw.id, 1);
    ({ leds } = engine.step(1));
    expect([leds[left.d.id] > 0, leds[right.d.id] > 0]).toEqual([false, true]);
  });

  it('closes each DIP switch on its own', () => {
    const uno = part('arduino-uno'), sw = part('dip-switch-8');
    const a = probe(sw, '1b', uno), b = probe(sw, '8b', uno);
    const engine = engineFor([uno, sw, ...a.parts, ...b.parts], [wire(uno, '5V', sw, '1a'), wire(uno, '5V', sw, '8a'), ...a.wires, ...b.wires]);
    engine.setInput(sw.id, 0b10000000);
    const { leds } = engine.step(1);
    expect([leds[a.d.id] > 0, leds[b.d.id] > 0]).toEqual([false, true]);
  });
});

describe('parts with several LEDs', () => {
  it('lights only the wired colour of an RGB LED', () => {
    const uno = part('arduino-uno'), rgb = part('rgb-led'), r = part('resistor');
    const { segments } = engineFor([uno, rgb, r], [wire(uno, '5V', r, '1'), wire(r, '2', rgb, 'G'), wire(rgb, 'COM', uno, 'GND.1')]).step(1);
    expect(segments[rgb.id].G).toBe(1);
    expect([segments[rgb.id].R, segments[rgb.id].B]).toEqual([0, 0]);
  });

  it('lights 7-segment segments through either common pin', () => {
    const uno = part('arduino-uno'), seg = part('7seg'), r1 = part('resistor'), r2 = part('resistor');
    const { segments } = engineFor([uno, seg, r1, r2], [
      wire(uno, '5V', r1, '1'), wire(r1, '2', seg, 'B'), wire(uno, '5V', r2, '1'), wire(r2, '2', seg, 'C'), wire(seg, 'COM.2', uno, 'GND.1'),
    ]).step(1);
    expect(Object.entries(segments[seg.id]).filter(([, b]) => b > 0).map(([s]) => s)).toEqual(['B', 'C']);
  });

  it('keeps bar graph segments separate', () => {
    const uno = part('arduino-uno'), bar = part('led-bar-graph'), r = part('resistor');
    const { segments } = engineFor([uno, bar, r], [wire(uno, '5V', r, '1'), wire(r, '2', bar, 'A10'), wire(bar, 'C10', uno, 'GND.1')]).step(1);
    expect(BAR_SEGMENTS.filter((s) => segments[bar.id][s] > 0)).toEqual(['10']);
  });
});

describe('sensor modules', () => {
  const lit = (type: string, attrs: Record<string, string>) => {
    const uno = part('arduino-uno'), s = part(type, attrs);
    return engineFor([uno, s], [wire(uno, '5V', s, 'VCC'), wire(uno, 'GND.1', s, 'GND')]).step(1).modules[s.id];
  };

  it('shows when each one detects something', () => {
    expect(lit('photoresistor-sensor', { lux: '1000' })).toEqual({ power: true, active: true });
    expect(lit('photoresistor-sensor', { lux: '10' })).toEqual({ power: true, active: false });
    expect(lit('gas-sensor', { ppm: '10000' }).active).toBe(true);
    expect(lit('gas-sensor', {}).active).toBe(false);
    expect(lit('flame-sensor', { flame: '90' }).active).toBe(true);
    expect(lit('flame-sensor', {}).active).toBe(false);
    expect(lit('sound-sensor', { level: '80' }).active).toBe(true);
    expect(lit('sound-sensor', {}).active).toBe(false);
  });

  it('is dark without power', () => {
    const uno = part('arduino-uno'), s = part('gas-sensor', { ppm: '10000' });
    expect(engineFor([uno, s], [wire(uno, '5V', s, 'VCC')]).step(1).modules[s.id]).toEqual({ power: false, active: false });
  });
});
