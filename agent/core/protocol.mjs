/**
 * What Pico's replies look like. The server, both tutors and the evals all read
 * replies through this file. No dependencies: it runs in Node and in browsers.
 */

/** What Pico may ask the app to do with a reply. */
export const ACTIONS = Object.freeze([
  "guide", "check", "run_code", "code", "write_code", "write_and_run",
  "build_circuit", "edit_circuit", "build_and_run", "hint", "stop",
]);

/**
 * The Sandbox toolkit. Pico calls these to look before it answers; the code
 * behind each name is in agent/toolkit/index.ts.
 */
export const TOOLS = Object.freeze([
  { name: "check_wiring", args: "{}", use: "List shorts, overloads, reversed LEDs and unconnected parts." },
  { name: "trace_pin", args: '{"pin":"D1:A"}', use: "List every pin joined to this one by wires or a breadboard." },
  { name: "measure_voltage", args: '{"red":"D1:A","black":"U1:GND.1"}', use: "Read the voltage at a pin while the sketch runs. black is optional and defaults to GND." },
  { name: "inspect_part", args: '{"part":"D1"}', use: "Explain what one part is doing and why, from its voltages and connections." },
  { name: "compile_sketch", args: "{}", use: "Build the current sketch and list the compiler errors." },
  { name: "run_simulation", args: '{"seconds":3,"inputs":[{"part":"SW1","value":1}]}', use: "Run the circuit and sketch without touching the student's canvas. Reports LEDs, motors, displays, Serial and faults." },
  { name: "read_serial", args: "{}", use: "Read the latest Serial Monitor output." },
]);

/** Full 15-tool native function-calling schema for the Sandbox agent. */
export const SANDBOX_TOOLS = Object.freeze([
  {
    name: "get_circuit",
    description: "Read the full current circuit: all parts (id, label, type, position, attrs), wires, free Uno digital pins (excluding serial pins 0 and 1), and wiring/rule diagnostics.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "list_parts",
    description: "List every supported component type that can be placed in Sandbox, along with its exact pin names and editable attributes.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "add_component",
    description: "Add a component to the canvas using the editor store. Automatically chooses a non-overlapping grid-snapped position if x/y are omitted or collide. Every LED requires its own series resistor and free digital pin (never 0 or 1).",
    parameters: {
      type: "object",
      properties: {
        type: { type: "string", description: "Supported part type, e.g. 'led', 'led-green', 'led-blue', 'led-yellow', 'resistor', 'arduino-uno', 'pushbutton', 'servo'." },
        label: { type: "string", description: "Optional short label such as 'LED_R' or 'R2'." },
        x: { type: "number", description: "Optional canvas X coordinate." },
        y: { type: "number", description: "Optional canvas Y coordinate." },
        rotation: { type: "number", description: "Rotation in degrees (0, 90, 180, 270)." },
        attrs: { type: "object", description: "Component attributes, e.g. { value: '220' } for resistor or { color: 'blue' } for LED." },
      },
      required: ["type"],
      additionalProperties: false,
    },
  },
  {
    name: "remove_component",
    description: "Remove a component (and all wires attached to it) by id or label.",
    parameters: {
      type: "object",
      properties: {
        id: { type: "string", description: "Part id or label (e.g. 'D2' or 'R3')." },
      },
      required: ["id"],
      additionalProperties: false,
    },
  },
  {
    name: "move_component",
    description: "Move a component to new canvas coordinates (and optionally rotate it).",
    parameters: {
      type: "object",
      properties: {
        id: { type: "string", description: "Part id or label." },
        x: { type: "number", description: "New X coordinate." },
        y: { type: "number", description: "New Y coordinate." },
        rotation: { type: "number", description: "Optional rotation in degrees." },
      },
      required: ["id", "x", "y"],
      additionalProperties: false,
    },
  },
  {
    name: "connect_pins",
    description: "Connect two component pins with a wire. Uses exact pin names (e.g. Uno '2'..'13', 'GND.1', '5V'; LED 'A', 'C'; Resistor '1', '2'). Avoid pins 0 and 1 (Serial).",
    parameters: {
      type: "object",
      properties: {
        from_part: { type: "string", description: "Source part id or label." },
        from_pin: { type: "string", description: "Source pin name." },
        to_part: { type: "string", description: "Target part id or label." },
        to_pin: { type: "string", description: "Target pin name." },
        color: { type: "string", description: "Optional wire color (CSS color name or hex)." },
      },
      required: ["from_part", "from_pin", "to_part", "to_pin"],
      additionalProperties: false,
    },
  },
  {
    name: "disconnect_wire",
    description: "Remove a wire by wire id, or by specifying the two connected endpoints (from_part, from_pin, to_part, to_pin).",
    parameters: {
      type: "object",
      properties: {
        id: { type: "string", description: "Wire id." },
        from_part: { type: "string" },
        from_pin: { type: "string" },
        to_part: { type: "string" },
        to_pin: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "set_property",
    description: "Update a component's attributes (e.g. resistor value, LED color, sensor reading), label, or rotation.",
    parameters: {
      type: "object",
      properties: {
        id: { type: "string", description: "Part id or label." },
        attrs: { type: "object", description: "Attributes to merge into the part." },
        label: { type: "string", description: "New label." },
        rotation: { type: "number", description: "New rotation in degrees." },
      },
      required: ["id"],
      additionalProperties: false,
    },
  },
  {
    name: "read_code",
    description: "Read the current Arduino sketch file (or a specific file by name).",
    parameters: {
      type: "object",
      properties: {
        file: { type: "string", description: "Optional sketch filename; defaults to the main .ino file." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "write_code",
    description: "Replace the contents of the main Arduino sketch (or named file) with a complete, compilable sketch.",
    parameters: {
      type: "object",
      properties: {
        code: { type: "string", description: "Complete compilable source code." },
        file: { type: "string", description: "Optional sketch filename; defaults to the main .ino file." },
      },
      required: ["code"],
      additionalProperties: false,
    },
  },
  {
    name: "verify_build",
    description: "Run wiring diagnostics, LED/pin rule checks, and compile the current sketch with arduino-cli.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "run_simulation",
    description: "Compile if needed, run a headless simulation capturing LED brightness, firing sequence (ledSequence), digital pinStates over time, and Serial output, and optionally start the live canvas simulation.",
    parameters: {
      type: "object",
      properties: {
        seconds: { type: "number", description: "Simulated seconds to inspect (default 3, max 10)." },
        start_canvas: { type: "boolean", description: "Whether to also start the live canvas simulation (default true)." },
        inputs: {
          type: "array",
          description: "Optional input events such as button presses.",
          items: {
            type: "object",
            properties: {
              part: { type: "string" },
              value: { type: "number" },
              channel: { type: "string" },
              at: { type: "number" },
            },
          },
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "stop_simulation",
    description: "Stop the running canvas simulation.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "read_pin",
    description: "Measure the voltage (and floating state) of a component pin, optionally relative to a reference pin.",
    parameters: {
      type: "object",
      properties: {
        part: { type: "string", description: "Part id or label (e.g. 'D1' or 'U1')." },
        pin: { type: "string", description: "Pin name (e.g. 'A', 'C', '13', '5V')." },
        reference_part: { type: "string", description: "Optional reference part (defaults to GND)." },
        reference_pin: { type: "string", description: "Optional reference pin (defaults to GND)." },
        seconds: { type: "number", description: "Optional sample duration when running headless." },
      },
      required: ["part", "pin"],
      additionalProperties: false,
    },
  },
  {
    name: "read_serial",
    description: "Read the latest Serial Monitor output.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
]);

export const MUTATING_TOOLS = new Set([
  "add_component",
  "remove_component",
  "move_component",
  "connect_pins",
  "disconnect_wire",
  "set_property",
  "write_code",
]);

export const DESTRUCTIVE_TOOLS = new Set([
  "remove_component",
  "disconnect_wire",
]);

const ACTION_SET = new Set(ACTIONS);
const TOOL_SET = new Set([...TOOLS.map((t) => t.name), ...SANDBOX_TOOLS.map((t) => t.name)]);

const MAX_CODE_CHARS = 32_000;
const MAX_TOOL_CALLS = 4;
/** Longest list Pico may send for each part of a circuit change. */
const CIRCUIT_LISTS = {
  parts: 40, wires: 80, removePartIds: 40, removeWireIds: 80, updateParts: 40,
  // Learn's names for the same things.
  addWires: 80, removeWires: 80,
};

const isObject = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);

/** @returns {Record<string, any> | null} */
function cleanCircuit(raw) {
  if (!isObject(raw)) return null;
  const out = {};
  if (raw.mode === "replace" || raw.mode === "patch") out.mode = raw.mode;
  for (const [key, max] of Object.entries(CIRCUIT_LISTS)) {
    if (Array.isArray(raw[key])) out[key] = raw[key].slice(0, max);
  }
  return out;
}

/** @returns {{ name: string, args: Record<string, any> }[]} */
function cleanTools(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((t) => isObject(t) && TOOL_SET.has(t.name))
    .slice(0, MAX_TOOL_CALLS)
    .map((t) => ({ name: t.name, args: isObject(t.args) ? t.args : {} }));
}

/**
 * @typedef {object} TutorReply
 * @property {string} text
 * @property {string | null} action
 * @property {string | null} code
 * @property {Record<string, any> | null} circuit
 * @property {{ name: string, args: Record<string, any> }[]} tools
 */

/**
 * Turn the model's raw output into a reply the app can trust: known actions and
 * tools only, bounded sizes. Output that isn't JSON becomes plain text.
 * @param {string} raw
 * @returns {TutorReply}
 */
export function parseTutorReply(raw) {
  const source = String(raw ?? "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let parsed;
  try {
    parsed = JSON.parse(source);
  } catch {
    // A reply cut off half-way still has readable text. Its code or circuit may be incomplete, so drop them.
    return { text: source.startsWith("{") ? readPartialText(source) : source, action: null, code: null, circuit: null, tools: [] };
  }
  if (!isObject(parsed)) parsed = { text: typeof parsed === "string" ? parsed : "" };
  return {
    text: typeof parsed.text === "string" ? parsed.text : "",
    action: ACTION_SET.has(parsed.action) ? parsed.action : null,
    code: typeof parsed.code === "string" && parsed.code.trim() && parsed.code.length <= MAX_CODE_CHARS ? parsed.code : null,
    circuit: cleanCircuit(parsed.circuit),
    tools: cleanTools(parsed.tools),
  };
}

const ESCAPES = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", '"': '"', "\\": "\\", "/": "/" };

/** Read a JSON string from its opening quote. `end` is -1 if the closing quote hasn't arrived. */
function readString(json, start) {
  let value = "";
  for (let i = start + 1; i < json.length; i++) {
    const c = json[i];
    if (c === '"') return { value, end: i };
    if (c !== "\\") { value += c; continue; }
    const next = json[i + 1];
    if (next === undefined) break;
    if (next === "u") {
      const hex = json.slice(i + 2, i + 6);
      if (hex.length < 4) break;
      value += String.fromCharCode(parseInt(hex, 16));
      i += 5;
    } else {
      value += ESCAPES[next] ?? next;
      i += 1;
    }
  }
  return { value, end: -1 };
}

/**
 * The top-level "text" value of a JSON reply that is still arriving, so the
 * words can be shown before the code and circuit are complete.
 * @param {string} json
 */
export function readPartialText(json) {
  let depth = 0;
  let key = "";
  let expectValue = false;
  for (let i = 0; i < json.length; i++) {
    const c = json[i];
    if (c === '"') {
      const { value, end } = readString(json, i);
      if (depth === 1 && expectValue && key === "text") return value;
      if (end < 0) return "";
      if (depth === 1 && !expectValue) key = value;
      i = end;
    } else if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") depth--;
    else if (depth === 1 && c === ":") expectValue = true;
    else if (depth === 1 && c === ",") expectValue = false;
  }
  return "";
}
