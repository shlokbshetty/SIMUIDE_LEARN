import { create } from 'zustand';
import { checkCircuit, EMPTY_VIEW, findWiringFaults, SimEngine, FRAME_CYCLES, type Diagnostic, type SimView } from '../sim/engine';
import { CPU_HZ } from '../sim/avr';
import type { LogicCapture } from '../sim/logicCapture';
import { nearestBaud } from '../sim/serial';
import { useProjectStore } from '../project/projectStore';
import type { PinRef } from '../project/types';
import { appendOutput, appendSent, type SerialEntry } from './serialLog';

/** Most simulated time per tick, so a throttled or slow tab can't freeze the page. */
const MAX_STEP_SECONDS = 0.25;

interface SimulationState {
  isRunning: boolean;
  serialLog: SerialEntry[];
  /** Pin history of the current or last run. It grows in place; `view` changes with every frame. */
  logic: LogicCapture | null;
  /** Speed chosen in the Serial Monitor. */
  monitorBaud: number;
  /** Speed the running sketch uses, or null if it has not started Serial. */
  sketchBaud: number | null;
  view: SimView;
  /** Problems from the last check and from the running circuit. */
  problems: Diagnostic[];
  /** Shorts and overloads the last check found, shown while nothing is running. */
  wiringFaults: Diagnostic[];
  setProblems: (problems: Diagnostic[]) => void;
  start: (hex: string) => void;
  stop: () => void;
  setInput: (partId: string, value: number, channel?: string) => void;
  probePin: (partId: string, pin: string) => { voltage: number; floating: boolean } | null;
  probeContinuity: (a: PinRef, b: PinRef) => boolean;
  /** Read the running engine, or null when nothing is running. For the tutor's tools. */
  inspect: <T>(read: (engine: SimEngine) => T) => T | null;
  setMonitorBaud: (baud: number) => void;
  sendSerial: (text: string, lineEnding: string) => void;
  clearSerial: () => void;
  clearLogic: () => void;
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
  logic: null,
  monitorBaud: 9600,
  sketchBaud: null,
  view: EMPTY_VIEW,
  problems: [],
  wiringFaults: [],

  setProblems: (problems) => {
    const { parts, wires } = useProjectStore.getState();
    // While running, the live view has the faults.
    set({ problems, wiringFaults: get().isRunning ? [] : findWiringFaults(parts, wires) });
  },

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
    /** The engine's problems in the list, by key. */
    let shown = '';
    unsubscribeCircuit = useProjectStore.subscribe((s, prev) => {
      if (s.parts === prev.parts && s.wires === prev.wires) return;
      e.setCircuit(s.parts, s.wires);
      // Start the list again; the next frame adds what the engine still finds.
      set({ problems: checkCircuit(s.parts, s.wires) });
      shown = '';
    });

    let last: number | null = null;
    // Advance by real elapsed time, not a fixed amount per frame: browsers
    // throttle animation frames in hidden or busy tabs.
    const tick = (now: number) => {
      if (engine !== e) return;
      const seconds = last === null ? 1 / 60 : Math.min((now - last) / 1000, MAX_STEP_SECONDS);
      last = now;
      const view = e.step(Math.max(1, Math.round(seconds * CPU_HZ)) || FRAME_CYCLES);
      const update: Partial<SimulationState> = { view };
      if (pending.length > 0) {
        // Streaming: a multi-byte character can be split between frames.
        const text = decoder.decode(new Uint8Array(pending), { stream: true });
        update.serialLog = appendOutput(get().serialLog, text);
        pending = [];
      }
      const sketchBaud = e.serialBaud === null ? null : nearestBaud(e.serialBaud);
      if (sketchBaud !== get().sketchBaud) update.sketchBaud = sketchBaud;
      const diags = e.diagnostics;
      const keys = diags.map((d) => d.key).join();
      if (keys !== shown) {
        shown = keys;
        update.problems = mergeProblems(get().problems, diags);
      }
      set(update);
      frame = requestAnimationFrame(tick);
    };
    set({ isRunning: true, wiringFaults: [], serialLog: [], logic: e.logic, sketchBaud: null, view: EMPTY_VIEW });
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

  probePin: (partId, pin) => engine?.meterVoltage(partId, pin) ?? null,

  probeContinuity: (a, b) => engine?.hasContinuity(a, b) ?? false,

  inspect: (read) => (engine ? read(engine) : null),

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
  clearLogic: () => {
    if (engine) engine.logic.clear();
    else set({ logic: null });
  },
}));

useProjectStore.subscribe((s, prev) => {
  if (s.replaced !== prev.replaced) {
    // What is running, and the problems found, belong to the circuit that was here before.
    useSimulationStore.getState().stop();
    useSimulationStore.setState({ problems: [], wiringFaults: [] });
    return;
  }
  // What a check or a run found stays listed and marked until it is fixed.
  if (s.parts === prev.parts && s.wires === prev.wires) return;
  const { isRunning, problems, wiringFaults, setProblems } = useSimulationStore.getState();
  if (isRunning || (problems.length === 0 && wiringFaults.length === 0)) return;
  setProblems(checkCircuit(s.parts, s.wires));
});
