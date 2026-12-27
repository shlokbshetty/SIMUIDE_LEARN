import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import "../../public/curriculum/preview/wiring-check.js";

const check = globalThis.checkLessonWiring;
const folder = new URL("../lessons/", import.meta.url);
const lessons = readdirSync(folder).filter(name => /^m\d+.*\.json$/.test(name))
  .map(name => JSON.parse(readFileSync(new URL(name, folder), "utf8")));
const byId = id => lessons.find(lesson => lesson.id === id);

test("every guided wire advances the diagram by one, regardless of order, direction or color", () => {
  assert.ok(lessons.length);
  for (const lesson of lessons) {
    const { targetConnections: target, wiringSteps } = lesson.rightPane.canvas;
    const wires = wiringSteps.map(({ from, to }) => [to, from, "purple", []]);
    for (let i = 0; i <= wires.length; i++) {
      const result = check(lesson, wires.slice(0, i).reverse());
      assert.equal(result.total, target.length, lesson.id);
      assert.equal(result.matched, i, lesson.id);
      assert.equal(result.ok, i === target.length, lesson.id);
      assert.deepEqual(result.missing, target.slice(i), lesson.id);
      assert.deepEqual(result.extra, [], lesson.id);
    }
  }
});

test("one missing wire, a duplicate or an extra cannot pass a complete diagram", () => {
  for (const lesson of lessons) {
    const target = lesson.rightPane.canvas.targetConnections;
    for (const wire of target) {
      const result = check(lesson, target.filter(t => t !== wire));
      assert.equal(result.ok, false, lesson.id);
      assert.equal(result.missing[0], wire, lesson.id);
    }
    for (const added of [target[0], [target[0][0], target[1][0]]]) {
      const result = check(lesson, [...target, added]);
      assert.equal(result.ok, false, lesson.id);
      assert.equal(result.matched, target.length, lesson.id);
      assert.deepEqual(result.extra, [added], lesson.id);
    }
  }
});

test("all planted wiring faults fail, code-only scenarios still match the wiring", () => {
  const codeOnly = [
    "m1-l2-traffic-light", "m1-l3-led-chaser",
    "m2-l1-button-pullup", "m2-l2-debounced-toggle", "m2-l3-pedestrian-crossing",
    "m3-l3-night-light",
    "m4-l1-melody-buzzer", "m4-l2-servo-dial",
    "m5-l1-dht22", "m5-l2-lcd-i2c", "m5-l3-oled-weather",
    "m6-l1-intruder-alarm",
    "m7-l1-port-registers", "m7-l2-timers-interrupts", "m7-l3-inline-assembly",
    "m9-l1-wifi-web-led", "m9-l2-camera-doorbell", "m9-l3-mqtt-capstone"
  ];
  for (const lesson of lessons) {
    const result = check(lesson, lesson.rightPane.canvas.faultDiagram.connections);
    assert.equal(result.ok, codeOnly.includes(lesson.id), lesson.id);
    assert.ok(result.reason);
  }
});

test("ESP32 and DHT22 rendered labels match the corresponding lesson terminals", () => {
  const lesson = byId("m9-l3-mqtt-capstone");
  const manual = [
    ["dht1:VCC", "esp:3V3"], ["dht1:SDA", "esp:D4"], ["dht1:GND", "esp:GND.1"],
    ["esp:D2", "r1:1"], ["r1:2", "led1:A"], ["led1:C", "esp:GND.2"]
  ];
  assert.equal(check(lesson, manual).ok, true);
  assert.equal(check(lesson, [...manual.slice(0, -1), ["esp:D4", "led1:C"]]).ok, false);
  assert.equal(check.lessonPin("board-ssd1306", "VIN"), "VCC");
  assert.equal(check.lessonPin("board-esp32-devkit-c-v4", "VIN"), "5V");
  assert.equal(check.lessonPin("board-esp32-devkit-c-v4", "GND.1"), "GND.1");
  assert.equal(check.lessonPin("wokwi-arduino-uno", "VIN"), "VIN");
});

test("identify rail shorts, hidden breadboard connections and unsafe LED wiring", () => {
  const lesson = byId("m0-l1-breadboard");
  const target = lesson.rightPane.canvas.targetConnections;
  assert.match(check(lesson, [...target, ["bb:tp.12", "bb:tn.7"]]).reason, /power.*ground/i);
  assert.match(check(lesson, [...target, ["bb:5t.c", "bb:5b.g"]]).reason, /legs.*shorted/);
  assert.match(check(lesson, [...target, ["bb:tp.2", "bb:5t.b"]]).reason, /bypassed/);
  const led = byId("m0-l2-complete-circuit");
  assert.equal(check(led, led.rightPane.canvas.faultDiagram.connections).ok, false);
  const series = byId("m0-l3-ohm-series-parallel");
  assert.equal(check(series, series.rightPane.canvas.faultDiagram.connections).ok, false);
});
