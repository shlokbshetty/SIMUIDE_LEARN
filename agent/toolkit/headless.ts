/**
 * Runs a circuit and sketch away from the canvas, as fast as the computer can,
 * so Pico can test an idea without disturbing what the student is looking at.
 */
import type { Part, PinRef, Wire } from '@/project/types';
import { FRAME_CYCLES, SimEngine, type Diagnostic, type SimView } from '@/sim/engine';
import { isLed, UNO_DIGITAL } from '@/sim/parts';

const FRAMES_PER_SECOND = 60;
const MAX_SECONDS = 10;
const LIT = 0.02;
/** How long to hold the page's thread before letting it draw. */
const SLICE_MS = 30;
const MAX_SERIAL_CHARS = 1500;
/** Longest a run may take in real time. A slow computer gets a shorter run, not a longer wait. */
const MAX_WAIT_MS = 25_000;

export interface HeadlessInput {
  partId: string;
  value: number;
  channel?: string;
  /** Simulated seconds from the start. */
  at?: number;
}

export interface LedReport {
  label: string;
  /** Brightest it got, 0–1. */
  peak: number;
  /** Times it went from off to on. */
  flashes: number;
  /** Share of the run it was lit, 0–1. */
  onFraction: number;
}

/** Two meter probes. Without a black one the reading is against GND. */
export interface Probe {
  red: PinRef;
  black?: PinRef | null;
}

export interface VoltageReport {
  min: number;
  max: number;
  average: number;
  floating: boolean;
}

export interface PinStateReport {
  edges: number;
  highFraction: number;
  lastHigh: boolean;
}

export interface RunReport {
  /** Simulated time. */
  seconds: number;
  /** The computer was too slow to finish, so "it never happened" can't be concluded. */
  cutShort: boolean;
  leds: LedReport[];
  /** Order in which LEDs transitioned from OFF to ON during the run (capped at 40). */
  ledSequence: string[];
  /** Digital pin activity over the run, keyed by pin number ("0"–"13"). */
  pinStates: Record<string, PinStateReport>;
  servos: Record<string, { min: number; max: number }>;
  buzzers: Record<string, number>;
  displays: Record<string, string>;
  serial: string;
  problems: Diagnostic[];
  /** One per requested probe; null for a pin that doesn't exist. */
  probes: (VoltageReport | null)[];
}

export interface HeadlessOptions {
  parts: Part[];
  wires: Wire[];
  /** The compiled sketch, or null to look at the wiring alone. */
  hex: string | null;
  seconds?: number;
  inputs?: HeadlessInput[];
  probes?: Probe[];
  signal?: AbortSignal;
  maxWaitMs?: number;
  /** Asked when the time is up: true carries on to the longest run allowed. */
  needsLonger?: (soFar: RunReport) => boolean;
  /** Called at the end of the run, to look around inside the engine. */
  atEnd?: (engine: SimEngine) => void;
}

/** Keeps the lowest, highest and average of a voltage over time. */
export class VoltageMeter {
  private readings: number[] = [];
  private floating = 0;

  sample(engine: SimEngine, { red, black }: Probe): void {
    const r = engine.probeNetVoltage(red.partId, red.pin);
    const b = black ? engine.probeNetVoltage(black.partId, black.pin) : { voltage: 0, floating: false };
    if (!r || !b) return;
    this.readings.push(r.voltage - b.voltage);
    if (r.floating || b.floating) this.floating++;
  }

  report(): VoltageReport | null {
    const n = this.readings.length;
    if (n === 0) return null;
    return {
      min: Math.min(...this.readings),
      max: Math.max(...this.readings),
      average: this.readings.reduce((a, b) => a + b, 0) / n,
      floating: this.floating > n / 2,
    };
  }
}

class LedMeter {
  peak = 0;
  flashes = 0;
  private litFrames = 0;
  private frames = 0;
  private wasLit = false;

  add(brightness: number): void {
    const lit = brightness > LIT;
    this.peak = Math.max(this.peak, brightness);
    this.frames++;
    if (lit) this.litFrames++;
    if (lit && !this.wasLit) this.flashes++;
    this.wasLit = lit;
  }

  report(label: string): LedReport {
    return { label, peak: this.peak, flashes: this.flashes, onFraction: this.frames ? this.litFrames / this.frames : 0 };
  }
}

const lcdText = (chars: ArrayLike<number>) =>
  Array.from(chars, (c) => (c >= 32 && c < 127 ? String.fromCharCode(c) : ' ')).join('').trimEnd();

/** Simulate for a while and say what happened. Rejects if aborted. */
export async function runHeadless({ parts, wires, hex, seconds = 3, inputs = [], probes = [], signal, maxWaitMs = MAX_WAIT_MS, needsLonger, atEnd }: HeadlessOptions): Promise<RunReport> {
  let duration = Math.min(MAX_SECONDS, Math.max(0.1, seconds));
  const engine = new SimEngine(parts, wires, hex);
  let serial = '';
  engine.onSerial = (c) => { if (serial.length < MAX_SERIAL_CHARS) serial += c; };

  const leds = new Map<string, LedMeter>();
  const ledWasLit = new Map<string, boolean>();
  const ledSequence: string[] = [];
  const pinHighFrames = new Map<string, number>();
  let totalFrames = 0;
  const lit = (label: string, brightness: number) => {
    if (!leds.has(label)) leds.set(label, new LedMeter());
    leds.get(label)!.add(brightness);
    const isOn = brightness > LIT;
    const prev = ledWasLit.get(label) ?? false;
    if (isOn && !prev && ledSequence.length < 40) ledSequence.push(label);
    ledWasLit.set(label, isOn);
  };
  const servos: RunReport['servos'] = {};
  const buzzers: RunReport['buzzers'] = {};
  const meters = probes.map(() => new VoltageMeter());
  const waiting = [...inputs].sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
  let view: SimView | null = null;

  const report = (): RunReport => {
    const displays: RunReport['displays'] = {};
    for (const part of parts) {
      const lcd = view?.lcds[part.id];
      if (lcd) displays[part.label] = lcdText(lcd.characters) || '(blank)';
      const oled = view?.oleds[part.id];
      if (oled) displays[part.label] = `${oled.pixels.reduce((n: number, p) => n + (p ? 1 : 0), 0)} pixels lit`;
      const pixels = view?.pixels[part.id];
      if (pixels) displays[part.label] = `${pixels.filter((rgb) => rgb > 0).length} of ${pixels.length} pixels lit`;
    }
    const pinStates: Record<string, PinStateReport> = {};
    for (const pin of UNO_DIGITAL) {
      const tr = engine.logic.trace(pin);
      const hf = pinHighFrames.get(pin) ?? 0;
      pinStates[pin] = {
        edges: tr?.count ?? 0,
        highFraction: totalFrames ? Math.round((hf / totalFrames) * 100) / 100 : 0,
        lastHigh: Boolean(tr?.high),
      };
    }
    return {
      seconds: duration, cutShort,
      leds: [...leds].map(([label, meter]) => meter.report(label)),
      ledSequence,
      pinStates,
      servos, buzzers, displays, serial,
      problems: engine.diagnostics,
      probes: meters.map((m) => m.report()),
    };
  };

  let cutShort = false;
  const deadline = performance.now() + maxWaitMs;
  let sliceStart = performance.now();
  for (let frame = 0; ; frame++) {
    if (frame >= duration * FRAMES_PER_SECOND) {
      if (duration >= MAX_SECONDS || !needsLonger?.(report())) break;
      duration = MAX_SECONDS;
    }
    while (waiting.length > 0 && (waiting[0].at ?? 0) <= frame / FRAMES_PER_SECOND) {
      const { partId, value, channel } = waiting.shift()!;
      engine.setInput(partId, value, channel);
    }
    view = engine.step(FRAME_CYCLES);
    for (const part of parts) {
      if (isLed(part.type)) lit(part.label, view.leds[part.id] ?? 0);
      for (const [segment, b] of Object.entries(view.segments[part.id] ?? {})) lit(`${part.label}:${segment}`, b);
      const angle = view.servos[part.id];
      if (angle !== undefined) {
        const seen = (servos[part.label] ??= { min: angle, max: angle });
        seen.min = Math.min(seen.min, angle);
        seen.max = Math.max(seen.max, angle);
      }
      const hz = view.buzzers[part.id];
      if (hz !== undefined) buzzers[part.label] = Math.max(buzzers[part.label] ?? 0, hz);
    }
    totalFrames++;
    for (const pin of UNO_DIGITAL) {
      if (engine.logic.trace(pin)?.high) {
        pinHighFrames.set(pin, (pinHighFrames.get(pin) ?? 0) + 1);
      }
    }
    probes.forEach((probe, i) => meters[i].sample(engine, probe));
    if (performance.now() - sliceStart > SLICE_MS) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      signal?.throwIfAborted();
      sliceStart = performance.now();
      if (sliceStart > deadline) {
        cutShort = true;
        duration = Math.round(((frame + 1) / FRAMES_PER_SECOND) * 10) / 10;
        break;
      }
    }
  }

  atEnd?.(engine);
  return report();
}

const at = (part: Part, value: number, channel?: string): HeadlessInput => ({ partId: part.id, value, channel, at: 1.5 });

/** Press the buttons, turn the knobs and close the switches half-way through, to see what they do. */
export function exerciseInputs(parts: Part[]): HeadlessInput[] {
  return parts.flatMap((p) => {
    switch (p.type) {
      case 'pushbutton': return [at(p, 1), { ...at(p, 0), at: 2.2 }];
      case 'potentiometer': return [{ ...at(p, 0.5), at: 0 }, at(p, 1)];
      case 'slide-switch': return [at(p, 1)];
      case 'dip-switch-8': return [at(p, 255)];
      case 'analog-joystick': return [at(p, 1, 'x'), at(p, 1, 'y'), at(p, 1, 'sel')];
      case 'pir': return [at(p, 1, 'motion')];
      default: return [];
    }
  });
}
