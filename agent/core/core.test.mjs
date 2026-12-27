import { test } from "node:test";
import assert from "node:assert/strict";
import { askTutor } from "./client.mjs";
import { parseTutorReply, readPartialText } from "./protocol.mjs";
import { readSse, sseEvent } from "./sse.mjs";

const bytes = (text) => new TextEncoder().encode(text);
const streamOf = (chunks) => new ReadableStream({
  start(c) { for (const chunk of chunks) c.enqueue(chunk); c.close(); },
});
const all = async (iterable) => { const out = []; for await (const x of iterable) out.push(x); return out; };

test("keeps only actions, tools and lists the app knows", () => {
  const reply = parseTutorReply(JSON.stringify({
    text: "Hi", action: "delete_everything", code: "   ",
    circuit: { mode: "wipe", parts: Array(99).fill({ type: "led" }), wires: "none", evil: true, addWires: [{ from: "a" }] },
    tools: [{ name: "check_wiring" }, { name: "rm", args: {} }, { name: "trace_pin", args: "D1" }, ...Array(9).fill({ name: "read_serial" })],
  }));
  assert.equal(reply.action, null);
  assert.equal(reply.code, null);
  assert.deepEqual(Object.keys(reply.circuit).sort(), ["addWires", "parts"]);
  assert.equal(reply.circuit.parts.length, 40);
  assert.deepEqual(reply.tools.slice(0, 2), [{ name: "check_wiring", args: {} }, { name: "trace_pin", args: {} }]);
  assert.equal(reply.tools.length, 4);
});

test("reads replies that aren't the JSON it asked for", () => {
  assert.equal(parseTutorReply('```json\n{"text":"fenced"}\n```').text, "fenced");
  assert.equal(parseTutorReply("Just words").text, "Just words");
  assert.deepEqual(parseTutorReply('{"text":"Cut off","action":"write_code","code":"void se'),
    { text: "Cut off", action: null, code: null, circuit: null, tools: [] });
  for (const odd of [null, "", "[]", "7", "null"]) assert.equal(typeof parseTutorReply(odd).text, "string");
});

test("shows the text of a reply that is still arriving, and never anything else", () => {
  const json = JSON.stringify({ text: 'Say "hi" \\ 5 Ω\n→ é', action: null, code: '{"text":"not this"}', circuit: { text: "nor this" } });
  let longest = "";
  for (let i = 0; i <= json.length; i++) {
    const text = readPartialText(json.slice(0, i));
    assert.ok(text.startsWith(longest), `went back at ${i}`);
    longest = text;
  }
  assert.equal(longest, 'Say "hi" \\ 5 Ω\n→ é');
  assert.equal(readPartialText('{"action":"text","text":"later"'), "later");
  assert.equal(readPartialText('{"circuit":{"text":"inner"},"te'), "");
  assert.equal(readPartialText('{"text":"half \\u00'), "half ");
});

test("reads events however the network splits them", async () => {
  const sent = [["text", { text: "Ω 1" }], ["text", { text: "two\n\nlines" }], ["done", { ok: true }]];
  const wire = bytes(sent.map(([e, d]) => sseEvent(e, d)).join(""));
  for (const size of [1, 2, 7, wire.length]) {
    const chunks = [];
    for (let i = 0; i < wire.length; i += size) chunks.push(wire.slice(i, i + size));
    const events = await all(readSse(streamOf(chunks)));
    assert.deepEqual(events.map((e) => [e.event, JSON.parse(e.data)]), sent, `chunks of ${size}`);
  }
  // Gemini uses \r\n and leaves out the event name.
  assert.deepEqual(await all(readSse(streamOf([bytes('data: {"a":1}\r'), bytes('\n\r\ndata: 2')]))),
    [{ event: "message", data: '{"a":1}' }, { event: "message", data: "2" }]);
});

const respond = (body, type, status = 200) => async () => new Response(body, { status, headers: { "content-type": type } });

test("askTutor streams, and reports how the reply ended", async () => {
  const seen = [];
  const body = sseEvent("text", { text: "Hel" }) + sseEvent("text", { text: "lo" }) + sseEvent("done", { status: 200, ok: true, text: "Hello" });
  const done = await askTutor({}, { onText: (t) => seen.push(t), fetchFn: respond(body, "text/event-stream") });
  assert.deepEqual(seen, ["Hel", "Hello"]);
  assert.deepEqual(done, { status: 200, payload: { ok: true, text: "Hello" } });

  const failed = await askTutor({}, { onText() {}, fetchFn: respond(sseEvent("error", { status: 504, reason: "slow" }), "text/event-stream") });
  assert.deepEqual(failed, { status: 504, payload: { reason: "slow" } });
  const dropped = await askTutor({}, { onText() {}, fetchFn: respond(sseEvent("text", { text: "Hel" }), "text/event-stream") });
  assert.equal(dropped.status, 502);
  const plain = await askTutor({}, { onText() {}, fetchFn: respond('{"reason":"no key"}', "application/json", 503) });
  assert.deepEqual(plain, { status: 503, payload: { reason: "no key" } });
});
