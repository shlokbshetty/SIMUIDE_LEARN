import type { Element } from './parts';

/** An element with its pins resolved to net numbers. */
export interface NetElement {
  partId: string;
  el: Element;
  /** Nets of the element's terminals, in order: R a,b · LED anode,cathode · V pin. */
  nets: number[];
}

export interface Solution {
  /** Voltage of each net (0 for nets with nothing on them). */
  voltage: Float64Array;
  /** Current through each element, same order as the input. R: a→b · LED: anode→cathode · V: out of the source. */
  current: Float64Array;
  /** Whether each LED element conducts (false for other kinds). */
  ledOn: boolean[];
  /** Nets with no conducting path to any source. */
  floating: boolean[];
}

const LED_SERIES_OHMS = 15;
const OPEN_G = 1e-9; // an "open" element still leaks a little, to keep the matrix solvable
const MAX_LED_PASSES = 10;

/**
 * DC operating point by nodal analysis. Sources are Norton equivalents to the
 * 0 V reference, so the matrix is plain conductances. LEDs are piecewise:
 * off (open) or Vf plus a small series resistance, re-solved until every LED's
 * state is consistent.
 */
export function solve(netCount: number, elements: NetElement[]): Solution {
  // Only nets that something touches go into the matrix.
  const used = new Int32Array(netCount).fill(-1);
  let n = 0;
  for (const e of elements) for (const net of e.nets) if (net >= 0 && used[net] < 0) used[net] = n++;

  const ledOn = elements.map(() => false);
  let x = new Float64Array(n);
  for (let pass = 0; pass < MAX_LED_PASSES; pass++) {
    x = solveLinear(n, elements, used, ledOn);
    let changed = false;
    elements.forEach((e, i) => {
      if (e.el.kind !== 'LED') return;
      const [a, c] = e.nets.map((net) => (net >= 0 ? x[used[net]] : 0));
      const on = ledOn[i] ? (a - c - e.el.vf) / LED_SERIES_OHMS > 0 : a - c > e.el.vf;
      if (on !== ledOn[i]) { ledOn[i] = on; changed = true; }
    });
    if (!changed) break;
  }

  const voltage = new Float64Array(netCount);
  for (let net = 0; net < netCount; net++) voltage[net] = used[net] >= 0 ? x[used[net]] : 0;
  const v = (net: number) => (net >= 0 ? voltage[net] : 0);

  const current = new Float64Array(elements.length);
  elements.forEach((e, i) => {
    const el = e.el;
    if (el.kind === 'R') current[i] = (v(e.nets[0]) - v(e.nets[1])) / el.ohms;
    else if (el.kind === 'LED') {
      const d = v(e.nets[0]) - v(e.nets[1]);
      current[i] = ledOn[i] ? (d - el.vf) / LED_SERIES_OHMS : d * OPEN_G;
    } else current[i] = (el.volts - v(e.nets[0])) / el.ohms;
  });

  return { voltage, current, ledOn, floating: findFloating(netCount, elements, ledOn) };
}

function solveLinear(n: number, elements: NetElement[], used: Int32Array, ledOn: boolean[]): Float64Array {
  const G = Array.from({ length: n }, () => new Float64Array(n));
  const I = new Float64Array(n);
  for (let k = 0; k < n; k++) G[k][k] += OPEN_G;

  const between = (a: number, b: number, g: number, src = 0) => {
    // Conductance g between a and b, plus a constant current `src` injected into a and drawn from b.
    const ia = a >= 0 ? used[a] : -1;
    const ib = b >= 0 ? used[b] : -1;
    if (ia >= 0) { G[ia][ia] += g; I[ia] += src; }
    if (ib >= 0) { G[ib][ib] += g; I[ib] -= src; }
    if (ia >= 0 && ib >= 0) { G[ia][ib] -= g; G[ib][ia] -= g; }
  };

  elements.forEach((e, i) => {
    const el = e.el;
    if (el.kind === 'R') between(e.nets[0], e.nets[1], 1 / el.ohms);
    else if (el.kind === 'LED') {
      if (ledOn[i]) {
        const g = 1 / LED_SERIES_OHMS;
        // I = g·(Va − Vc − Vf): the Vf term moves to the right-hand side.
        between(e.nets[0], e.nets[1], g, el.vf * g);
      } else between(e.nets[0], e.nets[1], OPEN_G);
    } else {
      const k = e.nets[0] >= 0 ? used[e.nets[0]] : -1;
      if (k >= 0) { G[k][k] += 1 / el.ohms; I[k] += el.volts / el.ohms; }
    }
  });
  return gauss(G, I);
}

/** Solve G·x = I by Gaussian elimination with partial pivoting. */
export function gauss(G: Float64Array[], I: Float64Array): Float64Array {
  const n = I.length;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(G[r][col]) > Math.abs(G[pivot][col])) pivot = r;
    if (pivot !== col) {
      [G[col], G[pivot]] = [G[pivot], G[col]];
      [I[col], I[pivot]] = [I[pivot], I[col]];
    }
    const p = G[col][col];
    if (Math.abs(p) < 1e-30) continue;
    for (let r = col + 1; r < n; r++) {
      const f = G[r][col] / p;
      if (f === 0) continue;
      const row = G[r], prow = G[col];
      for (let c = col; c < n; c++) row[c] -= f * prow[c];
      I[r] -= f * I[col];
    }
  }
  const x = new Float64Array(n);
  for (let r = n - 1; r >= 0; r--) {
    let s = I[r];
    for (let c = r + 1; c < n; c++) s -= G[r][c] * x[c];
    x[r] = Math.abs(G[r][r]) < 1e-30 ? 0 : s / G[r][r];
  }
  return x;
}

/** Nets that can't reach a source through resistors, pressed buttons or lit LEDs. */
function findFloating(netCount: number, elements: NetElement[], ledOn: boolean[]): boolean[] {
  const parent = Array.from({ length: netCount }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const join = (a: number, b: number) => { if (a >= 0 && b >= 0) parent[find(a)] = find(b); };
  elements.forEach((e, i) => {
    if (e.el.kind === 'R' || (e.el.kind === 'LED' && ledOn[i])) join(e.nets[0], e.nets[1]);
  });
  const driven = new Set<number>();
  for (const e of elements) if (e.el.kind === 'V' && e.nets[0] >= 0) driven.add(find(e.nets[0]));
  return Array.from({ length: netCount }, (_, i) => !driven.has(find(i)));
}
