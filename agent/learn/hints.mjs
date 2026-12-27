/**
 * Hints for Learn, one step at a time: a question, then where to look, then the
 * principle, then the answer. Each hint is about what is wrong right now, and
 * the first one gives away more when a student keeps meeting the same problem.
 *
 * Works without the AI. With it, Pico rewords the same hint at the same level;
 * HINT_LEVELS in agent/server/prompt.mjs describes the ladder to the model.
 */

export const ASK = 1;
export const POINT = 2;
export const EXPLAIN = 3;
export const SAY = 4;

/** What each level is called on the page. */
export const LEVEL_NAMES = { [ASK]: "Think", [POINT]: "Look here", [EXPLAIN]: "Why", [SAY]: "Answer" };

const part = (d) => d.partId || "that part";

/** Wiring problems: ask, point, explain. The checker's own message and fix are the answer. */
export const WIRING = {
  SUPPLY_SHORT: [
    () => "Put your finger on the supply pin and follow the wires. Does the current pass through a part that uses it before it reaches the other end?",
    (d) => `Trace every wire that touches ${d.pin === "A" || /^[RGB]$/.test(d.pin) ? `the legs of ${part(d)}` : `the ${d.pin} pin or its breadboard rail`}.`,
    () => "Two points joined by plain wire are the same point electrically. If they should be at different voltages, the current between them is limited by almost nothing.",
  ],
  ESP32_OVERVOLTAGE: [
    () => "What is the highest voltage an ESP32 pin can take, and what voltage does the part you wired to it send?",
    (d) => `Look at the wire that ends at ESP32 pin ${d.pin}, and at what powers the part on its other end.`,
    () => "ESP32 pins work at 3.3 V. Two resistors in series divide a higher voltage in proportion to their resistance, and the point between them carries the lower voltage.",
  ],
  OUTPUT_CONFLICT: [
    (d) => `What happens if pin ${d.pin} tries to be HIGH while the thing it is wired to holds LOW?`,
    (d) => `Follow the wire from pin ${d.pin}. What is the first thing it meets?`,
    () => "An output pin drives its wire to 5 V or 0 V. Joined straight to another output or to a supply, the two fight and a large current flows. There has to be a load between them.",
  ],
  RESISTOR_BYPASSED: [
    (d) => `If you were the current, would you have to go through ${part(d)}, or is there an easier way round?`,
    (d) => `Look at which breadboard columns the two legs of ${part(d)} sit in.`,
    () => "The five holes of a breadboard column are one strip of metal. Two legs in the same column are already joined, so no current goes through the part.",
  ],
  BUTTON_SAME_SIDE: [
    (d) => `What should change in the circuit when you press ${part(d)}? Does anything change now?`,
    (d) => `Look at which of the four legs of ${part(d)} your wires use.`,
    () => "A pushbutton has two pairs of legs. The legs in a pair are always joined. Pressing the button joins one pair to the other.",
  ],
  REVERSED_LED: [
    (d) => `Current only flows one way through an LED. Which way does it have to go through ${part(d)}, and is that the way yours is facing?`,
    (d) => `Compare the two legs of ${part(d)}. Which one is nearer the signal, and which one is nearer GND?`,
    () => "An LED conducts only from its anode (+, the long leg) to its cathode (−, the short leg). The other way round it blocks the current.",
  ],
  MISSING_GROUND: [
    (d) => `Current has to get back to where it started. After it leaves ${part(d)}, where does it go?`,
    (d) => `Look at the ${d.pin} pin of ${part(d)}. What is it joined to?`,
    () => "Current flows only in a complete loop: from the supply, through the parts, and back to GND. A gap anywhere stops all of it.",
  ],
  WRONG_PIN: [
    (d) => `Which board pin should ${/^(uno|esp)/.test(part(d)) ? "this wire" : part(d)} be connected to, and can that pin do the job you need?`,
    (d) => `Compare the wire at ${part(d)}:${d.pin} with the pin plan for this lesson.`,
    () => "Board pins have different jobs. Some supply power, some switch on and off, only the A pins of an Uno measure a voltage, and some ESP32 pins can only read.",
  ],
  LED_NO_RESISTOR: [
    (d) => `What decides how much current flows through ${part(d)} once it is lit?`,
    (d) => `Follow the path from the board pin to ${part(d)}:${d.pin}. Which parts does the current pass through?`,
    () => "A lit LED has a nearly fixed voltage and does very little to limit its own current. A resistor in series takes up the rest of the voltage and sets the current.",
  ],
  OVERCURRENT: [
    () => "How much current should one board pin supply, and how much do you get from I = V / R with your resistor?",
    () => "Check the value of the resistor in series with the LED.",
    () => "The resistor sets the current: subtract the LED's voltage from the supply, then divide by the resistance. Less resistance means more current, and an Uno pin should stay under 20 mA.",
  ],
  SHARED_LED_RESISTOR: [
    () => "If one of the LEDs turns on at a slightly lower voltage than the others, which one gets most of the current?",
    (d) => `Look at what comes after ${part(d)}. How many LEDs hang on it?`,
    () => "Parallel LEDs share a voltage, not a current. The one that turns on first takes most of it, so each branch needs its own resistor.",
  ],
};

/** The checker's own ladder has no words for a new code, so say something true about any of them. */
const ANY_WIRING = [
  () => "Compare your circuit with the pin plan, one wire at a time. Where do they first differ?",
  (d) => `Look at the wires around ${part(d)}${d.pin ? `:${d.pin}` : ""}.`,
  () => "Follow the loop: from the supply pin, through each part, and back to GND. Every part on the way must be connected at both ends.",
];

const COMPILE = [
  [/expected .*;/, "The compiler reads a statement until it finds a semicolon. If one is missing it carries on into the next line, so it often complains one line late."],
  [/not declared|undeclared/, "The compiler only knows names that were declared above the line that uses them, spelled exactly the same, capitals included."],
  [/end of input|before '}'|expected '}'/, "Braces come in pairs. Count each { and its }: one that is missing makes the compiler lose track of where a function ends."],
  [/too (?:few|many) arguments/, "A function expects a fixed number of values between its brackets, separated by commas, in a fixed order."],
  [/No such file/, "#include needs the exact name of an installed library, capitals included."],
];
const compilePrinciple = (message) =>
  COMPILE.find(([pattern]) => pattern.test(message))?.[1]
  ?? "Read the message from the left: it names what the compiler found, or what it expected to find. The mistake is at that spot or just before it.";

const firstSentence = (text) => /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;

/**
 * What the student is stuck on, worked out from the state of the lesson.
 * @returns {{ key: string, skill: string | null, about: string, ladder: string[] } | null} null when hints are locked.
 */
export function findProblem({ lesson, step, wiring, diagnostics = [], quizChoice = null, calcResult = null, ran = false, passed = false }) {
  if (step === "challenge") return null;

  if (step === "theory" && quizChoice !== null && lesson.checkQuestion && quizChoice !== lesson.checkQuestion.correctIndex) {
    const { prompt, choices, explanation } = lesson.checkQuestion;
    return {
      key: "theory", skill: "theory", about: `Chose "${choices[quizChoice]}" for "${prompt}"`,
      ladder: [
        `What would have to be true for "${choices[quizChoice]}" to be right? Does that match what you read above?`,
        `Read the core concept again, looking only for what it says about this: ${prompt}`,
        lesson.theory?.summary || lesson.leftPane.hints[2],
        explanation,
      ],
    };
  }

  if (step === "calculate" && calcResult === false && lesson.calculate) {
    const { question, working } = lesson.calculate;
    return {
      key: "calculate", skill: "calculation", about: `Got the prediction wrong: ${question}`,
      ladder: [
        "Which numbers does the question give you, and which of them have you used so far?",
        `Write down the formula first: ${lesson.theory?.formula || "see the Theory step"}. Then check the units of each number you put in.`,
        firstSentence(working || lesson.leftPane.hints[2]),
        working || lesson.leftPane.hints[3],
      ],
    };
  }

  if (step === "build" || step === "fixFault" || step === "measure") {
    const error = diagnostics.find((d) => d.line);
    // The wiring comes first: a lab won't compile the sketch until it is right.
    const fault = wiring && !wiring.ok ? wiring.diagnostics?.[0] : null;
    if (fault) {
      const steps = WIRING[fault.code] ?? ANY_WIRING;
      return {
        key: `wiring:${fault.code}`, skill: `wiring:${fault.code}`, about: `Wiring checker: ${fault.message}`,
        ladder: [...steps.map((say) => say(fault)), `${fault.message} ${fault.fix}`],
      };
    }
    if (error) {
      return {
        key: "compile", skill: "compile", about: `Compiler, line ${error.line}: ${error.message}`,
        ladder: [
          "What is the last statement in your code that you are sure is right? The compiler got at least that far.",
          `Look at line ${error.line}${error.line > 1 ? `, and at the end of line ${error.line - 1}` : ""}.`,
          compilePrinciple(error.message),
          `Line ${error.line}: ${error.plainExplanation || error.message}`,
        ],
      };
    }
    const timing = lesson.checkerRules?.behaviour;
    if (step === "build" && ran && !passed && timing?.type === "blink") {
      return {
        key: "behaviour", skill: "behaviour", about: `Runs, but pin ${timing.pin} doesn't blink ${timing.onMs} ms on and ${timing.offMs} ms off`,
        ladder: [
          `Watch the LED and count. How long is it on, how long is it off, and what does the lesson ask for?`,
          `Look at the digitalWrite() and delay() lines for pin ${timing.pin} in loop(). Read them aloud in order.`,
          "delay() holds everything still, so the pin keeps its last value for that long. Each state you want to see needs its own delay() after it.",
          `Pin ${timing.pin} should be HIGH for ${timing.onMs} ms, then LOW for ${timing.offMs} ms, over and over.`,
        ],
      };
    }
  }

  return { key: `lesson:${step}`, skill: null, about: lesson.leftPane.hints[0], ladder: lesson.leftPane.hints };
}

/** Meeting the same problem again and again means a question alone isn't helping. */
export function startLevel(misses) {
  if (misses >= 5) return EXPLAIN;
  return misses >= 3 ? POINT : ASK;
}

/**
 * The next hint for a problem.
 * @param {NonNullable<ReturnType<typeof findProblem>>} problem
 * @param {{ given?: number, misses?: number, step?: string }} context
 *   `given` is the highest level already shown for this problem; `misses` is how often it has come up.
 */
export function nextHint(problem, { given = 0, misses = 0, step = "" } = {}) {
  // Finding the fault is the whole point of that step, so its answer is never given.
  const max = Math.min(problem.ladder.length, step === "fixFault" ? EXPLAIN : SAY);
  const level = Math.min(max, given > 0 ? given + 1 : startLevel(misses));
  return { key: problem.key, level, text: problem.ladder[level - 1], about: problem.about, last: level === max };
}
