import { CPU_HZ } from '../../sim/avr';
import { levelBefore, measure, type LogicTrace } from '../../sim/logicCapture';

export const DEFAULT_LOGIC_CHANNELS = ['13', '12', '11', '9', '2'];

/** Line and label colours by channel. Each reads well as text on its theme's background. */
export const TRACE_COLORS = {
  light: ['#b8440f', '#2563eb', '#15803d', '#9333ea', '#a16207', '#0e7490'],
  dark: ['#ff8e5c', '#60a5fa', '#4ade80', '#c084fc', '#facc15', '#22d3ee'],
};

/** How much time the view can show, in milliseconds. */
export const TIMEBASES_MS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
export const DEFAULT_TIMEBASE_MS = 2000;
/** Slower signals scroll: lining up on their edges would make the view jump. */
const MAX_ALIGNED_PERIOD_S = 0.05;

export const cyclesOfMs = (ms: number) => (ms / 1000) * CPU_HZ;

/** The next shorter (-1) or longer (1) timebase, stopping at the ends. */
export function stepTimebase(ms: number, direction: -1 | 1): number {
  const index = TIMEBASES_MS.indexOf(ms) + direction;
  return TIMEBASES_MS[Math.min(TIMEBASES_MS.length - 1, Math.max(0, index))];
}

export const formatTimebase = (ms: number) => (ms >= 1000 ? `${ms / 1000} s` : `${ms} ms`);

/** Format a digital pin's duty cycle (0–1) as a rounded percentage string. */
export function formatDutyPct(duty: number): string {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(duty) ? duty : 0));
  return `${Math.round(clamped * 100)}%`;
}

/** Format a frequency to three significant figures. */
export function formatFrequency(hz: number): string {
  const [value, unit] = hz >= 999.5e3 ? [hz / 1e6, 'MHz'] : hz >= 999.5 ? [hz / 1e3, 'kHz'] : [hz, 'Hz'];
  return `${Number(value.toPrecision(3))} ${unit}`;
}

/** What a channel is doing: "490 Hz · 25%" while it toggles, otherwise its level. */
export function describeTrace(trace: LogicTrace, now: number): string {
  const m = measure(trace, now);
  if (m) return `${formatFrequency(m.hz)} · ${formatDutyPct(m.duty)}`;
  return trace.high ? 'HIGH' : 'LOW';
}

/**
 * The cycle at the right edge of the view. Fast repeating signals are lined up
 * on their latest rising edge, so they hold still from frame to frame.
 */
export function viewEnd(traces: LogicTrace[], now: number, span: number): number {
  for (const trace of traces) {
    const m = measure(trace, now);
    if (m && m.hz >= 1 / MAX_ALIGNED_PERIOD_S && (CPU_HZ / m.hz) * 2 <= span) return m.roseAt;
  }
  return now;
}

/**
 * Square-wave SVG path of a pin between two cycles. Transitions in the same
 * pixel column share one vertical line, so the path's size depends on the
 * width and not on how fast the signal is.
 */
export function buildLogicPath(trace: LogicTrace, from: number, to: number, width: number, height: number): string {
  const start = Math.max(from, trace.since);
  if (start >= to) return '';
  const xOf = (cycle: number) => ((cycle - from) / (to - from)) * width;
  const fmt = (x: number) => String(Number(x.toFixed(1)));
  const yOf = (high: boolean) => (high ? 3 : height - 3);

  // The first transition after `start`, by binary search.
  let i = 0;
  for (let end = trace.count; i < end;) {
    const mid = (i + end) >> 1;
    if (trace.at(mid) <= start) i = mid + 1;
    else end = mid;
  }

  let level = levelBefore(trace, i);
  let d = `M${fmt(xOf(start))} ${yOf(level)}`;
  while (i < trace.count && trace.at(i) < to) {
    const x = xOf(trace.at(i));
    let next = i + 1;
    while (next < trace.count && trace.at(next) < to && Math.floor(xOf(trace.at(next))) === Math.floor(x)) next++;
    d += `H${fmt(x)}V${yOf(!level)}`;
    if ((next - i) % 2 === 0) d += `V${yOf(level)}`;
    else level = !level;
    i = next;
  }
  return `${d}H${fmt(width)}`;
}
