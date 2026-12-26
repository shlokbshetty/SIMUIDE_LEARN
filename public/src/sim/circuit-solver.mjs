import { computeLedCurrentMa, getLedVf, checkCircuitNetlist } from "./wiring-checker.mjs";

/**
 * DC nodal & PWM-aware circuit solver for SimuIDE components.
 * Computes live LED brightness, branch currents (mA), and point-to-point voltmeter probes.
 */
export function solveCircuitState({
  parts = [],
  wires = [],
  pinStates = {},
  pwmDuties = {},
  switchStates = {},
  relayStates = {}
} = {}) {
  const netCheck = checkCircuitNetlist({ parts, wires, switchStates, relayStates, pinStates });

  if (netCheck.stopRun) {
    return {
      shortCircuit: true,
      netCheck,
      totalCurrentMa: 0,
      leds: {},
      nodeVolts: {}
    };
  }

  const leds = {};
  const rgbLeds = {};
  for (const part of parts) {
    if (part.type === "wokwi-led") {
      leds[part.id] = { on: false, brightness: 0, duty: 0, currentMa: 0, peakMa: 0, forwardVolts: 0 };
    } else if (part.type === "wokwi-rgb-led") {
      rgbLeds[part.id] = { ledRed: 0, ledGreen: 0, ledBlue: 0, currentMa: 0 };
    }
  }
  const nodeVolts = {};
  let totalCurrentMa = 0;

  // Populate MCU node voltages
  for (const part of parts) {
    if (part.type === "wokwi-arduino-uno") {
      nodeVolts[`${part.id}:5V`] = 5.0;
      nodeVolts[`${part.id}:3.3V`] = 3.3;
      nodeVolts[`${part.id}:GND.1`] = 0.0;
      for (const [pin, duty] of Object.entries(pwmDuties)) {
        nodeVolts[`${part.id}:${pin}`] = Number((duty * 5.0).toFixed(3));
      }
      for (const [pin, st] of Object.entries(pinStates)) {
        if (pwmDuties[pin] === undefined) {
          nodeVolts[`${part.id}:${pin}`] = st === 1 ? 5.0 : 0.0;
        }
      }
    } else if (part.type === "wokwi-esp32-devkit-v1" || part.type === "board-esp32-devkit-c-v4") {
      nodeVolts[`${part.id}:VIN`] = 5.0;
      nodeVolts[`${part.id}:3V3`] = 3.3;
      nodeVolts[`${part.id}:GND.1`] = 0.0;
      nodeVolts[`${part.id}:GND.2`] = 0.0;
    }
  }

  // Solve resistive voltage dividers (5V rail or 5V sensor output -> R_top -> midpoint -> R_bot -> GND)
  const resistors = parts.filter((p) => p.type === "wokwi-resistor");
  if (resistors.length >= 2 && netCheck.uf) {
    const fiveNets = new Set();
    for (const p of parts) {
      if (p.type === "wokwi-arduino-uno") fiveNets.add(netCheck.uf.find(`${p.id}:5V`));
      if (p.type === "wokwi-esp32-devkit-v1" || p.type === "board-esp32-devkit-c-v4") fiveNets.add(netCheck.uf.find(`${p.id}:VIN`));
    }
    for (const p of parts) {
      if (p.type === "wokwi-hc-sr04" && fiveNets.has(netCheck.uf.find(`${p.id}:VCC`))) {
        fiveNets.add(netCheck.uf.find(`${p.id}:ECHO`));
      }
    }
    const gndNets = new Set();
    for (const p of parts) {
      for (const gPin of ["GND", "GND.1", "GND.2", "GND.3"]) {
        if (wires.some((w) => w[0] === `${p.id}:${gPin}` || w[1] === `${p.id}:${gPin}`)) {
          gndNets.add(netCheck.uf.find(`${p.id}:${gPin}`));
        }
      }
    }
    const resNets = resistors.map((r) => ({
      r,
      ohms: Math.max(1, parseFloat(r.attrs?.value || "220") || 220),
      n1: netCheck.uf.find(`${r.id}:1`),
      n2: netCheck.uf.find(`${r.id}:2`)
    })).filter((x) => x.n1 !== x.n2);
    for (const top of resNets) {
      const topMid = fiveNets.has(top.n1) ? top.n2 : fiveNets.has(top.n2) ? top.n1 : null;
      if (!topMid) continue;
      for (const bot of resNets) {
        if (bot.r.id === top.r.id) continue;
        const botMid = gndNets.has(bot.n1) ? bot.n2 : gndNets.has(bot.n2) ? bot.n1 : null;
        if (botMid && botMid === topMid) {
          const vDiv = Number((5.0 * (bot.ohms / (top.ohms + bot.ohms))).toFixed(3));
          for (const w of wires) {
            for (const end of [w[0], w[1]]) {
              if (netCheck.uf.find(end) === topMid) nodeVolts[end] = vDiv;
            }
          }
        }
      }
    }
  }

  // Evaluate each LED branch voltage & duty-scaled current
  for (const branch of netCheck.ledBranches) {
    const pin = branch.sourcePin;
    const isFixedRail = pin === "5V" || pin === "3.3V";
    const duty = isFixedRail ? 1.0 : (pwmDuties[pin] ?? (pinStates[pin] === 1 ? 1.0 : 0.0));
    const vPin = isFixedRail ? branch.sourceVolts : 5.0 * duty;
    const peakMa = computeLedCurrentMa(branch.sourceVolts, branch.vf, branch.totalOhms);
    const avgMa = duty > 0.02 ? peakMa * duty : 0;
    const brightness = duty > 0.02 ? Math.min(1, Math.max(0.05, (avgMa / 15) * 1.0)) : 0;

    if (branch.channel) {
      const rgb = rgbLeds[branch.ledId] || (rgbLeds[branch.ledId] = { ledRed: 0, ledGreen: 0, ledBlue: 0, currentMa: 0 });
      const prop = branch.channel === "R" ? "ledRed" : branch.channel === "G" ? "ledGreen" : "ledBlue";
      rgb[prop] = Number(brightness.toFixed(3));
      rgb.currentMa = Number((rgb.currentMa + avgMa).toFixed(2));
    } else {
      leds[branch.ledId] = {
        on: duty > 0.02 && avgMa > 0.2,
        brightness: Number(brightness.toFixed(3)),
        duty: Number(duty.toFixed(3)),
        currentMa: Number(avgMa.toFixed(2)),
        peakMa: Number(peakMa.toFixed(2)),
        forwardVolts: duty > 0.02 ? branch.vf : 0
      };
    }

    totalCurrentMa += avgMa;
    if (duty > 0.02 && branch.resistorIds?.length) {
      let dropVolts = 0;
      const currentA = (avgMa / 1000) / duty;
      for (const rId of branch.resistorIds) {
        const res = parts.find((p) => p.id === rId);
        const ohms = Math.max(1, parseFloat(res?.attrs?.value || "220") || 220);
        nodeVolts[`${rId}:1`] = Number((vPin - dropVolts).toFixed(3));
        dropVolts += currentA * ohms;
        nodeVolts[`${rId}:2`] = Number(Math.max(0, vPin - dropVolts).toFixed(3));
      }
    }
    const anodePin = branch.channel || "A";
    const cathodePin = branch.channel ? "COM" : "C";
    nodeVolts[`${branch.ledId}:${anodePin}`] = Number((duty > 0.02 ? branch.vf * duty : vPin).toFixed(3));
    nodeVolts[`${branch.ledId}:${cathodePin}`] = 0.0;
  }

  return {
    shortCircuit: false,
    netCheck,
    totalCurrentMa: Number(totalCurrentMa.toFixed(2)),
    leds,
    rgbLeds,
    nodeVolts
  };
}

/**
 * Compute differential voltage reading (V) between two component:pin probes.
 */
export function probeVoltageDifference(solved, pinA, pinB) {
  const va = solved?.nodeVolts?.[pinA] ?? 0;
  const vb = solved?.nodeVolts?.[pinB] ?? 0;
  return Number((va - vb).toFixed(2));
}
