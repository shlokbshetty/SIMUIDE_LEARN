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

const ACTION_SET = new Set(ACTIONS);
const TOOL_SET = new Set(TOOLS.map((t) => t.name));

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
