import { useEffect, useRef } from 'react';
import type { Part } from '../../project/types';
import { useSimulationStore } from '../../store/simulationStore';
import { isLed } from '../../sim/parts';

type WokwiEl = HTMLElement & {
  value?: number | boolean;
  brightness?: number;
  angle?: number;
  hasSignal?: boolean;
  led13?: boolean;
  ledPower?: boolean;
  ledTX?: boolean;
  ledRX?: boolean;
};

const POT_MAX = 1023;

/**
 * Connects the Wokwi elements on the canvas to the running simulation:
 * button and knob events go in, LED/servo/buzzer state comes out. Elements are
 * updated directly, without re-rendering React.
 */
export function useSimBinding(elements: React.MutableRefObject<Map<string, HTMLElement>>, parts: Part[], soundOn: boolean) {
  const isRunning = useSimulationStore((s) => s.isRunning);

  // Inputs: buttons and potentiometers.
  useEffect(() => {
    if (!isRunning) return;
    const { setInput } = useSimulationStore.getState();
    const cleanups: (() => void)[] = [];
    for (const part of parts) {
      const el = elements.current.get(part.id) as WokwiEl | undefined;
      if (!el) continue;
      if (part.type === 'pushbutton') {
        const press = () => setInput(part.id, 1);
        const release = () => setInput(part.id, 0);
        el.addEventListener('button-press', press);
        el.addEventListener('button-release', release);
        cleanups.push(() => { el.removeEventListener('button-press', press); el.removeEventListener('button-release', release); });
      } else if (part.type === 'potentiometer') {
        const knob = () => setInput(part.id, Number(el.value ?? 0) / POT_MAX);
        knob();
        el.addEventListener('input', knob);
        cleanups.push(() => el.removeEventListener('input', knob));
      }
    }
    return () => cleanups.forEach((c) => c());
  }, [isRunning, parts, elements]);

  // Outputs: write each frame's view onto the elements.
  useEffect(() => {
    const apply = () => {
      const { view } = useSimulationStore.getState();
      for (const part of parts) {
        const el = elements.current.get(part.id) as WokwiEl | undefined;
        if (!el) continue;
        if (isLed(part.type)) {
          const b = view.leds[part.id] ?? 0;
          el.value = b > 0;
          el.brightness = b > 0 ? Math.max(0.15, b) : 0;
        } else if (part.type === 'servo' && view.servos[part.id] !== undefined) {
          el.angle = view.servos[part.id];
        } else if (part.type === 'buzzer') {
          el.hasSignal = (view.buzzers[part.id] ?? 0) > 0;
        } else if (part.type === 'arduino-uno') {
          const u = view.unos[part.id];
          el.ledPower = Boolean(u?.power);
          el.led13 = Boolean(u?.l);
          el.ledTX = Boolean(u?.tx);
          el.ledRX = Boolean(u?.rx);
        }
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
