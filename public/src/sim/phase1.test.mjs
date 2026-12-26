import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseHex, UNO_FLASH_WORDS } from "./hex-parser.mjs";
import {
  compileUnoSketch,
  validateSourceSecurity,
  parseCompilerDiagnostics,
  resolveArduinoCliBinary
} from "../../../server/services/compiler-server.mjs";
import { AvrRunner } from "./avr-runner.mjs";
import { checkCircuitNetlist, computeLedCurrentMa } from "./wiring-checker.mjs";
import { solveCircuitState, probeVoltageDifference } from "./circuit-solver.mjs";
import { evaluateBlinkBehaviour } from "./behaviour-grader.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const m1l1Path = path.resolve(here, "../../../curriculum/lessons/m1-l1-blink-external-led.json");
const m1l1 = JSON.parse(fs.readFileSync(m1l1Path, "utf8"));

test("parseHex creates Uint16Array(0x4000) and rejects invalid/oversized Intel HEX", () => {
  const minimalHex = ":020000000C945E\r\n:00000001FF\r\n"; // valid 2-byte JMP opcode word
  const words = parseHex(minimalHex);
  assert.equal(words.length, UNO_FLASH_WORDS);
  assert.equal(words[0], 0x940c);

  assert.throws(() => parseHex(""), /empty/);
  assert.throws(() => parseHex(":020000000C94AA\n:00000001FF\n"), /checksum/i);
  assert.throws(() => parseHex(":020000021000EC\n:02000000AABB99\n:00000001FF\n"), /32 KB/i);
});

test("validateSourceSecurity blocks path traversal, absolute #includes, non-allowlisted libs, and >64KB input", () => {
  assert.equal(validateSourceSecurity("void setup(){} void loop(){}").ok, true);
  assert.equal(validateSourceSecurity('#include <Servo.h>\nvoid setup(){} void loop(){}').ok, true);

  const traversal = validateSourceSecurity('#include "../secrets.h"\nvoid setup(){} void loop(){}');
  assert.equal(traversal.ok, false);
  assert.match(traversal.diagnostics[0].message, /unsafe #include/i);

  const absInclude = validateSourceSecurity('#include "/etc/passwd"\nvoid setup(){} void loop(){}');
  assert.equal(absInclude.ok, false);

  const bannedLib = validateSourceSecurity('#include <EvilBackdoor.h>\nvoid setup(){} void loop(){}');
  assert.equal(bannedLib.ok, false);
  assert.match(bannedLib.diagnostics[0].message, /allow-list/i);

  const huge = "void setup(){} void loop(){}\n" + "//a".repeat(30000);
  assert.equal(validateSourceSecurity(huge).ok, false);
});

test("parseCompilerDiagnostics extracts line, column, raw message, and beginner explanation", () => {
  const sample = "C:\\temp\\sketch\\sketch.ino:4:18: error: expected ';' before '}' token\n";
  const diags = parseCompilerDiagnostics(sample);
  assert.equal(diags.length, 1);
  assert.equal(diags[0].line, 4);
  assert.equal(diags[0].column, 18);
  assert.match(diags[0].plainExplanation, /semicolon/i);
});

test("compileUnoSketch surfaces clear missing-binary install command if arduino-cli missing", async () => {
  const res = await compileUnoSketch({
    source: m1l1.solutionCode,
    cliBinary: "nonexistent-arduino-cli-binary-12345"
  });
  assert.equal(res.ok, false);
  assert.equal(res.missingTool, "arduino-cli");
  assert.ok(res.installCommand.includes("arduino-cli"));
});

test("wiring-checker catches all 10 Section 5 fault classes cleanly", () => {
  const parts = [
    { id: "uno", type: "wokwi-arduino-uno", attrs: {} },
    { id: "r1", type: "wokwi-resistor", attrs: { value: "220" } },
    { id: "led1", type: "wokwi-led", attrs: { color: "red" } },
    { id: "btn1", type: "wokwi-pushbutton", attrs: {} },
    { id: "esp", type: "wokwi-esp32-devkit-v1", attrs: {} }
  ];

  // 1. Supply short
  assert.ok(checkCircuitNetlist({ parts, wires: [["uno:5V", "uno:GND.1"]] }).diagnostics.some(d => d.code === "SUPPLY_SHORT"));
  assert.equal(checkCircuitNetlist({ parts, wires: [["uno:5V", "uno:GND.1"]] }).stopRun, true);

  // 2. Missing ground
  assert.ok(checkCircuitNetlist({ parts, wires: [["uno:8", "r1:1"], ["r1:2", "led1:A"]] }).diagnostics.some(d => d.code === "MISSING_GROUND"));

  // 3. LED without resistor
  assert.ok(checkCircuitNetlist({ parts, wires: [["uno:8", "led1:A"], ["led1:C", "uno:GND.1"]] }).diagnostics.some(d => d.code === "LED_NO_RESISTOR"));

  // 4. Reversed LED
  assert.ok(checkCircuitNetlist({ parts, wires: [["uno:8", "r1:1"], ["r1:2", "led1:C"], ["led1:A", "uno:GND.1"]] }).diagnostics.some(d => d.code === "REVERSED_LED"));

  // 5. Both resistor legs in one net
  assert.ok(checkCircuitNetlist({ parts, wires: [["r1:1", "r1:2"], ["uno:8", "r1:1"], ["r1:2", "led1:A"], ["led1:C", "uno:GND.1"]] }).diagnostics.some(d => d.code === "RESISTOR_BYPASSED"));

  // 6. Button wired across same permanent side
  assert.ok(checkCircuitNetlist({ parts, wires: [["uno:2", "btn1:1.l"], ["btn1:1.r", "uno:GND.1"]] }).diagnostics.some(d => d.code === "BUTTON_SAME_SIDE"));

  // 7. Output tied to output
  assert.ok(checkCircuitNetlist({
    parts,
    wires: [["uno:8", "uno:9"]],
    pinStates: { "8": 1, "9": 0 }
  }).diagnostics.some(d => d.code === "OUTPUT_CONFLICT"));

  // 8. Wrong pin compared with lab
  assert.ok(checkCircuitNetlist({
    parts,
    wires: [["uno:13", "r1:1"], ["r1:2", "led1:A"], ["led1:C", "uno:GND.1"]],
    expectedPins: [{ partId: "uno", pin: "8" }]
  }).diagnostics.some(d => d.code === "WRONG_PIN"));

  // 9. 5V signal into ESP32 pin
  assert.ok(checkCircuitNetlist({
    parts,
    wires: [["uno:5V", "esp:D4"]]
  }).diagnostics.some(d => d.code === "ESP32_OVERVOLTAGE"));

  // 10. Overcurrent (> 20mA per pin, e.g. 50 ohm resistor -> (5-2)/50 = 60 mA)
  const overParts = [
    { id: "uno", type: "wokwi-arduino-uno", attrs: {} },
    { id: "r1", type: "wokwi-resistor", attrs: { value: "50" } },
    { id: "led1", type: "wokwi-led", attrs: { color: "red" } }
  ];
  assert.ok(checkCircuitNetlist({
    parts: overParts,
    wires: [["uno:8", "r1:1"], ["r1:2", "led1:A"], ["led1:C", "uno:GND.1"]]
  }).diagnostics.some(d => d.code === "OVERCURRENT"));
});

test("circuit-solver computes LED current, brightness, and differential voltage probes accurately", () => {
  assert.equal(Number(computeLedCurrentMa(5, 2.0, 220).toFixed(1)), 13.6);
  const parts = m1l1.rightPane.canvas.starterDiagram.parts;
  const wires = m1l1.rightPane.canvas.targetConnections;

  const highState = solveCircuitState({ parts, wires, pinStates: { "8": 1 }, pwmDuties: { "8": 1.0 } });
  assert.equal(highState.leds.led1.on, true);
  assert.equal(highState.leds.led1.currentMa, 13.64);
  assert.equal(probeVoltageDifference(highState, "uno:8", "uno:GND.1"), 5.0);
  assert.equal(probeVoltageDifference(highState, "led1:A", "uno:GND.1"), 2.0);

  const lowState = solveCircuitState({ parts, wires, pinStates: { "8": 0 }, pwmDuties: { "8": 0.0 } });
  assert.equal(lowState.leds.led1.on, false);
  assert.equal(lowState.leds.led1.currentMa, 0);
});

test("Golden Lab M1-L1: real arduino-cli compile + headless avr8js passes solution & challenge and rejects starter, wrong pin, & reversed LED fault", async () => {
  // Confirm real compiler binary works
  const cli = resolveArduinoCliBinary();
  assert.ok(fs.existsSync(cli) || cli === "arduino-cli.exe", "arduino-cli binary resolved");

  // 1. Starter code must compile cleanly (Section 6: 'It must still compile')
  const starterComp = await compileUnoSketch({ source: m1l1.starterCode });
  assert.equal(starterComp.ok, true, "M1-L1 starter code failed to compile: " + starterComp.rawOutput);
  const starterGrade = evaluateBlinkBehaviour({
    hex: starterComp.hex,
    parts: m1l1.rightPane.canvas.starterDiagram.parts,
    wires: m1l1.rightPane.canvas.targetConnections
  });
  assert.equal(starterGrade.passed, false, "Empty TODO starter must NOT pass blink behaviour test");

  // 2. Solution code compiles & passes D8 1000ms ±5% x 3 cycles in headless avr8js
  const solComp = await compileUnoSketch({ source: m1l1.solutionCode });
  assert.equal(solComp.ok, true, "M1-L1 solution code failed to compile: " + solComp.rawOutput);
  const solGrade = evaluateBlinkBehaviour({
    hex: solComp.hex,
    parts: m1l1.rightPane.canvas.starterDiagram.parts,
    wires: m1l1.rightPane.canvas.targetConnections,
    pin: "8",
    onMs: 1000,
    offMs: 1000,
    tolerancePct: 5,
    requiredCycles: 3
  });
  assert.equal(solGrade.passed, true, solGrade.reason);
  assert.equal(solGrade.highDurationsMs.length, 3);
  assert.equal(solGrade.lowDurationsMs.length, 3);

  // 3. Reversed LED fault diagram fails for the intended reason (REVERSED_LED) even with good HEX
  const faultGrade = evaluateBlinkBehaviour({
    hex: solComp.hex,
    parts: m1l1.faultDiagram.parts,
    wires: m1l1.faultDiagram.connections,
    pin: "8"
  });
  assert.equal(faultGrade.passed, false);
  assert.equal(faultGrade.stage, "wiring");
  assert.ok(faultGrade.diagnostics.some(d => d.code === "REVERSED_LED"));

  // 4. Challenge firmware (200ms on, 800ms off) passes challenge spec and fails 1000ms spec
  const chalCode = `const int LED_PIN = 8;\nvoid setup(){ pinMode(LED_PIN, OUTPUT); }\nvoid loop(){ digitalWrite(LED_PIN, HIGH); delay(200); digitalWrite(LED_PIN, LOW); delay(800); }\n`;
  const chalComp = await compileUnoSketch({ source: chalCode });
  assert.equal(chalComp.ok, true);
  assert.equal(evaluateBlinkBehaviour({
    hex: chalComp.hex,
    parts: m1l1.rightPane.canvas.starterDiagram.parts,
    wires: m1l1.rightPane.canvas.targetConnections,
    pin: "8", onMs: 1000, offMs: 1000
  }).passed, false);
  assert.equal(evaluateBlinkBehaviour({
    hex: chalComp.hex,
    parts: m1l1.rightPane.canvas.starterDiagram.parts,
    wires: m1l1.rightPane.canvas.targetConnections,
    pin: "8", onMs: 200, offMs: 800
  }).passed, true);

  // 5. Missing pinMode(8, OUTPUT) fails behaviour check
  const noPinModeCode = `const int LED_PIN = 8;\nvoid setup(){}\nvoid loop(){ digitalWrite(LED_PIN, HIGH); delay(1000); digitalWrite(LED_PIN, LOW); delay(1000); }\n`;
  const noPinModeComp = await compileUnoSketch({ source: noPinModeCode });
  assert.equal(noPinModeComp.ok, true);
  assert.equal(evaluateBlinkBehaviour({
    hex: noPinModeComp.hex,
    parts: m1l1.rightPane.canvas.starterDiagram.parts,
    wires: m1l1.rightPane.canvas.targetConnections,
    pin: "8"
  }).passed, false);

  // 6. Syntax error produces structured diagnostic on exact failing line
  const brokenComp = await compileUnoSketch({ source: "void setup() { pinMode(8, OUTPUT) }\nvoid loop() {}\n" });
  assert.equal(brokenComp.ok, false);
  assert.ok(brokenComp.diagnostics.length >= 1);
  assert.equal(brokenComp.diagnostics[0].line, 1);
});

test("AvrRunner open INPUT_PULLUP reads HIGH and pulled LOW reads 0", async () => {
  const pullupCode = `void setup(){ Serial.begin(9600); pinMode(2, INPUT_PULLUP); }\nvoid loop(){ Serial.write(digitalRead(2) == HIGH ? 'H' : 'L'); delay(20); }\n`;
  const comp = await compileUnoSketch({ source: pullupCode });
  assert.equal(comp.ok, true, comp.rawOutput);
  const runner = new AvrRunner();
  let rx = "";
  runner.onSerialByte = (b) => { rx += String.fromCharCode(b); };
  runner.loadHex(comp.hex);
  runner.stepSimMs(55);
  assert.ok(rx.includes("H"), "Open INPUT_PULLUP pin should read HIGH; got " + JSON.stringify(rx));
  rx = "";
  runner.setPinInput("2", false);
  runner.stepSimMs(55);
  assert.ok(rx.includes("L"), "Pin pulled LOW should read LOW; got " + JSON.stringify(rx));
});

test("AvrRunner measures 20ms PWM duty cycle on analogWrite pin", async () => {
  const pwmCode = `void setup(){ pinMode(9, OUTPUT); analogWrite(9, 64); }\nvoid loop(){}\n`;
  const comp = await compileUnoSketch({ source: pwmCode });
  assert.equal(comp.ok, true, comp.rawOutput);
  const runner = new AvrRunner();
  runner.loadHex(comp.hex);
  runner.stepSimMs(30);
  const duty = runner.getPwmDuty20ms("9");
  assert.ok(duty >= 0.22 && duty <= 0.28, `Expected analogWrite(9, 64) duty ~0.25, got ${duty}`);
});
