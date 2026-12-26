/* Local diagram comparison only. No firmware execution, voltage model or grading. */
(() => {
  "use strict";
  // The local elements represent the DevKitC with a DevKit V1 (two GND pins)
  // and the four-pin display with an eight-pin SSD1306.
  const aliases = new Map([
    ["board-esp32-devkit-c-v4", {
      "4": "D4", "15": "D15", "21": "D21", "22": "D22", "34": "D34",
      "5V": "VIN", "GND.3": "GND.1"
    }],
    ["board-ssd1306", { SDA: "DATA", SCL: "CLK", VCC: "VIN" }]
  ]);

  function renderedPin(type, pin) {
    const names = aliases.get(type);
    return names && Object.hasOwn(names, pin) ? names[pin] : pin;
  }

  function lessonPin(type, pin) {
    const names = aliases.get(type);
    // GND.1 is already a valid curriculum name as well as a shared pad.
    if (!names || pin === "GND.1") return pin;
    return Object.keys(names).find(key => names[key] === pin) ?? pin;
  }

  // Follow metal contacts and wires only. Separate the physical short check
  // from matching specific holes so two holes on one strip stay distinguishable.
  function shortWarning(parts, pairs) {
    const parent = new Map();
    function net(ref) {
      while (parent.has(ref)) ref = parent.get(ref);
      return ref;
    }
    function join(a, b) {
      const x = net(a), y = net(b);
      if (x !== y) parent.set(x, y);
    }

    const supplies = new Set(), grounds = new Set(), outputs = new Set();
    for (const ref of pairs.flat()) {
      const [id, pin] = ref.split(":");
      const type = parts.get(id);
      if (type?.startsWith("wokwi-breadboard") || type === "wokwi-pushbutton") {
        join(ref, id + ":" + pin.split(".")[0]);
      } else if (type === "wokwi-arduino-uno" || type === "board-esp32-devkit-c-v4") {
        if (/^GND(\.\d+)?$/.test(pin)) {
          join(ref, id + ":GND");
          grounds.add(ref);
        }
        if (/^(5V|3V3|3\.3V)$/.test(lessonPin(type, pin))) supplies.add(ref);
        if (/^D?\d+$/.test(pin)) outputs.add(ref);
      }
    }
    for (const [a, b] of pairs) join(a, b);
    const power = new Set([...supplies].map(net));
    const ground = new Set([...grounds].map(net));
    const gpio = new Set([...outputs].map(net));
    if ([...power].some(x => ground.has(x))) return "Power is shorted to ground. Remove the wire joining the two paths.";
    if (power.size < supplies.size) return "Separate the 5 V and 3.3 V supply wires.";

    for (const [id, type] of parts) {
      if (type === "wokwi-resistor" && net(id + ":1") === net(id + ":2")) {
        return `${id} is bypassed. Put its leads on separate connections.`;
      }
    }
    for (const [id, type] of parts) {
      if (type !== "wokwi-led") continue;
      const anode = net(id + ":A"), cathode = net(id + ":C");
      if (anode === cathode) return `Both legs of ${id} are shorted together. Separate them.`;
      if (ground.has(anode)) return `Check ${id} polarity. The short leg (C) goes to ground in this lesson.`;
      if (ground.has(cathode) && (power.has(anode) || gpio.has(anode))) {
        return `Add a resistor in series with ${id} to limit current before powering it.`;
      }
    }
    return "";
  }

  function checkLessonWiring(lesson, wires = []) {
    const { starterDiagram, targetConnections = [] } = lesson.rightPane.canvas;
    const parts = new Map(starterDiagram.parts.map(p => [p.id, p.type]));
    function normalize(ref) {
      const [id, pin] = ref.split(":");
      return id + ":" + renderedPin(parts.get(id), pin);
    }
    const pair = ([a, b]) => [normalize(a), normalize(b)].sort();
    const pairs = wires.map(pair);
    const remaining = targetConnections.map(pair);
    const extra = [];
    pairs.forEach(([a, b], i) => {
      const index = remaining.findIndex(p => p && p[0] === a && p[1] === b);
      if (index === -1) extra.push(wires[i]);
      else remaining[index] = null; // Each target can match only one wire.
    });
    const missing = targetConnections.filter((_, i) => remaining[i]);
    const total = targetConnections.length;
    const matched = total - missing.length;
    const warning = shortWarning(parts, pairs);
    const ok = total > 0 && !warning && !missing.length && !extra.length;
    let reason = warning;
    if (!reason) {
      if (!total) reason = "No wiring diagram is available for this lesson.";
      else if (extra.length) reason = `Remove the extra wire between ${extra[0][0]} and ${extra[0][1]}.`;
      else if (missing.length) reason = `Connect ${missing[0][0]} to ${missing[0][1]} next.`;
      else reason = "All wires match the lesson diagram.";
    }
    return { ok, matched, total, missing, extra, reason };
  }

  globalThis.checkLessonWiring = Object.assign(checkLessonWiring, { renderedPin, lessonPin });
})();
