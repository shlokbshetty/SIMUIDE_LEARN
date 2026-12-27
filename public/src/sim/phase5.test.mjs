import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { compileUnoSketch, getCompilerHealthPayload, validateSourceSecurity } from "../../../server/services/compiler-server.mjs";
import { Esp32PreviewRunner } from "./esp32-preview-runner.mjs";
import {
  evaluatePortRegisterBehaviour,
  evaluateTimerInterruptBehaviour,
  evaluateInlineAsmBehaviour,
  evaluateEsp32StaticLab
} from "./behaviour-grader.mjs";
import { checkCircuitNetlist } from "./wiring-checker.mjs";
import { solveCircuitState } from "./circuit-solver.mjs";

import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LESSONS_DIR = path.resolve(__dirname, "../../../curriculum/lessons");

function loadLesson(file) {
  return JSON.parse(fs.readFileSync(path.join(LESSONS_DIR, file), "utf8"));
}

test("Phase 5A M7-L1..M7-L3: Port registers, Timer1+INT0 volatile, and Inline ASM sbi/cbi compile + pass avr8js + fail faults", async () => {
  // M7-L1 Port registers + D12 preservation
  const reg = loadLesson("m7-l1-port-registers.json");
  const regSol = await compileUnoSketch({ source: reg.solutionCode });
  assert.equal(regSol.ok, true, regSol.rawOutput);
  const regRes = evaluatePortRegisterBehaviour({
    hex: regSol.hex,
    source: reg.solutionCode,
    parts: reg.rightPane.canvas.starterDiagram.parts,
    wires: reg.rightPane.canvas.targetConnections
  });
  assert.equal(regRes.passed, true, regRes.reason);

  // M7-L1 Fault: destructive PORTB = (1<<5) clears bit 4 (D12 held HIGH)
  const regFault = await compileUnoSketch({ source: reg.faultCode });
  assert.equal(regFault.ok, true, regFault.rawOutput);
  const regFaultRes = evaluatePortRegisterBehaviour({
    hex: regFault.hex,
    source: reg.faultCode,
    parts: reg.rightPane.canvas.starterDiagram.parts,
    wires: reg.rightPane.canvas.targetConnections
  });
  assert.equal(regFaultRes.passed, false);

  // M7-L2 Timers + INT0
  const tim = loadLesson("m7-l2-timers-interrupts.json");
  const timSol = await compileUnoSketch({ source: tim.solutionCode });
  assert.equal(timSol.ok, true, timSol.rawOutput);
  const timRes = evaluateTimerInterruptBehaviour({
    hex: timSol.hex,
    source: tim.solutionCode,
    parts: tim.rightPane.canvas.starterDiagram.parts,
    wires: tim.rightPane.canvas.targetConnections
  });
  assert.equal(timRes.passed, true, timRes.reason);

  // M7-L2 Fault: shared ISR flag missing volatile
  const timFault = await compileUnoSketch({ source: tim.faultCode });
  assert.equal(timFault.ok, true, timFault.rawOutput);
  const timFaultRes = evaluateTimerInterruptBehaviour({
    hex: timFault.hex,
    source: tim.faultCode,
    parts: tim.rightPane.canvas.starterDiagram.parts,
    wires: tim.rightPane.canvas.targetConnections
  });
  assert.equal(timFaultRes.passed, false);

  // M7-L3 Inline ASM sbi/cbi
  const asm = loadLesson("m7-l3-inline-assembly.json");
  const asmSol = await compileUnoSketch({ source: asm.solutionCode });
  assert.equal(asmSol.ok, true, asmSol.rawOutput);
  const asmRes = evaluateInlineAsmBehaviour({
    hex: asmSol.hex,
    source: asm.solutionCode,
    parts: asm.rightPane.canvas.starterDiagram.parts,
    wires: asm.rightPane.canvas.targetConnections
  });
  assert.equal(asmRes.passed, true, asmRes.reason);

  // M7-L3 Fault: sbi/cbi on DDRB 0x04 instead of PORTB 0x05 never drives D13 HIGH
  const asmFault = await compileUnoSketch({ source: asm.faultCode });
  assert.equal(asmFault.ok, true, asmFault.rawOutput);
  const asmFaultRes = evaluateInlineAsmBehaviour({
    hex: asmFault.hex,
    source: asm.faultCode,
    parts: asm.rightPane.canvas.starterDiagram.parts,
    wires: asm.rightPane.canvas.targetConnections
  });
  assert.equal(asmFaultRes.passed, false);
});

test("Phase 5B M8-L1..M9-L3: ESP32 3.3V logic, divider <=3.4V, input-only D34, overvoltage, and static honesty checks", () => {
  // M8-L1: ESP32 D2 = 3.3V -> 5.9 mA; Fault on D34 input-only fails
  const e1 = loadLesson("m8-l1-esp32-pins-blink.json");
  const e1Sol = solveCircuitState({
    parts: e1.rightPane.canvas.starterDiagram.parts,
    wires: e1.rightPane.canvas.targetConnections
  });
  assert.equal(e1Sol.netCheck.ok, true);
  assert.ok(Math.abs(e1Sol.leds.led1.peakMa - 5.91) < 0.25, `Expected ~5.91 mA, got ${e1Sol.leds.led1.peakMa}`);
  const e1Fault = checkCircuitNetlist({
    parts: e1.rightPane.canvas.starterDiagram.parts,
    wires: e1.faultDiagram.connections
  });
  assert.equal(e1Fault.ok, false);
  assert.equal(e1Fault.diagnostics[0].code, "WRONG_PIN");

  // M8-L2: Voltage divider (1k/2k) -> esp:D18 <= 3.4V; direct 5V ECHO fault caught
  const e2 = loadLesson("m8-l2-esp32-voltage-divider.json");
  const e2Res = evaluateEsp32StaticLab({
    lessonId: e2.id,
    source: e2.solutionCode,
    parts: e2.rightPane.canvas.starterDiagram.parts,
    wires: e2.rightPane.canvas.targetConnections,
    expectedPins: e2.checkerRules.expectedPinStates
  });
  assert.equal(e2Res.passed, true, e2Res.reason);
  assert.equal(e2Res.executed, false);
  assert.ok(Math.abs(e2Res.solved.nodeVolts["esp:D18"] - 3.333) < 0.05);
  const e2Fault = evaluateEsp32StaticLab({
    lessonId: e2.id,
    source: e2.solutionCode,
    parts: e2.rightPane.canvas.starterDiagram.parts,
    wires: e2.faultDiagram.connections
  });
  assert.equal(e2Fault.passed, false);
  assert.equal(e2Fault.diagnostics[0].code, "ESP32_OVERVOLTAGE");

  // M8-L3: 3.3V ADC pot + ledcAttach; 5V VIN pot fault caught
  const e3 = loadLesson("m8-l3-esp32-adc-pwm.json");
  const e3Res = evaluateEsp32StaticLab({
    lessonId: e3.id,
    source: e3.solutionCode,
    parts: e3.rightPane.canvas.starterDiagram.parts,
    wires: e3.rightPane.canvas.targetConnections,
    expectedPins: e3.checkerRules.expectedPinStates
  });
  assert.equal(e3Res.passed, true, e3Res.reason);
  const e3Fault = evaluateEsp32StaticLab({
    lessonId: e3.id,
    source: e3.solutionCode,
    parts: e3.rightPane.canvas.starterDiagram.parts,
    wires: e3.faultDiagram.connections
  });
  assert.equal(e3Fault.passed, false);
  assert.equal(e3Fault.diagnostics[0].code, "ESP32_OVERVOLTAGE");

  // M9-L1..M9-L3: Wi-Fi, Camera Doorbell, MQTT static checks pass solutions & fail faults
  for (const file of ["m9-l1-wifi-web-led.json", "m9-l2-camera-doorbell.json", "m9-l3-mqtt-capstone.json"]) {
    const l = loadLesson(file);
    const passRes = evaluateEsp32StaticLab({
      lessonId: l.id,
      source: l.solutionCode,
      parts: l.rightPane.canvas.starterDiagram.parts,
      wires: l.rightPane.canvas.targetConnections,
      expectedPins: l.checkerRules.expectedPinStates
    });
    assert.equal(passRes.passed, true, `${file}: ${passRes.reason}`);
    assert.equal(passRes.executed, false);
    const failRes = evaluateEsp32StaticLab({
      lessonId: l.id,
      source: l.faultCode,
      parts: l.rightPane.canvas.starterDiagram.parts,
      wires: l.rightPane.canvas.targetConnections,
      expectedPins: l.checkerRules.expectedPinStates
    });
    assert.equal(failRes.passed, false, `${file} fault should fail`);
  }
});

test("Issue #14: ESP32 compiler health, FQBN/library validation, and Esp32PreviewRunner behavioral preview", async () => {
  const health = getCompilerHealthPayload();
  assert.equal(typeof health.esp32Core, "boolean");
  assert.ok(health.esp32Core || typeof health.esp32InstallCommand === "string");

  // WiFi.h / WebServer.h / PubSubClient.h are allowlisted
  const m9 = loadLesson("m9-l1-wifi-web-led.json");
  const sec = validateSourceSecurity(m9.solutionCode);
  assert.equal(sec.ok, true, "ESP32 WiFi/WebServer headers must pass security allowlist");

  // Unsupported FQBN still rejected cleanly; esp32:esp32:esp32 accepted
  const badFqbn = await compileUnoSketch({ source: "void setup(){} void loop(){}", fqbn: "unknown:board:foo" });
  assert.equal(badFqbn.ok, false);
  const missingCliEsp = await compileUnoSketch({
    source: m9.solutionCode,
    fqbn: "esp32:esp32:esp32",
    cliBinary: "nonexistent-arduino-cli-xyz"
  });
  assert.equal(missingCliEsp.ok, false);
  assert.equal(missingCliEsp.missingTool, "arduino-cli");

  // Esp32PreviewRunner behavioral tests:
  // 1) M8-L3 ledcWrite PWM tracks analog voltage
  const e3 = loadLesson("m8-l3-esp32-adc-pwm.json");
  const pwms = [];
  const rPwm = new Esp32PreviewRunner({
    source: e3.solutionCode,
    lessonId: e3.id,
    onPwmChange: (pin, duty) => pwms.push({ pin, duty })
  });
  rPwm.setAnalogVolts("34", 3.3);
  assert.equal(pwms[pwms.length - 1].pin, "D2");
  assert.ok(pwms[pwms.length - 1].duty > 0.95);

  // 2) M9-L1 WebServer handles /on & /off only when handleClient() is present
  const webPins = [];
  const rWebOk = new Esp32PreviewRunner({
    source: m9.solutionCode,
    lessonId: m9.id,
    onPinChange: (pin, lvl) => webPins.push({ pin, lvl })
  });
  assert.equal(rWebOk.handleWebRoute("/on"), true);
  assert.equal(webPins[0].lvl, 1);
  assert.equal(rWebOk.handleWebRoute("/off"), true);
  assert.equal(webPins[1].lvl, 0);

  const rWebFault = new Esp32PreviewRunner({ source: m9.faultCode, lessonId: m9.id });
  assert.equal(rWebFault.handleWebRoute("/on"), false);

  // 3) M9-L3 MQTT subscribe only triggers on matching topic
  const m9Mqtt = loadLesson("m9-l3-mqtt-capstone.json");
  const mqttPins = [];
  const rMqtt = new Esp32PreviewRunner({
    source: m9Mqtt.solutionCode,
    lessonId: m9Mqtt.id,
    onPinChange: (pin, lvl) => mqttPins.push({ pin, lvl })
  });
  assert.equal(rMqtt.receiveMqttMessage("lab/led", "1"), true);
  assert.equal(mqttPins[0].lvl, 1);
  assert.equal(rMqtt.receiveMqttMessage("wrong/topic", "1"), false);
});
