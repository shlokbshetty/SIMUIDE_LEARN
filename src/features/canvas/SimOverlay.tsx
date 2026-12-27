import type { Part, Wire } from '../../project/types';
import { useSimulationStore } from '../../store/simulationStore';
import { isLed, ledColor, wiredPins } from '../../sim/parts';
import { LED_GLOW, partSize } from './partVisuals';
import { drawnPartBounds, pinPosition, rotateLocalPoint } from './pins';

type OffsetOf = (id: string) => { dx: number; dy: number };

/** Pulsing marks on shorted or overloaded pins and parts, live or from the last wiring check. */
export function FaultOverlay({ parts, wires, offsetOf }: { parts: Part[]; wires: Wire[]; offsetOf: OffsetOf }) {
  const faults = useSimulationStore((s) => (s.isRunning ? s.view.faults : s.wiringFaults));
  return (
    <g data-editing style={{ pointerEvents: 'none' }}>
      {faults.map((f) => {
        const part = parts.find((p) => p.id === f.partId);
        if (!part) return null;
        const offset = offsetOf(part.id);
        const color = f.level === 'error' ? '#dc2626' : '#f59e0b';
        const key = `${part.id}|${f.key}`;
        const pins = (f.pin ? wiredPins(part, f.pin, wires) : []).flatMap((name) => pinPosition(part, name, offset) ?? []);
        if (pins.length > 0) {
          return (
            <g key={key} className="fault-pulse">
              {pins.map((p) => <circle key={`${p.x},${p.y}`} cx={p.x} cy={p.y} r={9} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={2.5} />)}
            </g>
          );
        }
        const b = drawnPartBounds({ ...part, x: part.x + offset.dx, y: part.y + offset.dy });
        return <rect key={key} className="fault-pulse" x={b.x - 5} y={b.y - 5} width={b.w + 10} height={b.h + 10} rx={6} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={2.5} />;
      })}
    </g>
  );
}

/** Glow around lit LEDs and rings around sounding buzzers, from the running simulation. */
export function SimOverlay({ parts, offsetOf }: { parts: Part[]; offsetOf: OffsetOf }) {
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
          const color = LED_GLOW[ledColor(p)] ?? ledColor(p);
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
