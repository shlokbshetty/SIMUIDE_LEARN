import { useEffect, useRef } from 'react';
import type { Part } from '../../project/types';
import { useSimulationStore } from '../../store/simulationStore';
import { bindInputs, showOutputs } from './partIo';

/**
 * Connects the Wokwi elements on the canvas to the running simulation:
 * switch and knob events go in, lights, displays and movement come out. Elements are
 * updated directly, without re-rendering React.
 */
export function useSimBinding(elements: React.MutableRefObject<Map<string, HTMLElement>>, parts: Part[], soundOn: boolean) {
  const isRunning = useSimulationStore((s) => s.isRunning);

  // Inputs: buttons, knobs and switches.
  useEffect(() => {
    if (!isRunning) return;
    const { setInput } = useSimulationStore.getState();
    const cleanups = parts.flatMap((part) => {
      const el = elements.current.get(part.id);
      return el ? [bindInputs(part, el, setInput)] : [];
    });
    return () => cleanups.forEach((c) => c());
  }, [isRunning, parts, elements]);

  // Outputs: write each frame's view onto the elements.
  useEffect(() => {
    const apply = () => {
      const { view } = useSimulationStore.getState();
      for (const part of parts) {
        const el = elements.current.get(part.id);
        if (el) showOutputs(part, el, view);
      }
    };
    apply();
    return useSimulationStore.subscribe((s, prev) => { if (s.view !== prev.view) apply(); });
  }, [parts, elements]);

  // Sound: one oscillator per sounding buzzer, only while the user has sound on.
  const audio = useRef<{ ctx: AudioContext; voices: Map<string, OscillatorNode> } | null>(null);
  useEffect(() => {
    if (!soundOn || !isRunning) return;
    const ctx = new AudioContext();
    const voices = new Map<string, OscillatorNode>();
    audio.current = { ctx, voices };
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    gain.connect(ctx.destination);
    const update = () => {
      const { buzzers } = useSimulationStore.getState().view;
      for (const [id, hz] of Object.entries(buzzers)) {
        let osc = voices.get(id);
        if (hz > 0) {
          if (!osc) {
            osc = ctx.createOscillator();
            osc.type = 'square';
            osc.connect(gain);
            osc.start();
            voices.set(id, osc);
          }
          osc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.01);
        } else if (osc) {
          osc.stop();
          voices.delete(id);
        }
      }
    };
    const unsubscribe = useSimulationStore.subscribe((s, prev) => { if (s.view !== prev.view) update(); });
    return () => {
      unsubscribe();
      voices.forEach((o) => o.stop());
      void ctx.close();
      audio.current = null;
    };
  }, [soundOn, isRunning]);
}
