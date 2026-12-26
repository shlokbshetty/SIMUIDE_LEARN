import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { checkCircuitNetlist, computeLedCurrentMa } from "./wiring-checker.mjs";
import { solveCircuitState } from "./circuit-solver.mjs";
import {
  evaluateStaticDcBehaviour,
  evaluateTrafficLightBehaviour,
  evaluateChaserBehaviour
} from "./behaviour-grader.mjs";
import { compileUnoSketch, createCompilerAppServer } from "../../../server/services/compiler-server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../../..");
const loadLesson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, "curriculum/lessons", file), "utf8"));

test("Phase 2 M0-L1..M0-L3: breadboard continuity, switched circuit, and series/parallel Ohm's law solver", () => {
  // M0-L1 Breadboard
  const m0l1 = loadLesson("m0-l1-breadboard.json");
  const m0l1Parts = m0l1.rightPane.canvas.starterDiagram.parts;
  const m0l1Ok = evaluateStaticDcBehaviour({
    parts: m0l1Parts,
    wires: m0l1.rightPane.canvas.targetConnections,
    lessonId: "m0-l1-breadboard"
  });
  assert.equal(m0l1Ok.passed, true, m0l1Ok.reason);

  const m0l1Fault = evaluateStaticDcBehaviour({
    parts: m0l1Parts,
    wires: m0l1.faultDiagram.connections,
    lessonId: "m0-l1-breadboard"
  });
  assert.equal(m0l1Fault.passed, false);

  // M0-L2 Complete circuit + pushbutton
  const m0l2 = loadLesson("m0-l2-complete-circuit.json");
  const m0l2Parts = m0l2.rightPane.canvas.starterDiagram.parts;
  const m0l2Wires = m0l2.rightPane.canvas.targetConnections;

  const openSolve = solveCircuitState({ parts: m0l2Parts, wires: m0l2Wires, switchStates: { btn1: false } });
  const closedSolve = solveCircuitState({ parts: m0l2Parts, wires: m0l2Wires, switchStates: { btn1: true } });
  assert.equal(openSolve.leds.led1.on, false);
  assert.equal(openSolve.totalCurrentMa, 0);
  assert.equal(closedSolve.leds.led1.on, true);
  assert.equal(Number(closedSolve.leds.led1.currentMa.toFixed(1)), 13.6);

  const m0l2Ok = evaluateStaticDcBehaviour({ parts: m0l2Parts, wires: m0l2Wires, lessonId: "m0-l2-complete-circuit" });
  assert.equal(m0l2Ok.passed, true, m0l2Ok.reason);

  const m0l2Fault = evaluateStaticDcBehaviour({
    parts: m0l2Parts,
    wires: m0l2.faultDiagram.connections,
    lessonId: "m0-l2-complete-circuit"
  });
  assert.equal(m0l2Fault.passed, false);

  // Challenge: Green LED + 330 Ohm -> 8.5 mA
  const chalParts = m0l2Parts.map((p) => {
    if (p.id === "r1") return { ...p, attrs: { value: "330" } };
    if (p.id === "led1") return { ...p, attrs: { color: "green" } };
    return p;
  });
  const chalSolve = solveCircuitState({ parts: chalParts, wires: m0l2Wires, switchStates: { btn1: true } });
  assert.equal(Number(chalSolve.leds.led1.currentMa.toFixed(1)), 8.5);

  // M0-L3 Series vs Parallel & shared-resistor fault
  const m0l3 = loadLesson("m0-l3-ohm-series-parallel.json");
  const m0l3Parts = m0l3.rightPane.canvas.starterDiagram.parts;
  assert.equal(Number(computeLedCurrentMa(5, 2.0, 440).toFixed(1)), 6.8);

  const m0l3Ok = evaluateStaticDcBehaviour({
    parts: m0l3Parts,
    wires: m0l3.rightPane.canvas.targetConnections,
    lessonId: "m0-l3-ohm-series-parallel"
  });
  assert.equal(m0l3Ok.passed, true, m0l3Ok.reason);

  const m0l3SharedNet = checkCircuitNetlist({ parts: m0l3Parts, wires: m0l3.faultDiagram.connections });
  assert.equal(m0l3SharedNet.ok, false);
  assert.ok(m0l3SharedNet.diagnostics.some((d) => d.code === "SHARED_LED_RESISTOR"));
});

test("Phase 2 M1-L2 Traffic Light: real arduino-cli + headless avr8js passes solution/challenge and fails swapped-pin fault", async () => {
  const m1l2 = loadLesson("m1-l2-traffic-light.json");
  const parts = m1l2.rightPane.canvas.starterDiagram.parts;
  const wires = m1l2.rightPane.canvas.targetConnections;

  const starterComp = await compileUnoSketch({ source: m1l2.starterCode });
  assert.equal(starterComp.ok, true, starterComp.rawOutput);
  const starterRes = evaluateTrafficLightBehaviour({ hex: starterComp.hex, parts, wires });
  assert.equal(starterRes.passed, false);

  const solComp = await compileUnoSketch({ source: m1l2.solutionCode });
  assert.equal(solComp.ok, true, solComp.rawOutput);
  const solRes = evaluateTrafficLightBehaviour({ hex: solComp.hex, parts, wires, maxSimMs: 14000 });
  assert.equal(solRes.passed, true, solRes.reason);

  const faultComp = await compileUnoSketch({ source: m1l2.faultCode });
  assert.equal(faultComp.ok, true, faultComp.rawOutput);
  const faultRes = evaluateTrafficLightBehaviour({ hex: faultComp.hex, parts, wires, maxSimMs: 14000 });
  assert.equal(faultRes.passed, false, "Swapped pins fault must fail sequence order");

  // Challenge: Red + Yellow together for 1s before Green
  const chalSource = `
    const int RED = 10, YELLOW = 9, GREEN = 8;
    void show(int r, int y, int g, int ms) {
      digitalWrite(RED, r); digitalWrite(YELLOW, y); digitalWrite(GREEN, g);
      delay(ms);
    }
    void setup() { pinMode(RED, OUTPUT); pinMode(YELLOW, OUTPUT); pinMode(GREEN, OUTPUT); }
    void loop() {
      show(HIGH, LOW, LOW, 5000);
      show(HIGH, HIGH, LOW, 1000);
      show(LOW, LOW, HIGH, 5000);
      show(LOW, HIGH, LOW, 2000);
    }
  `;
  const chalComp = await compileUnoSketch({ source: chalSource });
  assert.equal(chalComp.ok, true, chalComp.rawOutput);
  const chalRes = evaluateTrafficLightBehaviour({ hex: chalComp.hex, parts, wires, requireRedYellow: true, maxSimMs: 15000 });
  assert.equal(chalRes.passed, true, chalRes.reason);
});

test("Phase 2 M1-L3 LED Chaser: real arduino-cli + headless avr8js passes solution/bounce and fails <= 5 overrun fault", async () => {
  const m1l3 = loadLesson("m1-l3-led-chaser.json");
  const parts = m1l3.rightPane.canvas.starterDiagram.parts;
  const wires = m1l3.rightPane.canvas.targetConnections;

  const starterComp = await compileUnoSketch({ source: m1l3.starterCode });
  assert.equal(starterComp.ok, true, starterComp.rawOutput);
  assert.equal(evaluateChaserBehaviour({ hex: starterComp.hex, parts, wires }).passed, false);

  const solComp = await compileUnoSketch({ source: m1l3.solutionCode });
  assert.equal(solComp.ok, true, solComp.rawOutput);
  const solRes = evaluateChaserBehaviour({ hex: solComp.hex, parts, wires });
  assert.equal(solRes.passed, true, solRes.reason);

  const faultComp = await compileUnoSketch({ source: m1l3.faultCode });
  assert.equal(faultComp.ok, true, faultComp.rawOutput);
  const faultRes = evaluateChaserBehaviour({ hex: faultComp.hex, parts, wires });
  assert.equal(faultRes.passed, false, "Array index <= 5 overrun must fail chaser check");

  const bounceSource = `
    const int PINS[] = {2, 3, 4, 5, 6};
    void setup() { for (int i = 0; i < 5; i++) pinMode(PINS[i], OUTPUT); }
    void loop() {
      for (int i = 0; i < 5; i++) { digitalWrite(PINS[i], HIGH); delay(100); digitalWrite(PINS[i], LOW); }
      for (int i = 3; i >= 1; i--) { digitalWrite(PINS[i], HIGH); delay(100); digitalWrite(PINS[i], LOW); }
    }
  `;
  const bounceComp = await compileUnoSketch({ source: bounceSource });
  assert.equal(bounceComp.ok, true, bounceComp.rawOutput);
  const bounceRes = evaluateChaserBehaviour({ hex: bounceComp.hex, parts, wires, bounce: true, maxSimMs: 2800 });
  assert.equal(bounceRes.passed, true, bounceRes.reason);
});

test("Local server exposes honest /api/health gemini state and /api/tutor returns 503 when key unset", async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const server = createCompilerAppServer();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    const port = server.address().port;
    const h = await fetch(`http://127.0.0.1:${port}/api/health`).then((r) => r.json());
    assert.equal(h.ok, true);
    assert.equal(h.gemini.configured, false);

    const t = await fetch(`http://127.0.0.1:${port}/api/tutor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Why a resistor?" })
    });
    assert.equal(t.status, 503);
    const tj = await t.json();
    assert.equal(tj.ok, false);
    assert.equal(tj.configured, false);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    await new Promise((r) => server.close(r));
  }
});
