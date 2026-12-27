import { useState } from 'react';
import type { Part } from '../../project/types';
import { numberAttr } from '../../sim/parts';

export interface Reading {
  attr: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

const axis = (attr: string, label: string, unit: string, range: number, step: number, defaultValue = 0): Reading =>
  ({ attr, label, unit, min: -range, max: range, step, defaultValue });
const TEMPERATURE: Reading = { attr: 'temperature', label: 'Temperature', unit: '°C', min: -40, max: 80, step: 0.5, defaultValue: 24 };

/** What each sensor is measuring. The defaults match the ones in sim/parts.ts and sim/peripherals.ts. */
export const READINGS: Record<string, Reading[]> = {
  'photoresistor-sensor': [{ attr: 'lux', label: 'Light', unit: 'lux', min: 1, max: 2000, step: 1, defaultValue: 500 }],
  'ntc-sensor': [TEMPERATURE],
  'gas-sensor': [{ attr: 'ppm', label: 'Gas', unit: 'ppm', min: 1, max: 10000, step: 1, defaultValue: 100 }],
  'flame-sensor': [{ attr: 'flame', label: 'Flame', unit: '%', min: 0, max: 100, step: 1, defaultValue: 0 }],
  'sound-sensor': [{ attr: 'level', label: 'Loudness', unit: '%', min: 0, max: 100, step: 1, defaultValue: 5 }],
  hcsr04: [{ attr: 'distance', label: 'Distance', unit: 'cm', min: 2, max: 400, step: 1, defaultValue: 100 }],
  dht22: [TEMPERATURE, { attr: 'humidity', label: 'Humidity', unit: '%', min: 0, max: 100, step: 0.5, defaultValue: 50 }],
  mpu6050: [
    axis('accelX', 'Accel X', 'g', 2, 0.05), axis('accelY', 'Accel Y', 'g', 2, 0.05), axis('accelZ', 'Accel Z', 'g', 2, 0.05, 1),
    axis('gyroX', 'Gyro X', '°/s', 250, 1), axis('gyroY', 'Gyro Y', '°/s', 250, 1), axis('gyroZ', 'Gyro Z', '°/s', 250, 1),
    TEMPERATURE,
  ],
};

interface ReadingEditorProps {
  part: Part;
  x: number;
  y: number;
  darkMode?: boolean;
  onApply: (attrs: Record<string, string>, summary: string) => void;
  onClose: () => void;
}

/** Sliders for what a sensor is measuring. Each takes effect when it is let go, as one undo step. */
export function ReadingEditor({ part, x, y, darkMode = false, onApply, onClose }: ReadingEditorProps) {
  return (
    <div
      className={`absolute z-50 w-[236px] rounded-xl shadow-xl border text-[11.5px] ${darkMode ? 'bg-[#1f232a] border-white/15 text-[#e2e8f0]' : 'bg-white border-[#e1e3e2] text-[#191e25]'}`}
      style={{ left: x, top: y }}
      role="dialog"
      aria-label={`${part.label} readings`}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); e.stopPropagation(); }}
    >
      <div className={`flex items-center justify-between px-3 py-2 border-b font-semibold rounded-t-xl ${darkMode ? 'bg-[#252a32] border-white/10' : 'bg-[#fcfcfa] border-[#e1e3e2]'}`}>
        <span>{part.label} readings</span>
        <button onClick={onClose} title="Close" className="text-[14px] leading-none opacity-60 hover:opacity-100">×</button>
      </div>
      <div className="px-3 py-2.5">
        {READINGS[part.type]?.map((r) => (
          <ReadingSlider
            key={r.attr}
            reading={r}
            value={numberAttr(part, r.attr, r.defaultValue)}
            onCommit={(v) => onApply({ [r.attr]: String(v) }, `${part.label}: ${r.label} = ${v} ${r.unit}`)}
          />
        ))}
      </div>
    </div>
  );
}

function ReadingSlider({ reading: r, value, onCommit }: { reading: Reading; value: number; onCommit: (value: number) => void }) {
  const [moving, setMoving] = useState<number | null>(null);
  const shown = moving ?? value;
  const commit = () => {
    if (moving !== null && moving !== value) onCommit(moving);
    setMoving(null);
  };
  return (
    <label className="block py-1">
      <span className="flex justify-between"><span>{r.label}</span><span className="font-mono">{shown} {r.unit}</span></span>
      <input
        type="range" min={r.min} max={r.max} step={r.step} value={shown} className="w-full" style={{ accentColor: '#c84b14' }}
        onChange={(e) => setMoving(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
      />
    </label>
  );
}
