import { describe, expect, it } from 'vitest';
import { EDITABLE_ATTRS, splitValueUnit } from './ValueEditor';

describe('splitValueUnit', () => {
  const units = EDITABLE_ATTRS.resistor.units;

  it('preserves appropriate SI unit for stored ohm values', () => {
    expect(splitValueUnit('220', units, 220)).toEqual({ value: '220', unit: 0 });
    expect(splitValueUnit('4700', units, 220)).toEqual({ value: '4.7', unit: 1 });
    expect(splitValueUnit('10000', units, 10000)).toEqual({ value: '10', unit: 1 });
    expect(splitValueUnit('4.7k', units, 220)).toEqual({ value: '4.7', unit: 1 });
    expect(splitValueUnit('1000000', units, 220)).toEqual({ value: '1', unit: 2 });
    expect(splitValueUnit('1M', units, 220)).toEqual({ value: '1', unit: 2 });
  });
});
