import test from "node:test";
import assert from "node:assert/strict";
import { validateLessonObject, PART_PIN_REGISTRY, isValidBreadboardPin } from "./validate-lessons.mjs";

function makeValidLesson() {
  return {
    id: "m1-l1-sample",
    wave: 1,
    module: 1,
    order: 1,
    title: "Sample LED Circuit",
    board: "wokwi-arduino-uno",
    fqbn: "arduino:avr:uno",
    supportedLanguages: ["arduino-cpp", "bare-metal-c", "avr-assembly"],
    leftPane: {
      questionPrompt: "Wire an LED with a 220 ohm resistor to pin 13 and GND.",
      terminalCards: [
        {
          partType: "wokwi-led",
          physicalRule: "Long leg is Anode (+), flat rim side is Cathode (-).",
          pins: ["A", "C"],
        },
      ],
      steps: {
        theory: { summary: "LEDs require a current-limiting resistor.", formula: "I = (Vcc - Vf) / R" },
        calculate: { prompt: "Compute current for 5V, Vf=2V, R=220", expectedValue: 13.6, unit: "mA", tolerance: 1.5 },
        build: { instructions: ["Connect pin 13 to resistor:1", "Connect resistor:2 to led1:A", "Connect led1:C to GND.1"] },
        measure: { probePoints: ["led1:A", "led1:C"], expectedReadings: [{ metric: "current_mA", min: 10, max: 16 }] },
        explain: { prompt: "Why is current ~13.6 mA instead of 22.7 mA?", keyConcepts: ["forward voltage drop"] },
        fixFault: { faultDescription: "LED placed backwards", expectedDiagnosis: "Anode/Cathode reversed" },
        challenge: { prompt: "Change resistor to 1k and predict brightness", acceptanceRules: ["current between 2mA and 4mA"] },
      },
      hints: [
        "What current do you expect before building?",
        "Check which LED leg connects toward pin 13.",
        "Anode (A) goes positive; Cathode (C) returns to GND.",
        "Wire uno:13 -> r1:1 -> r1:2 -> led1:A -> led1:C -> uno:GND.1.",
      ],
      aiTutorContext: {
        persona: "lab-assistant",
        maxAutoHintLevel: 2,
        commonMistakes: ["LED reversed", "Missing resistor"],
      },
    },
    rightPane: {
      defaultMode: "canvas",
      toggleModes: ["canvas", "code"],
      canvas: {
        allowedParts: ["wokwi-arduino-uno", "wokwi-resistor", "wokwi-led"],
        starterDiagram: {
          version: 1,
          editor: "wokwi",
          parts: [
            { id: "uno", type: "wokwi-arduino-uno", top: 0, left: 0, attrs: {} },
            { id: "r1", type: "wokwi-resistor", top: 0, left: 260, attrs: { value: "220" } },
            { id: "led1", type: "wokwi-led", top: 0, left: 360, attrs: { color: "red" } },
          ],
          connections: [],
        },
        targetConnections: [
          ["uno:13", "r1:1", "red", []],
          ["r1:2", "led1:A", "green", []],
          ["led1:C", "uno:GND.1", "black", []],
        ],
        faultDiagram: {
          version: 1,
          editor: "wokwi",
          parts: [
            { id: "uno", type: "wokwi-arduino-uno", top: 0, left: 0, attrs: {} },
            { id: "r1", type: "wokwi-resistor", top: 0, left: 260, attrs: { value: "220" } },
            { id: "led1", type: "wokwi-led", top: 0, left: 360, attrs: { color: "red" } },
          ],
          connections: [
            ["uno:13", "r1:1", "red", []],
            ["r1:2", "led1:C", "green", []],
            ["led1:A", "uno:GND.1", "black", []],
          ],
        },
      },
      code: {
        defaultLanguage: "arduino-cpp",
        variants: {
          "arduino-cpp": {
            filename: "sketch.ino",
            starterCode: "void setup() {}\nvoid loop() {}\n",
            solutionCode: "void setup(){ pinMode(13, OUTPUT); }\nvoid loop(){ digitalWrite(13, HIGH); }\n",
          },
          "bare-metal-c": {
            filename: "main.c",
            starterCode: "#include <avr/io.h>\nint main(void){ while(1){} }\n",
            solutionCode: "#include <avr/io.h>\nint main(void){ DDRB |= (1<<DDB5); PORTB |= (1<<PORTB5); while(1){} }\n",
          },
          "avr-assembly": {
            filename: "blink.S",
            starterCode: "; DDRB bit 5\n",
            solutionCode: "sbi 0x04, 5\nsbi 0x05, 5\n",
          },
        },
      },
    },
    checkerRules: {
      requireCompleteCircuit: true,
      forbidDirectLedShort: true,
      expectedPinStates: [{ partId: "uno", pin: "13", state: "HIGH" }],
    },
  };
}

test("accepts valid split-pane lesson with verified Wokwi pins", () => {
  const errors = validateLessonObject(makeValidLesson(), "sample.json");
  assert.deepEqual(errors, []);
});

test("rejects unknown Wokwi part type", () => {
  const lesson = makeValidLesson();
  lesson.rightPane.canvas.allowedParts.push("wokwi-fake-sensor");
  const errors = validateLessonObject(lesson, "bad-part.json");
  assert.ok(errors.some((e) => e.includes("wokwi-fake-sensor")));
});

test("rejects invalid pin name on verified Wokwi part", () => {
  const lesson = makeValidLesson();
  lesson.rightPane.canvas.targetConnections.push(["led1:POS", "uno:13", "red", []]);
  const errors = validateLessonObject(lesson, "bad-pin.json");
  assert.ok(errors.some((e) => e.includes("led1:POS")));
});

test("rejects missing rightPane toggleModes or missing code variant", () => {
  const lesson = makeValidLesson();
  lesson.rightPane.toggleModes = ["canvas"];
  delete lesson.rightPane.code.variants["bare-metal-c"];
  const errors = validateLessonObject(lesson, "bad-ui.json");
  assert.ok(errors.some((e) => e.includes("toggleModes")));
  assert.ok(errors.some((e) => e.includes("bare-metal-c")));
});

test("rejects fewer than 4 tutor hint levels", () => {
  const lesson = makeValidLesson();
  lesson.leftPane.hints = ["only one hint"];
  const errors = validateLessonObject(lesson, "bad-hints.json");
  assert.ok(errors.some((e) => e.includes("4 hint")));
});

test("validates breadboard pin formats for full, half, and mini", () => {
  assert.equal(isValidBreadboardPin("wokwi-breadboard", "1t.a"), true);
  assert.equal(isValidBreadboardPin("wokwi-breadboard", "63b.j"), true);
  assert.equal(isValidBreadboardPin("wokwi-breadboard", "tp.50"), true);
  assert.equal(isValidBreadboardPin("wokwi-breadboard-half", "30t.e"), true);
  assert.equal(isValidBreadboardPin("wokwi-breadboard-half", "31t.a"), false);
  assert.equal(isValidBreadboardPin("wokwi-breadboard-mini", "17b.j"), true);
  assert.equal(isValidBreadboardPin("wokwi-breadboard-mini", "tp.1"), false);
  assert.ok(PART_PIN_REGISTRY["wokwi-buzzer"].includes("1"));
  assert.ok(PART_PIN_REGISTRY["wokwi-buzzer"].includes("2"));
});

test("rejects invalid pin or missing prompts inside rightPane.canvas.wiringSteps", () => {
  const lesson = makeValidLesson();
  lesson.rightPane.canvas.wiringSteps = [
    {
      from: "uno:13",
      to: "led1:BADPIN",
      color: "red",
      fromPrompt: "Click pin 13",
      toPrompt: "",
      why: "Signals LED"
    }
  ];
  const errors = validateLessonObject(lesson, "bad-wiring-steps.json");
  assert.ok(errors.some((e) => e.includes("wiringSteps")));
  assert.ok(errors.some((e) => e.includes("led1:BADPIN")));
});
