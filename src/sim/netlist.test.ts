import { describe, expect, it } from 'vitest';
import { Netlist } from './netlist';
import { part, wire } from './testCircuits';

describe('netlist', () => {
  const bb = part('breadboard');

  it('joins the five holes of a breadboard strip, and nothing else', () => {
    const nl = new Netlist([bb], []);
    expect(nl.connected([bb.id, 'a1'], [bb.id, 'e1'])).toBe(true);
    expect(nl.connected([bb.id, 'f1'], [bb.id, 'j1'])).toBe(true);
    expect(nl.connected([bb.id, 'a1'], [bb.id, 'a2'])).toBe(false);
    expect(nl.connected([bb.id, 'e1'], [bb.id, 'f1'])).toBe(false);
  });

  it('joins each power rail along its whole length, but keeps rails apart', () => {
    const nl = new Netlist([bb], []);
    expect(nl.connected([bb.id, 'tp1'], [bb.id, 'tp63'])).toBe(true);
    expect(nl.connected([bb.id, 'bn1'], [bb.id, 'bn63'])).toBe(true);
    expect(nl.connected([bb.id, 'tp1'], [bb.id, 'tn1'])).toBe(false);
    expect(nl.connected([bb.id, 'tp1'], [bb.id, 'bp1'])).toBe(false);
  });

  it('joins a button\u2019s legs on each side only', () => {
    const btn = part('pushbutton');
    const nl = new Netlist([btn], []);
    expect(nl.connected([btn.id, '1.l'], [btn.id, '1.r'])).toBe(true);
    expect(nl.connected([btn.id, '2.l'], [btn.id, '2.r'])).toBe(true);
    expect(nl.connected([btn.id, '1.l'], [btn.id, '2.l'])).toBe(false);
  });

  it('follows wires through the breadboard', () => {
    const uno = part('arduino-uno');
    const led = part('led');
    const nl = new Netlist([uno, bb, led], [wire(uno, '13', bb, 'a10'), wire(led, 'A', bb, 'd10')]);
    expect(nl.connected([uno.id, '13'], [led.id, 'A'])).toBe(true);
    expect(nl.connected([uno.id, 'GND.1'], [uno.id, 'GND.3'])).toBe(true);
  });

  it('ignores parts it does not support', () => {
    const uno = part('arduino-uno');
    const unk = part('unknown-part');
    const nl = new Netlist([uno, unk], [wire(uno, '5V', unk, 'VIN')]);
    expect(nl.net(unk.id, 'VIN')).toBe(-1);
  });
});
