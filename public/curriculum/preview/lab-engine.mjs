import { checkCircuitNetlist, computeLedCurrentMa, normalizeRenderedPin } from "../../src/sim/wiring-checker.mjs";
import { solveCircuitState, probeVoltageDifference } from "../../src/sim/circuit-solver.mjs";
import { evaluateStaticDcBehaviour, evaluateEsp32StaticLab } from "../../src/sim/behaviour-grader.mjs";
import { Esp32PreviewRunner } from "../../src/sim/esp32-preview-runner.mjs";
import { PushbuttonModel, PotentiometerModel, LdrSensorModel, PirModel, GasSensorModel } from "../../src/sim/part-models.mjs";
import { createHttpCompiler, createWorkerSimulator } from "../../src/sim/interfaces.mjs";

const STORAGE_KEY = "simuide.learn.v1";

const PIN_ROLES = {
  "wokwi-arduino-uno": {
    "5V": "5 V regulated power supply",
    "3.3V": "3.3 V regulated supply",
    "VIN": "External voltage input",
    "GND.1": "Ground reference (0 V)",
    "GND.2": "Ground reference (0 V)",
    "GND.3": "Ground reference (0 V)",
    "0": "Digital D0 / UART RX",
    "1": "Digital D1 / UART TX",
    "2": "Digital D2 / INT0",
    "3": "Digital D3 / PWM ~ / INT1",
    "4": "Digital D4",
    "5": "Digital D5 / PWM ~",
    "6": "Digital D6 / PWM ~",
    "7": "Digital D7",
    "8": "Digital D8 (PORTB0)",
    "9": "Digital D9 / PWM ~ (PORTB1)",
    "10": "Digital D10 / PWM ~ / SS",
    "11": "Digital D11 / PWM ~ / MOSI",
    "12": "Digital D12 / MISO",
    "13": "Digital D13 / SCK / L-LED",
    "A0": "Analog Input A0 / D14",
    "A1": "Analog Input A1 / D15",
    "A2": "Analog Input A2 / D16",
    "A3": "Analog Input A3 / D17",
    "A4": "Analog A4 / I2C SDA",
    "A5": "Analog A5 / I2C SCL"
  },
  "wokwi-led": {
    "A": "Anode (+) longer leg",
    "C": "Cathode (−) shorter leg / flat rim"
  },
  "wokwi-resistor": {
    "1": "Resistor lead 1 (non-polarized)",
    "2": "Resistor lead 2 (non-polarized)"
  },
  "wokwi-pushbutton": {
    "1.l": "Side 1 left (bridged to 1.r)",
    "1.r": "Side 1 right (bridged to 1.l)",
    "2.l": "Side 2 left (bridged to 2.r)",
    "2.r": "Side 2 right (bridged to 2.l)"
  }
};

export function describePin(partType, pinName) {
  const norm = normalizeRenderedPin(partType, pinName);
  if (PIN_ROLES[partType]?.[norm]) return PIN_ROLES[partType][norm];
  if (partType?.startsWith("wokwi-breadboard")) {
    if (/^[tb]p\./.test(pinName)) return "Positive (+) rail bus";
    if (/^[tb]n\./.test(pinName)) return "Ground (−) rail bus";
    return "5-hole terminal strip column";
  }
  return pinName;
}

/**
 * Safe HTML-escaped C / Arduino syntax highlighter rendered behind a transparent <textarea>.
 */
export function highlightCpp(source) {
  const escaped = String(source || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

  const tokenRe = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|^\s*#\s*[a-zA-Z_]+|\b(?:const|void|int|long|unsigned|float|double|bool|byte|char|volatile|return|if|else|for|while|do|switch|case|break|continue|true|false|HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP)\b|\b(?:pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|delayMicroseconds|millis|micros|tone|noTone|pulseIn|map|Serial)\b|\b(?:0x[0-9a-fA-F]+|0b[01]+|\d+(?:\.\d+)?)\b)/gm;

  return escaped.replace(tokenRe, (tok) => {
    if (tok.startsWith("//") || tok.startsWith("/*")) return `<span class="tok-comment">${tok}</span>`;
    if (tok.startsWith('"') || tok.startsWith("'")) return `<span class="tok-str">${tok}</span>`;
    if (/^\s*#/.test(tok)) return `<span class="tok-prep">${tok}</span>`;
    if (/^(?:const|void|int|long|unsigned|float|double|bool|byte|char|volatile|return|if|else|for|while|do|switch|case|break|continue)$/.test(tok)) {
      return `<span class="tok-kw">${tok}</span>`;
    }
    if (/^(?:true|false|HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP)$/.test(tok)) {
      return `<span class="tok-const">${tok}</span>`;
    }
    if (/^(?:pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|delayMicroseconds|millis|micros|tone|noTone|pulseIn|map|Serial)$/.test(tok)) {
      return `<span class="tok-fn">${tok}</span>`;
    }
    if (/^(?:0x|0b|\d)/.test(tok)) return `<span class="tok-num">${tok}</span>`;
    return tok;
  }) + "\n";
}

export function loadProgressStore() {
  const defaults = {
    teacherMode: false,
    lastLessonId: "m1-l1-blink-external-led",
    completedLabs: [],
    stepDoneByLesson: {},
    codeByKey: {},
    calcByLesson: {},
    measureByLesson: {},
    explainByLesson: {},
    // What went wrong and how many hints it took; see agent/learn/mastery.mjs.
    practiceByLesson: {}
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

export function saveProgressStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {}
}

/**
 * Determine lock state ("locked" | "open" | "done") across modules M0-M9.
 */
export function getLessonStatus(lesson, allLessons, store) {
  if (store.completedLabs.includes(lesson.id)) return "done";
  if (store.teacherMode) return "open";
  const prereqs = lesson.prerequisites || [];
  if (prereqs.length === 0) return "open";
  // Allow M0 + M1-L1 open on day 1 so beginners can jump straight into either Hardware or Golden Lab M1-L1
  if (lesson.id === "m1-l1-blink-external-led") return "open";
  const unlocked = prereqs.every((p) => store.completedLabs.includes(p));
  return unlocked ? "open" : "locked";
}

/**
 * Track live simulated pin transitions from Worker telemetry (100% deterministic in simulated simMs).
 */
export function createBlinkMonitor({ pin = "8", onMs = 1000, offMs = 1000, tolerancePct = 5, requiredCycles = 3 } = {}) {
  let lastLevel = null;
  let lastSwitchSimMs = 0;
  const highs = [];
  const lows = [];

  return {
    reset() {
      lastLevel = null;
      lastSwitchSimMs = 0;
      highs.length = 0;
      lows.length = 0;
    },
    observe(pinStates, simMs) {
      const level = pinStates?.[pin] === 1;
      if (lastLevel === null) {
        lastLevel = level;
        lastSwitchSimMs = simMs;
        return this.status();
      }
      if (level !== lastLevel) {
        const dur = simMs - lastSwitchSimMs;
        if (dur > 2) {
          if (lastLevel) highs.push(Number(dur.toFixed(1)));
          else lows.push(Number(dur.toFixed(1)));
          if (highs.length > 10) highs.shift();
          if (lows.length > 10) lows.shift();
        }
        lastLevel = level;
        lastSwitchSimMs = simMs;
      }
      return this.status();
    },
    status() {
      const tol = tolerancePct / 100;
      const recentHighs = highs.slice(-requiredCycles);
      const recentLows = lows.slice(-requiredCycles);
      const validHighs = recentHighs.filter((v) => v >= onMs * (1 - tol) && v <= onMs * (1 + tol));
      const validLows = recentLows.filter((v) => v >= offMs * (1 - tol) && v <= offMs * (1 + tol));
      const passed = recentHighs.length >= requiredCycles &&
        recentLows.length >= requiredCycles &&
        validHighs.length === requiredCycles &&
        validLows.length === requiredCycles;
      return {
        passed,
        highs: recentHighs,
        lows: recentLows,
        count: Math.min(validHighs.length, validLows.length),
        requiredCycles
      };
    }
  };
}

export function createTrafficMonitor({ redPin = "10", yellowPin = "9", greenPin = "8", requireRedYellow = false } = {}) {
  const watch = { [redPin]: 1, [yellowPin]: 2, [greenPin]: 4 };
  const states = [];
  let curMask = 0;
  let lastSwitchSimMs = 0;
  return {
    reset() {
      states.length = 0;
      curMask = 0;
      lastSwitchSimMs = 0;
    },
    observe(pinStates, simMs) {
      let nextMask = 0;
      for (const [pin, bit] of Object.entries(watch)) {
        if (pinStates?.[pin] === 1) nextMask |= bit;
      }
      if (nextMask !== curMask) {
        if (curMask !== 0 && simMs - lastSwitchSimMs > 30) {
          states.push(curMask);
          if (states.length > 16) states.shift();
        }
        curMask = nextMask;
        lastSwitchSimMs = simMs;
      }
      return this.status();
    },
    status() {
      const target = requireRedYellow ? [1, 3, 4, 2] : [1, 4, 2];
      let matched = false;
      for (let i = 0; i <= states.length - target.length; i++) {
        if (target.every((m, k) => states[i + k] === m)) { matched = true; break; }
      }
      return { passed: matched, observed: states.slice(-6), targetLength: target.length, count: Math.min(target.length, states.length), requiredCycles: target.length };
    }
  };
}

export function createChaserMonitor({ pins = ["2", "3", "4", "5", "6"], bounce = false } = {}) {
  const sequence = [];
  const strayPins = new Set();
  let multiOverlap = false;
  let lastD6OffMs = null;
  let d6ToD2GapMs = 0;
  return {
    reset() {
      sequence.length = 0;
      strayPins.clear();
      multiOverlap = false;
      lastD6OffMs = null;
      d6ToD2GapMs = 0;
    },
    observe(pinStates, simMs = 0) {
      const active = pins.filter((p) => pinStates?.[p] === 1);
      if (active.length > 1) multiOverlap = true;
      for (const [pin, val] of Object.entries(pinStates || {})) {
        if (val === 1 && !pins.includes(pin) && /^(?:[0-9]|1[0-3])$/.test(pin)) {
          strayPins.add(pin);
        }
      }
      if (!bounce && pinStates?.["6"] === 0 && sequence[sequence.length - 1] === "6" && lastD6OffMs === null) {
        lastD6OffMs = simMs;
      }
      if (active.length === 1 && sequence[sequence.length - 1] !== active[0]) {
        if (!bounce && active[0] === "2" && lastD6OffMs !== null) {
          d6ToD2GapMs = simMs - lastD6OffMs;
          lastD6OffMs = null;
        }
        sequence.push(active[0]);
        if (sequence.length > 24) sequence.shift();
      }
      return this.status();
    },
    status() {
      const expected = bounce ? ["2", "3", "4", "5", "6", "5", "4", "3", "2"] : ["2", "3", "4", "5", "6", "2", "3", "4", "5", "6"];
      let matched = false;
      if (!multiOverlap && strayPins.size === 0 && (bounce || d6ToD2GapMs <= 40) && sequence.length >= expected.length) {
        for (let i = 0; i <= sequence.length - expected.length; i++) {
          if (expected.every((p, k) => sequence[i + k] === p)) { matched = true; break; }
        }
      }
      return { passed: matched, multiOverlap, d6ToD2GapMs, strayPins: [...strayPins], count: Math.min(expected.length, sequence.length), requiredCycles: expected.length };
    }
  };
}

export function mergeLearnProgress(local = {}, remote = {}) {
  const completedLabs = [...new Set([
    ...(Array.isArray(local.completedLabs) ? local.completedLabs : []),
    ...(Array.isArray(remote.completedLabs) ? remote.completedLabs : []),
  ])];
  const stepDoneByLesson = { ...(remote.stepDoneByLesson || {}), ...(local.stepDoneByLesson || {}) };
  return {
    ...local,
    completedLabs,
    stepDoneByLesson,
    lastLessonId: local.lastLessonId || remote.lastLessonId || "m1-l1-blink-external-led",
  };
}

export async function syncProgressFromServer(token, fetchFn = fetch) {
  if (!token) return null;
  try {
    const resp = await fetchFn("/api/learn/progress", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    return data?.progress || null;
  } catch {
    return null;
  }
}

export async function pushProgressToServer(token, progress, fetchFn = fetch) {
  if (!token || !progress) return false;
  try {
    const resp = await fetchFn("/api/learn/progress", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        completedLabs: progress.completedLabs || [],
        stepDoneByLesson: progress.stepDoneByLesson || {},
        lastLessonId: progress.lastLessonId || "m1-l1-blink-external-led",
      }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

export const SimuEngine = {
  createCompiler: createHttpCompiler,
  createSimulator: createWorkerSimulator,
  PushbuttonModel,
  PotentiometerModel,
  LdrSensorModel,
  PirModel,
  GasSensorModel,
  checkCircuitNetlist,
  solveCircuitState,
  probeVoltageDifference,
  evaluateStaticDcBehaviour,
  evaluateEsp32StaticLab,
  Esp32PreviewRunner,
  computeLedCurrentMa,
  describePin,
  highlightCpp,
  loadProgressStore,
  saveProgressStore,
  mergeLearnProgress,
  syncProgressFromServer,
  pushProgressToServer,
  getLessonStatus,
  createBlinkMonitor,
  createTrafficMonitor,
  createChaserMonitor
};

if (typeof window !== "undefined") {
  window.SimuLabEngine = SimuEngine;
}
