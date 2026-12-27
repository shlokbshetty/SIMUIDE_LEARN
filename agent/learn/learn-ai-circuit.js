// Validated AI circuit patching helpers for SimuIDE Learn.
// Supports both browser (globalThis.LearnAiCircuit) and Node tests.
(function () {
  "use strict";

  const PIN_ALIASES = {
    "wokwi-arduino-uno": {
      GND: "GND.1",
      "GND1": "GND.1",
      "GND2": "GND.2",
      "GND3": "GND.3",
      VCC: "5V",
      "5v": "5V",
      "3v3": "3.3V",
      "3V3": "3.3V",
    },
    "wokwi-led": {
      anode: "A",
      ANODE: "A",
      "+": "A",
      cathode: "C",
      CATHODE: "C",
      "-": "C",
    },
    "wokwi-resistor": {
      a: "1",
      b: "2",
      L1: "1",
      L2: "2",
    },
  };

  function normalizeLearnPin(partType, rawPin) {
    let pin = String(rawPin || "").trim();
    if (!pin) return "";
    if (partType === "wokwi-arduino-uno" && /^D(\d{1,2})$/i.test(pin)) {
      pin = pin.slice(1);
    }
    const table = PIN_ALIASES[partType];
    if (table && Object.prototype.hasOwnProperty.call(table, pin)) {
      return table[pin];
    }
    return pin;
  }

  function wireKey(a, b) {
    return a < b ? `${a}|${b}` : `${b}|${a}`;
  }

  function findPart(parts, idOrLabel) {
    const target = String(idOrLabel || "").trim();
    if (!target) return null;
    const lower = target.toLowerCase();
    return parts.find((p) => String(p.id).toLowerCase() === lower)
      || parts.find((p) => p.label && String(p.label).toLowerCase() === lower)
      || null;
  }

  function resolveEndpoint(parts, rawEndpoint, warnings) {
    if (!rawEndpoint) return null;
    let partRef = "";
    let rawPin = "";
    if (typeof rawEndpoint === "string") {
      const idx = rawEndpoint.indexOf(":");
      if (idx <= 0) {
        warnings.push(`Skipped invalid endpoint "${rawEndpoint}".`);
        return null;
      }
      partRef = rawEndpoint.slice(0, idx);
      rawPin = rawEndpoint.slice(idx + 1);
    } else if (typeof rawEndpoint === "object") {
      partRef = rawEndpoint.partId || rawEndpoint.part || "";
      rawPin = rawEndpoint.pin || "";
    }
    const part = findPart(parts, partRef);
    if (!part) {
      warnings.push(`Unknown part "${partRef}" in AI wire patch.`);
      return null;
    }
    const pin = normalizeLearnPin(part.type, rawPin);
    if (!pin) {
      warnings.push(`Missing pin on part "${part.id}".`);
      return null;
    }
    return `${part.id}:${pin}`;
  }

  function normalizePair(entry) {
    if (Array.isArray(entry) && entry.length >= 2) {
      return { from: entry[0], to: entry[1], color: entry[2] || "green" };
    }
    if (entry && typeof entry === "object") {
      return { from: entry.from, to: entry.to, color: entry.color || "green" };
    }
    return null;
  }

  /**
   * Apply a validated AI circuit patch onto Learn's `userWires` array.
   * Respects challenge and planted-fault guardrails so learners solve them unassisted.
   */
  function applyLearnCircuitPatch({
    parts = [],
    wires = [],
    patch = null,
    activeStep = "",
    faultPlanted = false,
  } = {}) {
    if (activeStep === "challenge" || (activeStep === "fixFault" && faultPlanted)) {
      return {
        blocked: true,
        reason: "Direct circuit editing is locked during fault-finding and challenge steps so you solve them yourself.",
        wires: wires.map((w) => [...w]),
        addedCount: 0,
        removedCount: 0,
        warnings: [],
      };
    }

    if (!patch || typeof patch !== "object") {
      return {
        blocked: false,
        wires: wires.map((w) => [...w]),
        addedCount: 0,
        removedCount: 0,
        warnings: ["AI did not return a circuit patch."],
      };
    }

    const warnings = [];
    const mode = patch.mode === "replace" ? "replace" : "patch";
    let next = mode === "replace" ? [] : wires.map((w) => [...w]);
    let removedCount = 0;

    if (mode === "replace") {
      removedCount = wires.length;
    } else if (Array.isArray(patch.removeWires) && patch.removeWires.length > 0) {
      const toRemove = new Set();
      for (const raw of patch.removeWires) {
        const pair = normalizePair(raw);
        if (!pair) continue;
        const from = resolveEndpoint(parts, pair.from, warnings);
        const to = resolveEndpoint(parts, pair.to, warnings);
        if (from && to) toRemove.add(wireKey(from, to));
      }
      const before = next.length;
      next = next.filter((w) => !toRemove.has(wireKey(String(w[0]), String(w[1]))));
      removedCount = before - next.length;
    }

    const seen = new Set(next.map((w) => wireKey(String(w[0]), String(w[1]))));
    const additions = Array.isArray(patch.addWires)
      ? patch.addWires
      : Array.isArray(patch.wires)
        ? patch.wires
        : [];
    let addedCount = 0;
    for (const raw of additions) {
      const pair = normalizePair(raw);
      if (!pair) continue;
      const from = resolveEndpoint(parts, pair.from, warnings);
      const to = resolveEndpoint(parts, pair.to, warnings);
      if (!from || !to || from === to) continue;
      const key = wireKey(from, to);
      if (seen.has(key)) continue;
      seen.add(key);
      next.push([from, to, pair.color]);
      addedCount++;
    }

    return {
      blocked: false,
      wires: next,
      addedCount,
      removedCount,
      warnings,
    };
  }

  const api = { normalizeLearnPin, applyLearnCircuitPatch };
  globalThis.LearnAiCircuit = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
