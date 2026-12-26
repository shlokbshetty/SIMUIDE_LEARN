import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import os from "node:os";
import { fileURLToPath } from "node:url";

const UNO_PINS = [
  "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13",
  "A0", "A1", "A2", "A3", "A4", "A5", "A4.2", "A5.2",
  "VIN", "5V", "3.3V", "GND.1", "GND.2", "GND.3", "IOREF", "AREF", "RESET",
];

const ESP32_DEVKIT_V1_PINS = [
  "EN", "VP", "VN", "D34", "D35", "D32", "D33", "D25", "D26", "D27", "D14", "D12", "D13", "GND.2", "VIN",
  "D23", "D22", "TX0", "RX0", "D21", "D19", "D18", "D5", "TX2", "RX2", "D4", "D2", "D15", "GND.1", "3V3",
];

const ESP32_DEVKITC_V4_PINS = [
  "3V3", "EN", "VP", "VN", "34", "35", "32", "33", "25", "26", "27", "14", "12", "GND.1", "13",
  "D2", "D3", "CMD", "5V", "GND.2", "23", "22", "TX", "RX", "21", "GND.3", "19", "18", "5", "17",
  "16", "4", "0", "2", "15", "D1", "D0", "CLK",
];

export const PART_PIN_REGISTRY = {
  "wokwi-arduino-uno": UNO_PINS,
  "wokwi-esp32-devkit-v1": ESP32_DEVKIT_V1_PINS,
  "board-esp32-devkit-c-v4": ESP32_DEVKITC_V4_PINS,
  "wokwi-led": ["A", "C"],
  "wokwi-rgb-led": ["R", "G", "B", "COM"],
  "wokwi-resistor": ["1", "2"],
  "wokwi-pushbutton": ["1.l", "1.r", "2.l", "2.r"],
  "wokwi-pushbutton-6mm": ["1.l", "1.r", "2.l", "2.r"],
  "wokwi-slide-switch": ["1", "2", "3"],
  "wokwi-potentiometer": ["GND", "SIG", "VCC"],
  "wokwi-buzzer": ["1", "2"],
  "wokwi-servo": ["PWM", "V+", "GND"],
  "wokwi-photoresistor-sensor": ["VCC", "GND", "DO", "AO"],
  "wokwi-ntc-temperature-sensor": ["VCC", "OUT", "GND"],
  "wokwi-hc-sr04": ["VCC", "TRIG", "ECHO", "GND"],
  "wokwi-dht22": ["VCC", "SDA", "NC", "GND"],
  "wokwi-pir-motion-sensor": ["GND", "OUT", "VCC"],
  "wokwi-gas-sensor": ["VCC", "GND", "DOUT", "AOUT"],
  "wokwi-relay-module": ["VCC", "GND", "IN", "NC", "COM", "NO"],
  "wokwi-lcd1602": [
    "GND", "VCC", "SDA", "SCL", "VSS", "VDD", "V0", "RS", "RW", "E",
    "D0", "D1", "D2", "D3", "D4", "D5", "D6", "D7", "A", "K",
  ],
  "board-ssd1306": ["GND", "VCC", "SCL", "SDA"],
  "wokwi-ssd1306": ["DATA", "CLK", "DC", "RST", "CS", "3V3", "VIN", "GND"],
  "custom-camera-module": ["VCC", "GND", "TRIG", "OUT"],
  "wokwi-neopixel": ["VDD", "DOUT", "VSS", "DIN"],
  "wokwi-7segment": ["A", "B", "C", "D", "E", "F", "G", "DP", "COM", "DIG1", "DIG2", "DIG3", "DIG4", "CLN"],
  "wokwi-membrane-keypad": ["R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4"],
  "wokwi-ky-040": ["CLK", "DT", "SW", "VCC", "GND"],
  "wokwi-mpu6050": ["VCC", "GND", "SCL", "SDA", "XDA", "XCL", "AD0", "INT"],
  "wokwi-ds1307": ["5V", "GND", "SDA", "SCL", "SQW"],
  "board-mfrc522": ["VCC", "RST", "GND", "IRQ", "MISO", "MOSI", "SCK", "SDA"],
  "wokwi-microsd-card": ["VCC", "GND", "DI", "DO", "SCK", "CS"],
  "wokwi-ir-receiver": ["DAT", "GND", "VCC"],
  "wokwi-74hc595": ["DS", "SHCP", "STCP", "OE", "MR", "VCC", "GND", "Q0", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q7S"],
  "wokwi-stepper-motor": ["A-", "A+", "B+", "B-"],
  "wokwi-a4988": ["ENABLE", "MS1", "MS2", "MS3", "RESET", "SLEEP", "STEP", "DIR", "VMOT", "GND", "2B", "2A", "1A", "1B", "VDD"],
  "wokwi-breadboard": [],
  "wokwi-breadboard-half": [],
  "wokwi-breadboard-mini": [],
};

const BB_MAX_COLS = {
  "wokwi-breadboard": { cols: 63, rails: 50 },
  "wokwi-breadboard-half": { cols: 30, rails: 25 },
  "wokwi-breadboard-mini": { cols: 17, rails: 0 },
};

export function isValidBreadboardPin(partType, pin) {
  const spec = BB_MAX_COLS[partType];
  if (!spec) return false;
  const railMatch = /^(tp|tn|bp|bn)\.(\d+)$/.exec(pin);
  if (railMatch) {
    const idx = Number(railMatch[2]);
    return spec.rails > 0 && idx >= 1 && idx <= spec.rails;
  }
  const topMatch = /^(\d+)t\.([a-e])$/.exec(pin);
  if (topMatch) {
    const col = Number(topMatch[1]);
    return col >= 1 && col <= spec.cols;
  }
  const botMatch = /^(\d+)b\.([f-j])$/.exec(pin);
  if (botMatch) {
    const col = Number(botMatch[1]);
    return col >= 1 && col <= spec.cols;
  }
  return false;
}

function validatePinRef(ref, partTypesById, contextLabel, errors) {
  if (typeof ref !== "string" || !ref.includes(":")) {
    errors.push(`${contextLabel}: invalid pin reference "${ref}"`);
    return;
  }
  const colonIdx = ref.indexOf(":");
  const partId = ref.slice(0, colonIdx);
  const pinName = ref.slice(colonIdx + 1);
  if (partId === "$serialMonitor") return;

  const partType = partTypesById.get(partId);
  if (!partType) {
    errors.push(`${contextLabel}: unknown part id in "${ref}"`);
    return;
  }
  if (partType.startsWith("wokwi-breadboard")) {
    if (!isValidBreadboardPin(partType, pinName)) {
      errors.push(`${contextLabel}: invalid breadboard pin "${ref}" for ${partType}`);
    }
    return;
  }
  const allowedPins = PART_PIN_REGISTRY[partType];
  if (!allowedPins || !allowedPins.includes(pinName)) {
    errors.push(`${contextLabel}: invalid pin "${ref}" for ${partType}`);
  }
}

export function validateLessonObject(lesson, label = "lesson") {
  const errors = [];
  const topKeys = ["id", "wave", "module", "order", "title", "board", "fqbn", "supportedLanguages", "leftPane", "rightPane", "checkerRules"];
  for (const key of topKeys) {
    if (lesson?.[key] === undefined) errors.push(`${label}: missing top-level field "${key}"`);
  }
  if (!PART_PIN_REGISTRY[lesson?.board]) {
    errors.push(`${label}: unknown board "${lesson?.board}"`);
  }

  const left = lesson?.leftPane;
  if (left) {
    if (!left.questionPrompt) errors.push(`${label}: missing leftPane.questionPrompt`);
    if (!Array.isArray(left.terminalCards) || left.terminalCards.length < 1) {
      errors.push(`${label}: leftPane.terminalCards must have at least 1 entry`);
    }
    const stepKeys = ["theory", "calculate", "build", "measure", "explain", "fixFault", "challenge"];
    for (const sk of stepKeys) {
      if (!left.steps?.[sk]) errors.push(`${label}: missing leftPane.steps.${sk}`);
    }
    if (!Array.isArray(left.hints) || left.hints.length !== 4) {
      errors.push(`${label}: leftPane.hints must have exactly 4 hint levels`);
    }
    if (!left.aiTutorContext?.persona) errors.push(`${label}: missing leftPane.aiTutorContext.persona`);
  }

  const right = lesson?.rightPane;
  if (right) {
    if (!["canvas", "code"].includes(right.defaultMode)) {
      errors.push(`${label}: invalid rightPane.defaultMode`);
    }
    if (!Array.isArray(right.toggleModes) || !right.toggleModes.includes("canvas") || !right.toggleModes.includes("code")) {
      errors.push(`${label}: rightPane.toggleModes must include both "canvas" and "code"`);
    }
    const canvas = right.canvas;
    if (canvas) {
      for (const pt of canvas.allowedParts || []) {
        if (!PART_PIN_REGISTRY[pt]) errors.push(`${label}: unknown allowedPart "${pt}"`);
      }
      const checkDiagram = (diagram, name, extraConnections = []) => {
        if (!diagram || !Array.isArray(diagram.parts)) {
          errors.push(`${label}: ${name} missing parts array`);
          return;
        }
        const map = new Map();
        for (const p of diagram.parts) {
          if (!PART_PIN_REGISTRY[p.type]) {
            errors.push(`${label}: ${name} has unknown part type "${p.type}"`);
          }
          map.set(p.id, p.type);
        }
        for (const conn of [...(diagram.connections || []), ...extraConnections]) {
          validatePinRef(conn[0], map, `${label}.${name}`, errors);
          validatePinRef(conn[1], map, `${label}.${name}`, errors);
        }
      };
      checkDiagram(canvas.starterDiagram, "starterDiagram", canvas.targetConnections || []);
      checkDiagram(canvas.faultDiagram, "faultDiagram");
      if (canvas.wiringSteps !== undefined) {
        if (!Array.isArray(canvas.wiringSteps) || canvas.wiringSteps.length === 0) {
          errors.push(`${label}.wiringSteps: must be a non-empty array when provided`);
        } else {
          const map = new Map((canvas.starterDiagram?.parts || []).map((p) => [p.id, p.type]));
          canvas.wiringSteps.forEach((ws, i) => {
            validatePinRef(ws?.from, map, `${label}.wiringSteps[${i}]`, errors);
            validatePinRef(ws?.to, map, `${label}.wiringSteps[${i}]`, errors);
            for (const reqKey of ["color", "fromPrompt", "toPrompt", "why"]) {
              if (!ws?.[reqKey] || typeof ws[reqKey] !== "string" || !ws[reqKey].trim()) {
                errors.push(`${label}.wiringSteps[${i}]: missing "${reqKey}"`);
              }
            }
          });
        }
      }
    }

    const code = right.code;
    if (code) {
      for (const lang of lesson.supportedLanguages || []) {
        const variant = code.variants?.[lang];
        if (!variant?.filename || typeof variant.solutionCode !== "string" || !variant.solutionCode.trim()) {
          errors.push(`${label}: missing code variant for supported language "${lang}"`);
        }
      }
    }
  }

  // Extended Section 6 fields validation when full-course runtime metadata is present
  if (lesson?.runtime !== undefined) {
    if (!["avr8js", "none", "scripted"].includes(lesson.runtime)) {
      errors.push(`${label}: invalid runtime "${lesson.runtime}"`);
    }
    for (const reqField of ["level", "objectives", "prerequisites", "parts", "initialLayout", "theory", "checkQuestion", "calculate", "wiringSteps", "starterCode", "solutionCode", "measure", "explain", "faultDiagram", "challenge", "hints", "commonMistakes"]) {
      if (lesson[reqField] === undefined) errors.push(`${label}: missing Section 6 field "${reqField}"`);
    }
    if (!Array.isArray(lesson.hints) || lesson.hints.length !== 4) {
      errors.push(`${label}: top-level hints must have 4 entries`);
    }
    if (lesson.checkQuestion && (!Array.isArray(lesson.checkQuestion.choices) || typeof lesson.checkQuestion.correctIndex !== "number")) {
      errors.push(`${label}: invalid checkQuestion structure`);
    }
  }
  return errors;
}

function tryArduinoCompile(lesson) {
  const ino = lesson?.rightPane?.code?.variants?.["arduino-cpp"]?.solutionCode;
  if (!ino || !lesson?.fqbn) return null;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "simuide-lesson-"));
  const sketchDir = path.join(tmpDir, "sketch");
  fs.mkdirSync(sketchDir);
  fs.writeFileSync(path.join(sketchDir, "sketch.ino"), ino, "utf8");
  try {
    const res = spawnSync("arduino-cli", ["compile", "--fqbn", lesson.fqbn, sketchDir], { encoding: "utf8" });
    return res.status === 0 ? null : `${lesson.id} compile failed: ${res.stderr || res.stdout}`;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export function runCli(argv = process.argv.slice(2)) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const lessonsDir = path.resolve(here, "../lessons");
  const doCompile = argv.includes("--compile");
  if (!fs.existsSync(lessonsDir)) {
    console.error("No lessons directory found at", lessonsDir);
    process.exit(1);
  }
  const files = fs.readdirSync(lessonsDir).filter((f) => f.endsWith(".json") && f !== "index.json");
  let totalErrors = 0;
  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(lessonsDir, file), "utf8"));
    const errs = validateLessonObject(raw, file);
    if (doCompile) {
      const compileErr = tryArduinoCompile(raw);
      if (compileErr) errs.push(compileErr);
    }
    if (errs.length > 0) {
      totalErrors += errs.length;
      console.error(`FAIL ${file}:\n  - ${errs.join("\n  - ")}`);
    } else {
      console.log(`PASS ${file}`);
    }
  }
  console.log(`Checked ${files.length} lesson files (${totalErrors} error(s)).`);
  if (totalErrors > 0) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
