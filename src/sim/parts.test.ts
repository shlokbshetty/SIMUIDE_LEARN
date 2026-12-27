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

describe('battery, capacitor, and relay', () => {
  it('powers an LED and resistor from a standalone 9V battery', () => {
    const bat = part('battery', { voltage: '9' });
    const r = part('resistor', { value: '330' });
    const led = part('led');
    const view = engineFor([bat, r, led], [
      wire(bat, '+', r, '1'),
      wire(r, '2', led, 'A'),
      wire(led, 'C', bat, '-'),
    ]).step(1);
    expect(view.leds[led.id]).toBeGreaterThan(0.5);
  });

  it('follows value edits while running', () => {
    const bat = part('battery', { voltage: '9' });
    const r = part('resistor', { value: '1000' });
    const led = part('led');
    const wires = [wire(bat, '+', r, '1'), wire(r, '2', led, 'A'), wire(led, 'C', bat, '-')];
    const engine = engineFor([bat, r, led], wires);
    const before = engine.step(1).leds[led.id];
    const dimmer = { ...r, attrs: { value: '4700' } };
    engine.setCircuit([bat, dimmer, led], wires);
    const dimmed = engine.step(1).leds[led.id];
    expect(dimmed).toBeLessThan(before);
    engine.setCircuit([{ ...bat, attrs: { voltage: '3' } }, dimmer, led], wires);
    expect(engine.step(1).leds[led.id]).toBeLessThan(dimmed);
  });

  it('treats a capacitor as open-circuit at DC steady state', () => {
    const uno = part('arduino-uno');
    const cap = part('capacitor');
    const led = part('led');
    const view = engineFor([uno, cap, led], [
      wire(uno, '5V', cap, '1'),
      wire(cap, '2', led, 'A'),
      wire(led, 'C', uno, 'GND.1'),
    ]).step(1);
    expect(view.leds[led.id]).toBe(0);
  });

  it('switches relay COM from NC to NO only when powered and driven HIGH', () => {
    const uno = part('arduino-uno');
    const relay = part('relay');
    const noLoad = probe(relay, 'NO', uno);
    const ncLoad = probe(relay, 'NC', uno);

    // Unenergized (IN tied to GND): COM joins NC
    const offEngine = engineFor([uno, relay, ...noLoad.parts, ...ncLoad.parts], [
      wire(uno, '5V', relay, 'VCC'),
      wire(uno, 'GND.1', relay, 'GND'),
      wire(uno, 'GND.1', relay, 'IN'),
      wire(uno, '5V', relay, 'COM'),
      ...noLoad.wires,
      ...ncLoad.wires,
    ]);
    const offView = offEngine.step(1);
    expect([offView.leds[noLoad.d.id] > 0, offView.leds[ncLoad.d.id] > 0]).toEqual([false, true]);
    expect(offView.modules[relay.id]).toEqual({ power: true, active: false });

    // Energized (IN tied to 5V): COM switches to NO
    const onEngine = engineFor([uno, relay, ...noLoad.parts, ...ncLoad.parts], [
      wire(uno, '5V', relay, 'VCC'),
      wire(uno, 'GND.1', relay, 'GND'),
      wire(uno, '5V', relay, 'IN'),
      wire(uno, '5V', relay, 'COM'),
      ...noLoad.wires,
      ...ncLoad.wires,
    ]);
    const onView = onEngine.step(1);
    expect([onView.leds[noLoad.d.id] > 0, onView.leds[ncLoad.d.id] > 0]).toEqual([true, false]);
    expect(onView.modules[relay.id]).toEqual({ power: true, active: true });
  });
});

describe('Issue #13: remaining 8 Sandbox components', () => {
  const EXTRA_PARTS = ['arduino-nano', 'arduino-mega', 'esp32', 'ir-recv', 'ir-remote', 'stepper-motor', 'hx711', 'microsd'];

  it('registers all 8 extra parts as supported and drawable', () => {
    for (const type of EXTRA_PARTS) {
      expect(isSupportedPart(type), `${type} should be supported`).toBe(true);
      expect(isDrawable(type), `${type} should be drawable`).toBe(true);
    }
  });

  it('models ESP32 3V3 supply and ir-recv DAT pullup/active-low', () => {
    const esp = part('esp32'), r = part('resistor', { value: '220' }), d = part('led');
    const espRes = engineFor([esp, r, d], [wire(esp, '3V3', r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', esp, 'GND.1')]).step(1);
    expect(espRes.leds[d.id]).toBeGreaterThan(0.2);

    const uno = part('arduino-uno'), ir = part('ir-recv'), r2 = part('resistor'), d2 = part('led');
    const irEng = engineFor([uno, ir, r2, d2], [
      wire(uno, '5V', ir, 'VCC'), wire(uno, 'GND.1', ir, 'GND'),
      wire(ir, 'DAT', r2, '1'), wire(r2, '2', d2, 'A'), wire(d2, 'C', uno, 'GND.1'),
    ]);
    expect(irEng.step(1).leds[d2.id]).toBeGreaterThan(0);
    irEng.setInput(ir.id, 1);
    expect(irEng.step(1).leds[d2.id]).toBe(0);
  });
});
