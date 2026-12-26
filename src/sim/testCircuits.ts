/** Small helpers for building circuits in tests. */
import type { Part, Wire } from '../project/types';

let n = 0;
export function part(type: string, attrs: Record<string, string> = {}, label?: string): Part {
  n++;
  return { id: `${type}-${n}`, type, label: label ?? `${type}${n}`, x: 0, y: 0, rotation: 0, attrs };
}

export function wire(a: Part, pinA: string, b: Part, pinB: string): Wire {
  n++;
  return { id: `w${n}`, from: { partId: a.id, pin: pinA }, to: { partId: b.id, pin: pinB }, color: 'g' };
}
