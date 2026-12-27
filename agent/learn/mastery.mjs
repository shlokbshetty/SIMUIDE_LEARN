/**
 * How well a student knows each lesson, and what to do next. Everything comes
 * from `practiceByLesson` in the progress store: what went wrong, how often,
 * and how many hints it took.
 */

export const STEPS = ["theory", "calculate", "build", "measure", "explain", "fixFault", "challenge"];
const STEP_NAMES = {
  theory: "the theory question", calculate: "the prediction", build: "the build", measure: "the measurement",
  explain: "your explanation", fixFault: "the fault", challenge: "the challenge",
};

/** Skills a student can struggle with: what to call them, and the lesson that teaches them. */
export const SKILLS = {
  "wiring:SUPPLY_SHORT": { name: "avoiding short circuits", lesson: "m0-l1-breadboard" },
  "wiring:RESISTOR_BYPASSED": { name: "breadboard rows", lesson: "m0-l1-breadboard" },
  "wiring:REVERSED_LED": { name: "LED polarity", lesson: "m0-l2-complete-circuit" },
  "wiring:MISSING_GROUND": { name: "closing the loop to GND", lesson: "m0-l2-complete-circuit" },
  "wiring:LED_NO_RESISTOR": { name: "limiting LED current", lesson: "m0-l3-ohm-series-parallel" },
  "wiring:OVERCURRENT": { name: "choosing a resistor", lesson: "m0-l3-ohm-series-parallel" },
  "wiring:SHARED_LED_RESISTOR": { name: "parallel LEDs", lesson: "m0-l3-ohm-series-parallel" },
  "wiring:WRONG_PIN": { name: "choosing the right pin", lesson: "m1-l1-blink-external-led" },
  "wiring:OUTPUT_CONFLICT": { name: "driving output pins", lesson: "m1-l1-blink-external-led" },
  "wiring:BUTTON_SAME_SIDE": { name: "wiring a button", lesson: "m2-l1-button-pullup" },
  "wiring:ESP32_OVERVOLTAGE": { name: "3.3 V logic levels", lesson: "m8-l2-esp32-voltage-divider" },
  compile: { name: "code syntax", lesson: null },
  behaviour: { name: "timing in code", lesson: "m1-l1-blink-external-led" },
  theory: { name: "the core concept", lesson: null },
  calculation: { name: "calculating before you build", lesson: null },
};

const MASTERED = 80;
/** This many slips on one skill is a pattern, not an accident. */
const STRUGGLING = 3;

/** @returns {{ misses: Record<string, number>, hints: number }} */
export function practiceOf(store, lessonId) {
  const saved = store.practiceByLesson?.[lessonId];
  return { misses: { ...(saved?.misses ?? {}) }, hints: Number(saved?.hints) || 0 };
}

function save(store, lessonId, practice) {
  store.practiceByLesson = { ...(store.practiceByLesson ?? {}), [lessonId]: practice };
}

/** Count something that went wrong. Returns how often it has now happened in this lesson. */
export function recordMiss(store, lessonId, skill) {
  const practice = practiceOf(store, lessonId);
  practice.misses[skill] = (practice.misses[skill] ?? 0) + 1;
  save(store, lessonId, practice);
  return practice.misses[skill];
}

export function recordHint(store, lessonId) {
  const practice = practiceOf(store, lessonId);
  practice.hints += 1;
  save(store, lessonId, practice);
}

/** Two devices' records of the same student. Counts only grow, so the larger one is the later one. */
export function mergePractice(local = {}, remote = {}) {
  const merged = {};
  for (const id of new Set([...Object.keys(remote ?? {}), ...Object.keys(local ?? {})])) {
    const a = practiceOf({ practiceByLesson: local }, id);
    const b = practiceOf({ practiceByLesson: remote }, id);
    const misses = { ...b.misses };
    for (const [skill, n] of Object.entries(a.misses)) misses[skill] = Math.max(n, misses[skill] ?? 0);
    merged[id] = { misses, hints: Math.max(a.hints, b.hints) };
  }
  return merged;
}

const total = (misses) => Object.values(misses).reduce((a, b) => a + b, 0);
const stepsDone = (store, lessonId) => STEPS.filter((s) => (store.stepDoneByLesson?.[lessonId] ?? []).includes(s));

/**
 * 0–100, or null for a lesson that hasn't been started. The steps done count
 * for most of it, and doing them without many slips or hints for the rest.
 */
export function masteryOf(store, lessonId) {
  const done = stepsDone(store, lessonId).length;
  const { misses, hints } = practiceOf(store, lessonId);
  if (done === 0 && total(misses) === 0 && hints === 0) return null;
  const independence = 1 / (1 + 0.12 * total(misses) + 0.12 * hints);
  return Math.round((100 * done / STEPS.length) * (0.5 + 0.5 * independence));
}

/** Skills that keep going wrong across all lessons, worst first. Mastering a skill's lesson clears it. */
export function weakSkills(store) {
  const counts = {};
  for (const id of Object.keys(store.practiceByLesson ?? {})) {
    for (const [skill, n] of Object.entries(practiceOf(store, id).misses)) counts[skill] = (counts[skill] ?? 0) + n;
  }
  return Object.entries(counts)
    .filter(([skill, n]) => SKILLS[skill] && n >= STRUGGLING)
    .filter(([skill]) => (masteryOf(store, SKILLS[skill].lesson) ?? 0) < MASTERED)
    .sort((a, b) => b[1] - a[1])
    .map(([skill, misses]) => ({ skill, misses, ...SKILLS[skill] }));
}

/**
 * What to do next.
 * @param {{ lessons: any[], store: any, currentId: string, getStatus: (lesson: any) => "locked" | "open" | "done" }} input
 * @returns {{ kind: "continue" | "review" | "challenge" | "next" | "done", lessonId: string | null, step: string | null, title: string, reason: string }}
 */
export function recommend({ lessons, store, currentId, getStatus }) {
  const current = lessons.find((l) => l.id === currentId);
  const done = stepsDone(store, currentId);
  const { misses, hints } = practiceOf(store, currentId);
  const slips = total(misses);

  if (current && done.length < STEPS.length) {
    const step = STEPS.find((s) => !done.includes(s));
    if (step === "challenge") {
      return {
        kind: "challenge", lessonId: currentId, step, title: "Take the challenge",
        reason: slips + hints <= 2 ? "You got here with hardly any help, so you are ready to do it alone." : "Every step is done. Now see how much you can do without hints.",
      };
    }
    const worst = Object.entries(misses).filter(([k, n]) => SKILLS[k] && n >= STRUGGLING).sort((a, b) => b[1] - a[1])[0];
    if (worst && done.includes("theory") && step !== "theory") {
      return {
        kind: "review", lessonId: currentId, step: "theory", title: `Look again at ${SKILLS[worst[0]].name}`,
        reason: `It has gone wrong ${worst[1]} times here. Two minutes on the theory will make ${STEP_NAMES[step]} easier.`,
      };
    }
    return { kind: "continue", lessonId: currentId, step, title: `Go on to ${STEP_NAMES[step]}`, reason: `${done.length} of ${STEPS.length} steps done.` };
  }

  const weak = weakSkills(store).find(({ lesson }) => lesson && lesson !== currentId
    && lessons.some((l) => l.id === lesson && getStatus(l) !== "locked"));
  if (weak) {
    return {
      kind: "review", lessonId: weak.lesson, step: "build", title: `Practise ${weak.name}`,
      reason: `It has gone wrong ${weak.misses} times across your labs, and this lab is about exactly that.`,
    };
  }

  const at = lessons.indexOf(current);
  const next = [...lessons.slice(at + 1), ...lessons.slice(0, at + 1)].find((l) => getStatus(l) === "open");
  if (next) {
    return {
      kind: "next", lessonId: next.id, step: null, title: `Next lab: ${next.title}`,
      reason: slips + hints <= 2 ? "You finished this one with hardly any help." : "You worked through this one. The next lab builds on it.",
    };
  }
  const weakest = lessons.map((l) => ({ l, score: masteryOf(store, l.id) })).filter(({ score }) => score !== null && score < MASTERED).sort((a, b) => a.score - b.score)[0];
  if (weakest) {
    return { kind: "review", lessonId: weakest.l.id, step: "challenge", title: `Go back to ${weakest.l.title}`, reason: "Every lab is done. This is the one that took the most help." };
  }
  return { kind: "done", lessonId: null, step: null, title: "You have mastered every lab", reason: "Try building something of your own in the Sandbox." };
}
