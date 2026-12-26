/**
 * Deterministic Netlist Union-Find Checker for SimuIDE Learn.
 * Reports structured diagnostics across all 10 Section 5 electrical & wiring fault classes.
 */

export const LED_VF = Object.freeze({
  red: 2.0,
  yellow: 2.1,
  green: 2.2,
  orange: 2.0,
  blue: 3.0,
  white: 3.0
});

export function getLedVf(color = "red") {
  return LED_VF[String(color).toLowerCase()] ?? 2.0;
}

export function computeLedCurrentMa(vSource, vf, ohms) {
  if (!Number.isFinite(vSource) || !Number.isFinite(ohms) || ohms <= 0) return 0;
  if (vSource <= vf) return 0;
  return ((vSource - vf) / ohms) * 1000;
}

export function normalizeRenderedPin(type, rawPin) {
  if (type === "wokwi-esp32-devkit-v1") {
    if (/^\d+$/.test(rawPin)) return `D${rawPin}`;
    if (rawPin === "5V") return "VIN";
    if (rawPin === "GND.3") return "GND.1";
  }
  if (type === "wokwi-ssd1306") {
    if (rawPin === "SDA") return "DATA";
    if (rawPin === "SCL") return "CLK";
    if (rawPin === "VCC") return "VIN";
  }
  return rawPin;
}

function breadboardGroupKey(partId, pin) {
  const rail = /^([tb][pn])\.\d+$/.exec(pin);
  if (rail) return `${partId}:rail:${rail[1]}`;
  const col = /^(\d+)([tb])\.[a-j]$/.exec(pin);
  if (col) return `${partId}:col:${col[1]}${col[2]}`;
  return null;
}

function createUnionFind() {
  const parent = new Map();
  function find(x) {
    if (!parent.has(x)) parent.set(x, x);
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r);
    let cur = x;
    while (cur !== r) {
      const next = parent.get(cur);
      parent.set(cur, r);
      cur = next;
    }
    return r;
  }
  function union(a, b) {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  }
  return { find, union };
}

function parseRef(ref) {
  const idx = String(ref || "").indexOf(":");
  if (idx === -1) return null;
  return { partId: ref.slice(0, idx), pin: ref.slice(idx + 1) };
}

/**
 * Evaluate full passive connectivity (wires + internal breadboard buses + switches/GND bus)
 * and optionally series component paths (through resistors/LEDs) to diagnose all 10 failure types.
 *
 * @param {object} params
 * @param {Array<{id:string,type:string,attrs?:object}>} params.parts
 * @param {Array<[string,string,string?,any?]>} params.wires
 * @param {object} [params.switchStates] map of partId -> boolean closed (e.g. button pressed)
 * @param {object} [params.expectedPins] optional lab expected targets for WRONG_PIN checks
 * @param {object} [params.pinStates] optional live MCU output state map { [pin]: number|string }
 */
export function checkCircuitNetlist({
  parts = [],
  wires = [],
  switchStates = {},
  relayStates = {},
  expectedPins = null,
  pinStates = null,
  assumeSwitchesClosed = false
} = {}) {
  const partMap = new Map(parts.map((p) => [p.id, p]));
  const uf = createUnionFind();
  const diagnostics = [];

  const canonicalRef = (raw) => {
    const parsed = parseRef(raw);
    if (!parsed) return raw;
    const part = partMap.get(parsed.partId);
    if (!part) return raw;
    return `${parsed.partId}:${normalizeRenderedPin(part.type, parsed.pin)}`;
  };

  // Join internal breadboard strips, common MCU GNDs, and permanently bridged pushbutton pairs
  for (const part of parts) {
    if (part.type === "wokwi-arduino-uno") {
      uf.union(`${part.id}:GND.1`, `${part.id}:GND.2`);
      uf.union(`${part.id}:GND.1`, `${part.id}:GND.3`);
    } else if (part.type === "wokwi-esp32-devkit-v1" || part.type === "board-esp32-devkit-c-v4") {
      uf.union(`${part.id}:GND.1`, `${part.id}:GND.2`);
    } else if (part.type === "wokwi-pushbutton" || part.type === "wokwi-pushbutton-6mm") {
      uf.union(`${part.id}:1.l`, `${part.id}:1.r`);
      uf.union(`${part.id}:2.l`, `${part.id}:2.r`);
      if (assumeSwitchesClosed || switchStates[part.id]) {
        uf.union(`${part.id}:1.l`, `${part.id}:2.l`);
      }
    } else if (part.type === "wokwi-relay-module") {
      const active = relayStates[part.id] !== undefined ? Boolean(relayStates[part.id]) : assumeSwitchesClosed;
      if (active) uf.union(`${part.id}:COM`, `${part.id}:NO`);
      else uf.union(`${part.id}:COM`, `${part.id}:NC`);
    }
  }

  for (const wire of wires) {
    const a = canonicalRef(wire[0]);
    const b = canonicalRef(wire[1]);
    for (const r of [a, b]) {
      const parsed = parseRef(r);
      const part = parsed && partMap.get(parsed.partId);
      if (part?.type?.startsWith("wokwi-breadboard")) {
        const grp = breadboardGroupKey(parsed.partId, parsed.pin);
        if (grp) uf.union(r, grp);
      }
    }
    uf.union(a, b);
  }

  // Classify electrical nets
  const fiveVNets = new Set();
  const threeVNets = new Set();
  const groundNets = new Set();
  const outputPinNets = new Map(); // net -> Array<{partId, pin, volts, isOutput}>
  const esp32Gpio5VExposure = [];

  for (const part of parts) {
    if (part.type === "wokwi-arduino-uno") {
      fiveVNets.add(uf.find(`${part.id}:5V`));
      fiveVNets.add(uf.find(`${part.id}:VIN`));
      threeVNets.add(uf.find(`${part.id}:3.3V`));
      groundNets.add(uf.find(`${part.id}:GND.1`));
      for (let d = 0; d <= 13; d++) {
        const pin = String(d);
        const ref = `${part.id}:${pin}`;
        const st = pinStates?.[pin];
        const isOut = st === undefined ? false : (st === 0 || st === 1 || st === "HIGH" || st === "LOW" || st === "OUTPUT");
        const isHigh = st === 1 || st === "HIGH";
        const net = uf.find(ref);
        if (!outputPinNets.has(net)) outputPinNets.set(net, []);
        outputPinNets.get(net).push({ partId: part.id, pin, volts: isHigh ? 5.0 : 0.0, isOutput: isOut });
      }
      for (let a = 0; a <= 5; a++) {
        const pin = `A${a}`;
        const ref = `${part.id}:${pin}`;
        const st = pinStates?.[pin];
        const isOut = st === 0 || st === 1 || st === "HIGH" || st === "LOW";
        const isHigh = st === 1 || st === "HIGH";
        const net = uf.find(ref);
        if (!outputPinNets.has(net)) outputPinNets.set(net, []);
        outputPinNets.get(net).push({ partId: part.id, pin, volts: isHigh ? 5.0 : 0.0, isOutput: isOut });
      }
    } else if (part.type === "wokwi-esp32-devkit-v1" || part.type === "board-esp32-devkit-c-v4") {
      fiveVNets.add(uf.find(`${part.id}:VIN`));
      threeVNets.add(uf.find(`${part.id}:3V3`));
      groundNets.add(uf.find(`${part.id}:GND.1`));
      const espOutputGpios = ["D2", "D4", "D5", "D12", "D13", "D14", "D15", "D18", "D19", "D21", "D22", "D23", "D25", "D26", "D27", "D32", "D33"];
      const espInputOnly = ["D34", "D35", "VP", "VN"];
      for (const pin of espOutputGpios) {
        const net = uf.find(`${part.id}:${pin}`);
        if (!outputPinNets.has(net)) outputPinNets.set(net, []);
        const st = pinStates?.[pin];
        const isOut = st === 0 || st === 1 || st === "HIGH" || st === "LOW" || st === "OUTPUT";
        outputPinNets.get(net).push({ partId: part.id, pin, volts: 3.3, isOutput: isOut, board: "esp32" });
      }
      for (const pin of espInputOnly) {
        const net = uf.find(`${part.id}:${pin}`);
        if (!outputPinNets.has(net)) outputPinNets.set(net, []);
        outputPinNets.get(net).push({ partId: part.id, pin, volts: 0.0, isOutput: false, inputOnly: true, board: "esp32" });
      }
      const espWiredPins = wires
        .flatMap((w) => [parseRef(canonicalRef(w[0])), parseRef(canonicalRef(w[1]))])
        .filter((p) => p && p.partId === part.id && /^D?\d+$/.test(p.pin));
      for (const wp of espWiredPins) {
        const n = uf.find(`${part.id}:${wp.pin}`);
        if (fiveVNets.has(n)) {
          esp32Gpio5VExposure.push({ partId: part.id, pin: wp.pin });
        }
      }
    }
  }

  // Also detect 5V sensor outputs directly wired to ESP32 GPIOs (e.g. HC-SR04 ECHO or Gas AOUT on 5V directly to ESP32)
  for (const part of parts) {
    if (part.type === "wokwi-hc-sr04" || part.type === "wokwi-gas-sensor" || part.type === "wokwi-potentiometer") {
      const vccNet = uf.find(`${part.id}:VCC`);
      if (fiveVNets.has(vccNet)) {
        const outPin = part.type === "wokwi-hc-sr04" ? "ECHO" : part.type === "wokwi-potentiometer" ? "SIG" : "AOUT";
        const outNet = uf.find(`${part.id}:${outPin}`);
        const espPart = parts.find((p) => p.type === "wokwi-esp32-devkit-v1" || p.type === "board-esp32-devkit-c-v4");
        if (espPart) {
          for (const w of wires) {
            for (const end of [canonicalRef(w[0]), canonicalRef(w[1])]) {
              const p = parseRef(end);
              if (p && p.partId === espPart.id && /^D?\d+$/.test(p.pin) && uf.find(end) === outNet) {
                esp32Gpio5VExposure.push({ partId: espPart.id, pin: p.pin });
              }
            }
          }
        }
      }
    }
  }

  // 1. Supply short (5V / 3.3V shorted to GND, or 5V tied to 3.3V)
  const supplyNets = new Set([...fiveVNets, ...threeVNets]);
  for (const sNet of supplyNets) {
    if (groundNets.has(sNet)) {
      diagnostics.push({
        code: "SUPPLY_SHORT",
        partId: parts[0]?.id || "uno",
        pin: "5V",
        message: "Power supply rail is wired directly to ground (short circuit).",
        fix: "Remove the jumper joining 5V/3.3V to GND before running."
      });
      break;
    }
  }
  for (const n5 of fiveVNets) {
    if (threeVNets.has(n5)) {
      diagnostics.push({
        code: "SUPPLY_SHORT",
        partId: parts[0]?.id || "uno",
        pin: "3.3V",
        message: "5V supply and 3.3V rail are connected together.",
        fix: "Keep 5V and 3.3V on separate wires or breadboard rails."
      });
      break;
    }
  }

  // 9. ESP32 5V overvoltage on GPIO
  for (const exp of esp32Gpio5VExposure) {
    diagnostics.push({
      code: "ESP32_OVERVOLTAGE",
      partId: exp.partId,
      pin: exp.pin,
      message: `5V signal/supply is connected directly into 3.3V ESP32 pin ${exp.pin}.`,
      fix: "Step 5V signals down to <=3.3V using a 1k + 2k resistor divider or power from 3V3."
    });
  }

  // 7. Output tied to output (or active output tied directly to supply/GND without load)
  for (const [net, pins] of outputPinNets.entries()) {
    const activeOuts = pins.filter((p) => p.isOutput);
    if (activeOuts.length > 1) {
      diagnostics.push({
        code: "OUTPUT_CONFLICT",
        partId: activeOuts[0].partId,
        pin: activeOuts[0].pin,
        message: `Output pin ${activeOuts[0].pin} is wired directly to output pin ${activeOuts[1].pin}.`,
        fix: "Disconnect the direct wire between active output pins."
      });
    } else if (activeOuts.length === 1 && (fiveVNets.has(net) || threeVNets.has(net) || groundNets.has(net))) {
      diagnostics.push({
        code: "OUTPUT_CONFLICT",
        partId: activeOuts[0].partId,
        pin: activeOuts[0].pin,
        message: `Output pin ${activeOuts[0].pin} is tied directly to a power/GND rail.`,
        fix: "Place a load or current-limiting resistor in series instead of shorting an output pin to power/GND."
      });
    }
  }

  // 5. Resistors bypassed (both leads in one net)
  const resistors = parts.filter((p) => p.type === "wokwi-resistor");
  for (const r of resistors) {
    const n1 = uf.find(`${r.id}:1`);
    const n2 = uf.find(`${r.id}:2`);
    if (n1 === n2 && wires.some((w) => canonicalRef(w[0]).startsWith(`${r.id}:`) || canonicalRef(w[1]).startsWith(`${r.id}:`))) {
      diagnostics.push({
        code: "RESISTOR_BYPASSED",
        partId: r.id,
        pin: "1",
        message: `Both legs of resistor ${r.id} sit in the same electrical net.`,
        fix: `Move ${r.id} lead 1 and lead 2 into separate breadboard columns.`
      });
    }
  }

  // 6. Pushbuttons wired only across same permanent side
  for (const btn of parts.filter((p) => p.type === "wokwi-pushbutton" || p.type === "wokwi-pushbutton-6mm")) {
    const btnWires = wires.filter((w) => {
      const a = parseRef(canonicalRef(w[0]));
      const b = parseRef(canonicalRef(w[1]));
      return a?.partId === btn.id || b?.partId === btn.id;
    });
    if (btnWires.length >= 2) {
      const sides = new Set();
      for (const w of btnWires) {
        for (const end of [canonicalRef(w[0]), canonicalRef(w[1])]) {
          const p = parseRef(end);
          if (p?.partId === btn.id) sides.add(p.pin[0]);
        }
      }
      if (sides.size === 1) {
        diagnostics.push({
          code: "BUTTON_SAME_SIDE",
          partId: btn.id,
          pin: "1.l",
          message: `Pushbutton ${btn.id} has all wires on the same internal side (permanently shorted).`,
          fix: `Move one wire to the diagonally opposite pin (use 1.l and 2.r).`
        });
      }
    }
  }

  // Helper graph across resistors (so we can tell direct LED->GND vs R-limited path & compute series R)
  const netAdj = new Map();
  const addNetEdge = (nA, nB, comp) => {
    if (!netAdj.has(nA)) netAdj.set(nA, []);
    netAdj.get(nA).push({ to: nB, comp });
  };
  for (const r of resistors) {
    const n1 = uf.find(`${r.id}:1`);
    const n2 = uf.find(`${r.id}:2`);
    if (n1 === n2) continue;
    const ohms = Math.max(1, parseFloat(r.attrs?.value || "220") || 220);
    const edge = { kind: "resistor", id: r.id, ohms };
    addNetEdge(n1, n2, edge);
    addNetEdge(n2, n1, edge);
  }

  // Traverse from startNet to any ground/power net along resistors ONLY
  function findPathsThroughResistors(startNet, targetTest) {
    const results = [];
    const queue = [{ net: startNet, totalOhms: 0, resistorIds: [], visited: new Set([startNet]) }];
    while (queue.length > 0) {
      const cur = queue.shift();
      if (targetTest(cur.net)) {
        results.push({ net: cur.net, totalOhms: cur.totalOhms, resistorIds: cur.resistorIds });
        continue;
      }
      for (const edge of netAdj.get(cur.net) || []) {
        if (cur.visited.has(edge.to)) continue;
        const nextVisited = new Set(cur.visited);
        nextVisited.add(edge.to);
        queue.push({
          net: edge.to,
          totalOhms: cur.totalOhms + edge.comp.ohms,
          resistorIds: [...cur.resistorIds, edge.comp.id],
          visited: nextVisited
        });
      }
    }
    return results;
  }

  // Also allow identifying driven MCU GPIO/power sources reachable from a net through resistors
  function findSourcesReachable(startNet) {
    const sources = [];
    const queue = [{ net: startNet, totalOhms: 0, resistorIds: [], visited: new Set([startNet]) }];
    while (queue.length > 0) {
      const cur = queue.shift();
      if (fiveVNets.has(cur.net)) {
        sources.push({ label: "5V", volts: 5.0, totalOhms: cur.totalOhms, resistorIds: cur.resistorIds, net: cur.net });
      }
      if (threeVNets.has(cur.net)) {
        sources.push({ label: "3.3V", volts: 3.3, totalOhms: cur.totalOhms, resistorIds: cur.resistorIds, net: cur.net });
      }
      for (const p of outputPinNets.get(cur.net) || []) {
        sources.push({
          partId: p.partId,
          pin: p.pin,
          volts: p.isOutput ? p.volts : (p.board === "esp32" ? 3.3 : 5.0),
          isOutput: p.isOutput,
          inputOnly: Boolean(p.inputOnly),
          totalOhms: cur.totalOhms,
          resistorIds: cur.resistorIds,
          net: cur.net
        });
      }
      for (const edge of netAdj.get(cur.net) || []) {
        if (cur.visited.has(edge.to)) continue;
        const nextVisited = new Set(cur.visited);
        nextVisited.add(edge.to);
        queue.push({
          net: edge.to,
          totalOhms: cur.totalOhms + edge.comp.ohms,
          resistorIds: [...cur.resistorIds, edge.comp.id],
          visited: nextVisited
        });
      }
    }
    return sources;
  }

  // 2, 3, 4, 10: Analyze every LED branch
  const ledBranches = [];
  const leds = parts.filter((p) => p.type === "wokwi-led");
  for (const led of leds) {
    const aNet = uf.find(`${led.id}:A`);
    const cNet = uf.find(`${led.id}:C`);
    if (aNet === cNet && wires.some((w) => canonicalRef(w[0]).startsWith(`${led.id}:`) || canonicalRef(w[1]).startsWith(`${led.id}:`))) {
      diagnostics.push({
        code: "SUPPLY_SHORT",
        partId: led.id,
        pin: "A",
        message: `Both legs (${led.id}:A and ${led.id}:C) are shorted together.`,
        fix: "Place anode and cathode on separate nodes/columns."
      });
      continue;
    }

    const anodeSources = findSourcesReachable(aNet);
    const cathodeGrounds = findPathsThroughResistors(cNet, (n) => groundNets.has(n));
    const anodeGrounds = findPathsThroughResistors(aNet, (n) => groundNets.has(n));
    const cathodeSources = findSourcesReachable(cNet);

    const ledTouched = wires.some(
      (w) => canonicalRef(w[0]).startsWith(`${led.id}:`) || canonicalRef(w[1]).startsWith(`${led.id}:`)
    );
    const hasOpenSwitch = !assumeSwitchesClosed && parts.some((p) => {
      if ((p.type !== "wokwi-pushbutton" && p.type !== "wokwi-pushbutton-6mm") || switchStates[p.id]) return false;
      let hasSide1 = false, hasSide2 = false;
      for (const w of wires) {
        for (const end of [canonicalRef(w[0]), canonicalRef(w[1])]) {
          const parsed = parseRef(end);
          if (parsed?.partId === p.id) {
            if (parsed.pin.startsWith("1.")) hasSide1 = true;
            if (parsed.pin.startsWith("2.")) hasSide2 = true;
          }
        }
      }
      return hasSide1 && hasSide2;
    });

    // Check reversed LED: Anode goes to GND and Cathode reaches a source
    if (anodeGrounds.length > 0 && cathodeSources.length > 0) {
      diagnostics.push({
        code: "REVERSED_LED",
        partId: led.id,
        pin: "A",
        message: `LED ${led.id} is wired backwards: Anode (+) leads to GND instead of Cathode (-).`,
        fix: `Flip ${led.id} so long leg Anode (A) faces the positive signal/resistor and Cathode (C) faces GND.`
      });
    } else if (!hasOpenSwitch && anodeSources.length > 0 && cathodeGrounds.length === 0 && ledTouched) {
      diagnostics.push({
        code: "MISSING_GROUND",
        partId: led.id,
        pin: "C",
        message: `LED ${led.id} Cathode (-) has no return path to GND.`,
        fix: `Connect ${led.id}:C (short leg) back to uno:GND.1.`
      });
    } else if (!hasOpenSwitch && cathodeGrounds.length > 0 && anodeSources.length === 0 && wires.length > 0) {
      diagnostics.push({
        code: "WRONG_PIN",
        partId: led.id,
        pin: "A",
        message: `LED ${led.id} Anode (+) is not connected to any Arduino power or GPIO pin.`,
        fix: `Wire the signal/power pin through a 220Ω resistor to ${led.id}:A.`
      });
    }

    if (anodeSources.length > 0 && cathodeGrounds.length > 0) {
      const src = anodeSources[0];
      const gnd = cathodeGrounds[0];
      if (src.inputOnly) {
        diagnostics.push({
          code: "WRONG_PIN",
          partId: src.partId || led.id,
          pin: src.pin,
          message: `ESP32 pin ${src.pin} is input-only (GPIO 34–39 have no output driver).`,
          fix: `Move the wire from ${src.pin} to an output-capable GPIO such as D2 or D4.`
        });
        continue;
      }
      const totalOhms = src.totalOhms + gnd.totalOhms;
      const vf = getLedVf(led.attrs?.color || "red");

      if (totalOhms <= 0) {
        diagnostics.push({
          code: "LED_NO_RESISTOR",
          partId: led.id,
          pin: "A",
          message: `LED ${led.id} is powered with zero series resistance (burns LED and MCU pin).`,
          fix: `Place a 220Ω resistor in series between the pin and ${led.id}:A.`
        });
      } else {
        const currentMa = computeLedCurrentMa(src.volts, vf, totalOhms);
        if (src.pin && currentMa > 20) {
          diagnostics.push({
            code: "OVERCURRENT",
            partId: led.id,
            pin: src.pin,
            message: `Current through pin ${src.pin} is ${currentMa.toFixed(1)} mA (exceeds safe 20 mA pin limit).`,
            fix: `Increase series resistance to at least 220Ω.`
          });
        }
        ledBranches.push({
          branchKey: led.id,
          ledId: led.id,
          color: led.attrs?.color || "red",
          sourcePin: src.pin || src.label,
          sourceVolts: src.volts,
          totalOhms,
          resistorIds: [...src.resistorIds, ...gnd.resistorIds],
          vf,
          currentMa
        });
      }
    }
  }

  // Common-cathode RGB LED channels (R, G, B anodes -> common COM cathode)
  const rgbBranches = [];
  for (const rgb of parts.filter((p) => p.type === "wokwi-rgb-led")) {
    const comNet = uf.find(`${rgb.id}:COM`);
    const comGrounds = findPathsThroughResistors(comNet, (n) => groundNets.has(n));
    const comSources = findSourcesReachable(comNet);
    const channels = [
      { pin: "R", color: "red" },
      { pin: "G", color: "green" },
      { pin: "B", color: "blue" }
    ];
    for (const ch of channels) {
      const chNet = uf.find(`${rgb.id}:${ch.pin}`);
      const chTouched = wires.some((w) => canonicalRef(w[0]) === `${rgb.id}:${ch.pin}` || canonicalRef(w[1]) === `${rgb.id}:${ch.pin}`);
      const chSources = findSourcesReachable(chNet);
      const chGrounds = findPathsThroughResistors(chNet, (n) => groundNets.has(n));

      if (chNet === comNet && chTouched) {
        diagnostics.push({
          code: "SUPPLY_SHORT",
          partId: rgb.id,
          pin: ch.pin,
          message: `RGB channel ${rgb.id}:${ch.pin} is shorted directly to COM.`,
          fix: `Place ${rgb.id}:${ch.pin} on its own series resistor column separate from COM.`
        });
        continue;
      }
      if (chGrounds.length > 0 && comSources.length > 0) {
        diagnostics.push({
          code: "REVERSED_LED",
          partId: rgb.id,
          pin: "COM",
          message: `Common-cathode RGB LED ${rgb.id}:COM is tied to power instead of GND.`,
          fix: `Wire ${rgb.id}:COM to uno:GND.1 and drive R, G, B through 220Ω resistors.`
        });
        continue;
      }
      if (chSources.length > 0 && comGrounds.length === 0) {
        diagnostics.push({
          code: "MISSING_GROUND",
          partId: rgb.id,
          pin: "COM",
          message: `RGB LED ${rgb.id}:COM has no return path to GND.`,
          fix: `Connect ${rgb.id}:COM to uno:GND.1.`
        });
        continue;
      }
      if (chSources.length > 0 && comGrounds.length > 0) {
        const src = chSources[0];
        const gnd = comGrounds[0];
        const totalOhms = src.totalOhms + gnd.totalOhms;
        const vf = getLedVf(ch.color);
        if (totalOhms <= 0) {
          diagnostics.push({
            code: "LED_NO_RESISTOR",
            partId: rgb.id,
            pin: ch.pin,
            message: `RGB LED ${rgb.id}:${ch.pin} has no current-limiting resistor.`,
            fix: `Insert a 220Ω resistor in series with ${rgb.id}:${ch.pin}.`
          });
        } else {
          const currentMa = computeLedCurrentMa(src.volts, vf, totalOhms);
          const branch = {
            branchKey: `${rgb.id}:${ch.pin}`,
            ledId: rgb.id,
            channel: ch.pin,
            color: ch.color,
            sourcePin: src.pin || src.label,
            sourceVolts: src.volts,
            totalOhms,
            resistorIds: [...src.resistorIds, ...gnd.resistorIds],
            vf,
            currentMa
          };
          ledBranches.push(branch);
          rgbBranches.push(branch);
        }
      }
    }
  }

  // Analog sensors: potentiometer (SIG), LDR (AO), gas sensor (AOUT) must hit analog-capable pins
  const analogSensors = [];
  for (const s of parts.filter((p) => p.type === "wokwi-potentiometer" || p.type === "wokwi-photoresistor-sensor" || p.type === "wokwi-gas-sensor")) {
    const outPin = s.type === "wokwi-potentiometer" ? "SIG" : (s.type === "wokwi-gas-sensor" ? "AOUT" : "AO");
    const vccNet = uf.find(`${s.id}:VCC`);
    const gndNet = uf.find(`${s.id}:GND`);
    const outNet = uf.find(`${s.id}:${outPin}`);
    const touched = wires.some((w) => canonicalRef(w[0]).startsWith(`${s.id}:`) || canonicalRef(w[1]).startsWith(`${s.id}:`));
    if (!touched) continue;

    if (!fiveVNets.has(vccNet) && !threeVNets.has(vccNet)) {
      diagnostics.push({
        code: "WRONG_PIN",
        partId: s.id,
        pin: "VCC",
        message: `${s.id}:VCC has no power connection (5V or 3.3V).`,
        fix: `Connect ${s.id}:VCC to uno:5V (or 3V3 on ESP32).`
      });
    }
    if (!groundNets.has(gndNet)) {
      diagnostics.push({
        code: "MISSING_GROUND",
        partId: s.id,
        pin: "GND",
        message: `${s.id}:GND is missing a ground return wire.`,
        fix: `Connect ${s.id}:GND to uno:GND.1.`
      });
    }

    const unoPinsConnected = (outputPinNets.get(outNet) || []).filter((p) => p.partId.startsWith("uno") || partMap.get(p.partId)?.type === "wokwi-arduino-uno");
    const nonAnalog = unoPinsConnected.find((p) => !/^A[0-5]$/.test(p.pin));
    const analogTarget = unoPinsConnected.find((p) => /^A[0-5]$/.test(p.pin));
    if (nonAnalog && !analogTarget) {
      diagnostics.push({
        code: "WRONG_PIN",
        partId: s.id,
        pin: outPin,
        message: `Analog sensor ${s.id}:${outPin} is wired to digital-only pin D${nonAnalog.pin} instead of A0–A5.`,
        fix: `Move the wire from D${nonAnalog.pin} to uno:A0 (only A0–A5 read analog voltages on Uno).`
      });
    } else if (analogTarget) {
      analogSensors.push({
        partId: s.id,
        type: s.type,
        pin: analogTarget.pin,
        vccVolts: fiveVNets.has(vccNet) ? 5.0 : (threeVNets.has(vccNet) ? 3.3 : 5.0)
      });
    }
  }

  // 11. Two parallel LEDs sharing one resistor causes current hogging & uneven brightness
  if (ledBranches.length > 1) {
    const resToLeds = new Map();
    for (const branch of ledBranches) {
      for (const rId of branch.resistorIds || []) {
        if (!resToLeds.has(rId)) resToLeds.set(rId, new Set());
        resToLeds.get(rId).add(branch.branchKey || branch.ledId);
      }
    }
    for (const [rId, ledSet] of resToLeds.entries()) {
      if (ledSet.size > 1) {
        diagnostics.push({
          code: "SHARED_LED_RESISTOR",
          partId: rId,
          pin: "2",
          message: `Parallel LEDs (${[...ledSet].join(", ")}) share a single resistor ${rId}.`,
          fix: `Give each parallel LED its own dedicated current-limiting resistor instead of sharing ${rId}.`
        });
        break;
      }
    }
  }

  // 8. Check expected pin bindings vs actual wired MCU pins when lab defines expectedPins
  if (expectedPins && Array.isArray(expectedPins)) {
    for (const exp of expectedPins) {
      const expRef = canonicalRef(`${exp.partId}:${exp.pin}`);
      const isExpectedWired = wires.some((w) => canonicalRef(w[0]) === expRef || canonicalRef(w[1]) === expRef);
      if (!isExpectedWired) {
        diagnostics.push({
          code: "WRONG_PIN",
          partId: exp.partId,
          pin: exp.pin,
          message: `Expected connection on ${exp.partId}:${exp.pin} is missing or wired to the wrong pin.`,
          fix: `Connect ${exp.partId}:${exp.pin} as shown in the guided steps.`
        });
      }
    }
  }

  // Also ensure active wire count isn't 0 when components exist
  if (wires.length === 0 && parts.length > 1 && diagnostics.length === 0) {
    diagnostics.push({
      code: "MISSING_GROUND",
      partId: parts[0]?.id || "uno",
      pin: "GND.1",
      message: "No wires connected on the canvas yet.",
      fix: "Click Guided wiring or switch to Wire mode to connect the circuit."
    });
  }

  const stopRun = diagnostics.some((d) => d.code === "SUPPLY_SHORT");
  return {
    ok: diagnostics.length === 0,
    stopRun,
    diagnostics,
    ledBranches,
    rgbBranches,
    analogSensors,
    uf
  };
}
