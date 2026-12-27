import { create } from 'zustand';
import { EMPTY_VIEW, SimEngine, FRAME_CYCLES, type Diagnostic, type SimView } from '../sim/engine';
import { CPU_HZ } from '../sim/avr';
import { nearestBaud } from '../sim/serial';
import { useProjectStore } from '../project/projectStore';
import { appendOutput, appendSent, type SerialEntry } from './serialLog';

/** Most simulated time per tick, so a throttled or slow tab can't freeze the page. */
const MAX_STEP_SECONDS = 0.25;

export interface ProbeTarget {
  partId: string;
  pin: string;
  label?: string;
}

export interface ScopeSample {
  tMs: number;
  pins: Record<string, number>;
}

const MAX_SCOPE_SAMPLES = 180;

export function parseSerialPlotterSeries(entries: SerialEntry[]): { names: string[]; points: number[][] } {
  const text = entries.filter((e) => e.type === 'output').map((e) => e.text).join('');
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(-120);
  const names: string[] = [];
  const points: number[][] = [];
  for (const line of lines) {
    const labeled = [...line.matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(-?\d+(?:\.\d+)?)/g)];
    if (labeled.length > 0) {
      const row: number[] = [];
      for (const m of labeled) {
        let idx = names.indexOf(m[1]);
        if (idx === -1) {
          idx = names.length;
          names.push(m[1]);
        }
        row[idx] = Number(m[2]);
      }
      points.push(row);
      continue;
    }
    const nums = line.split(/[\s,;]+/).map((s) => Number(s)).filter((n) => Number.isFinite(n));
    if (nums.length > 0) {
      while (names.length < nums.length) names.push(`ch${names.length + 1}`);
      points.push(nums);
    }
  }
  return { names, points };
}

interface SimulationState {
  isRunning: boolean;
  serialLog: SerialEntry[];
  /** Speed chosen in the Serial Monitor. */
  monitorBaud: number;
  /** Speed the running sketch uses, or null if it has not started Serial. */
  sketchBaud: number | null;
  view: SimView;
  /** Rolling oscilloscope/logic samples for active pins. */
  scopeSamples: ScopeSample[];
  /** Red (+) and Black (-) multimeter probe pins. */
  probePins: [ProbeTarget | null, ProbeTarget | null];
  /** Next probe slot to fill (0 = red, 1 = black). */
  nextProbeSlot: 0 | 1;
  /** Problems from the last check and from the running circuit. */
  problems: Diagnostic[];
  setProblems: (problems: Diagnostic[]) => void;
  setProbePin: (target: ProbeTarget) => void;
  clearProbes: () => void;
  start: (hex: string) => void;
  stop: () => void;
  setInput: (partId: string, value: number, channel?: string) => void;
  setMonitorBaud: (baud: number) => void;
  sendSerial: (text: string, lineEnding: string) => void;
  clearSerial: () => void;
}

let engine: SimEngine | null = null;
let frame: number | null = null;
let unsubscribeCircuit: (() => void) | null = null;

const mergeProblems = (a: Diagnostic[], b: Diagnostic[]) => {
  const keys = new Set(a.map((d) => d.key));
  return [...a, ...b.filter((d) => !keys.has(d.key))];
};

export const useSimulationStore = create<SimulationState>((set, get) => ({
  isRunning: false,
  serialLog: [],
  monitorBaud: 9600,
  sketchBaud: null,
  view: EMPTY_VIEW,
  scopeSamples: [],
  probePins: [null, null],
  nextProbeSlot: 0,
  problems: [],

  setProblems: (problems) => set({ problems }),
  setProbePin: (target) => set((s) => {
    const next: [ProbeTarget | null, ProbeTarget | null] = [s.probePins[0], s.probePins[1]];
    next[s.nextProbeSlot] = target;
    return { probePins: next, nextProbeSlot: s.nextProbeSlot === 0 ? 1 : 0 };
  }),
  clearProbes: () => set({ probePins: [null, null], nextProbeSlot: 0 }),

  start: (hex) => {
    get().stop();
    const { parts, wires } = useProjectStore.getState();
    const e = new SimEngine(parts, wires, hex);
    engine = e;
    e.setMonitorBaud(get().monitorBaud);
    const decoder = new TextDecoder();
    let pending: number[] = [];
    e.onSerial = (ch) => { pending.push(ch.charCodeAt(0)); };

    // Edits while running take effect straight away.
    unsubscribeCircuit = useProjectStore.subscribe((s, prev) => {
      if (s.parts !== prev.parts || s.wires !== prev.wires) e.setCircuit(s.parts, s.wires);
    });

    let shown = 0;
    let last: number | null = null;
    // Advance by real elapsed time, not a fixed amount per frame: browsers
    // throttle animation frames in hidden or busy tabs.
    const tick = (now: number) => {
      if (engine !== e) return;
      const seconds = last === null ? 1 / 60 : Math.min((now - last) / 1000, MAX_STEP_SECONDS);
      last = now;
      const view = e.step(Math.max(1, Math.round(seconds * CPU_HZ)) || FRAME_CYCLES);
      const tMs = Math.round(((e as unknown as { mcu?: { cycles: number } }).mcu?.cycles ?? 0) / (CPU_HZ / 1000));
      const prevSamples = get().scopeSamples;
      const nextSamples = [...prevSamples.slice(-(MAX_SCOPE_SAMPLES - 1)), { tMs, pins: view.pinVolts ?? {} }];
      const update: Partial<SimulationState> = { view, scopeSamples: nextSamples };
      if (pending.length > 0) {
        // Streaming: a multi-byte character can be split between frames.
        const text = decoder.decode(new Uint8Array(pending), { stream: true });
        update.serialLog = appendOutput(get().serialLog, text);
        pending = [];
      }
      const sketchBaud = e.serialBaud === null ? null : nearestBaud(e.serialBaud);
      if (sketchBaud !== get().sketchBaud) update.sketchBaud = sketchBaud;
      const diags = e.diagnostics;
      if (diags.length !== shown) {
        shown = diags.length;
        update.problems = mergeProblems(get().problems, diags);
      }
      set(update);
      frame = requestAnimationFrame(tick);
    };
    set({ isRunning: true, serialLog: [], sketchBaud: null, view: EMPTY_VIEW, scopeSamples: [] });
    frame = requestAnimationFrame(tick);
  },

  stop: () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    engine = null;
    unsubscribeCircuit?.();
    unsubscribeCircuit = null;
    if (get().isRunning) set({ isRunning: false, view: EMPTY_VIEW });
  },

  setInput: (partId, value, channel) => engine?.setInput(partId, value, channel),

  setMonitorBaud: (baud) => {
    set({ monitorBaud: baud });
    engine?.setMonitorBaud(baud);
  },

  sendSerial: (text, lineEnding) => {
    if (!engine || !(text + lineEnding)) return;
    engine.sendSerial(new TextEncoder().encode(text + lineEnding));
    set((s) => ({ serialLog: appendSent(s.serialLog, text) }));
  },

  clearSerial: () => set({ serialLog: [] }),
}));
