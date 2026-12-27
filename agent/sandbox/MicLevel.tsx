import { useEffect, useRef, useState } from 'react';
import { micMeterSupported, startMicMeter } from './micMeter';

const BARS = 14;

/** Bars that move with the student's voice. Uses the microphone only while `active`. */
export function MicLevel({ active }: { active: boolean }) {
  return active && micMeterSupported() ? <Meter /> : null;
}

function Meter() {
  const bars = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  // Drawn directly: this runs 60 times a second, too often to render the panel.
  useEffect(() => startMicMeter({
    onLevel: (level) => {
      const el = bars.current;
      if (!el) return;
      el.setAttribute('aria-valuenow', String(Math.round(level * 100)));
      [...el.children].forEach((bar, i) => { (bar as HTMLElement).style.opacity = level * BARS > i ? '1' : '0.2'; });
    },
    onError: setError,
  }), []);

  if (error) return <p className="opacity-75">{error}</p>;
  return (
    <div ref={bars} role="meter" aria-label="Microphone level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} className="flex items-end gap-[3px] h-3">
      {Array.from({ length: BARS }, (_, i) => (
        <span key={i} className={`flex-1 h-full rounded-sm ${i < BARS - 3 ? 'bg-[#16a34a]' : 'bg-[#c84b14]'}`} style={{ opacity: 0.2 }} />
      ))}
    </div>
  );
}
