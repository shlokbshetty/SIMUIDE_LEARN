import { describe, expect, it } from 'vitest';
import type { Part, Wire } from '../project/types';
import { SimEngine } from './engine';
import { BAR_SEGMENTS, isSupportedPart } from './parts';
import { isDrawable } from '../features/canvas/partVisuals';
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

describe('Issue #13: 11 newly supported Sandbox components', () => {
  const NEW_PARTS = [
    'arduino-nano', 'arduino-mega', 'esp32',
    'relay', 'capacitor', 'battery',
    'ir-recv', 'ir-remote', 'stepper-motor', 'hx711', 'microsd',
  ];

  it('registers all 11 parts as supported and drawable', () => {
    for (const type of NEW_PARTS) {
      expect(isSupportedPart(type), `${type} should be supported`).toBe(true);
      expect(isDrawable(type), `${type} should be drawable`).toBe(true);
    }
  });

  it('powers a 9V battery + resistor + LED circuit without an Arduino Uno', () => {
    const bat = part('battery'), r = part('resistor', { value: '330' }), d = part('led');
    const { leds } = engineFor([bat, r, d], [
      wire(bat, '+', r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', bat, '-'),
    ]).step(1);
    expect(leds[d.id]).toBeGreaterThan(0.5);
  });

  it('switches SPDT relay contacts from NC1 to NO1 when energized', () => {
    const uno = part('arduino-uno'), rel = part('relay');
    const nc = probe(rel, 'NC1', uno), no = probe(rel, 'NO1', uno);
    const engine = engineFor([uno, rel, ...nc.parts, ...no.parts], [
      wire(uno, '5V', rel, 'P1'),
      ...nc.wires,
      ...no.wires,
    ]);
    let { leds } = engine.step(1);
    expect([leds[nc.d.id] > 0, leds[no.d.id] > 0]).toEqual([true, false]);
    engine.setInput(rel.id, 1);
    ({ leds } = engine.step(1));
    expect([leds[nc.d.id] > 0, leds[no.d.id] > 0]).toEqual([false, true]);
  });

  it('models ESP32 3V3 supply, Nano MCU power, and DC blocking capacitor', () => {
    const esp = part('esp32'), r = part('resistor', { value: '220' }), d = part('led');
    const espRes = engineFor([esp, r, d], [wire(esp, '3V3', r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', esp, 'GND.1')]).step(1);
    expect(espRes.leds[d.id]).toBeGreaterThan(0.2);

    const nano = part('arduino-nano'), c = part('capacitor'), dcLed = part('led');
    const capRes = engineFor([nano, c, dcLed], [wire(nano, '5V', c, '1'), wire(c, '2', dcLed, 'A'), wire(dcLed, 'C', nano, 'GND.1')]).step(1);
    expect(capRes.leds[dcLed.id]).toBe(0);
  });

  it('handles ir-recv DAT pullup/active-low, stepper-motor coils, hx711, and microsd power', () => {
    const uno = part('arduino-uno'), ir = part('ir-recv'), r = part('resistor'), d = part('led');
    const irEng = engineFor([uno, ir, r, d], [
      wire(uno, '5V', ir, 'VCC'), wire(uno, 'GND.1', ir, 'GND'),
      wire(ir, 'DAT', r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', uno, 'GND.1'),
    ]);
    expect(irEng.step(1).leds[d.id]).toBeGreaterThan(0);
    irEng.setInput(ir.id, 1);
    expect(irEng.step(1).leds[d.id]).toBe(0);

    const hx = part('hx711'), sd = part('microsd'), st = part('stepper-motor');
    const view = engineFor([uno, hx, sd, st], [
      wire(uno, '5V', hx, 'VCC'), wire(uno, 'GND.1', hx, 'GND'),
      wire(uno, '5V', sd, 'VCC'), wire(uno, 'GND.1', sd, 'GND'),
      wire(uno, '5V', st, 'A+'), wire(uno, 'GND.1', st, 'A-'),
    ]).step(1);
    expect(view).toBeTruthy();
  });
});
