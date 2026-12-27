/** Answers that need no AI: explicit readings and diagnostics straight from the simulator. */
import { checkCircuit } from '@/sim/engine';
import { explainError } from '../toolkit/build';
import { inspectPart, measureVoltage, type ToolContext } from '../toolkit';
import { findParts, findPins } from '../toolkit/inspect';

const MAX_ANSWERS = 3;
const MEASURE = /\bvolt(?:s|age|ages)?\b|\bmeasure\b|\bprobe\b|\bread(?:ing)?s?\b/i;
const COMPILE = /\bcompil(?:e|es|er|ing)\b|\berrors?\b|\b(?:doesn'?t|won'?t|not|fail\w*) (?:to )?build(?:ing)?\b/i;
const CHECK_WIRING = /\bcheck(?:ing)?\s+(?:my\s+|the\s+)?wiring\b|\bwiring\s+(?:check|fault|problem|issue)\b/i;
const WHY_BROKEN = /^\s*why\b.*\b(?:off|dark|dead|not\s+work|isn'?t|won'?t|doesn'?t)\b/i;
const BUILD_OR_EDIT = /\b(?:add|create|build|make|wire|connect|remove|delete|replace|change|update|modify|loop|faster|slower|blink|write|generate|refactor|swap|move|turn)\b/i;

export const MODEL_UNAVAILABLE_MESSAGE =
  "Pico's AI model is unavailable right now (no API key configured on the server or backend unreachable). Add GPT_API_KEY / OPENAI_API_KEY or GEMINI_API_KEY to .env and restart the server. Your circuit and code were not changed.";

/** True only for explicit read-only voltage, compile, wiring, or why-off diagnostic questions. */
export function isExplicitOfflineQuery(question: string): boolean {
  const q = String(question || '').trim();
  if (!q) return false;
  if (BUILD_OR_EDIT.test(q) && !CHECK_WIRING.test(q) && !COMPILE.test(q) && !WHY_BROKEN.test(q)) {
    return false;
  }
  return MEASURE.test(q) || COMPILE.test(q) || CHECK_WIRING.test(q) || WHY_BROKEN.test(q);
}

/**
 * Give an honest deterministic answer when explicitly asked for a reading/check/diagnosis,
 * or clearly report that the AI model is unavailable for build/edit/unrelated requests.
 */
export async function answerOffline(question: string, ctx: ToolContext): Promise<string> {
  if (!isExplicitOfflineQuery(question)) {
    return MODEL_UNAVAILABLE_MESSAGE;
  }

  const circuit = ctx.circuit();
  const { parts, wires } = circuit;

  if (MEASURE.test(question)) {
    const pins = findPins(question, circuit);
    if (pins.length === 2 && /\b(?:between|across|relative|against|and)\b/i.test(question)) return measureVoltage(ctx, pins[0], pins[1]);
    if (pins.length > 0) return (await Promise.all(pins.slice(0, MAX_ANSWERS).map((pin) => measureVoltage(ctx, pin)))).join('\n');
  }

  if (COMPILE.test(question)) {
    const built = await ctx.build();
    if (built.unavailable) return `I couldn't build the sketch: ${built.unavailable}`;
    if (built.ok) return 'The sketch builds without errors.';
    return `The sketch doesn't build yet.\n${built.errors.slice(0, MAX_ANSWERS).map(explainError).join('\n')}`;
  }

  const named = findParts(question, circuit).slice(0, MAX_ANSWERS);
  if (named.length > 0 && WHY_BROKEN.test(question)) {
    const answers: string[] = [];
    for (const part of named) answers.push(await inspectPart(ctx, part));
    return answers.join('\n');
  }

  if (parts.length === 0) return 'No parts on canvas yet. Select or drag Arduino Uno, an LED, and a resistor from Components on the left.';
  const problems = checkCircuit(parts, wires);
  if (problems.length > 0) return `Circuit notes (${problems.length}): ${problems.map((p) => p.message).join(' ')}`;
  return `${parts.length} parts and ${wires.length} wires. The wiring check found no faults.`;
}
