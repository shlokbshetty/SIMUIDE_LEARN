import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { checkCircuitNetlist } from "./wiring-checker.mjs";
import { solveCircuitState } from "./circuit-solver.mjs";
import {
  PushbuttonModel,
  PotentiometerModel,
  LdrSensorModel,
  RgbLedModel
} from "./part-models.mjs";
import {
  evaluateButtonPullupBehaviour,
  evaluateDebouncedToggleBehaviour,
  evaluatePedestrianCrossingBehaviour,
  evaluatePotentiometerSerialBehaviour,
  evaluateRgbFadeBehaviour,
  evaluateNightLightBehaviour
} from "./behaviour-grader.mjs";
import { compileUnoSketch } from "../../../server/services/compiler-server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../../..");
const loadLesson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, "curriculum/lessons", file), "utf8"));

test("Phase 3 part models unit tests: Pushbutton 5ms bounce, Potentiometer, LDR inverted divider, RGB common cathode", () => {
  const btn = new PushbuttonModel({ bounce: true, bounceMs: 5, pullup: true });
  const pressSeq = btn.transition(true);
  assert.ok(pressSeq.length >= 4);
  assert.equal(pressSeq[pressSeq.length - 1].afterUs, 5000);
  assert.equal(pressSeq[pressSeq.length - 1].level, false);
  const relSeq = btn.transition(false);
  assert.equal(relSeq[relSeq.length - 1].level, null);

  const pot = new PotentiometerModel({ vcc: 5.0 });
  assert.equal(pot.setFraction(0.5), 2.5);
  assert.equal(pot.getExpectedAdc(10), 512);

  const ldr = new LdrSensorModel({ vcc: 5.0 });
  const darkV = ldr.setBrightnessPct(10);
  const brightV = ldr.setBrightnessPct(90);
  assert.ok(darkV > brightV, `Brighter light must yield lower voltage (${darkV} > ${brightV})`);

  const rgb = new RgbLedModel({ common: "cathode" }).compute({ rDuty: 0.25, gDuty: 0, bDuty: 0.75 });
  assert.ok(rgb.ledRed > 0 && rgb.ledGreen === 0 && rgb.ledBlue > rgb.ledRed);
});

test("Phase 3 M2-L1 Button INPUT_PULLUP: compiles & passes solution/challenge and fails floating INPUT fault", async () => {
  const lab = loadLesson("m2-l1-button-pullup.json");
  const parts = lab.rightPane.canvas.starterDiagram.parts;
  const wires = lab.rightPane.canvas.targetConnections;

  const starterComp = await compileUnoSketch({ source: lab.starterCode });
  assert.equal(starterComp.ok, true, starterComp.rawOutput);
  assert.equal(evaluateButtonPullupBehaviour({ hex: starterComp.hex, parts, wires }).passed, false);

  const solComp = await compileUnoSketch({ source: lab.solutionCode });
  assert.equal(solComp.ok, true, solComp.rawOutput);
  const solRes = evaluateButtonPullupBehaviour({ hex: solComp.hex, parts, wires });
  assert.equal(solRes.passed, true, solRes.reason);

  const faultComp = await compileUnoSketch({ source: lab.faultCode });
  assert.equal(faultComp.ok, true, faultComp.rawOutput);
  assert.equal(evaluateButtonPullupBehaviour({ hex: faultComp.hex, parts, wires }).passed, false);

  const chalComp = await compileUnoSketch({
    source: "void setup(){ pinMode(2, INPUT_PULLUP); pinMode(8, OUTPUT); } void loop(){ digitalWrite(8, digitalRead(2) == HIGH ? HIGH : LOW); }"
  });
  assert.equal(chalComp.ok, true);
  assert.equal(evaluateButtonPullupBehaviour({ hex: chalComp.hex, parts, wires, inverted: true }).passed, true);
});

test("Phase 3 M2-L2 Debounced Toggle: compiles & passes 20x 5ms bouncy presses + long press and fails no-debounce fault", async () => {
  const lab = loadLesson("m2-l2-debounced-toggle.json");
  const parts = lab.rightPane.canvas.starterDiagram.parts;
  const wires = lab.rightPane.canvas.targetConnections;

  const solComp = await compileUnoSketch({ source: lab.solutionCode });
  assert.equal(solComp.ok, true, solComp.rawOutput);
  const solRes = evaluateDebouncedToggleBehaviour({ hex: solComp.hex, parts, wires, presses: 20 });
  assert.equal(solRes.passed, true, solRes.reason);

  const faultComp = await compileUnoSketch({ source: lab.faultCode });
  assert.equal(faultComp.ok, true, faultComp.rawOutput);
  const faultRes = evaluateDebouncedToggleBehaviour({ hex: faultComp.hex, parts, wires, presses: 20 });
  assert.equal(faultRes.passed, false, "Raw no-debounce toggle must fail under 5 ms contact bounce");

  const chalSource = `
    bool led = false, stable = HIGH, last = HIGH, longDone = false;
    unsigned long changedAt = 0, pressedAt = 0;
    void setup() { pinMode(2, INPUT_PULLUP); pinMode(8, OUTPUT); }
    void loop() {
      bool now = digitalRead(2);
      if (now != last) { changedAt = millis(); last = now; }
      if (millis() - changedAt > 20 && now != stable) {
        stable = now;
        if (stable == LOW) { pressedAt = millis(); longDone = false; led = !led; digitalWrite(8, led); }
      }
      if (stable == LOW && !longDone && millis() - pressedAt >= 1000) {
        longDone = true; led = false; digitalWrite(8, LOW);
      }
    }
  `;
  const chalComp = await compileUnoSketch({ source: chalSource });
  assert.equal(chalComp.ok, true, chalComp.rawOutput);
  const chalRes = evaluateDebouncedToggleBehaviour({ hex: chalComp.hex, parts, wires, presses: 6, longPressTest: true });
  assert.equal(chalRes.passed, true, chalRes.reason);
});

test("Phase 3 M2-L3 Pedestrian Crossing: compiles & passes GO->SLOW->WALK->GO + 9600 Serial and fails 4800 baud fault", async () => {
  const lab = loadLesson("m2-l3-pedestrian-crossing.json");
  const parts = lab.rightPane.canvas.starterDiagram.parts;
  const wires = lab.rightPane.canvas.targetConnections;

  const solComp = await compileUnoSketch({ source: lab.solutionCode });
  assert.equal(solComp.ok, true, solComp.rawOutput);
  const solRes = evaluatePedestrianCrossingBehaviour({ hex: solComp.hex, parts, wires });
  assert.equal(solRes.passed, true, solRes.reason);

  const faultComp = await compileUnoSketch({ source: lab.faultCode });
  assert.equal(faultComp.ok, true, faultComp.rawOutput);
  assert.equal(evaluatePedestrianCrossingBehaviour({ hex: faultComp.hex, parts, wires }).passed, false);

  const chalSource = `
    unsigned long lockedUntil = 0;
    void lights(int r, int y, int g, int walk, const char *name, int ms) {
      digitalWrite(10, r); digitalWrite(9, y); digitalWrite(8, g); digitalWrite(7, walk);
      Serial.println(name);
      delay(ms);
    }
    void setup() {
      Serial.begin(9600);
      pinMode(2, INPUT_PULLUP);
      for (int p = 7; p <= 10; p++) pinMode(p, OUTPUT);
      lights(LOW, LOW, HIGH, LOW, "GO", 0);
    }
    void loop() {
      if (digitalRead(2) == LOW && (long)(millis() - lockedUntil) >= 0) {
        lights(LOW, HIGH, LOW, LOW, "SLOW", 2000);
        lights(HIGH, LOW, LOW, HIGH, "WALK", 5000);
        lights(LOW, LOW, HIGH, LOW, "GO", 0);
        lockedUntil = millis() + 10000UL;
      }
    }
  `;
  const chalComp = await compileUnoSketch({ source: chalSource });
  assert.equal(chalComp.ok, true);
  assert.equal(evaluatePedestrianCrossingBehaviour({ hex: chalComp.hex, parts, wires, testCooldown: true }).passed, true);
});

test("Phase 3 M3-L1..M3-L3: Potentiometer ADC, RGB PWM fade, and LDR hysteresis pass real compiles + avr8js + faults", async () => {
  // M3-L1 Potentiometer
  const potLab = loadLesson("m3-l1-potentiometer.json");
  const potSol = await compileUnoSketch({ source: potLab.solutionCode });
  assert.equal(potSol.ok, true, potSol.rawOutput);
  assert.equal(
    evaluatePotentiometerSerialBehaviour({
      hex: potSol.hex,
      parts: potLab.rightPane.canvas.starterDiagram.parts,
      wires: potLab.rightPane.canvas.targetConnections
    }).passed,
    true
  );
  const potFaultNet = checkCircuitNetlist({ parts: potLab.rightPane.canvas.starterDiagram.parts, wires: potLab.faultDiagram.connections });
  assert.equal(potFaultNet.ok, false);
  assert.ok(potFaultNet.diagnostics.some((d) => d.code === "WRONG_PIN"));

  const potChal = await compileUnoSketch({
    source: "void setup(){ Serial.begin(9600); } void loop(){ Serial.println(analogRead(A0) * (5.0 / 1023.0), 2); delay(200); }"
  });
  assert.equal(potChal.ok, true);
  assert.equal(
    evaluatePotentiometerSerialBehaviour({
      hex: potChal.hex,
      parts: potLab.rightPane.canvas.starterDiagram.parts,
      wires: potLab.rightPane.canvas.targetConnections,
      voltsChallenge: true
    }).passed,
    true
  );

  // M3-L2 RGB Fade
  const rgbLab = loadLesson("m3-l2-fade-and-rgb.json");
  const rgbParts = rgbLab.rightPane.canvas.starterDiagram.parts;
  const rgbWires = rgbLab.rightPane.canvas.targetConnections;
  const rgbSol = await compileUnoSketch({ source: rgbLab.solutionCode });
  assert.equal(rgbSol.ok, true, rgbSol.rawOutput);
  const rgbRes = evaluateRgbFadeBehaviour({ hex: rgbSol.hex, parts: rgbParts, wires: rgbWires });
  assert.equal(rgbRes.passed, true, rgbRes.reason);

  const rgbSolve = solveCircuitState({ parts: rgbParts, wires: rgbWires, pwmDuties: { "9": 0.5, "10": 0.0, "11": 0.5 } });
  assert.ok(rgbSolve.rgbLeds.rgb1.ledRed > 0 && rgbSolve.rgbLeds.rgb1.ledBlue > 0 && rgbSolve.rgbLeds.rgb1.ledGreen === 0);

  const rgbFaultNet = checkCircuitNetlist({
    parts: rgbParts,
    wires: rgbLab.faultDiagram.connections,
    expectedPins: [{ partId: "uno", pin: "9" }]
  });
  assert.equal(rgbFaultNet.ok, false);

  // M3-L3 Night Light (LDR)
  const ldrLab = loadLesson("m3-l3-night-light.json");
  const ldrParts = ldrLab.rightPane.canvas.starterDiagram.parts;
  const ldrWires = ldrLab.rightPane.canvas.targetConnections;
  const ldrSol = await compileUnoSketch({ source: ldrLab.solutionCode });
  assert.equal(ldrSol.ok, true, ldrSol.rawOutput);
  const ldrRes = evaluateNightLightBehaviour({ hex: ldrSol.hex, parts: ldrParts, wires: ldrWires });
  assert.equal(ldrRes.passed, true, ldrRes.reason);

  const ldrFault = await compileUnoSketch({ source: ldrLab.faultCode });
  assert.equal(ldrFault.ok, true);
  assert.equal(evaluateNightLightBehaviour({ hex: ldrFault.hex, parts: ldrParts, wires: ldrWires }).passed, false);
});
