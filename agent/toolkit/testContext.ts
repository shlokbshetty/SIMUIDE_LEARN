/** Circuits and a stand-in compiler for the toolkit's tests. */
import type { Part, Wire } from '@/project/types';
import { part, wire } from '@/sim/testCircuits';
import type { BuildResult, ToolContext } from './index';

/** Uno → 220 Ω → LED → GND, with the student's kind of labels. */
export function ledOn(pin: string, { reversed = false, ground = true } = {}) {
  const uno = part('arduino-uno', {}, 'U1'), r = part('resistor', { value: '220' }, 'R1'), d = part('led', { color: 'red' }, 'D1');
  const [a, c] = reversed ? ['C', 'A'] : ['A', 'C'];
  const wires = [wire(uno, pin, r, '1'), wire(r, '2', d, a)];
  if (ground) wires.push(wire(d, c, uno, 'GND.1'));
  return { uno, r, d, parts: [uno, r, d], wires };
}

export const built = (hex: string): BuildResult => ({ ok: true, hex, errors: [] });
export const context = (circuit: { parts: Part[]; wires: Wire[] }, build: BuildResult, extra: Partial<ToolContext> = {}): ToolContext => ({
  circuit: () => circuit, build: async () => build, live: () => null, serial: () => '', ...extra,
});
