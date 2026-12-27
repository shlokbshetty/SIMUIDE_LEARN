/** Projects and a scripted Pico for tests of the agent. */
import type { Part, Wire } from '@/project/types';
import { part, wire } from '@/sim/testCircuits';
import type { BuildResult } from '../toolkit';
import { memoryHost } from './memoryHost';

type Reply = Record<string, unknown> | ((body: any) => Record<string, unknown>);

export const BLINK_CIRCUIT = {
  mode: 'replace' as const,
  parts: [{ id: 'uno', type: 'arduino-uno' }, { id: 'r', type: 'resistor', attrs: { value: '220' } }, { id: 'd', type: 'led' }],
  wires: [
    { from: { partId: 'uno', pin: '13' }, to: { partId: 'r', pin: '1' } },
    { from: { partId: 'r', pin: '2' }, to: { partId: 'd', pin: 'A' } },
    { from: { partId: 'd', pin: 'C' }, to: { partId: 'uno', pin: 'GND' } },
  ],
};

export function blinkProject(pin = '13'): { parts: Part[]; wires: Wire[] } {
  const uno = part('arduino-uno', {}, 'U1'), r = part('resistor', { value: '220' }, 'R1'), d = part('led', {}, 'D1');
  return { parts: [uno, r, d], wires: [wire(uno, pin, r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', uno, 'GND.1')] };
}

export function testHost({ replies, code = 'old', ...project }: {
  replies: Reply[];
  build: (code: string) => BuildResult;
  circuit?: { parts: Part[]; wires: Wire[] };
  code?: string;
}) {
  const requests: any[] = [];
  const memory = memoryHost({
    ...project, code,
    ask: async (body, options) => {
      requests.push(structuredClone(body));
      const next = replies[requests.length - 1];
      if (!next) throw new Error(`Pico was asked ${requests.length} times, but only ${replies.length} replies were expected`);
      const reply = typeof next === 'function' ? next(body) : next;
      const { status = 200, ...payload } = { text: '', action: null, code: null, circuit: null, tools: [], ...reply } as any;
      if (payload.text) options?.onText?.(payload.text);
      return { status, payload };
    },
  });
  return { ...memory, requests };
}
