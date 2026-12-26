import { create } from 'zustand';
import { SimEngine, FRAME_CYCLES, type Diagnostic, type SimView } from '../sim/engine';
import { CPU_HZ } from '../sim/avr';
import { useProjectStore } from '../project/projectStore';

const MAX_SERIAL_CHARS = 20_000;
/** Most simulated time per tick, so a throttled or slow tab can't freeze the page. */
const MAX_STEP_SECONDS = 0.25;
const EMPTY_VIEW: SimView = { leds: {}, servos: {}, buzzers: {}, unos: {} };

interface SimulationState {
  isRunning: boolean;
  serialOutput: string;
  view: SimView;
  /** Problems from the last check and from the running circuit. */
  problems: Diagnostic[];
  setProblems: (problems: Diagnostic[]) => void;
  start: (hex: string) => void;
  stop: () => void;
  setInput: (partId: string, value: number) => void;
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
  serialOutput: '',
  view: EMPTY_VIEW,
  problems: [],

  setProblems: (problems) => set({ problems }),

  start: (hex) => {
    get().stop();
    const { parts, wires } = useProjectStore.getState();
    const e = new SimEngine(parts, wires, hex);
    engine = e;
    let pending = '';
    e.onSerial = (ch) => { pending += ch; };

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
      const update: Partial<SimulationState> = { view };
      if (pending) {
        update.serialOutput = (get().serialOutput + pending).slice(-MAX_SERIAL_CHARS);
        pending = '';
      }
      const diags = e.diagnostics;
      if (diags.length !== shown) {
        shown = diags.length;
        update.problems = mergeProblems(get().problems, diags);
      }
      set(update);
      frame = requestAnimationFrame(tick);
    };
    set({ isRunning: true, serialOutput: '', view: EMPTY_VIEW });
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

  setInput: (partId, value) => engine?.setInput(partId, value),
}));
