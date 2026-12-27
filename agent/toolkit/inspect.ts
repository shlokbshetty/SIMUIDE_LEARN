/**
 * Looks inside a circuit: finds the pins a question is about, traces what they
 * connect to, and explains why a part is or isn't working. No AI involved, so
 * these answers also work offline.
 */
import type { Part, PinRef } from '@/project/types';
import type { SimEngine } from '@/sim/engine';
import { ledColor, isLed, PART_DEFS, POWER_PINS, UNO_IO } from '@/sim/parts';
import { normalizePinName } from './circuit';

export interface Circuit {
  parts: Part[];
}

const volts = (v: number) => `${v.toFixed(2)} V`;
const labelOf = (parts: Part[], id: string) => parts.find((p) => p.id === id)?.label ?? id;
const unoOf = (parts: Part[]) => parts.find((p) => p.type === 'arduino-uno');

/** "partId:pin" as the student sees it, e.g. "D1:A". */
function pinName(parts: Part[], key: string): string {
  const split = key.indexOf(':');
  return `${labelOf(parts, key.slice(0, split))}:${key.slice(split + 1)}`;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Words students use for a kind of part. */
const PART_WORDS: [RegExp, (p: Part) => boolean][] = [
  [/\bleds?\b|\blights?\b/, (p) => isLed(p.type) || p.type === 'rgb-led'],
  [/\bbuttons?\b/, (p) => p.type === 'pushbutton'],
  [/\bservo\b|\bmotor\b/, (p) => p.type === 'servo'],
  [/\bbuzzer\b|\bspeaker\b/, (p) => p.type === 'buzzer'],
  [/\bpot(?:entiometer)?\b|\bknob\b/, (p) => p.type === 'potentiometer'],
  [/\blcd\b/, (p) => p.type.startsWith('lcd')],
  [/\boled\b/, (p) => p.type === 'ssd1306'],
  [/\brelay\b/, (p) => p.type === 'relay'],
  [/\bsensor\b/, (p) => p.type.endsWith('-sensor') || ['dht22', 'hcsr04', 'pir', 'mpu6050'].includes(p.type)],
];

/** The parts a question names, by label ("D1") or in words ("the green LED"). */
export function findParts(question: string, { parts }: Circuit): Part[] {
  const q = question.toLowerCase();
  const byLabel = parts.filter((p) => new RegExp(`\\b${escapeRe(p.label.toLowerCase())}\\b`).test(q));
  if (byLabel.length > 0) return byLabel;
  const matches = PART_WORDS.filter(([word]) => word.test(q)).flatMap(([, is]) => parts.filter(is));
  const colored = matches.filter((p) => isLed(p.type) && new RegExp(`\\b${escapeRe(ledColor(p).toLowerCase())}\\b`).test(q));
  return colored.length > 0 ? colored : matches;
}

/** One pin from text such as "D1:A", "U1:13", "D13" or "A0". */
export function parsePin(raw: string, { parts }: Circuit): PinRef | null {
  const text = raw.trim();
  const split = text.search(/[:.\s]/);
  const head = split > 0 ? text.slice(0, split) : text;
  const part = parts.find((p) => p.id === head || p.label.toLowerCase() === head.toLowerCase());
  if (part && split > 0) {
    const pin = normalizePinName(part.type, text.slice(split + 1).replace(/^pin\s*/i, ''));
    return PART_DEFS.get(part.type)?.pins.includes(pin) ? { partId: part.id, pin } : null;
  }
  const uno = unoOf(parts);
  // "D1" alone means the LED when there is one, not digital pin 1.
  if (part || !uno) return null;
  const pin = normalizePinName('arduino-uno', text.replace(/^pin\s*/i, ''));
  return PART_DEFS.get('arduino-uno')!.pins.includes(pin) ? { partId: uno.id, pin } : null;
}

/** Every pin a question mentions. */
export function findPins(question: string, circuit: Circuit): PinRef[] {
  const labels = circuit.parts.map((p) => escapeRe(p.label)).join('|') || '(?!)';
  const re = new RegExp(
    `\\b(?:${labels})(?::|\\s+(?:pin\\s*)?)(?:anode|cathode|[A-Za-z0-9.+-]+)|\\bpin\\s*[AD]?\\d{1,2}\\b|\\b[AD]\\d{1,2}\\b|\\b(?:5v|3\\.3v|gnd)\\b`, 'gi');
  const found = new Map<string, PinRef>();
  for (const [text] of question.matchAll(re)) {
    // "D1 off" isn't a pin, but "D1" inside it could be one.
    const ref = parsePin(text, circuit) ?? parsePin(text.split(/[:\s]/)[0], circuit);
    if (ref) found.set(`${ref.partId}:${ref.pin}`, ref);
  }
  return [...found.values()];
}

/** Pins of other parts on the same net. Breadboard holes only join things, so they don't count. */
function joinedPins(engine: SimEngine, parts: Part[], partId: string, pin: string): string[] {
  const breadboards = new Set(parts.filter((p) => p.type.startsWith('breadboard')).map((p) => p.id));
  return engine.connectedPins(partId, pin).filter((key) => {
    const id = key.slice(0, key.indexOf(':'));
    return id !== partId && !breadboards.has(id);
  });
}

/** What a pin is joined to, in the student's names. */
export const tracePin = (engine: SimEngine, parts: Part[], ref: PinRef): string[] =>
  joinedPins(engine, parts, ref.partId, ref.pin).map((key) => pinName(parts, key));

type Reading = { voltage: number; floating: boolean };
const read = (engine: SimEngine, partId: string, pin: string): Reading =>
  engine.probeNetVoltage(partId, pin) ?? { voltage: 0, floating: true };

/** Uno pins that reach a part's pin directly or through resistors. */
export function unoPinsBehind(engine: SimEngine, parts: Part[], start: PinRef): string[] {
  const uno = unoOf(parts);
  if (!uno) return [];
  const seen = new Set<string>();
  const queue = [`${start.partId}:${start.pin}`];
  const found = new Set<string>();
  while (queue.length > 0) {
    const key = queue.shift()!;
    if (seen.has(key)) continue;
    seen.add(key);
    const split = key.indexOf(':');
    const [id, pin] = [key.slice(0, split), key.slice(split + 1)];
    if (id === uno.id) { found.add(pin); continue; }
    queue.push(...engine.connectedPins(id, pin));
    if (parts.find((p) => p.id === id)?.type === 'resistor') queue.push(`${id}:${pin === '1' ? '2' : '1'}`);
  }
  return [...found];
}

const MODES = { high: 'OUTPUT and HIGH', low: 'OUTPUT and LOW', input: 'an INPUT', pullup: 'an INPUT_PULLUP' } as const;

/** What is driving a pin, in words: "pin 13, which is OUTPUT and LOW". */
function driverOf(engine: SimEngine, parts: Part[], ref: PinRef): { pin: string; mode: keyof typeof MODES } | null {
  const pin = unoPinsBehind(engine, parts, ref).find((p) => UNO_IO.includes(p));
  return pin ? { pin, mode: engine.pinMode(pin) } : null;
}

function explainLed(engine: SimEngine, parts: Part[], led: Part, hasSketch: boolean): string {
  const a = read(engine, led.id, 'A');
  const c = read(engine, led.id, 'C');
  const across = a.voltage - c.voltage;
  const wired = (pin: string) => joinedPins(engine, parts, led.id, pin).length > 0;
  if (!wired('A') || !wired('C')) {
    const loose = [!wired('A') && 'anode (A)', !wired('C') && 'cathode (C)'].filter(Boolean).join(' and ');
    return `${led.label}'s ${loose} isn't connected to anything, so no current can flow.`;
  }
  const facts = `${led.label}'s anode reads ${a.floating ? 'floating' : volts(a.voltage)} and its cathode ${c.floating ? 'floating' : volts(c.voltage)}.`;
  if (!a.floating && !c.floating && across < -1) return `${facts} It is the wrong way round: swap its two legs, because current only flows from anode to cathode.`;
  if (!a.floating && !c.floating && across > 1.5) return `${facts} That is enough across it, so it is lit now.`;
  if (c.floating && !a.floating) return `${facts} The cathode has no path to GND. Trace the wire from its short leg.`;

  const driver = driverOf(engine, parts, { partId: led.id, pin: 'A' });
  if (!driver) return `${facts} Nothing is supplying the anode: no Uno pin or 5V reaches it, directly or through a resistor.`;
  if (!hasSketch) return `${facts} It is wired to pin ${driver.pin}, so the sketch decides whether it lights.`;
  if (driver.mode === 'input' || driver.mode === 'pullup') {
    return `${facts} It is wired to pin ${driver.pin}, but the sketch leaves that pin as ${MODES[driver.mode]}. Add pinMode(${driver.pin}, OUTPUT) in setup(), and check the pin number in your code.`;
  }
  if (driver.mode === 'low') return `${facts} It is wired to pin ${driver.pin}, which is ${MODES.low} right now. The LED lights when the sketch sets that pin HIGH.`;
  return `${facts} Pin ${driver.pin} is HIGH, but the LED isn't getting its voltage. Check the resistor value and the wires between them.`;
}

function explainPower(engine: SimEngine, parts: Part[], part: Part): string | null {
  const need = POWER_PINS[part.type] ?? (part.type === 'servo' ? { vcc: ['V+'], gnd: 'GND', volts: 4.5 } : null);
  if (!need) return null;
  // An unwired pin can still show a voltage that leaks through the part itself, so check the wires first.
  const wired = (pin: string) => joinedPins(engine, parts, part.id, pin).length > 0;
  const gnd = read(engine, part.id, need.gnd);
  if (gnd.floating || !wired(need.gnd)) return `${part.label} isn't powered: its ${need.gnd} pin has no path to GND.`;
  const best = need.vcc.map((pin) => ({ pin, ...read(engine, part.id, pin) })).sort((x, y) => Number(x.floating) - Number(y.floating) || y.voltage - x.voltage)[0];
  if (best.floating || !need.vcc.some(wired)) return `${part.label} isn't powered: its ${best.pin} pin isn't connected to a supply.`;
  const supply = best.voltage - gnd.voltage;
  if (supply < need.volts) return `${part.label} has only ${volts(supply)} between ${best.pin} and ${need.gnd}. It needs at least ${need.volts} V.`;
  return `${part.label} is powered with ${volts(supply)}.`;
}

/** Why a part is behaving as it is, from its readings now. */
export function explainPart(engine: SimEngine, circuit: Circuit, part: Part, hasSketch: boolean): string {
  const { parts } = circuit;
  if (isLed(part.type)) return explainLed(engine, parts, part, hasSketch);
  const pins = (PART_DEFS.get(part.type)?.pins ?? []).filter((pin) => joinedPins(engine, parts, part.id, pin).length > 0);
  if (part.type !== 'arduino-uno' && pins.length === 0) return `${part.label} isn't connected to anything.`;
  const power = explainPower(engine, parts, part);
  const signals = pins
    .filter((pin) => part.type !== 'arduino-uno' || UNO_IO.includes(pin))
    .filter((pin) => !POWER_PINS[part.type] || (pin !== POWER_PINS[part.type].gnd && !POWER_PINS[part.type].vcc.includes(pin)))
    .slice(0, 10)
    .map((pin) => {
      const r = read(engine, part.id, pin);
      const driver = part.type === 'arduino-uno' ? { pin, mode: engine.pinMode(pin) } : driverOf(engine, parts, { partId: part.id, pin });
      const mode = driver && hasSketch ? ` (${part.type === 'arduino-uno' ? '' : `Uno pin ${driver.pin}, `}${MODES[driver.mode]})` : '';
      return `${pin} ${r.floating ? 'is floating' : `reads ${volts(r.voltage)}`}${mode}`;
    });
  return [power, signals.length > 0 ? `${part.label}: ${signals.join('; ')}.` : null].filter(Boolean).join(' ');
}

/** The circuit's state right now, small enough to send with every question. */
export function liveSummary(engine: SimEngine, { parts }: Circuit): Record<string, unknown> {
  const uno = unoOf(parts);
  const used = uno ? UNO_IO.filter((pin) => joinedPins(engine, parts, uno.id, pin).length > 0) : [];
  return {
    running: true,
    pins: Object.fromEntries(used.map((pin) => {
      const r = read(engine, uno!.id, pin);
      return [pin, `${engine.pinMode(pin)}, ${r.floating ? 'floating' : volts(r.voltage)}`];
    })),
  };
}
