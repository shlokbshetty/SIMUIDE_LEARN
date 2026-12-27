import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = filename => readFileSync(new URL("../../" + filename, import.meta.url), "utf8");
const window = {};
window.window = window;
for (const file of ["public/curriculum/preview/wiring-check.js", "agent/learn/tutor.js"]) {
  vm.runInNewContext(source(file), window, { filename: file });
}
const { pinLabel, instruction, intro, reply } = window.SimuTutor;
const lessons = JSON.parse(source("curriculum/lessons/index.json")).lessons.map(({file}) =>
  JSON.parse(source("curriculum/lessons/" + file)));
function context(lesson, fields = {}) {
  return {
    lesson, stepIndex: 2, wiringSteps: lesson.rightPane.canvas.wiringSteps,
    wires: [], wireIndex: 0, pending: null, guiding: false, hintLevel: 0,
    faultPlanted: false, ...fields
  };
}

test("each lesson has concise stage prompts and two-click instructions for every target", () => {
  for (const lesson of lessons) {
    const ctx = context(lesson);
    const labels = new Set();
    for (let stepIndex = 0; stepIndex < 7; stepIndex++) {
      const prompt = intro({...ctx, stepIndex});
      assert.ok(prompt && prompt.length <= 100, prompt);
      assert.doesNotMatch(prompt, /undefined|null/);
    }
    ctx.guiding = true;
    for (const [i, step] of ctx.wiringSteps.entries()) {
      ctx.wireIndex = i;
      const from = pinLabel(step.from, lesson);
      const to = pinLabel(step.to, lesson);
      labels.add(from);
      labels.add(to);
      assert.ok(instruction(ctx).includes(from) && instruction(ctx).includes(to));
      assert.ok(instruction(ctx).length <= 100);
      const explanation = reply("Why this wire?", ctx).text;
      assert.ok(explanation.includes(from) && explanation.includes(to) && explanation.includes(step.why));
      ctx.pending = step.from;
      const next = reply("What’s next?", ctx);
      assert.ok(next.text.includes(to));
      assert.equal(next.text, instruction(ctx));
      assert.equal(next.action, undefined);
      ctx.pending = null;
      ctx.wires.push([step.from, step.to]);
    }
    const refs = new Set(ctx.wiringSteps.flatMap(({from, to}) => [from, to]));
    assert.equal(labels.size, refs.size, lesson.id);
    ctx.wireIndex++;
    assert.match(instruction(ctx), /check/i);
    assert.equal(reply("Check my wiring", ctx).action, "check");
  }
});

test("guide and editor actions are explicit, preserving challenge and fault exercises", () => {
  const ctx = context(lessons[0]);
  assert.equal(reply("Pico, guide me", ctx).action, "guide");
  assert.equal(reply("Show me how", {...ctx, guiding: true}).action, undefined);
  assert.equal(reply("Stop", {...ctx, guiding: true}).action, "stop");
  assert.equal(reply("Open the code", ctx).action, "code");
  assert.equal(reply("Guide me", {...ctx, faultPlanted: true}).action, undefined);
  assert.equal(reply("Guide me", {...ctx, stepIndex: 6}).action, undefined);
  assert.equal(reply("Give me a hint", {...ctx, stepIndex: 6}).action, undefined);
  for (const [hintLevel, hint] of ctx.lesson.leftPane.hints.entries()) {
    const result = reply("Give me a hint", {...ctx, hintLevel});
    assert.equal(result.action, "hint");
    assert.equal(result.text, hint);
  }
  assert.equal(reply("Give me a hint", {...ctx, hintLevel: 4}).action, undefined);
});

test("answers use lesson-specific wiring, component polarity and GPIO numbers", () => {
  const blink = context(lessons.find(l => l.id === "m1-l1-blink-external-led"));
  assert.match(reply("How do I connect the LED?", blink).text, /Uno D8.*R1.*anode.*cathode.*GND/);
  assert.match(reply("Where do I connect the red LED?", blink).text, /Uno D8.*R1.*anode.*cathode.*GND/);
  assert.match(reply("Which resistor should I use?", blink).text, /220 Ω/);
  assert.match(reply("Where is pin 14?", blink).text, /isn’t in this wiring plan/);
  assert.match(reply("Can I connect the LED directly to pin 8?", blink).text, /damage/);
  assert.match(reply("What is the positive leg?", blink).text, /anode/);
  assert.match(reply("Where does the cathode go?", blink).text, /Uno GND/);
  const traffic = context(lessons.find(l => l.id === "m1-l2-traffic-light"));
  assert.match(reply("Which pin for the green LED?", traffic).text, /Uno D8.*R3.*green LED/);
  const crossing = context(lessons.find(l => l.id === "m2-l3-pedestrian-crossing"));
  assert.match(reply("Which pin for the blue LED?", crossing).text, /Uno D7.*R4.*blue LED/);
  const rgb = context(lessons.find(l => l.id === "m3-l2-fade-and-rgb"));
  assert.match(reply("Where does pot SIG go?", rgb).text, /Uno A0/);
  const esp = context(lessons.find(l => l.id === "m9-l3-mqtt-capstone"));
  assert.match(reply("Where should I connect DHT22?", esp).text, /ESP32|DHT22|D4/i);
  assert.match(reply("Can I connect 5V to ESP32 GPIO?", esp).text, /3.3 V logic/);
  const reg = context(lessons.find(l => l.id === "m7-l1-port-registers"));
  assert.match(reply("What languages can I use?", reg).text, /Bare-Metal C|Arduino C\+\+/i);
  assert.equal(reply("Write the code for me", blink).action, "write_code");
  assert.equal(reply("code this for me", blink).action, "write_code");
  assert.equal(reply("write the code and run it", blink).action, "write_and_run");
  assert.equal(reply("Write the code", {...blink, stepIndex: 6}).action, undefined);
});

test("troubleshooting uses the checker, never claims a live run or a completed exercise", () => {
  const lesson = lessons[0];
  const ctx = context(lesson, {wires: [["uno:5V", "uno:GND.1"]]});
  const snapshot = JSON.stringify(ctx);
  const reason = window.checkLessonWiring(lesson, ctx.wires).reason;
  assert.equal(reply("What’s next?", ctx).text, reason);
  assert.equal(reply("My LED won’t light", ctx).text, reason);
  assert.match(reply("Run my code", ctx).text, /can’t compile/);
  assert.match(reply("Can I connect 5V to GND?", ctx).text, /short circuit/);
  assert.match(reply("What did you measure?", ctx).text, /expected values only/);
  assert.equal(reply("Check my wiring", ctx).action, "check");
  assert.equal(reply("What’s the weather?", ctx).action, undefined);
  assert.equal(JSON.stringify(ctx), snapshot);
});
