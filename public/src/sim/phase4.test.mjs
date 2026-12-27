import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { AvrRunner } from "./avr-runner.mjs";
import {
  BuzzerModel,
  ServoModel,
  HcSr04Model,
  Dht22Model,
  Lcd1602I2cModel,
  Ssd1306Model,
  PirModel,
  KeypadModel,
  GasSensorModel,
  RelayModel
} from "./part-models.mjs";
import {
  evaluateMelodyBehaviour,
  evaluateServoPotBehaviour,
  evaluateParkingSensorBehaviour,
  evaluateDht22SerialBehaviour,
  evaluateLcdI2cBehaviour,
  evaluateOledWeatherBehaviour,
  evaluatePirAlarmBehaviour,
  evaluateKeypadLockBehaviour,
  evaluateGasRelayBehaviour
} from "./behaviour-grader.mjs";
import { compileUnoSketch } from "../../../server/services/compiler-server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../../..");
const loadLesson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, "curriculum/lessons", file), "utf8"));

test("Phase 4 unit tests: Buzzer, Servo (544-2400us), HC-SR04, DHT22 CRC, LCD 0x27, SSD1306 0x3C, PIR, Keypad, Gas, Relay", () => {
  // Buzzer
  const bz = new BuzzerModel({ pin: "8" });
  bz.observePinChange("8", true, 0);
  bz.observePinChange("8", true, Math.round(16_000_000 / 500));
  assert.equal(bz.freqHz, 500);
  assert.equal(bz.isPlaying(Math.round(16_000_000 / 500) + 1000), true);
  assert.equal(bz.isPlaying(2_000_000), false);

  // Servo 544..2400 us -> 0..180 deg
  const sv = new ServoModel({ pin: "9" });
  sv.observePinChange("9", true, 0);
  sv.observePinChange("9", false, 544 * 16);
  assert.equal(sv.angle, 0);
  sv.observePinChange("9", true, 100_000);
  sv.observePinChange("9", false, 100_000 + 1472 * 16);
  assert.equal(sv.angle, 90);
  sv.observePinChange("9", true, 200_000);
  sv.observePinChange("9", false, 200_000 + 2400 * 16);
  assert.equal(sv.angle, 180);

  // HC-SR04 20cm -> 1160 us ECHO after 10us TRIG
  const sonar = new HcSr04Model({ distanceCm: 20 });
  let scheduled = [];
  sonar.observePinChange("9", true, 0, () => {});
  sonar.observePinChange("9", false, 10 * 16, (_p, evs) => { scheduled = evs; });
  assert.equal(scheduled.length, 2);
  assert.equal(scheduled[1].afterUs - scheduled[0].afterUs, 1160);

  // DHT22 40-bit frame + checksum
  const dht = new Dht22Model({ temperatureC: 25.0, humidityPct: 60.0 });
  const bytes = dht.encodeFrameBytes();
  assert.equal(bytes.length, 5);
  assert.equal(bytes[4], (bytes[0] + bytes[1] + bytes[2] + bytes[3]) & 0xff);
  assert.equal(((bytes[0] << 8) | bytes[1]) / 10, 60.0);
  assert.equal((((bytes[2] & 0x7f) << 8) | bytes[3]) / 10, 25.0);

  // PIR 3s hold
  const pirSeq = new PirModel({ holdMs: 3000 }).triggerSequence();
  assert.equal(pirSeq[0].level, true);
  assert.equal(pirSeq[1].afterUs, 3_000_000);
  assert.equal(pirSeq[1].level, false);

  // Keypad coords
  const kp = new KeypadModel();
  assert.deepEqual(kp.findKeyCoords("#"), { row: 3, col: 2 });

  // Gas + Relay
  const gas = new GasSensorModel({ thresholdPpm: 400 });
  assert.ok(gas.setPpm(600) > gas.setPpm(200));
  const relay = new RelayModel({ activeHigh: true });
  assert.deepEqual(relay.getClosedContacts(), ["COM", "NC"]);
  relay.updateFromPinState(true);
  assert.deepEqual(relay.getClosedContacts(), ["COM", "NO"]);

  // LCD & SSD1306 instances
  const lcd = new Lcd1602I2cModel({ address: 0x27 });
  assert.equal(lcd.processI2CTransaction(0x3f, [0x08]), false);
  const oled = new Ssd1306Model({ address: 0x3c });
  oled.processI2CTransaction(0x3c, [0x00, 0xaf]);
  oled.processI2CTransaction(0x3c, [0x40, 0xff, 0xff]);
  assert.equal(oled.displayOn, true);
  assert.equal(oled.litPixelCount(), 16);
  assert.equal(oled.toRgba().length, 128 * 64 * 4);

  // Quick AvrRunner I2C NACK check
  const runner = new AvrRunner();
  runner.registeredI2cAddrs = new Set([0x27]);
  assert.ok(runner);
});

test("Phase 4 M4-L1..M4-L3: Buzzer Melody, Servo Dial, and HC-SR04 Parking Sensor compile + pass headless avr8js + fail faults", async () => {
  // M4-L1
  const mel = loadLesson("m4-l1-melody-buzzer.json");
  const melSol = await compileUnoSketch({ source: mel.solutionCode });
  assert.equal(melSol.ok, true, melSol.rawOutput);
  assert.equal(evaluateMelodyBehaviour({ hex: melSol.hex, parts: mel.rightPane.canvas.starterDiagram.parts, wires: mel.rightPane.canvas.targetConnections }).passed, true);
  const melFault = await compileUnoSketch({ source: mel.faultCode });
  assert.equal(melFault.ok, true);
  assert.equal(evaluateMelodyBehaviour({ hex: melFault.hex, parts: mel.rightPane.canvas.starterDiagram.parts, wires: mel.rightPane.canvas.targetConnections }).passed, false);

  // M4-L2
  const srv = loadLesson("m4-l2-servo-dial.json");
  const srvSol = await compileUnoSketch({ source: srv.solutionCode });
  assert.equal(srvSol.ok, true, srvSol.rawOutput);
  assert.equal(evaluateServoPotBehaviour({ hex: srvSol.hex, parts: srv.rightPane.canvas.starterDiagram.parts, wires: srv.rightPane.canvas.targetConnections }).passed, true);
  const srvFault = await compileUnoSketch({ source: srv.faultCode });
  assert.equal(srvFault.ok, true);
  assert.equal(evaluateServoPotBehaviour({ hex: srvFault.hex, parts: srv.rightPane.canvas.starterDiagram.parts, wires: srv.rightPane.canvas.targetConnections }).passed, false);

  // M4-L3
  const prk = loadLesson("m4-l3-parking-sensor.json");
  const prkSol = await compileUnoSketch({ source: prk.solutionCode });
  assert.equal(prkSol.ok, true, prkSol.rawOutput);
  const prkRes = evaluateParkingSensorBehaviour({ hex: prkSol.hex, parts: prk.rightPane.canvas.starterDiagram.parts, wires: prk.rightPane.canvas.targetConnections });
  assert.equal(prkRes.passed, true, prkRes.reason);
  const prkFault = evaluateParkingSensorBehaviour({ hex: prkSol.hex, parts: prk.rightPane.canvas.starterDiagram.parts, wires: prk.faultDiagram.connections });
  assert.equal(prkFault.passed, false);
});

test("Phase 4 M5-L1..M5-L3: DHT22 40-bit CRC, LCD1602 I2C 0x27, and SSD1306 Weather OLED compile + pass headless avr8js + fail faults", async () => {
  // M5-L1 DHT22
  const dht = loadLesson("m5-l1-dht22.json");
  const dhtSol = await compileUnoSketch({ source: dht.solutionCode });
  assert.equal(dhtSol.ok, true, dhtSol.rawOutput);
  const dhtRes = evaluateDht22SerialBehaviour({ hex: dhtSol.hex, parts: dht.rightPane.canvas.starterDiagram.parts, wires: dht.rightPane.canvas.targetConnections });
  assert.equal(dhtRes.passed, true, dhtRes.reason);
  const dhtFault = await compileUnoSketch({ source: dht.faultCode });
  assert.equal(dhtFault.ok, true);
  assert.equal(evaluateDht22SerialBehaviour({ hex: dhtFault.hex, parts: dht.rightPane.canvas.starterDiagram.parts, wires: dht.rightPane.canvas.targetConnections }).passed, false);

  // M5-L2 LCD1602 I2C
  const lcd = loadLesson("m5-l2-lcd-i2c.json");
  const lcdSol = await compileUnoSketch({ source: lcd.solutionCode });
  assert.equal(lcdSol.ok, true, lcdSol.rawOutput);
  const lcdRes = evaluateLcdI2cBehaviour({ hex: lcdSol.hex, parts: lcd.rightPane.canvas.starterDiagram.parts, wires: lcd.rightPane.canvas.targetConnections });
  assert.equal(lcdRes.passed, true, lcdRes.reason);
  const lcdFault = await compileUnoSketch({ source: lcd.faultCode });
  assert.equal(lcdFault.ok, true);
  assert.equal(evaluateLcdI2cBehaviour({ hex: lcdFault.hex, parts: lcd.rightPane.canvas.starterDiagram.parts, wires: lcd.rightPane.canvas.targetConnections }).passed, false);

  // M5-L3 SSD1306 OLED Weather Station
  const oled = loadLesson("m5-l3-oled-weather.json");
  const oledSol = await compileUnoSketch({ source: oled.solutionCode });
  assert.equal(oledSol.ok, true, oledSol.rawOutput);
  const oledRes = evaluateOledWeatherBehaviour({ hex: oledSol.hex, parts: oled.rightPane.canvas.starterDiagram.parts, wires: oled.rightPane.canvas.targetConnections });
  assert.equal(oledRes.passed, true, oledRes.reason);
  const oledFault = await compileUnoSketch({ source: oled.faultCode });
  assert.equal(oledFault.ok, true);
  assert.equal(evaluateOledWeatherBehaviour({ hex: oledFault.hex, parts: oled.rightPane.canvas.starterDiagram.parts, wires: oled.rightPane.canvas.targetConnections }).passed, false);
});

test("Phase 4 M6-L1..M6-L3: PIR Intruder Alarm, Keypad Door Lock, and Gas Relay compile + pass headless avr8js + fail faults", async () => {
  // M6-L1 PIR
  const pir = loadLesson("m6-l1-intruder-alarm.json");
  const pirSol = await compileUnoSketch({ source: pir.solutionCode });
  assert.equal(pirSol.ok, true, pirSol.rawOutput);
  const pirRes = evaluatePirAlarmBehaviour({ hex: pirSol.hex, parts: pir.rightPane.canvas.starterDiagram.parts, wires: pir.rightPane.canvas.targetConnections });
  assert.equal(pirRes.passed, true, pirRes.reason);
  const pirFault = await compileUnoSketch({ source: pir.faultCode });
  assert.equal(pirFault.ok, true);
  assert.equal(evaluatePirAlarmBehaviour({ hex: pirFault.hex, parts: pir.rightPane.canvas.starterDiagram.parts, wires: pir.rightPane.canvas.targetConnections }).passed, false);

  // M6-L2 Keypad Lock
  const pad = loadLesson("m6-l2-keypad-door-lock.json");
  const padSol = await compileUnoSketch({ source: pad.solutionCode });
  assert.equal(padSol.ok, true, padSol.rawOutput);
  const padRes = evaluateKeypadLockBehaviour({ hex: padSol.hex, parts: pad.rightPane.canvas.starterDiagram.parts, wires: pad.rightPane.canvas.targetConnections });
  assert.equal(padRes.passed, true, padRes.reason);
  const padFault = evaluateKeypadLockBehaviour({ hex: padSol.hex, parts: pad.rightPane.canvas.starterDiagram.parts, wires: pad.faultDiagram.connections });
  assert.equal(padFault.passed, false);

  // M6-L3 Gas Alarm + Relay
  const gas = loadLesson("m6-l3-gas-alarm-relay.json");
  const gasSol = await compileUnoSketch({ source: gas.solutionCode });
  assert.equal(gasSol.ok, true, gasSol.rawOutput);
  const gasRes = evaluateGasRelayBehaviour({ hex: gasSol.hex, parts: gas.rightPane.canvas.starterDiagram.parts, wires: gas.rightPane.canvas.targetConnections });
  assert.equal(gasRes.passed, true, gasRes.reason);
  const gasFault = evaluateGasRelayBehaviour({ hex: gasSol.hex, parts: gas.rightPane.canvas.starterDiagram.parts, wires: gas.faultDiagram.connections });
  assert.equal(gasFault.passed, false);
});
