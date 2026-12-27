import { describe, expect, it } from 'vitest';
import { partPins, pinPosition, recordTypePins, rotatedPartBounds, rotateLocalPoint } from './pins';
import type { Part } from '../../project/types';

function makePart(type: string, x: number, y: number, rotation: number): Part {
  return { id: 'p1', type, label: 'R1', x, y, rotation, attrs: {} };
}

describe('pin rotation and bounds', () => {
  it('rotates local points around the part center', () => {
    // 100x20 part -> center (50, 10)
    expect(rotateLocalPoint(0, 10, 100, 20, 0)).toEqual({ x: 0, y: 10 });
    expect(rotateLocalPoint(0, 10, 100, 20, 90)).toEqual({ x: 50, y: -40 });
    expect(rotateLocalPoint(0, 10, 100, 20, 180)).toEqual({ x: 100, y: 10 });
    expect(rotateLocalPoint(0, 10, 100, 20, 270)).toEqual({ x: 50, y: 60 });
    expect(rotateLocalPoint(0, 10, 100, 20, -90)).toEqual({ x: 50, y: 60 });
  });

  it('computes rotated bounding boxes', () => {
    // resistor size is 120x25 -> center (60, 12.5)
    expect(rotatedPartBounds(makePart('resistor', 100, 200, 0))).toEqual({
      x: 100, y: 200, w: 120, h: 25,
    });
    expect(rotatedPartBounds(makePart('resistor', 100, 200, 90))).toEqual({
      x: 147.5, y: 152.5, w: 25, h: 120,
    });
    expect(rotatedPartBounds(makePart('resistor', 100, 200, 180))).toEqual({
      x: 100, y: 200, w: 120, h: 25,
    });
    expect(rotatedPartBounds(makePart('resistor', 100, 200, 270))).toEqual({
      x: 147.5, y: 152.5, w: 25, h: 120,
    });
  });

  it('rotates pin positions consistently in partPins and pinPosition', () => {
    recordTypePins('resistor', [
      { name: '1', x: 0, y: 12.5 },
      { name: '2', x: 120, y: 12.5 },
    ]);
    const p0 = makePart('resistor', 10, 20, 0);
    expect(pinPosition(p0, '1')).toEqual({ x: 10, y: 32.5 });
    expect(pinPosition(p0, '2')).toEqual({ x: 130, y: 32.5 });

    const p90 = makePart('resistor', 10, 20, 90);
    expect(pinPosition(p90, '1')).toEqual({ x: 70, y: -27.5 });
    expect(pinPosition(p90, '2')).toEqual({ x: 70, y: 92.5 });
    expect(partPins(p90).map((p) => ({ pin: p.pin, x: p.x, y: p.y }))).toEqual([
      { pin: '1', x: 70, y: -27.5 },
      { pin: '2', x: 70, y: 92.5 },
    ]);
  });

  it('provides pre-seeded pin positions and rotation for battery, capacitor, and relay', () => {
    const bat = makePart('battery', 10, 20, 0);
    expect(pinPosition(bat, '+')).toEqual({ x: 34, y: 20 });
    expect(pinPosition(bat, '-')).toEqual({ x: 58, y: 20 });

    const cap = makePart('capacitor', 0, 0, 90);
    expect(pinPosition(cap, '1')).toEqual({ x: 32, y: -8 });
    expect(pinPosition(cap, '2')).toEqual({ x: 32, y: 56 });

    const relay = makePart('relay', 0, 0, 0);
    expect(partPins(relay).map((p) => p.pin)).toEqual(['VCC', 'GND', 'IN', 'NO', 'COM', 'NC']);
    expect(pinPosition(relay, 'COM')).toEqual({ x: 112, y: 38 });
  });
});
