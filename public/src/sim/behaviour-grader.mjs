import { AvrRunner, CPU_FREQ_HZ } from "./avr-runner.mjs";
import { PinState } from "../../curriculum/preview/vendor/avr8js.bundle.mjs";
import { checkCircuitNetlist } from "./wiring-checker.mjs";
import { solveCircuitState } from "./circuit-solver.mjs";
import {
  PushbuttonModel,
  PotentiometerModel,
  LdrSensorModel,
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

/**
 * Deterministic behaviour grader over simulated CPU cycles.
 * Never checks student source text unless an explicit register/instruction rule (M7) is passed.
 */
export function evaluateBlinkBehaviour({
  hex,
  parts,
  wires,
  pin = "8",
  onMs = 1000,
  offMs = 1000,
  tolerancePct = 5,
  requiredCycles = 3,
  maxSimMs = 9000
} = {}) {
  const net = checkCircuitNetlist({
    parts,
    wires,
    expectedPins: [{ partId: "uno", pin }]
  });
  if (!net.ok) {
    return {
      passed: false,
      stage: "wiring",
      reason: net.diagnostics[0]?.message || "Wiring check failed.",
      diagnostics: net.diagnostics,
      highDurationsMs: [],
      lowDurationsMs: []
    };
  }

  const runner = new AvrRunner();
  const segments = [];
  let lastLevel = null;
  let segmentStartCycle = 0;

  runner.onPinChange = (changedPin, _state, isHigh, cycle) => {
    if (changedPin !== pin) return;
    if (lastLevel === null) {
      lastLevel = isHigh;
      segmentStartCycle = cycle;
      return;
    }
    if (lastLevel !== isHigh) {
      const durMs = ((cycle - segmentStartCycle) / CPU_FREQ_HZ) * 1000;
      if (durMs > 1) {
        segments.push({ high: lastLevel, ms: Number(durMs.toFixed(2)) });
      }
      lastLevel = isHigh;
      segmentStartCycle = cycle;
    }
  };

  runner.loadHex(hex);
  const stepChunkMs = 50;
  for (let t = 0; t < maxSimMs; t += stepChunkMs) {
    runner.stepSimMs(stepChunkMs);
    const highCount = segments.filter((s) => s.high).length;
    const lowCount = segments.filter((s) => !s.high).length;
    if (highCount >= requiredCycles + 1 && lowCount >= requiredCycles + 1) break;
  }

  const highs = segments.filter((s) => s.high).map((s) => s.ms);
  const lows = segments.filter((s) => !s.high).map((s) => s.ms);

  // Drop initial startup transient if longer runs have extra trailing cycles, or check first requiredCycles settled pulses
  const checkHighs = highs.slice(0, requiredCycles);
  const checkLows = lows.slice(0, requiredCycles);

  const tolFactor = tolerancePct / 100;
  const minOn = onMs * (1 - tolFactor);
  const maxOn = onMs * (1 + tolFactor);
  const minOff = offMs * (1 - tolFactor);
  const maxOff = offMs * (1 + tolFactor);

  if (checkHighs.length < requiredCycles || checkLows.length < requiredCycles) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `Expected at least ${requiredCycles} complete ON/OFF blink cycles on D${pin}; observed ${checkHighs.length} HIGH and ${checkLows.length} LOW pulses in ${maxSimMs} ms.`,
      highDurationsMs: highs,
      lowDurationsMs: lows
    };
  }

  const badHigh = checkHighs.find((v) => v < minOn || v > maxOn);
  const badLow = checkLows.find((v) => v < minOff || v > maxOff);

  if (badHigh !== undefined) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `D${pin} HIGH pulse ${badHigh} ms outside target ${onMs} ms ±${tolerancePct}% (${minOn}–${maxOn} ms).`,
      highDurationsMs: checkHighs,
      lowDurationsMs: checkLows
    };
  }
  if (badLow !== undefined) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `D${pin} LOW pulse ${badLow} ms outside target ${offMs} ms ±${tolerancePct}% (${minOff}–${maxOff} ms).`,
      highDurationsMs: checkHighs,
      lowDurationsMs: checkLows
    };
  }

  return {
    passed: true,
    stage: "pass",
    reason: `Passed ${requiredCycles} blink cycles on D${pin} (ON ~${checkHighs[0]} ms, OFF ~${checkLows[0]} ms).`,
    highDurationsMs: checkHighs,
    lowDurationsMs: checkLows
  };
}

/**
 * Deterministic behaviour grader for M0 static DC circuits (no MCU code execution).
 */
export function evaluateStaticDcBehaviour({ parts, wires, lessonId, requireCrossTrench = false } = {}) {
  const net = checkCircuitNetlist({ parts, wires, assumeSwitchesClosed: true });
  if (!net.ok) {
    return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message || "Wiring check failed.", diagnostics: net.diagnostics };
  }

  if (lessonId === "m0-l1-breadboard") {
    const solved = solveCircuitState({ parts, wires });
    const anyLit = Object.values(solved.leds).some((l) => l.on);
    if (!anyLit) {
      return { passed: false, stage: "behaviour", reason: "No LED is lit cleanly across breadboard columns." };
    }
    if (requireCrossTrench) {
      const touchesTop = wires.some((w) => w.some((end) => typeof end === "string" && /^\w+:\d+t\./.test(end)));
      const touchesBot = wires.some((w) => w.some((end) => typeof end === "string" && /^\w+:\d+b\./.test(end)));
      if (!touchesTop || !touchesBot) {
        return { passed: false, stage: "behaviour", reason: "Challenge requires bridging current across both halves (top & bottom rows) of the breadboard." };
      }
    }
    return { passed: true, stage: "pass", reason: `Breadboard circuit lit (${solved.totalCurrentMa} mA).` };
  }

  if (lessonId === "m0-l2-complete-circuit") {
    const btn = parts.find((p) => p.type === "wokwi-pushbutton" || p.type === "wokwi-pushbutton-6mm");
    if (!btn) {
      return { passed: false, stage: "wiring", reason: "Circuit needs a pushbutton in the path." };
    }
    const released = solveCircuitState({ parts, wires, switchStates: { [btn.id]: false } });
    const pressed = solveCircuitState({ parts, wires, switchStates: { [btn.id]: true } });
    const offWhenOpen = !Object.values(released.leds).some((l) => l.on);
    const onWhenPressed = Object.values(pressed.leds).some((l) => l.on);
    if (!offWhenOpen) {
      return { passed: false, stage: "behaviour", reason: "LED stays lit even when pushbutton is released (button bypassed or wired across same internal side)." };
    }
    if (!onWhenPressed) {
      return { passed: false, stage: "behaviour", reason: "LED stays dark when pushbutton is pressed (check closed-loop path)." };
    }
    return { passed: true, stage: "pass", reason: `Complete circuit confirmed: 0 mA when released, ${pressed.totalCurrentMa} mA when pressed.` };
  }

  if (lessonId === "m0-l3-ohm-series-parallel") {
    const solved = solveCircuitState({ parts, wires });
    const litCount = Object.values(solved.leds).filter((l) => l.on).length;
    if (litCount < 2) {
      return { passed: false, stage: "behaviour", reason: `Expected 2 parallel LEDs lit cleanly; only ${litCount} lit.` };
    }
    return { passed: true, stage: "pass", reason: `Parallel branches lit (${litCount} LEDs, total ${solved.totalCurrentMa} mA).` };
  }

  const solved = solveCircuitState({ parts, wires });
  return {
    passed: Object.values(solved.leds).some((l) => l.on),
    stage: "pass",
    reason: `DC circuit active (${solved.totalCurrentMa} mA).`
  };
}

/**
 * Deterministic behaviour grader for M1-L2 Traffic Light over simulated CPU cycles.
 */
export function evaluateTrafficLightBehaviour({
  hex,
  parts,
  wires,
  redPin = "10",
  yellowPin = "9",
  greenPin = "8",
  requireRedYellow = false,
  maxSimMs = 15000
} = {}) {
  const net = checkCircuitNetlist({
    parts,
    wires,
    expectedPins: [{ partId: "uno", pin: redPin }, { partId: "uno", pin: yellowPin }, { partId: "uno", pin: greenPin }]
  });
  if (!net.ok) {
    return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message || "Wiring check failed.", diagnostics: net.diagnostics };
  }

  const runner = new AvrRunner();
  const states = [];
  let curMask = 0;
  let lastCycle = 0;
  const watch = { [redPin]: 1, [yellowPin]: 2, [greenPin]: 4 };

  runner.onPinChange = (pin, _state, isHigh, cycle) => {
    const bit = watch[pin];
    if (!bit) return;
    const nextMask = isHigh ? (curMask | bit) : (curMask & ~bit);
    if (nextMask !== curMask) {
      const durMs = ((cycle - lastCycle) / CPU_FREQ_HZ) * 1000;
      if (curMask !== 0 && durMs > 20) {
        states.push({ mask: curMask, ms: Number(durMs.toFixed(1)) });
      }
      curMask = nextMask;
      lastCycle = cycle;
    }
  };

  runner.loadHex(hex);
  for (let t = 0; t < maxSimMs; t += 100) {
    runner.stepSimMs(100);
  }
  const tailMs = ((runner.cycles - lastCycle) / CPU_FREQ_HZ) * 1000;
  if (curMask !== 0 && tailMs > 20) {
    states.push({ mask: curMask, ms: Number(tailMs.toFixed(1)) });
  }

  // bit 1=Red, 2=Yellow, 4=Green
  const targetOrder = requireRedYellow ? [1, 3, 4, 2] : [1, 4, 2];
  const masks = states.map((s) => s.mask);
  let matched = false;
  for (let i = 0; i <= masks.length - targetOrder.length; i++) {
    if (targetOrder.every((m, k) => masks[i + k] === m)) {
      matched = true;
      break;
    }
  }
  if (!matched) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `Expected traffic light sequence ${requireRedYellow ? "Red -> Red+Yellow -> Green -> Yellow" : "Red -> Green -> Yellow"}; observed masks [${masks.join(", ")}].`,
      states
    };
  }
  if (!requireRedYellow && masks.some((m) => m !== 1 && m !== 2 && m !== 4)) {
    return {
      passed: false,
      stage: "behaviour",
      reason: "More than one traffic light LED was lit simultaneously.",
      states
    };
  }
  return {
    passed: true,
    stage: "pass",
    reason: `Verified traffic light sequence (${states.length} observed phases).`,
    states
  };
}

/**
 * Deterministic behaviour grader for M1-L3 5-LED Chaser (D2-D6) over simulated CPU cycles.
 */
export function evaluateChaserBehaviour({
  hex,
  parts,
  wires,
  pins = ["2", "3", "4", "5", "6"],
  bounce = false,
  maxSimMs = 2400
} = {}) {
  const net = checkCircuitNetlist({
    parts,
    wires,
    expectedPins: pins.map((pin) => ({ partId: "uno", pin }))
  });
  if (!net.ok) {
    return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message || "Wiring check failed.", diagnostics: net.diagnostics };
  }

  const runner = new AvrRunner();
  const sequence = [];
  const strayPins = new Set();
  const active = new Set();
  let multiOverlap = false;
  let lastD6OffCycle = null;
  let d6ToD2GapMs = null;
  let lastD2OnCycle = null;
  let passPeriodMs = null;

  runner.onPinChange = (pin, _state, isHigh, cycle) => {
    if (pins.includes(pin)) {
      if (isHigh) {
        active.add(pin);
        if (active.size > 1) multiOverlap = true;
        if (sequence[sequence.length - 1] !== pin) sequence.push(pin);
        if (!bounce && pin === "2") {
          if (lastD6OffCycle !== null && d6ToD2GapMs === null) {
            d6ToD2GapMs = ((cycle - lastD6OffCycle) / CPU_FREQ_HZ) * 1000;
          }
          if (lastD2OnCycle !== null && passPeriodMs === null) {
            passPeriodMs = ((cycle - lastD2OnCycle) / CPU_FREQ_HZ) * 1000;
          }
          lastD2OnCycle = cycle;
        }
      } else {
        active.delete(pin);
        if (!bounce && pin === "6" && lastD2OnCycle !== null) {
          lastD6OffCycle = cycle;
        }
      }
    } else if (/^(?:[0-9]|1[0-3])$/.test(pin) && isHigh) {
      strayPins.add(pin);
    }
  };

  runner.loadHex(hex);
  for (let t = 0; t < maxSimMs; t += 40) {
    runner.stepSimMs(40);
  }

  if (multiOverlap) {
    return { passed: false, stage: "behaviour", reason: "Two or more chaser LEDs were lit at the same time.", sequence };
  }
  if (strayPins.size > 0) {
    return { passed: false, stage: "behaviour", reason: `Code drove out-of-range pin(s) D${[...strayPins].join(", D")} outside the array.`, sequence };
  }
  if (!bounce && d6ToD2GapMs !== null && d6ToD2GapMs > 30) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `Dead ${d6ToD2GapMs.toFixed(0)} ms gap after D6 (array index overrun past PINS[4] with i <= 5).`,
      sequence
    };
  }
  if (!bounce && passPeriodMs !== null && (passPeriodMs < 450 || passPeriodMs > 550)) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `Chaser cycle period ${passPeriodMs.toFixed(0)} ms does not match 5 × 100 ms = 500 ms.`,
      sequence
    };
  }

  const expected = bounce
    ? ["2", "3", "4", "5", "6", "5", "4", "3", "2", "3"]
    : ["2", "3", "4", "5", "6", "2", "3", "4", "5", "6"];

  if (sequence.length < expected.length) {
    return { passed: false, stage: "behaviour", reason: `Expected chaser sequence of at least ${expected.length} steps; observed [${sequence.join("->")}].`, sequence };
  }
  const okSeq = expected.every((p, idx) => sequence[idx] === p);
  if (!okSeq) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `Expected chaser order ${expected.join("->")}; observed ${sequence.slice(0, expected.length).join("->")}.`,
      sequence
    };
  }
  return { passed: true, stage: "pass", reason: `Verified LED chaser order (${expected.slice(0, 6).join("->")}).`, sequence };
}

function pinIsHigh(runner, pin) {
  return runner.getPinState(pin) === PinState.High;
}

/**
 * M2-L1: Button INPUT_PULLUP on D2 controlling LED on D8.
 */
export function evaluateButtonPullupBehaviour({ hex, parts, wires, inverted = false } = {}) {
  const net = checkCircuitNetlist({ parts, wires, assumeSwitchesClosed: true, expectedPins: [{ partId: "uno", pin: "2" }, { partId: "uno", pin: "8" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message, diagnostics: net.diagnostics };

  const runner = new AvrRunner();
  runner.loadHex(hex);
  runner.setPinInput("2", null);
  runner.stepSimMs(50);
  const openHigh = pinIsHigh(runner, "8");

  runner.setPinInput("2", false);
  runner.stepSimMs(50);
  const pressedHigh = pinIsHigh(runner, "8");

  const ok = inverted ? (openHigh && !pressedHigh) : (!openHigh && pressedHigh);
  if (!ok) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `M2-L1 failed: D8 was ${openHigh ? "HIGH" : "LOW"} when released and ${pressedHigh ? "HIGH" : "LOW"} when pressed.`,
      openHigh,
      pressedHigh
    };
  }
  return { passed: true, stage: "pass", reason: `Button INPUT_PULLUP verified (${inverted ? "inverted" : "active-low"}).` };
}

/**
 * M2-L2: 20 bouncy button presses (5 ms chatter) must produce exact 20 toggles on D8.
 */
export function evaluateDebouncedToggleBehaviour({ hex, parts, wires, presses = 20, longPressTest = false } = {}) {
  const net = checkCircuitNetlist({ parts, wires, assumeSwitchesClosed: true, expectedPins: [{ partId: "uno", pin: "2" }, { partId: "uno", pin: "8" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message, diagnostics: net.diagnostics };

  const runner = new AvrRunner();
  const btn = new PushbuttonModel({ bounce: true, bounceMs: 5, pullup: true });
  let d8EdgeCount = 0;
  let lastD8 = null;
  runner.onPinChange = (pin, _state, isHigh) => {
    if (pin !== "8") return;
    if (lastD8 !== null && lastD8 !== isHigh) d8EdgeCount += 1;
    lastD8 = isHigh;
  };
  runner.loadHex(hex);
  runner.setPinInput("2", null);
  runner.stepSimMs(50);

  for (let i = 0; i < presses; i++) {
    const before = pinIsHigh(runner, "8");
    d8EdgeCount = 0;
    runner.schedulePinSequence("2", btn.transition(true));
    runner.stepSimMs(60);
    runner.schedulePinSequence("2", btn.transition(false));
    runner.stepSimMs(60);
    const after = pinIsHigh(runner, "8");
    if (after === before || d8EdgeCount !== 1) {
      return {
        passed: false,
        stage: "behaviour",
        reason: `Bouncy press #${i + 1} switched D8 ${d8EdgeCount} time(s) instead of exact 1 clean toggle.`,
        completedPresses: i,
        d8EdgeCount
      };
    }
  }

  if (longPressTest) {
    // Ensure LED turns ON on a short click, then turns OFF on a 1050 ms long press
    if (!pinIsHigh(runner, "8")) {
      runner.schedulePinSequence("2", btn.transition(true));
      runner.stepSimMs(60);
      runner.schedulePinSequence("2", btn.transition(false));
      runner.stepSimMs(60);
    }
    runner.schedulePinSequence("2", btn.transition(true));
    runner.stepSimMs(1100);
    runner.schedulePinSequence("2", btn.transition(false));
    runner.stepSimMs(60);
    if (pinIsHigh(runner, "8")) {
      return { passed: false, stage: "behaviour", reason: "Long press (1.1 s) did not force LED OFF." };
    }
  }

  return { passed: true, stage: "pass", reason: `Passed ${presses} bouncy 5 ms presses (exact 1 toggle per press).` };
}

/**
 * M2-L3: Pedestrian crossing state machine + Serial log + optional 10s cooldown.
 */
export function evaluatePedestrianCrossingBehaviour({ hex, parts, wires, testCooldown = false } = {}) {
  const net = checkCircuitNetlist({
    parts,
    wires,
    assumeSwitchesClosed: true,
    expectedPins: [{ partId: "uno", pin: "10" }, { partId: "uno", pin: "9" }, { partId: "uno", pin: "8" }, { partId: "uno", pin: "7" }, { partId: "uno", pin: "2" }]
  });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message, diagnostics: net.diagnostics };

  const runner = new AvrRunner();
  let serial = "";
  runner.onSerialByte = (b) => { serial += String.fromCharCode(b); };
  runner.loadHex(hex);
  runner.setPinInput("2", null);
  runner.stepSimMs(100);

  if (Math.abs(runner.usart.baudRate - 9600) > 300) {
    return { passed: false, stage: "behaviour", reason: `Serial baud mismatch: firmware initialized ${Math.round(runner.usart.baudRate)} bps instead of 9600.` };
  }
  if (!pinIsHigh(runner, "8") || pinIsHigh(runner, "10") || pinIsHigh(runner, "7")) {
    return { passed: false, stage: "behaviour", reason: "Crossing did not start in GO state (Green D8 HIGH)." };
  }

  runner.setPinInput("2", false);
  runner.stepSimMs(80);
  runner.setPinInput("2", null);
  const inSlow = pinIsHigh(runner, "9") && !pinIsHigh(runner, "8");
  runner.stepSimMs(2200);
  const inWalk = pinIsHigh(runner, "10") && pinIsHigh(runner, "7") && !pinIsHigh(runner, "9");
  runner.stepSimMs(5200);
  const backToGo = pinIsHigh(runner, "8") && !pinIsHigh(runner, "7") && !pinIsHigh(runner, "10");

  if (!inSlow || !inWalk || !backToGo) {
    return { passed: false, stage: "behaviour", reason: `Crossing transition failed (inSlow=${inSlow}, inWalk=${inWalk}, backToGo=${backToGo}).`, serial };
  }
  if (!serial.includes("GO") || !serial.includes("SLOW") || !serial.includes("WALK")) {
    return { passed: false, stage: "behaviour", reason: `Serial missing GO/SLOW/WALK state messages: "${serial.trim()}"`, serial };
  }

  if (testCooldown) {
    runner.setPinInput("2", false);
    runner.stepSimMs(100);
    runner.setPinInput("2", null);
    if (!pinIsHigh(runner, "8") || pinIsHigh(runner, "9")) {
      return { passed: false, stage: "behaviour", reason: "Cooldown challenge failed: button re-triggered immediately within 10 s window." };
    }
  }

  return { passed: true, stage: "pass", reason: "Pedestrian crossing GO -> SLOW -> WALK -> GO and Serial 9600 verified.", serial };
}

/**
 * M3-L1: Potentiometer -> Serial ADC (0-1023) or Volts challenge.
 */
export function evaluatePotentiometerSerialBehaviour({ hex, parts, wires, voltsChallenge = false } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "A0" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message, diagnostics: net.diagnostics };

  const runner = new AvrRunner();
  const pot = new PotentiometerModel({ vcc: 5.0 });
  let serial = "";
  runner.onSerialByte = (b) => { serial += String.fromCharCode(b); };
  runner.loadHex(hex);

  const readTail = () => {
    const lines = serial.trim().split(/\r?\n/).filter(Boolean);
    return lines[lines.length - 1] || "";
  };

  runner.setAnalogVoltage("A0", pot.setFraction(0.1));
  runner.stepSimMs(450);
  const lowVal = parseFloat(readTail());

  runner.setAnalogVoltage("A0", pot.setFraction(0.5));
  runner.stepSimMs(450);
  const midVal = parseFloat(readTail());

  runner.setAnalogVoltage("A0", pot.setFraction(0.9));
  runner.stepSimMs(450);
  const highVal = parseFloat(readTail());

  if (voltsChallenge) {
    if (!(Math.abs(midVal - 2.5) <= 0.15 && lowVal < 1.0 && highVal > 4.0)) {
      return { passed: false, stage: "behaviour", reason: `Expected Volts (~0.50, ~2.50, ~4.50); got ${lowVal}, ${midVal}, ${highVal}.` };
    }
    return { passed: true, stage: "pass", reason: `Volts output verified (${lowVal}V, ${midVal}V, ${highVal}V).` };
  }

  if (!(Math.abs(midVal - 512) <= 10 && lowVal < 150 && highVal > 880)) {
    return { passed: false, stage: "behaviour", reason: `Expected ADC (~102, ~512, ~921); got ${lowVal}, ${midVal}, ${highVal}.` };
  }
  return { passed: true, stage: "pass", reason: `10-bit ADC Serial verified (${lowVal}, ${midVal}, ${highVal}).` };
}

/**
 * M3-L2: RGB Fade via D9/D10/D11 PWM tracking pot A0.
 */
export function evaluateRgbFadeBehaviour({ hex, parts, wires } = {}) {
  const net = checkCircuitNetlist({
    parts,
    wires,
    expectedPins: [{ partId: "uno", pin: "9" }, { partId: "uno", pin: "10" }, { partId: "uno", pin: "11" }, { partId: "uno", pin: "A0" }]
  });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message, diagnostics: net.diagnostics };

  const runner = new AvrRunner();
  const pot = new PotentiometerModel({ vcc: 5.0 });
  runner.loadHex(hex);

  runner.setAnalogVoltage("A0", pot.setFraction(0.15));
  runner.stepSimMs(120);
  const rLow = runner.getPwmDuty20ms("9");
  const gLow = runner.getPwmDuty20ms("10");
  const bLow = runner.getPwmDuty20ms("11");

  runner.setAnalogVoltage("A0", pot.setFraction(0.85));
  runner.stepSimMs(120);
  const rHigh = runner.getPwmDuty20ms("9");
  const gHigh = runner.getPwmDuty20ms("10");
  const bHigh = runner.getPwmDuty20ms("11");

  if (!(rHigh > rLow + 0.45 && bLow > bHigh + 0.45 && gLow < 0.05 && gHigh < 0.05)) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `RGB PWM mix failed: R(${rLow.toFixed(2)}->${rHigh.toFixed(2)}), G(${gLow.toFixed(2)}->${gHigh.toFixed(2)}), B(${bLow.toFixed(2)}->${bHigh.toFixed(2)}).`
    };
  }
  return { passed: true, stage: "pass", reason: `RGB fade verified (R ${rLow.toFixed(2)}->${rHigh.toFixed(2)}, B ${bLow.toFixed(2)}->${bHigh.toFixed(2)}).` };
}

/**
 * M3-L3: Night light LDR module (brighter = lower V, hysteresis 600 ON / 500 OFF).
 */
export function evaluateNightLightBehaviour({ hex, parts, wires } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "A0" }, { partId: "uno", pin: "8" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message, diagnostics: net.diagnostics };

  const runner = new AvrRunner();
  const ldr = new LdrSensorModel({ vcc: 5.0 });
  runner.loadHex(hex);

  // Dark (~5% brightness -> ~4.57 V -> ADC ~935 > 600) => ON
  runner.setAnalogVoltage("A0", ldr.setBrightnessPct(5));
  runner.stepSimMs(60);
  const darkOn = pinIsHigh(runner, "8");

  // Mid band (~45% brightness -> ~2.73 V -> ADC ~559 between 500 and 600) => holds ON (hysteresis)
  runner.setAnalogVoltage("A0", ldr.setBrightnessPct(45));
  runner.stepSimMs(60);
  const holdOn = pinIsHigh(runner, "8");

  // Bright (~90% brightness -> ~0.66 V -> ADC ~135 < 500) => OFF
  runner.setAnalogVoltage("A0", ldr.setBrightnessPct(90));
  runner.stepSimMs(60);
  const brightOff = !pinIsHigh(runner, "8");

  // Back to mid band (ADC ~559) => holds OFF (hysteresis)
  runner.setAnalogVoltage("A0", ldr.setBrightnessPct(45));
  runner.stepSimMs(60);
  const holdOff = !pinIsHigh(runner, "8");

  if (!darkOn || !holdOn || !brightOff || !holdOff) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `Night light hysteresis failed (darkOn=${darkOn}, holdOn=${holdOn}, brightOff=${brightOff}, holdOff=${holdOff}).`
    };
  }
  return { passed: true, stage: "pass", reason: "LDR night light hysteresis (600 ON / 500 OFF) verified." };
}

/**
 * M4-L1: Buzzer melody notes (262, 330, 392 Hz on D8).
 */
export function evaluateMelodyBehaviour({ hex, parts, wires, expectedNotes = [262, 330, 392] } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "8" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  const runner = new AvrRunner();
  const buzzer = new BuzzerModel({ pin: "8" });
  runner.onPinChange = (pin, _st, isHigh, cycle) => buzzer.observePinChange(pin, isHigh, cycle);
  runner.loadHex(hex);
  for (let t = 0; t < 1600; t += 20) runner.stepSimMs(20);

  const heard = buzzer.notesHeard;
  const matched = expectedNotes.every((targetHz, idx) =>
    heard.slice(idx).some((h) => Math.abs(h - targetHz) <= 15)
  );
  if (!matched || heard.length < expectedNotes.length) {
    return { passed: false, stage: "behaviour", reason: `Expected distinct notes [${expectedNotes.join(", ")}] Hz; heard [${heard.join(", ")}] Hz.`, notesHeard: heard };
  }
  return { passed: true, stage: "pass", reason: `Verified melody sequence [${heard.slice(0, 4).join(", ")}] Hz.`, notesHeard: heard };
}

/**
 * M4-L2: Servo angle tracks Potentiometer A0 (±5° tolerance).
 */
export function evaluateServoPotBehaviour({ hex, parts, wires } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "9" }, { partId: "uno", pin: "A0" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  const runner = new AvrRunner();
  const servo = new ServoModel({ pin: "9" });
  const pot = new PotentiometerModel({ vcc: 5.0 });
  runner.onPinChange = (pin, _st, isHigh, cycle) => servo.observePinChange(pin, isHigh, cycle);
  runner.loadHex(hex);

  runner.setAnalogVoltage("A0", pot.setFraction(0.0));
  runner.stepSimMs(120);
  const lowDeg = servo.angle;

  runner.setAnalogVoltage("A0", pot.setFraction(0.5));
  runner.stepSimMs(120);
  const midDeg = servo.angle;

  runner.setAnalogVoltage("A0", pot.setFraction(1.0));
  runner.stepSimMs(120);
  const highDeg = servo.angle;

  const ok = lowDeg <= 10 && Math.abs(midDeg - 90) <= 5 && highDeg >= 170;
  if (!ok) {
    return { passed: false, stage: "behaviour", reason: `Servo angle tracking failed: 0%->${lowDeg}°, 50%->${midDeg}°, 100%->${highDeg}°.`, lowDeg, midDeg, highDeg };
  }
  return { passed: true, stage: "pass", reason: `Servo tracked pot across ${lowDeg}° -> ${midDeg}° -> ${highDeg}° (±5°).` };
}

/**
 * M4-L3: HC-SR04 Parking sensor (TRIG D9, ECHO D10, buzzer D8 beeps faster as cm drops, silent > 50 cm).
 */
function findConnectedUnoPin(uf, partId, pinName, fallback) {
  if (!uf || !partId) return fallback;
  const unoPins = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "A0", "A1", "A2", "A3", "A4", "A5"];
  for (const up of unoPins) {
    if (uf.find(`${partId}:${pinName}`) === uf.find(`uno:${up}`)) return up;
  }
  return fallback;
}

export function evaluateParkingSensorBehaviour({ hex, parts, wires } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "9" }, { partId: "uno", pin: "10" }, { partId: "uno", pin: "8" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  const sonarId = parts?.find((p) => p.type === "wokwi-hc-sr04")?.id || "sonar1";
  const bzId = parts?.find((p) => p.type === "wokwi-buzzer")?.id || "bz1";
  const trigPin = findConnectedUnoPin(net.uf, sonarId, "TRIG", "9");
  const echoPin = findConnectedUnoPin(net.uf, sonarId, "ECHO", "10");
  const bzPin = findConnectedUnoPin(net.uf, bzId, "1", "8");

  const runner = new AvrRunner();
  const sonar = new HcSr04Model({ trigPin, echoPin, distanceCm: 15 });
  const buzzer = new BuzzerModel({ pin: bzPin });
  runner.onPinChange = (pin, _st, isHigh, cycle) => {
    sonar.observePinChange(pin, isHigh, cycle, (p, evs) => runner.schedulePinSequence(p, evs));
    buzzer.observePinChange(pin, isHigh, cycle);
  };
  runner.loadHex(hex);

  let closeBeeps = 0, wasOn = false;
  for (let t = 0; t < 1100; t += 10) {
    runner.stepSimMs(10);
    const on = buzzer.isPlaying(runner.cpu.cycles);
    if (on && !wasOn) closeBeeps += 1;
    wasOn = on;
  }

  sonar.setDistanceCm(35);
  let midBeeps = 0; wasOn = false;
  for (let t = 0; t < 1100; t += 10) {
    runner.stepSimMs(10);
    const on = buzzer.isPlaying(runner.cpu.cycles);
    if (on && !wasOn) midBeeps += 1;
    wasOn = on;
  }

  sonar.setDistanceCm(80);
  runner.stepSimMs(600);
  buzzer.freqHz = 0;
  let farBeeps = 0;
  for (let t = 0; t < 600; t += 10) {
    runner.stepSimMs(10);
    if (buzzer.isPlaying(runner.cpu.cycles)) farBeeps += 1;
  }

  if (!(closeBeeps > midBeeps && closeBeeps >= 3 && farBeeps === 0)) {
    return { passed: false, stage: "behaviour", reason: `Parking sensor rates failed: close=${closeBeeps}, mid=${midBeeps}, farActiveTicks=${farBeeps}.` };
  }
  return { passed: true, stage: "pass", reason: `Parking sensor verified (close=${closeBeeps} beeps/s > mid=${midBeeps} beeps/s; silent at 80cm).` };
}

/**
 * M5-L1: DHT22 cycle-accurate 40-bit read on D2 matching sliders ±0.5.
 */
export function evaluateDht22SerialBehaviour({ hex, parts, wires, tempC = 24.5, humPct = 61.0 } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "2" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  const runner = new AvrRunner();
  const dht = new Dht22Model({ dataPin: "2", temperatureC: tempC, humidityPct: humPct });
  let serial = "";
  runner.onSerialByte = (b) => { serial += String.fromCharCode(b); };
  runner.onPinChange = (pin, st, isHigh, cycle) => dht.observePinChange(pin, st, isHigh, cycle, (p, evs) => runner.schedulePinSequence(p, evs));
  runner.loadHex(hex);
  for (let t = 0; t < 2400; t += 20) runner.stepSimMs(20);

  const m = /(-?\d+\.\d+)\s*C\s+(\d+\.\d+)/.exec(serial);
  if (!m) {
    return { passed: false, stage: "behaviour", reason: `DHT22 did not print valid reading on Serial: "${serial.trim()}"`, serial };
  }
  const gotT = parseFloat(m[1]), gotH = parseFloat(m[2]);
  if (Math.abs(gotT - tempC) > 0.5 || Math.abs(gotH - humPct) > 0.5) {
    return { passed: false, stage: "behaviour", reason: `DHT22 mismatch: expected ${tempC}C ${humPct}%, got ${gotT}C ${gotH}%.` };
  }
  return { passed: true, stage: "pass", reason: `DHT22 40-bit decode verified (${gotT} C, ${gotH} %).`, serial };
}

/**
 * M5-L2: LCD1602 I2C (0x27) renders "Hello" on row 0 and seconds on row 1.
 */
export function evaluateLcdI2cBehaviour({ hex, parts, wires } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "A4" }, { partId: "uno", pin: "A5" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  const runner = new AvrRunner();
  const lcd = new Lcd1602I2cModel({ address: 0x27 });
  runner.registeredI2cAddrs = new Set([0x27]);
  runner.onI2CWrite = (addr, bytes) => lcd.processI2CTransaction(addr, bytes);
  runner.loadHex(hex);
  for (let t = 0; t < 2300; t += 50) runner.stepSimMs(50);

  const l0 = lcd.getLine(0);
  const l1 = lcd.getLine(1);
  if (!l0.includes("Hello") || !/^\d+/.test(l1)) {
    return { passed: false, stage: "behaviour", reason: `LCD line0="${l0}", line1="${l1}" (expected "Hello" and seconds counter).`, l0, l1 };
  }
  return { passed: true, stage: "pass", reason: `LCD 0x27 decoded cleanly: "${l0}" / "${l1}".`, l0, l1 };
}

/**
 * M5-L3: OLED SSD1306 (0x3C) renders live DHT22 buffer onto pixel GDDRAM.
 */
export function evaluateOledWeatherBehaviour({ hex, parts, wires } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "2" }, { partId: "uno", pin: "A4" }, { partId: "uno", pin: "A5" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  const runner = new AvrRunner();
  const dht = new Dht22Model({ dataPin: "2", temperatureC: 23.5, humidityPct: 55.0 });
  const oled = new Ssd1306Model({ address: 0x3c });
  runner.registeredI2cAddrs = new Set([0x3c]);
  runner.onPinChange = (pin, st, isHigh, cycle) => dht.observePinChange(pin, st, isHigh, cycle, (p, evs) => runner.schedulePinSequence(p, evs));
  runner.onI2CWrite = (addr, bytes) => oled.processI2CTransaction(addr, bytes);
  runner.loadHex(hex);
  for (let t = 0; t < 2500; t += 50) runner.stepSimMs(50);

  const lit = oled.litPixelCount();
  if (!oled.displayOn || lit < 40) {
    return { passed: false, stage: "behaviour", reason: `OLED screen stayed dark or empty (displayOn=${oled.displayOn}, litPixels=${lit}).`, lit };
  }
  return { passed: true, stage: "pass", reason: `SSD1306 rendered weather frame (${lit} lit pixels).`, lit };
}

/**
 * M6-L1: PIR Intruder alarm (D2 input holds HIGH for 3s trigger -> D8 flash + D9 beep, idle silent).
 */
export function evaluatePirAlarmBehaviour({ hex, parts, wires } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "2" }, { partId: "uno", pin: "8" }, { partId: "uno", pin: "9" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  const runner = new AvrRunner();
  const pir = new PirModel({ outPin: "2", holdMs: 3000 });
  const buzzer = new BuzzerModel({ pin: "9" });
  let outputConflictOnD2 = false;
  runner.onPinChange = (pin, st, isHigh, cycle) => {
    buzzer.observePinChange(pin, isHigh, cycle);
    // Low/High output mode on D2 conflicts with PIR active sensor driver
    if (pin === "2" && (st === PinState.Low || st === PinState.High)) outputConflictOnD2 = true;
  };
  runner.loadHex(hex);
  runner.setPinInput("2", false);
  runner.stepSimMs(400);
  if (outputConflictOnD2) {
    return { passed: false, stage: "wiring", reason: "Pin D2 connected to PIR OUT was mistakenly configured as OUTPUT instead of INPUT." };
  }
  if (pinIsHigh(runner, "8") || buzzer.isPlaying(runner.cpu.cycles)) {
    return { passed: false, stage: "behaviour", reason: "Alarm sounded while PIR was idle." };
  }

  runner.schedulePinSequence("2", pir.triggerSequence());
  let flashHighSeen = false, toneSeen = false;
  for (let t = 0; t < 700; t += 25) {
    runner.stepSimMs(25);
    if (pinIsHigh(runner, "8")) flashHighSeen = true;
    if (buzzer.isPlaying(runner.cpu.cycles)) toneSeen = true;
  }
  if (!flashHighSeen || !toneSeen) {
    return { passed: false, stage: "behaviour", reason: `Alarm failed during motion trigger (led=${flashHighSeen}, tone=${toneSeen}).` };
  }
  return { passed: true, stage: "pass", reason: "PIR alarm silent at idle and flashed/beeped on motion trigger." };
}

/**
 * M6-L2: Keypad 4x3 door lock ("1234#" unlocks servo on D10 to 90 deg for 3s; wrong code stays 0 deg).
 */
export function evaluateKeypadLockBehaviour({ hex, parts, wires } = {}) {
  const net = checkCircuitNetlist({
    parts,
    wires,
    expectedPins: ["9", "8", "7", "6", "5", "4", "3", "10"].map((pin) => ({ partId: "uno", pin }))
  });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  const padId = parts?.find((p) => p.type === "wokwi-membrane-keypad")?.id || "pad1";
  const srvId = parts?.find((p) => p.type === "wokwi-servo")?.id || "servo1";
  const rowPins = ["R1", "R2", "R3", "R4"].map((rp, i) => findConnectedUnoPin(net.uf, padId, rp, String(9 - i)));
  const colPins = ["C1", "C2", "C3"].map((cp, i) => findConnectedUnoPin(net.uf, padId, cp, String(5 - i)));
  const srvPin = findConnectedUnoPin(net.uf, srvId, "PWM", "10");

  const runner = new AvrRunner();
  const keypad = new KeypadModel({ rowPins, colPins });
  const servo = new ServoModel({ pin: srvPin });
  runner.onPinChange = (pin, _st, isHigh, cycle) => servo.observePinChange(pin, isHigh, cycle);
  runner.onPortSync = (r) => keypad.syncRunner(r);
  runner.loadHex(hex);
  runner.stepSimMs(120);

  const typeKey = (k) => {
    keypad.setKey(k);
    keypad.syncRunner(runner);
    runner.stepSimMs(40);
    keypad.setKey(null);
    keypad.syncRunner(runner);
    runner.stepSimMs(40);
  };

  for (const ch of ["9", "9", "9", "#"]) typeKey(ch);
  runner.stepSimMs(100);
  const wrongDeg = servo.angle;

  for (const ch of ["1", "2", "3", "4", "#"]) typeKey(ch);
  runner.stepSimMs(150);
  const openDeg = servo.angle;

  runner.stepSimMs(3150);
  const relockDeg = servo.angle;

  if (!(wrongDeg <= 10 && Math.abs(openDeg - 90) <= 5 && relockDeg <= 10)) {
    return { passed: false, stage: "behaviour", reason: `Keypad servo angles wrong: wrongCode=${wrongDeg}°, unlock=${openDeg}°, relock=${relockDeg}°.`, wrongDeg, openDeg, relockDeg };
  }
  return { passed: true, stage: "pass", reason: `Keypad lock verified (wrong=${wrongDeg}°, 1234#=${openDeg}°, auto-relock=${relockDeg}°).` };
}

/**
 * M6-L3: Gas alarm + relay (ppm > 400 energizes relay & buzzer; ppm < 350 turns off; checks LED via relay NO vs NC).
 */
export function evaluateGasRelayBehaviour({ hex, parts, wires } = {}) {
  const net = checkCircuitNetlist({
    parts,
    wires,
    assumeSwitchesClosed: true,
    expectedPins: [{ partId: "uno", pin: "A0" }, { partId: "uno", pin: "7" }, { partId: "uno", pin: "8" }]
  });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  const runner = new AvrRunner();
  const gas = new GasSensorModel({ vcc: 5.0 });
  const relay = new RelayModel({ inPin: "7", activeHigh: true });
  const buzzer = new BuzzerModel({ pin: "8" });
  runner.onPinChange = (pin, _st, isHigh, cycle) => {
    buzzer.observePinChange(pin, isHigh, cycle);
    if (pin === "7") relay.updateFromPinState(isHigh);
  };
  runner.loadHex(hex);

  // Idle safe gas = 200 -> relay OFF -> LED via NO must be OFF
  runner.setAnalogVoltage("A0", gas.setPpm(200));
  runner.stepSimMs(80);
  const safeSolved = solveCircuitState({ parts, wires, relayStates: { relay1: relay.energized } });
  const safeLedOn = Boolean(safeSolved.leds.led1?.on);

  // High gas = 600 -> relay ON, buzzer ON -> LED via NO must be ON
  runner.setAnalogVoltage("A0", gas.setPpm(600));
  runner.stepSimMs(80);
  const alarmSolved = solveCircuitState({ parts, wires, relayStates: { relay1: relay.energized } });
  const alarmLedOn = Boolean(alarmSolved.leds.led1?.on);
  const alarmBeep = buzzer.isPlaying(runner.cpu.cycles);

  // Drop below 350 -> relay OFF, LED OFF
  runner.setAnalogVoltage("A0", gas.setPpm(250));
  runner.stepSimMs(80);
  const clearSolved = solveCircuitState({ parts, wires, relayStates: { relay1: relay.energized } });
  const clearLedOn = Boolean(clearSolved.leds.led1?.on);

  if (safeLedOn || !alarmLedOn || !alarmBeep || clearLedOn) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `Gas relay check failed (safeLedOn=${safeLedOn}, alarmLedOn=${alarmLedOn}, alarmBeep=${alarmBeep}, clearLedOn=${clearLedOn}).`
    };
  }
  return { passed: true, stage: "pass", reason: "Gas alarm + Relay (COM->NO) verified cleanly." };
}

/**
 * M7-L1: Port registers (DDRB/PORTB/PINB, no pinMode/digitalWrite) toggling D13 at ~500 ms without wiping D12.
 */
export function evaluatePortRegisterBehaviour({ hex, source = "", parts, wires } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "13" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  if (/\b(pinMode|digitalWrite|digitalRead)\b/.test(source)) {
    return { passed: false, stage: "register", reason: "Use direct port registers (`DDRB`/`PORTB`/`PINB`) without Arduino `pinMode`/`digitalWrite`." };
  }
  if (!/\b(DDRB|PORTB|PINB)\b/.test(source)) {
    return { passed: false, stage: "register", reason: "Expected ATmega328P Port B register access (`DDRB`, `PORTB`, or `PINB`)." };
  }
  if (/PORTB\s*=[^=]/.test(source)) {
    return { passed: false, stage: "register", reason: "Destructive `PORTB = ...` assignment overwrites sibling Port B bits (use `|=`, `^=`, `&= ~`, or `PINB`)." };
  }

  const runner = new AvrRunner();
  let lastD13 = null, lastCycle = 0;
  let d12WasHigh = false, d12Dropped = false;
  const halfPeriodsMs = [];
  runner.onPinChange = (pin, st, isHigh, cycle) => {
    if (pin === "12") {
      if (st === PinState.High) d12WasHigh = true;
      else if (d12WasHigh && st === PinState.Low) d12Dropped = true;
    }
    if (pin === "13" && (st === PinState.High || st === PinState.Low) && isHigh !== lastD13) {
      if (lastD13 !== null) halfPeriodsMs.push(((cycle - lastCycle) / CPU_FREQ_HZ) * 1000);
      lastD13 = isHigh;
      lastCycle = cycle;
    }
  };
  runner.loadHex(hex);
  runner.stepSimMs(3200);

  if (d12Dropped) {
    return { passed: false, stage: "behaviour", reason: "D12 sibling bit on Port B was turned off during PORTB write." };
  }
  const okIntervals = halfPeriodsMs.filter((ms) => ms >= 460 && ms <= 540);
  if (okIntervals.length < 3) {
    return { passed: false, stage: "behaviour", reason: `Expected >= 3 ~500 ms half-periods on D13, got [${halfPeriodsMs.map((n) => n.toFixed(1)).join(", ")}].` };
  }
  return { passed: true, stage: "pass", reason: `Direct Port B blink verified (${okIntervals.length} half-periods ~500 ms).` };
}

/**
 * M7-L2: Timer1 CTC (OCR1A=15624) on D13 every 1 s + volatile INT0 D2 button toggling D8.
 */
export function evaluateTimerInterruptBehaviour({ hex, source = "", parts, wires } = {}) {
  const net = checkCircuitNetlist({
    parts,
    wires,
    assumeSwitchesClosed: true,
    expectedPins: [{ partId: "uno", pin: "13" }, { partId: "uno", pin: "8" }, { partId: "uno", pin: "2" }]
  });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  if (!/\bISR\s*\(\s*TIMER1_COMPA_vect\s*\)/.test(source) || !/\bOCR1A\b/.test(source) || !/\bTCCR1B\b/.test(source)) {
    return { passed: false, stage: "register", reason: "Configure Timer1 CTC registers (`TCCR1B`, `OCR1A`, `ISR(TIMER1_COMPA_vect)`)." };
  }
  if (!/\bvolatile\b/.test(source)) {
    return { passed: false, stage: "register", reason: "Shared ISR flag must be qualified `volatile` so `loop()` never reads a stale cached register." };
  }

  const runner = new AvrRunner();
  let d13HighCycles = 0, d13LastCycle = null, d13Toggles = 0;
  const intervalsMs = [];
  runner.onPinChange = (pin, st, _isHigh, cycle) => {
    if (pin === "13" && (st === PinState.High || st === PinState.Low)) {
      if (d13LastCycle !== null && cycle - d13LastCycle > 200000) {
        intervalsMs.push(((cycle - d13LastCycle) / CPU_FREQ_HZ) * 1000);
      }
      d13LastCycle = cycle;
      d13Toggles += 1;
      if (st === PinState.High) d13HighCycles += 1;
    }
  };
  runner.loadHex(hex);
  runner.setPinInput("2", true);
  runner.stepSimMs(1150);
  const d8Before = runner.getPinState("8") === PinState.High;
  runner.setPinInput("2", false);
  runner.stepSimMs(80);
  runner.setPinInput("2", true);
  runner.stepSimMs(1150);
  const d8After = runner.getPinState("8") === PinState.High;

  const oneSecMatches = intervalsMs.filter((ms) => ms >= 940 && ms <= 1060);
  if (oneSecMatches.length < 1 || d13HighCycles < 1 || d8Before === d8After) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `Timer1/INT0 check failed (intervals=[${intervalsMs.map((m) => m.toFixed(0)).join(",")}], d8=${d8Before}->${d8After}, d13Toggles=${d13Toggles}).`
    };
  }
  return { passed: true, stage: "pass", reason: `Timer1 1s CTC (${oneSecMatches[0].toFixed(0)} ms) and INT0 volatile D8 toggle verified.` };
}

/**
 * M7-L3: Inline AVR assembly `sbi` / `cbi` driving PORTB (0x05, 5) at 500 ms.
 */
export function evaluateInlineAsmBehaviour({ hex, source = "", parts, wires } = {}) {
  const net = checkCircuitNetlist({ parts, wires, expectedPins: [{ partId: "uno", pin: "13" }] });
  if (!net.ok) return { passed: false, stage: "wiring", reason: net.diagnostics[0]?.message };

  if (!/\basm\b/.test(source) || !/\bsbi\b/i.test(source) || !/\bcbi\b/i.test(source)) {
    return { passed: false, stage: "register", reason: "Expected inline AVR assembly `sbi` and `cbi` instructions." };
  }

  const runner = new AvrRunner();
  let lastSt = null, lastCycle = 0;
  const intervals = [];
  let sawHigh = false, sawLow = false;
  runner.onPinChange = (pin, st, _isHigh, cycle) => {
    if (pin === "13" && (st === PinState.High || st === PinState.Low)) {
      if (st === PinState.High) sawHigh = true;
      if (st === PinState.Low) sawLow = true;
      if (lastSt !== null && st !== lastSt) {
        intervals.push(((cycle - lastCycle) / CPU_FREQ_HZ) * 1000);
      }
      lastSt = st;
      lastCycle = cycle;
    }
  };
  runner.loadHex(hex);
  runner.stepSimMs(2600);

  const okHalf = intervals.filter((ms) => ms >= 460 && ms <= 540);
  if (!sawHigh || !sawLow || okHalf.length < 2) {
    return {
      passed: false,
      stage: "behaviour",
      reason: `Inline ASM D13 output did not drive HIGH/LOW at 500 ms (sawHigh=${sawHigh}, intervals=[${intervals.map((n) => n.toFixed(0)).join(",")}]).`
    };
  }
  return { passed: true, stage: "pass", reason: "Inline AVR `sbi 0x05, 5` / `cbi 0x05, 5` verified at 500 ms." };
}

/**
 * M8 & M9 honesty-rule evaluator: real wiring + circuit solver check, static ESP32 firmware checks, never fakes execution.
 */
export function evaluateEsp32StaticLab({ lessonId, source = "", parts, wires, expectedPins = null } = {}) {
  const net = checkCircuitNetlist({ parts, wires, assumeSwitchesClosed: true, expectedPins });
  if (!net.ok) {
    return { passed: false, executed: false, stage: "wiring", reason: net.diagnostics[0]?.message, diagnostics: net.diagnostics };
  }
  const solved = solveCircuitState({ parts, wires });
  if (lessonId === "m8-l2-esp32-voltage-divider") {
    const vD18 = solved.nodeVolts["esp:D18"];
    if (!(Number.isFinite(vD18) && vD18 > 1.5 && vD18 <= 3.4)) {
      return { passed: false, executed: false, stage: "solver", reason: `Expected safe divided voltage <= 3.4 V on esp:D18, got ${vD18 ?? "unconnected"} V.` };
    }
  }
  if (lessonId === "m8-l3-esp32-adc-pwm" && (!/\bledcAttach\s*\(/.test(source) || !/\bledcWrite\s*\(/.test(source))) {
    return { passed: false, executed: false, stage: "static", reason: "Expected Arduino-ESP32 3.x `ledcAttach()` and `ledcWrite()` APIs." };
  }
  if (lessonId === "m9-l1-wifi-web-led" && !/server\.handleClient\s*\(\s*\)/.test(source)) {
    return { passed: false, executed: false, stage: "static", reason: "WebServer requires `server.handleClient();` inside `loop()`." };
  }
  if (lessonId === "m9-l2-camera-doorbell" && !/pinMode\s*\(\s*13\s*,\s*INPUT_PULLUP\s*\)/.test(source)) {
    return { passed: false, executed: false, stage: "static", reason: "Doorbell pin 13 requires `INPUT_PULLUP` to prevent floating triggers." };
  }
  if (lessonId === "m9-l3-mqtt-capstone" && (!/\.publish\s*\(\s*["']lab\/temp["']/.test(source) || !/\.subscribe\s*\(\s*["']lab\/led["']/.test(source))) {
    return { passed: false, executed: false, stage: "static", reason: "MQTT firmware must publish temperature to `lab/temp` and subscribe to `lab/led`." };
  }
  return {
    passed: true,
    executed: false,
    stage: "static_pass",
    solved,
    reason: "Preview: wiring, solver and static ESP32 checks passed (ESP32 code is not executed locally)."
  };
}
