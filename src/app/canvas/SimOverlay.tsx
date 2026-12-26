import type { Part } from '../../project/types';
import { useSimulationStore } from '../../store/simulationStore';
import { isLed } from '../../sim/parts';
import { LED_GLOW, partSize } from './partVisuals';
import { rotateLocalPoint } from './pins';

/** Glow around lit LEDs and rings around sounding buzzers, from the running simulation. */
export function SimOverlay({ parts, offsetOf }: { parts: Part[]; offsetOf: (id: string) => { dx: number; dy: number } }) {
  const view = useSimulationStore((s) => s.view);
  const running = useSimulationStore((s) => s.isRunning);
  if (!running) return null;
  return (
    <g style={{ pointerEvents: 'none' }}>
      {parts.map((p) => {
        const { width: w, height: h } = partSize(p.type);
        const o = offsetOf(p.id);
        const cx = p.x + o.dx + w / 2;
        const cy = p.y + o.dy + h / 2;
        if (isLed(p.type)) {
          const b = view.leds[p.id] ?? 0;
          if (b <= 0) return null;
          const color = LED_GLOW[p.type] ?? '#ff3333';
          const bulb = rotateLocalPoint(w / 2, 14, w, h, p.rotation);
          return (
            <g key={p.id}>
              <defs>
                <radialGradient id={`glow-${p.id}`}>
                  <stop offset="0%" stopColor={color} stopOpacity={0.7 * b} />
                  <stop offset="100%" stopColor={color} stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx={p.x + o.dx + bulb.x} cy={p.y + o.dy + bulb.y} r={Math.max(w, h) * 0.7} fill={`url(#glow-${p.id})`} />
            </g>
          );
        }
        if (p.type === 'buzzer' && (view.buzzers[p.id] ?? 0) > 0) {
          return (
            <g key={p.id}>
              {[0, 0.2].map((begin) => (
                <circle key={begin} cx={cx} cy={cy} r={w * 0.5} fill="none" stroke="#ff9800" strokeWidth="1.5">
                  <animate attributeName="r" values={`${w * 0.4};${w * 0.8}`} dur="0.6s" begin={`${begin}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.7;0" dur="0.6s" begin={`${begin}s`} repeatCount="indefinite" />
                </circle>
              ))}
            </g>
          );
        }
        return null;
      })}
    </g>
  );
}
