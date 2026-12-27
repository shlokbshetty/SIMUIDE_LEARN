import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import {
  buildGeminiToolContents,
  buildOpenAiMessages,
  llmConfigured,
  llmModel,
  llmProvider,
  requestTutor,
  sliceTurnMessages,
} from "./tutor.mjs";

const KEYS = ["GEMINI_API_KEY", "GEMINI_MODEL", "OPENAI_API_KEY", "GPT_API_KEY", "OPENAI_MODEL", "GPT_MODEL", "PICO_PROVIDER"];
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));

beforeEach(() => {
  for (const k of KEYS) delete process.env[k];
});

afterEach(() => {
  for (const k of KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

test("detects GPT_API_KEY and OPENAI_API_KEY and prefers configured provider", () => {
  assert.equal(llmConfigured(), false);
  assert.equal(llmProvider(), null);

  process.env.GPT_API_KEY = "sk-test-123";
  assert.equal(llmConfigured(), true);
  assert.equal(llmProvider(), "openai");
  assert.equal(llmModel(), "gpt-4.1-mini");

  process.env.GEMINI_API_KEY = "AIza-test";
  assert.equal(llmProvider(), "gemini");

  process.env.PICO_PROVIDER = "openai";
  assert.equal(llmProvider(), "openai");
});

test("requestTutor in sandbox_tools mode calls OpenAI with native function calling", async () => {
  process.env.GPT_API_KEY = "sk-test-123";
  let capturedUrl = "";
  let capturedBody = null;
  let capturedAuth = "";

  const mockFetch = async (url, init) => {
    capturedUrl = String(url);
    capturedAuth = init.headers.Authorization;
    capturedBody = JSON.parse(init.body);
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: "Adding LEDs and resistors.",
          tool_calls: [{
            id: "call_1",
            type: "function",
            function: {
              name: "add_component",
              arguments: JSON.stringify({ type: "led-blue", label: "BLUE1" }),
            },
          }],
        },
      }],
    }), { status: 200, headers: { "content-type": "application/json" } });
  };

  const res = await requestTutor({
    mode: "sandbox_tools",
    question: "Add a blue LED",
    board: "arduino:avr:uno",
    circuit: { parts: [], wires: [] },
    code: "void setup(){} void loop(){}",
    serial: "",
    turnMessages: [],
  }, { fetchFn: mockFetch });

  assert.equal(res.status, 200);
  assert.equal(capturedUrl, "https://api.openai.com/v1/chat/completions");
  assert.equal(capturedAuth, "Bearer sk-test-123");
  assert.equal(capturedBody.tools.length, 15);
  assert.equal(res.payload.provider, "openai");
  assert.deepEqual(res.payload.toolCalls, [
    { id: "call_1", name: "add_component", args: { type: "led-blue", label: "BLUE1" } },
  ]);
});

test("requestTutor returns 503 when neither OpenAI nor Gemini key is configured", async () => {
  const res = await requestTutor({ mode: "sandbox_tools", question: "Add LEDs" }, {
    fetchFn: () => assert.fail("must not call any LLM without key"),
  });
  assert.equal(res.status, 503);
  assert.equal(res.payload.configured, false);
  assert.match(res.payload.reason, /OPENAI_API_KEY|GPT_API_KEY|GEMINI_API_KEY/);
});

function makeToolRound(prefix, count) {
  const toolCalls = Array.from({ length: count }, (_, idx) => ({
    id: `${prefix}_${idx}`,
    name: idx % 2 === 0 ? "add_component" : "connect_pins",
    args: { step: idx },
  }));
  const toolMessages = toolCalls.map((tc) => ({
    role: "tool",
    id: tc.id,
    name: tc.name,
    result: { ok: true, id: tc.id },
  }));
  return [{ role: "assistant", text: "", toolCalls }, ...toolMessages];
}

function assertValidOpenAiToolPairing(messages) {
  let expectedIds = null;
  const seenIds = new Set();

  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (m.role === "tool") {
      assert.ok(expectedIds !== null, `orphaned tool message at index ${i} (${m.tool_call_id})`);
      assert.ok(expectedIds.has(m.tool_call_id), `unexpected tool_call_id ${m.tool_call_id} at index ${i}`);
      assert.ok(!seenIds.has(m.tool_call_id), `duplicate tool response for ${m.tool_call_id}`);
      seenIds.add(m.tool_call_id);
    } else {
      if (expectedIds !== null) {
        assert.equal(seenIds.size, expectedIds.size, `missing tool responses before index ${i}`);
      }
      if (m.role === "assistant" && Array.isArray(m.tool_calls) && m.tool_calls.length > 0) {
        expectedIds = new Set(m.tool_calls.map((tc) => tc.id));
        seenIds.clear();
      } else {
        expectedIds = null;
        seenIds.clear();
      }
    }
  }
  if (expectedIds !== null) {
    assert.equal(seenIds.size, expectedIds.size, "missing tool responses at end of messages");
  }
}

test("requestTutor preserves atomic tool_calls/tool groups across 30+ turnMessages for OpenAI", async () => {
  process.env.GPT_API_KEY = "sk-test-123";
  let capturedBody = null;

  const mockFetch = async (_url, init) => {
    capturedBody = JSON.parse(init.body);
    return new Response(JSON.stringify({
      choices: [{ message: { content: "Added 3 LEDs and verified simulation.", tool_calls: [] } }],
    }), { status: 200, headers: { "content-type": "application/json" } });
  };

  // 1+18 + 1+8 + 1+4 = 33 messages (exceeds old .slice(-24) limit)
  const turnMessages = [
    ...makeToolRound("r1", 18),
    ...makeToolRound("r2", 8),
    ...makeToolRound("r3", 4),
  ];
  assert.equal(turnMessages.length, 33);

  const res = await requestTutor({
    mode: "sandbox_tools",
    question: "Add red, green, blue and yellow LEDs",
    board: "arduino:avr:uno",
    circuit: { parts: [], wires: [] },
    code: "void setup(){} void loop(){}",
    serial: "",
    turnMessages,
  }, { fetchFn: mockFetch });

  assert.equal(res.status, 200);
  assert.ok(capturedBody);
  assertValidOpenAiToolPairing(capturedBody.messages);
  const toolMsgs = capturedBody.messages.filter((m) => m.role === "tool");
  assert.equal(toolMsgs.length, 30);
});

test("sliceTurnMessages trims whole units and never splits a single oversized unit", () => {
  const longSeq = [
    ...makeToolRound("a", 5), // 6 msgs
    ...makeToolRound("b", 4), // 5 msgs
    ...makeToolRound("c", 3), // 4 msgs
  ];
  const trimmed = sliceTurnMessages(longSeq, 10);
  // Drops round "a" (6 msgs), keeps "b" (5) + "c" (4) = 9 msgs
  assert.equal(trimmed.length, 9);
  assert.equal(trimmed[0].role, "assistant");
  assert.equal(trimmed[0].toolCalls[0].id, "b_0");
  assert.equal(trimmed[trimmed.length - 1].id, "c_2");

  // Single unit larger than maxMessages is kept completely intact
  const oversized = [
    ...makeToolRound("old", 2), // 3 msgs
    ...makeToolRound("big", 15), // 16 msgs
  ];
  const kept = sliceTurnMessages(oversized, 10);
  assert.equal(kept.length, 16);
  assert.equal(kept[0].role, "assistant");
  assert.equal(kept[0].toolCalls.length, 15);
  assert.equal(kept[kept.length - 1].id, "big_14");
});

test("buildOpenAiMessages and buildGeminiToolContents strip orphaned tool messages and unmatched toolCalls", () => {
  const malformed = [
    { role: "tool", id: "orphan_1", name: "add_component", result: { ok: true } },
    { role: "tool", id: "orphan_2", name: "connect_pins", result: { ok: true } },
    {
      role: "assistant",
      text: "Working on it",
      toolCalls: [
        { id: "ok_1", name: "read_code", args: {} },
        { id: "missing_2", name: "write_code", args: { code: "" } },
      ],
    },
    { role: "tool", id: "ok_1", name: "read_code", result: { code: "void setup(){}" } },
    {
      role: "assistant",
      text: "All unmatched",
      toolCalls: [{ id: "missing_only", name: "run_simulation", args: {} }],
    },
    { role: "user", text: "Continue" },
  ];

  const openAiMsgs = buildOpenAiMessages({ question: "Test", turnMessages: malformed });
  assertValidOpenAiToolPairing(openAiMsgs);
  const openAiToolIds = openAiMsgs.filter((m) => m.role === "tool").map((m) => m.tool_call_id);
  assert.deepEqual(openAiToolIds, ["ok_1"]);
  assert.ok(openAiMsgs.some((m) => m.role === "assistant" && m.content === "All unmatched" && !m.tool_calls));

  const geminiContents = buildGeminiToolContents({ question: "Test", turnMessages: malformed });
  for (let i = 0; i < geminiContents.length; i++) {
    const c = geminiContents[i];
    const fnResps = c.parts.filter((p) => p.functionResponse);
    if (fnResps.length > 0) {
      assert.ok(i > 0, "Gemini functionResponse must not be first turn");
      const prev = geminiContents[i - 1];
      assert.equal(prev.role, "model", "Gemini functionResponse must follow model turn");
      const fnCalls = prev.parts.filter((p) => p.functionCall);
      assert.deepEqual(
        fnResps.map((p) => p.functionResponse.name),
        fnCalls.map((p) => p.functionCall.name),
      );
    }
  }
  assert.ok(geminiContents.some((c) => c.role === "model" && c.parts.some((p) => p.text === "All unmatched") && c.parts.every((p) => !p.functionCall)));
});
