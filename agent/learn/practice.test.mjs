import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { ASK, EXPLAIN, findProblem, nextHint, POINT, SAY, startLevel, WIRING } from "./hints.mjs";
import { masteryOf, mergePractice, recommend, recordHint, recordMiss, SKILLS, STEPS, weakSkills } from "./mastery.mjs";

const root = new URL("../../", import.meta.url);
const window = {};
vm.runInNewContext(readFileSync(new URL("public/curriculum/preview/lessons-bundle.js", root), "utf8"), { window });
const { lessons } = window.SIMUIDE_CURRICULUM;
const blink = lessons.find((l) => l.id === "m1-l1-blink-external-led");
const codes = [...new Set([...readFileSync(new URL("public/src/sim/wiring-checker.mjs", root), "utf8").matchAll(/code: "([A-Z0-9_]+)"/g)].map((m) => m[1]))];

const fault = (code) => ({ ok: false, diagnostics: [{ code, partId: "led1", pin: "A", message: `MESSAGE ${code}.`, fix: `FIX ${code}.` }] });
const climb = (problem, context = {}) => {
  const hints = [];
  for (let given = 0; ;) {
    const hint = nextHint(problem, { ...context, given });
    hints.push(hint);
    if (hint.last) return hints;
    given = hint.level;
  }
};

test("every fault the wiring checker can report has hints and a skill", () => {
  assert.ok(codes.length >= 11);
  assert.deepEqual(Object.keys(WIRING).sort(), [...codes].sort());
  for (const code of codes) {
    assert.ok(SKILLS[`wiring:${code}`], code);
    const hints = climb(findProblem({ lesson: blink, step: "build", wiring: fault(code) }));
    assert.deepEqual(hints.map((h) => h.level), [ASK, POINT, EXPLAIN, SAY]);
    assert.match(hints[0].text, /\?/, `${code} should start with a question`);
    assert.equal(hints[3].text, `MESSAGE ${code}. FIX ${code}.`);
    for (const { text } of hints) assert.doesNotMatch(text, /undefined|null/);
  }
  // A code added later still gets something sensible.
  assert.match(climb(findProblem({ lesson: blink, step: "build", wiring: fault("BRAND_NEW") }))[0].text, /\?/);
});

test("each skill's lesson exists", () => {
  for (const { lesson } of Object.values(SKILLS)) assert.ok(lesson === null || lessons.some((l) => l.id === lesson), lesson);
});

test("hints follow what the student is doing", () => {
  const key = (state) => findProblem({ lesson: blink, ...state })?.key;
  const compile = [{ line: 4, message: "expected ';' before 'delay'", plainExplanation: "Missing a semicolon." }];
  assert.equal(key({ step: "theory", quizChoice: 0 }), "theory");
  assert.equal(key({ step: "theory", quizChoice: blink.checkQuestion.correctIndex }), "lesson:theory");
  assert.equal(key({ step: "calculate", calcResult: false }), "calculate");
  assert.equal(key({ step: "build", wiring: { ok: true }, diagnostics: compile }), "compile");
  assert.equal(key({ step: "build", wiring: { ok: true }, ran: true }), "behaviour");
  assert.equal(key({ step: "build", wiring: { ok: true }, ran: true, passed: true }), "lesson:build");
  assert.equal(key({ step: "challenge", wiring: fault("REVERSED_LED") }), undefined);

  const hints = climb(findProblem({ lesson: blink, step: "build", wiring: { ok: true }, diagnostics: compile }));
  assert.doesNotMatch(hints[0].text, /line \d/);
  assert.match(hints[1].text, /line 4, and at the end of line 3/);
  assert.match(hints[2].text, /semicolon/);
});

test("every lesson has a full ladder for each kind of problem", () => {
  for (const lesson of lessons) {
    const wrong = lesson.checkQuestion.choices.findIndex((_, i) => i !== lesson.checkQuestion.correctIndex);
    for (const state of [{ step: "theory", quizChoice: wrong }, { step: "calculate", calcResult: false }, { step: "explain" }]) {
      for (const { text } of climb(findProblem({ lesson, ...state }))) {
        assert.ok(text && !/undefined|null/.test(text), `${lesson.id} ${state.step}: ${text}`);
      }
    }
  }
});

test("a problem that keeps coming back starts further up the ladder", () => {
  assert.deepEqual([0, 2, 3, 4, 5, 9].map(startLevel), [ASK, ASK, POINT, POINT, EXPLAIN, EXPLAIN]);
  const problem = findProblem({ lesson: blink, step: "build", wiring: fault("REVERSED_LED") });
  assert.equal(nextHint(problem, { misses: 3 }).level, POINT);
  assert.equal(nextHint(problem, { misses: 9, given: ASK }).level, POINT);
});

test("the fault step never gives the answer away", () => {
  const hints = climb(findProblem({ lesson: blink, step: "fixFault", wiring: fault("REVERSED_LED") }), { step: "fixFault" });
  assert.equal(hints.at(-1).level, EXPLAIN);
  assert.ok(hints.every((h) => !h.text.includes("FIX")));
});

const storeWith = (done = {}, practiceByLesson = {}) => ({
  completedLabs: Object.keys(done).filter((id) => done[id].length === STEPS.length), stepDoneByLesson: done, practiceByLesson,
});
const next = (store, currentId = blink.id) => recommend({
  lessons, store, currentId,
  getStatus: (l) => store.completedLabs.includes(l.id) ? "done" : l.id === blink.id || l.prerequisites.every((p) => store.completedLabs.includes(p)) ? "open" : "locked",
});

test("mastery counts finished steps, and help taken on the way", () => {
  assert.equal(masteryOf(storeWith(), blink.id), null);
  assert.equal(masteryOf(storeWith({ [blink.id]: STEPS }), blink.id), 100);
  const store = storeWith({ [blink.id]: STEPS });
  recordHint(store, blink.id);
  const one = masteryOf(store, blink.id);
  for (let i = 0; i < 6; i++) recordMiss(store, blink.id, "compile");
  assert.ok(one < 100 && masteryOf(store, blink.id) < one);
  assert.ok(masteryOf(store, blink.id) >= 50, "finishing always counts for at least half");
});

test("recommends the next step, the challenge, then the next lab", () => {
  assert.deepEqual([next(storeWith()).kind, next(storeWith()).step], ["continue", "theory"]);
  assert.equal(next(storeWith({ [blink.id]: STEPS.slice(0, 6) })).kind, "challenge");
  const done = next(storeWith({ [blink.id]: STEPS }));
  assert.deepEqual([done.kind, done.lessonId], ["next", "m1-l2-traffic-light"]);
});

test("sends a struggling student back to the lab that teaches the skill, if it is unlocked", () => {
  const practice = { [blink.id]: { misses: { "wiring:REVERSED_LED": 4 }, hints: 2 } };
  const review = next(storeWith({ "m0-l1-breadboard": STEPS, [blink.id]: STEPS }, practice));
  assert.deepEqual([review.kind, review.lessonId], ["review", "m0-l2-complete-circuit"]);
  assert.match(review.title, /LED polarity/);
  // Its prerequisite isn't done here, so it can't be opened.
  assert.equal(next(storeWith({ [blink.id]: STEPS }, practice)).lessonId, "m1-l2-traffic-light");
  // Once that lab is mastered the skill no longer counts as weak.
  assert.deepEqual(weakSkills(storeWith({ "m0-l2-complete-circuit": STEPS }, practice)), []);
  // In the middle of a lab, the theory is closer than another lab.
  const here = next(storeWith({ [blink.id]: ["theory", "calculate"] }, practice));
  assert.deepEqual([here.kind, here.step], ["review", "theory"]);
});

test("recommends something sensible when every lab is done", () => {
  const all = Object.fromEntries(lessons.map((l) => [l.id, STEPS]));
  assert.equal(next(storeWith(all)).kind, "done");
  const review = next(storeWith(all, { "m3-l1-potentiometer": { misses: { compile: 9 }, hints: 5 } }));
  assert.deepEqual([review.kind, review.lessonId], ["review", "m3-l1-potentiometer"]);
});

test("merges practice from two devices without counting it twice", () => {
  const a = { x: { misses: { compile: 2, theory: 1 }, hints: 1 } };
  const b = { x: { misses: { compile: 5 }, hints: 0 }, y: { misses: {}, hints: 3 } };
  assert.deepEqual(mergePractice(a, b), { x: { misses: { compile: 5, theory: 1 }, hints: 1 }, y: { misses: {}, hints: 3 } });
  assert.deepEqual(mergePractice(undefined, null), {});
});
