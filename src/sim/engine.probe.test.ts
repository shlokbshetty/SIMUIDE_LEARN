import { describe, expect, it } from 'vitest';
import type { Part } from '../project/types';
import { SimEngine } from './engine';
import { part, wire } from './testCircuits';
import blinkHex from './__fixtures__/blink.hex?raw';
import fadeHex from './__fixtures__/fade_quarter.hex?raw';

describe('SimEngine.probeNetVoltage', () => {
  it('measures 5V, 0V, and midpoint ~2.5V across a voltage divider', () => {
    const uno = part('arduino-uno');
    const r1 = part('resistor', { value: '10k' });
    const r2 = part('resistor', { value: '10k' });
    const engine = new SimEngine([uno, r1, r2], [
      wire(uno, '5V', r1, '1'),
      wire(r1, '2', r2, '1'),
      wire(r2, '2', uno, 'GND.1'),
    ], null);
    engine.step(1);

    const v5 = engine.probeNetVoltage(uno.id, '5V');
    const gnd = engine.probeNetVoltage(uno.id, 'GND.1');
    const mid = engine.probeNetVoltage(r1.id, '2');

    expect(v5?.floating).toBe(false);
    expect(v5?.voltage).toBeCloseTo(5, 1);
    expect(gnd?.floating).toBe(false);
    expect(gnd?.voltage).toBeCloseTo(0, 1);
    expect(mid?.floating).toBe(false);
    expect(mid?.voltage).toBeCloseTo(2.5, 1);
  });

  it('reads PWM as a steady average, as a multimeter does, but follows a slow blink', () => {
    const uno = part('arduino-uno'), r1 = part('resistor', { value: '1000' }), r2 = part('resistor', { value: '1000' });
    // A divider, so that the average has to come from the circuit and not from the pin alone.
    const wires = [wire(uno, '9', r1, '1'), wire(r1, '2', r2, '1'), wire(r2, '2', uno, 'GND.1')];
    const read = (hex: string, pin: string, frames: number) => {
      const engine = new SimEngine([uno, r1, r2], wires, hex);
      for (let i = 0; i < 12; i++) engine.step();
      return Array.from({ length: frames }, () => { engine.step(); return engine.meterVoltage(...(pin === 'middle' ? [r1.id, '2'] as const : [uno.id, pin] as const))!.voltage; });
    };
    const quarter = read(fadeHex, '9', 30);
    for (const v of quarter) expect(v).toBeCloseTo(1.25, 1);
    expect(Math.max(...quarter) - Math.min(...quarter)).toBeLessThan(0.01);
    for (const v of read(fadeHex, 'middle', 5)) expect(v).toBeCloseTo(0.62, 1);

    const blink = read(blinkHex, '13', 60);
    expect(Math.min(...blink)).toBeLessThan(0.1);
    expect(Math.max(...blink)).toBeGreaterThan(4.8);
    expect(blink.filter((v) => v > 0.2 && v < 4.7)).toEqual([]);
  });

  it('reports floating pins and returns null for unknown pins', () => {
    const uno = part('arduino-uno');
    const r = part('resistor', { value: '1k' });
    const engine = new SimEngine([uno, r], [], null);
    engine.step(1);

    const floating = engine.probeNetVoltage(r.id, '1');
    expect(floating?.floating).toBe(true);
    expect(engine.probeNetVoltage('missing', '1')).toBeNull();
  });
});

describe('SimEngine.hasContinuity', () => {
  const at = (p: Part, pin: string) => ({ partId: p.id, pin });

  it('follows wires and breadboard strips', () => {
    const uno = part('arduino-uno');
    const board = part('breadboard-half');
    const r = part('resistor');
    const engine = new SimEngine([uno, board, r], [
      wire(uno, '13', board, 'a1'),
      wire(board, 'e1', r, '1'),
    ], null);
    expect(engine.hasContinuity(at(uno, '13'), at(board, 'a1'))).toBe(true);
    expect(engine.hasContinuity(at(uno, '13'), at(r, '1'))).toBe(true);
    expect(engine.hasContinuity(at(uno, '13'), at(board, 'a2'))).toBe(false);
  });

  it('follows a button only while it is pressed', () => {
    const uno = part('arduino-uno');
    const button = part('pushbutton');
    const engine = new SimEngine([uno, button], [
      wire(uno, '2', button, '1.l'),
      wire(button, '2.l', uno, 'GND.1'),
    ], null);
    const pressed = () => engine.hasContinuity(at(uno, '2'), at(uno, 'GND.2'));
    expect(pressed()).toBe(false);
    engine.setInput(button.id, 1);
    expect(pressed()).toBe(true);
    engine.setInput(button.id, 0);
    expect(pressed()).toBe(false);
  });

  it('follows several closed switches in a row', () => {
    const a = part('slide-switch');
    const b = part('slide-switch');
    const engine = new SimEngine([a, b], [wire(a, '1', b, '1')], null);
    expect(engine.hasContinuity(at(a, '2'), at(b, '2'))).toBe(true);
    engine.setInput(b.id, 1);
    expect(engine.hasContinuity(at(a, '2'), at(b, '2'))).toBe(false);
  });

  it('does not count a resistor, even when no current makes both ends equal', () => {
    const uno = part('arduino-uno');
    const r = part('resistor', { value: '220' });
    const engine = new SimEngine([uno, r], [wire(uno, '5V', r, '1')], null);
    engine.step(1);
    expect(engine.probeNetVoltage(r.id, '2')?.voltage).toBeCloseTo(5, 1);
    expect(engine.hasContinuity(at(r, '1'), at(r, '2'))).toBe(false);
  });

  it('does not count separate nets at the same voltage', () => {
    const uno = part('arduino-uno');
    const battery = part('battery');
    const engine = new SimEngine([uno, battery], [], null);
    engine.step(1);
    expect(engine.probeNetVoltage(battery.id, '-')).toEqual(engine.probeNetVoltage(uno.id, 'GND.1'));
    expect(engine.hasContinuity(at(battery, '-'), at(uno, 'GND.1'))).toBe(false);
  });

  it('finds connected floating pins and rejects unknown ones', () => {
    const a = part('resistor');
    const b = part('resistor');
    const engine = new SimEngine([a, b], [wire(a, '2', b, '1')], null);
    expect(engine.probeNetVoltage(a.id, '2')?.floating).toBe(true);
    expect(engine.hasContinuity(at(a, '2'), at(b, '1'))).toBe(true);
    expect(engine.hasContinuity(at(a, '2'), { partId: 'missing', pin: '1' })).toBe(false);
  });
});
