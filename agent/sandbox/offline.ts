/** Answers that need no AI: readings and explanations straight from the simulator. */
import { checkCircuit } from '@/sim/engine';
import { explainError } from '../toolkit/build';
import { inspectPart, measureVoltage, type ToolContext } from '../toolkit';
import { findParts, findPins } from '../toolkit/inspect';

const MAX_ANSWERS = 3;
const MEASURE = /\bvolt(?:s|age|ages)?\b|\bmeasure\b|\bprobe\b|\bread(?:ing)?s?\b/i;
const COMPILE = /\bcompil(?:e|es|er|ing)\b|\berrors?\b|\b(?:doesn'?t|won'?t|not|fail\w*) (?:to )?build(?:ing)?\b/i;

const CONNECT = 'Add a Gemini key to have Pico build circuits and write code.';

/** The best answer we can give to a question without the AI. */
export async function answerOffline(question: string, ctx: ToolContext): Promise<string> {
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
  if (named.length > 0) {
    const answers: string[] = [];
    for (const part of named) answers.push(await inspectPart(ctx, part));
    return answers.join('\n');
  }

  if (parts.length === 0) return 'No parts on canvas yet. Select or drag Arduino Uno, an LED, and a resistor from Components on the left.';
  const problems = checkCircuit(parts, wires);
  if (problems.length > 0) return `Circuit notes (${problems.length}): ${problems.map((p) => p.message).join(' ')}`;
  return `${parts.length} parts and ${wires.length} wires. The wiring check found no faults. Ask about one part or pin, such as "why is ${parts.find((p) => p.type !== 'arduino-uno')?.label ?? 'D1'} off?" or "measure the voltage at pin 13". ${CONNECT}`;
}
