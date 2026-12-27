import { describe, expect, it } from 'vitest';
import { applyAiCircuit, describeSupportedParts, normalizePinName } from './aiCircuit';
import { checkCircuit } from '../../sim/engine';

describe('aiCircuit', () => {
  it('describes all supported parts with pins', () => {
    const summary = describeSupportedParts();
    expect(summary.length).toBe(38);
    expect(summary.find((p) => p.type === 'battery')?.pins).toEqual(['+', '-']);
    expect(summary.find((p) => p.type === 'capacitor')?.pins).toEqual(['1', '2']);
    expect(summary.find((p) => p.type === 'relay')?.pins).toEqual(['VCC', 'GND', 'IN', 'COM', 'NO', 'NC']);
    expect(summary.find((p) => p.type === 'arduino-uno')?.pins).toContain('13');
    expect(summary.find((p) => p.type === 'breadboard')?.pins).toContain('a1..eN');
  });

  it('normalizes common LLM pin aliases', () => {
    expect(normalizePinName('arduino-uno', 'D13')).toBe('13');
    expect(normalizePinName('arduino-uno', 'GND')).toBe('GND.1');
    expect(normalizePinName('arduino-uno', 'VCC')).toBe('5V');
    expect(normalizePinName('led', 'anode')).toBe('A');
    expect(normalizePinName('led', 'cathode')).toBe('C');
    expect(normalizePinName('resistor', 'a')).toBe('1');
    expect(normalizePinName('servo', 'signal')).toBe('PWM');
  });

  it('builds a valid runnable blink circuit in replace mode and patches it', () => {
    const built = applyAiCircuit({ parts: [], wires: [] }, {
      mode: 'replace',
      parts: [
        { id: 'u1', type: 'arduino-uno', x: 100, y: 160 },
        { id: 'r1', type: 'resistor', x: 420, y: 100, attrs: { value: 220 } },
        { id: 'd1', type: 'led', x: 580, y: 60 },
      ],
      wires: [
        { from: { partId: 'u1', pin: 'D13' }, to: { partId: 'r1', pin: '1' } },
        { from: { partId: 'r1', pin: '2' }, to: { partId: 'd1', pin: 'anode' } },
        { from: { partId: 'd1', pin: 'cathode' }, to: { partId: 'u1', pin: 'GND' } },
      ],
    });
    expect(built.warnings).toEqual([]);
    expect(built.parts).toHaveLength(3);
    expect(built.wires).toHaveLength(3);
    expect(checkCircuit(built.parts, built.wires)).toEqual([]);

    const patched = applyAiCircuit(built, {
      mode: 'patch',
      updateParts: [{ id: 'R1', attrs: { value: '470' } }],
      parts: [
        { id: 'btn', type: 'pushbutton' },
        { id: 'bad', type: 'flux-capacitor' },
      ],
      wires: [
        { from: { partId: 'U1', pin: '2' }, to: { partId: 'btn', pin: '1.l' } },
        { from: { partId: 'U1', pin: 'NOPE' }, to: { partId: 'btn', pin: '2.l' } },
      ],
    });
    expect(patched.parts.find((p) => p.label === 'R1')?.attrs.value).toBe('470');
    expect(patched.parts.filter((p) => p.type === 'pushbutton')).toHaveLength(1);
    expect(patched.warnings).toHaveLength(2);
  });
});
