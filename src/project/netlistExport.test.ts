import { describe, expect, it } from 'vitest';
import { CIRCUIT_TEMPLATES } from './examples';
import { exportSpiceNetlist } from './netlistExport';
import { checkCircuit } from '../sim/engine';
import { PART_DEFS } from '../sim/parts';

describe('CIRCUIT_TEMPLATES', () => {
  it('contains valid pre-wired circuits with zero wiring errors', () => {
    expect(CIRCUIT_TEMPLATES.length).toBeGreaterThanOrEqual(5);
    for (const tpl of CIRCUIT_TEMPLATES) {
      for (const p of tpl.parts) {
        const def = PART_DEFS.get(p.type);
        expect(def, `${tpl.name}: unknown part type ${p.type}`).toBeDefined();
      }
      for (const w of tpl.wires) {
        const fromPart = tpl.parts.find((p) => p.id === w.from.partId);
        const toPart = tpl.parts.find((p) => p.id === w.to.partId);
        expect(fromPart, `${tpl.name}: missing wire source ${w.from.partId}`).toBeDefined();
        expect(toPart, `${tpl.name}: missing wire target ${w.to.partId}`).toBeDefined();
        expect(PART_DEFS.get(fromPart!.type)!.pins, `${tpl.name}: invalid pin ${w.from.pin}`).toContain(w.from.pin);
        expect(PART_DEFS.get(toPart!.type)!.pins, `${tpl.name}: invalid pin ${w.to.pin}`).toContain(w.to.pin);
      }
      const errors = checkCircuit(tpl.parts, tpl.wires).filter((d) => d.level === 'error');
      expect(errors, `${tpl.name} errors: ${errors.map((e) => e.message).join('; ')}`).toEqual([]);
    }
  });
});

describe('exportSpiceNetlist', () => {
  it('emits valid SPICE netlist with ground node 0, resistor, LED, and .end', () => {
    const blink = CIRCUIT_TEMPLATES[0];
    const netlist = exportSpiceNetlist({
      name: blink.name,
      parts: blink.parts,
      wires: blink.wires,
    });

    expect(netlist).toContain('* SimuIDE SPICE Netlist — Blink LED (D13)');
    expect(netlist).toMatch(/^V_UNO1_5V N\d+ 0 DC 5$/m);
    expect(netlist).toMatch(/^R_R1 N\d+ N\d+ 220$/m);
    expect(netlist).toMatch(/^D_LED1 N\d+ 0 D_LED_RED$/m);
    expect(netlist).toContain('* Pin Connections');
    expect(netlist.trim().endsWith('.end')).toBe(true);
  });

  it('writes capacitance with prefixes SPICE knows', () => {
    const line = (value?: string) => exportSpiceNetlist({
      name: 'C',
      parts: [{ id: 'c1', type: 'capacitor', label: 'C1', x: 0, y: 0, rotation: 0, attrs: value ? { value } : {} }],
      wires: [],
    }).match(/^C_C1 .* (\S+)$/m)?.[1];
    expect(line('10 µF')).toBe('10u');
    expect(line('4.7 nF')).toBe('4.7n');
    expect(line()).toBe('100n');
  });

  it('exports battery and capacitor elements accurately', () => {
    const netlist = exportSpiceNetlist({
      name: 'RC Battery Test',
      parts: [
        { id: 'b1', type: 'battery', label: 'BAT1', x: 0, y: 0, rotation: 0, attrs: { voltage: '9' } },
        { id: 'c1', type: 'capacitor', label: 'C1', x: 100, y: 0, rotation: 0, attrs: { value: '10u' } },
      ],
      wires: [
        { id: 'w1', from: { partId: 'b1', pin: '+' }, to: { partId: 'c1', pin: '1' }, color: '#ff0000' },
        { id: 'w2', from: { partId: 'c1', pin: '2' }, to: { partId: 'b1', pin: '-' }, color: '#000000' },
      ],
    });

    expect(netlist).toMatch(/^V_BAT1 N1 0 DC 9$/m);
    expect(netlist).toMatch(/^C_C1 N1 0 10u$/m);
    expect(netlist.trim().endsWith('.end')).toBe(true);
  });
});
