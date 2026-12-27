export interface PinLogicState {
  high: boolean;
  duty: number;
  edges: number;
}

export type LogicSample = Record<string, PinLogicState>;

export const DEFAULT_LOGIC_CHANNELS = ['13', '12', '11', '9', '2'];
export const ALL_LOGIC_CHANNELS = Array.from({ length: 14 }, (_, i) => String(i));
export const MAX_LOGIC_SAMPLES = 120;

/** Append a digital pin snapshot while keeping the ring buffer bounded. */
export function appendLogicSample(
  samples: LogicSample[],
  pins: Record<string, PinLogicState>,
  maxSamples = MAX_LOGIC_SAMPLES
): LogicSample[] {
  if (!pins || Object.keys(pins).length === 0) return samples;
  const next = [...samples, pins];
  const cap = Math.max(1, maxSamples);
  return next.length > cap ? next.slice(-cap) : next;
}

/** Format a digital pin's duty cycle (0–1) as a rounded percentage string. */
export function formatDutyPct(duty: number): string {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(duty) ? duty : 0));
  return `${Math.round(clamped * 100)}%`;
}

/** Build crisp stepped square-wave SVG polyline coordinates for a boolean series. */
export function buildStepWavePoints(values: boolean[], width: number, height: number): string {
  if (values.length === 0) return '';
  const padY = 3;
  const highY = padY;
  const lowY = Math.max(padY + 2, height - padY);
  const yOf = (h: boolean) => (h ? highY : lowY);
  if (values.length === 1) {
    const y = yOf(values[0]);
    return `0,${y} ${width},${y}`;
  }

  const stepX = width / (values.length - 1);
  const pts: string[] = [];
  let prev = values[0];
  pts.push(`0,${yOf(prev)}`);
  for (let i = 1; i < values.length; i++) {
    const cur = values[i];
    const x = i * stepX;
    if (cur !== prev) {
      pts.push(`${x.toFixed(1)},${yOf(prev)}`);
      pts.push(`${x.toFixed(1)},${yOf(cur)}`);
      prev = cur;
    } else {
      pts.push(`${x.toFixed(1)},${yOf(cur)}`);
    }
  }
  return pts.join(' ');
}
