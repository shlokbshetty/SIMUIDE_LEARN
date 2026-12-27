import { describe, expect, it } from 'vitest';
import type { Part } from '../../project/types';
import { drawerSide } from './PartInspector';
import { checkLabel, describeValue, LABEL_MAX, parseQuantity, splitQuantity, VALUES } from './partProperties';

const part = (type: string, attrs: Record<string, string> = {}, label = 'X1'): Part =>
  ({ id: `${type}-${label}`, type, label, x: 0, y: 0, rotation: 0, attrs });
const shown = (type: string, value: string) => {
  const property = VALUES[type];
  return splitQuantity(property.read(part(type, { [property.attr]: value })), property.quantity);
};
const typed = (type: string, text: string, unit = 0) => {
  const result = parseQuantity(text, unit, VALUES[type].quantity);
  return 'value' in result ? VALUES[type].save(result.value) : result;
};

describe('showing saved values', () => {
  it('picks the unit for resistance', () => {
    expect(shown('resistor', '220')).toEqual({ value: '220', unit: 0 });
    expect(shown('resistor', '4700')).toEqual({ value: '4.7', unit: 1 });
    expect(shown('resistor', '4.7k')).toEqual({ value: '4.7', unit: 1 });
    expect(shown('potentiometer', '10000')).toEqual({ value: '10', unit: 1 });
    expect(shown('resistor', '1000000')).toEqual({ value: '1', unit: 2 });
    expect(shown('resistor', '1M')).toEqual({ value: '1', unit: 2 });
  });

  it('picks the unit for capacitance, however it was written', () => {
    expect(shown('capacitor', '22pF')).toEqual({ value: '22', unit: 0 });
    expect(shown('capacitor', '100 nF')).toEqual({ value: '100', unit: 1 });
    expect(shown('capacitor', '1e-7')).toEqual({ value: '100', unit: 1 });
    for (const text of ['10u', '10 µF', '10 \u03bcF']) expect(shown('capacitor', text)).toEqual({ value: '10', unit: 2 });
  });

  it('describes parts for lists', () => {
    expect(describeValue(part('resistor', { value: '4700' }))).toBe('4.7 kΩ');
    expect(describeValue(part('capacitor'))).toBe('100 nF');
    expect(describeValue(part('battery'))).toBe('9 V');
    expect(describeValue(part('led-green', { color: 'blue' }))).toBe('blue');
    expect(describeValue(part('breadboard'))).toBe('');
  });
});

describe('typed values', () => {
  it('uses the chosen unit unless the text has one', () => {
    expect(typed('resistor', '4.7', 1)).toBe('4700');
    expect(typed('resistor', '1.1', 1)).toBe('1100');
    expect(typed('resistor', '4.7k', 0)).toBe('4700');
    expect(typed('resistor', '330 Ω', 2)).toBe('330');
    expect(typed('capacitor', '10', 2)).toBe('10 µF');
    expect(typed('capacitor', '1000n', 0)).toBe('1 µF');
    expect(typed('battery', '3.7V')).toBe('3.7');
  });

  it('come back the same after saving', () => {
    for (const [type, value] of [['resistor', '4.7'], ['potentiometer', '2.2'], ['capacitor', '6.8']]) {
      for (const unit of [0, 1, 2]) {
        expect(shown(type, typed(type, value, unit) as string)).toEqual({ value, unit });
      }
    }
  });

  it('rejects what is not a usable value', () => {
    for (const type of ['resistor', 'capacitor', 'battery']) {
      for (const text of ['', '  ', 'abc', '12abc', '4,7', '1.2.3', 'Infinity', '5 toString']) {
        expect(typed(type, text), `${type} ${text}`).toHaveProperty('error');
      }
      for (const text of ['0', '-5']) expect(typed(type, text)).toEqual({ error: expect.stringContaining('more than 0') });
    }
    expect(typed('resistor', '101', 2)).toEqual({ error: 'Use 0.1 Ω to 100 MΩ' });
    expect(typed('capacitor', '0.5', 0)).toHaveProperty('error');
    expect(typed('battery', '49')).toEqual({ error: 'Use 0.1 V to 48 V' });
  });
});

describe('checkLabel', () => {
  const r1 = part('resistor', {}, 'R1');
  const parts = [r1, part('led', {}, 'D1')];
  it('trims, and requires a short label no other part has', () => {
    expect(checkLabel(' Red ', r1, parts)).toEqual({ label: 'Red' });
    expect(checkLabel('r1', r1, parts)).toEqual({ label: 'r1' });
    expect(checkLabel('d1', r1, parts)).toHaveProperty('error');
    expect(checkLabel('  ', r1, parts)).toHaveProperty('error');
    expect(checkLabel('x'.repeat(LABEL_MAX + 1), r1, parts)).toHaveProperty('error');
  });
});

describe('drawerSide', () => {
  it('moves left only for a part it would cover, and only if that clears it', () => {
    expect(drawerSide(300, 400, 1000)).toBe('right');
    expect(drawerSide(800, 900, 1000)).toBe('left');
    expect(drawerSide(100, 900, 1000)).toBe('right');
  });
});
