import { CPU_HZ } from './avr';
import { UNO_DIGITAL } from './parts';

/** Transitions kept per pin: about 4 s of 490 Hz PWM. */
export const MAX_TRANSITIONS = 4096;
const MEASURE_WINDOW_CYCLES = CPU_HZ * 0.05;
/** A signal counts as stopped after this many of its own periods without a rising edge. */
const STOPPED_AFTER_PERIODS = 2;

/** One pin's recorded history. Its level flips at each transition. */
export interface LogicTrace {
  /** Number of transitions kept. */
  readonly count: number;
  /** CPU cycle of a kept transition, 0 being the oldest. */
  at(index: number): number;
  /** Level after the last transition. */
  readonly high: boolean;
  /** Nothing is known about the pin before this cycle. */
  readonly since: number;
}

/** Level just before a transition, or the current level when `index` is `count`. */
export function levelBefore(trace: LogicTrace, index: number): boolean {
  return (trace.count - index) % 2 === 0 ? trace.high : !trace.high;
}

class PinHistory implements LogicTrace {
  count = 0;
  high = false;
  since = 0;
  private start = 0;

  constructor(private readonly cycles: Float64Array) {}

  at(index: number): number {
    return this.cycles[(this.start + index) % this.cycles.length];
  }

  record(high: boolean, cycle: number): void {
    if (high === this.high) return;
    this.high = high;
    if (this.count === this.cycles.length) {
      this.since = this.at(0);
      this.start = (this.start + 1) % this.cycles.length;
      this.count--;
    }
    this.cycles[(this.start + this.count) % this.cycles.length] = cycle;
    this.count++;
  }

  clear(cycle: number): void {
    this.count = 0;
    this.since = cycle;
  }

  copy(): PinHistory {
    const out = new PinHistory(this.cycles.slice());
    out.count = this.count;
    out.high = this.high;
    out.since = this.since;
    out.start = this.start;
    return out;
  }
}

/** Records when the Uno's digital pins change level, in a fixed amount of memory. */
export class LogicCapture {
  /** CPU cycle the recording has reached. */
  now = 0;
  private pins: Map<string, PinHistory>;

  constructor(maxTransitions = MAX_TRANSITIONS) {
    this.pins = new Map(UNO_DIGITAL.map((pin) => [pin, new PinHistory(new Float64Array(maxTransitions))]));
  }

  /** Pins that aren't digital pins are ignored. */
  record(pin: string, high: boolean, cycle: number): void {
    this.pins.get(pin)?.record(high, cycle);
  }

  advance(cycle: number): void {
    this.now = cycle;
  }

  /** Forget the history but keep each pin's present level. */
  clear(): void {
    for (const pin of this.pins.values()) pin.clear(this.now);
  }

  trace(pin: string): LogicTrace | undefined {
    return this.pins.get(pin);
  }

  /** A copy that later recording doesn't change. */
  snapshot(): LogicCapture {
    const out = new LogicCapture(0);
    out.now = this.now;
    out.pins = new Map([...this.pins].map(([pin, history]) => [pin, history.copy()]));
    return out;
  }
}

export interface Measurement {
  hz: number;
  /** Share of each period spent HIGH, 0–1. */
  duty: number;
  /** CPU cycle of the latest rising edge. */
  roseAt: number;
}

/**
 * Frequency and duty cycle over the last 50 ms of complete periods, or over
 * the latest period of a slower signal. Null for a pin that isn't toggling.
 */
export function measure(trace: LogicTrace, now: number): Measurement | null {
  const last = trace.high ? trace.count - 1 : trace.count - 2;
  let first = last - 2;
  if (first < 0) return null;
  const roseAt = trace.at(last);
  if (now - roseAt > STOPPED_AFTER_PERIODS * (roseAt - trace.at(first))) return null;

  while (first >= 2 && roseAt - trace.at(first - 2) <= MEASURE_WINDOW_CYCLES) first -= 2;
  const span = roseAt - trace.at(first);
  if (span <= 0) return null;
  let highCycles = 0;
  for (let i = first; i < last; i += 2) highCycles += trace.at(i + 1) - trace.at(i);
  return { hz: ((last - first) / 2) * (CPU_HZ / span), duty: highCycles / span, roseAt };
}
