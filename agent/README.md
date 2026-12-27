<a id="top"></a>

# Pico — The AI Hardware Tutor

Everything Pico does lives in `agent/`: the Sandbox chat & tool-calling agent, the Learn hint/mastery coach, the dual-provider server adapter (Google Gemini or OpenAI), voice synthesis, and golden-case evaluations.

[← Back to README](../README.md) · [Architecture](../docs/architecture.md) · [Frontend Guide](../docs/frontend.md)

---

## Directory Layout

| Folder | What is inside | Runs in |
| :--- | :--- | :--- |
| `core/` | Reply format (`protocol.mjs`), SSE parser (`sse.mjs`), voice presets (`voices.mjs`), and shared client (`client.mjs`). | Server & browser |
| `server/` | `/api/tutor` and `/api/tutor/speech`: provider selection (`tutor.mjs`), Gemini (`gemini.mjs`) & OpenAI (`openai.mjs`) adapters, prompts (`prompt.mjs`), TTS (`speech.mjs`), and debug trace (`trace.mjs`). | Server |
| `toolkit/` | Inspection tools, circuit validator, headless build/simulation harness, and the 15-tool Sandbox store executor (`sandboxTools.ts`). | Browser, tests & evals |
| `sandbox/` | Sandbox UI (`AIPanel.tsx`), native tool-calling loop (`sandboxAgent.ts`), legacy loop (`agentLoop.ts`), *Fix with Pico* (`fixBuild.ts`), offline replies (`offline.ts`), voice (`sandboxVoice.ts`), and health checks (`aiHealth.ts`). | Browser |
| `learn/` | Learn coach: 4-level hints (`hints.mjs`), mastery tracking (`mastery.mjs`), chat & voice (`voice-tutor.js`, `tutor.js`), and Learn circuit patcher (`learn-ai-circuit.js`). | Browser |
| `evals/` | Golden cases (`cases.ts`), test harness (`harness.ts`), and CLI runner (`run.mjs`). | CLI & tests |

---

## How Pico Works

### Sandbox Native Tool-Calling Loop

<div align="center">
  <img src="../assets/pico-agent-loop.svg" alt="Pico Sandbox agent loop diagram" width="100%" />
</div>

In `sandbox/sandboxAgent.ts`, a Sandbox turn runs up to **14 iterations** against `POST /api/tutor` with `mode: "sandbox_tools"`:

1. Sends the user question, circuit snapshot, active sketch, other files, compiler diagnostics, and recent Serial output.
2. Executes any returned tool calls directly against `useProjectStore`, `useArduinoStore`, and `useSimulationStore`.
3. Every mutating turn runs inside an atomic transaction (`beginBatch` / `commitBatch` / `abortBatch`), so **one `Ctrl+Z`** undoes the entire turn.
4. Destructive actions (`remove_component`, `disconnect_wire`) require explicit deletion intent in the prompt or user confirmation.
5. After circuit or code changes, Pico verifies wiring, compiles the sketch, and simulates it headlessly, self-repairing up to **3 attempts** on failure.

### Learn Tutor & Hint Guardrails

In SimuIDE Learn, `learn/hints.mjs` selects the hint and its maximum reveal level (from question → where to look → principle → solution). The LLM only rewords the hint and is constrained not to skip ahead. When no AI key is configured, the learner receives the built-in hint text directly.

---

## Provider Selection & Voice

Configured purely via server environment variables (keys never reach the browser):

| Variable | Purpose |
| :--- | :--- |
| `PICO_PROVIDER` | Optional override: `gemini` or `openai`. Defaults to Gemini if `GEMINI_API_KEY` is set, otherwise OpenAI. |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | Google Gemini credentials and model (default `gemini-2.5-flash`). |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | OpenAI credentials and model (default `gpt-4.1-mini`). Aliases `GPT_API_KEY` and `GPT_MODEL` are accepted. |
| `PICO_CLOUD_VOICE` | Set to `off` to disable Gemini TTS (`/api/tutor/speech`) and use browser Web Speech instead. |
| `GEMINI_TTS_MODEL` / `GEMINI_TTS_VOICE` | Override TTS model (default `gemini-2.5-flash-preview-tts`) or prebuilt voice name. |

---

## Tool Reference

### 15 Native Sandbox Tools (`SANDBOX_TOOLS` in `core/protocol.mjs`)

| Category | Tool | Purpose |
| :--- | :--- | :--- |
| **Inspect** | `get_circuit`, `list_parts`, `read_code`, `read_pin`, `read_serial` | Read parts/wires/free pins, supported component pins, sketch code, pin voltage/floating state, and Serial output. |
| **Edit Circuit** | `add_component`, `remove_component`, `move_component`, `connect_pins`, `disconnect_wire`, `set_property` | Place parts without overlapping, remove/move parts, wire pins (skipping serial pins 0/1), and edit attrs/labels/rotation. |
| **Edit Code** | `write_code` | Replace the main `.ino` or named sketch file with compilable source. |
| **Verify & Run** | `verify_build`, `run_simulation`, `stop_simulation` | Run wiring/rule checks + `arduino-cli` build, execute headless sim (`ledSequence`, `pinStates`, Serial), and control live sim. |

<details>
<summary><strong>Legacy JSON-Reply Toolkit (7 Tools in <code>core/protocol.mjs</code>)</strong></summary>

Used by `sandbox/agentLoop.ts` and the golden-case eval harness:

- `check_wiring` — List shorts, overloads, reversed LEDs, and unconnected parts.
- `trace_pin` — List every pin joined to a target pin across wires and breadboards.
- `measure_voltage` — Read pin voltage while running (defaults reference to GND).
- `inspect_part` — Explain what one part is doing from its voltages and connections.
- `compile_sketch` — Compile the current sketch and return compiler errors.
- `run_simulation` — Run a headless simulation without touching the student's canvas.
- `read_serial` — Read recent Serial Monitor output.

</details>

---

## Debugging & Tracing

Set `PICO_DEBUG=1` in `.env` and restart the server. Each tutor request logs timing and tool calls:

```text
[pico] 200 1840 ms (first text 620 ms) measure_voltage
```

`GET http://localhost:3000/api/tutor/trace` then returns the last **50** requests with tool results and replies. Because traces include user prompts, **leave `PICO_DEBUG` off on shared or public servers.**

| Symptom | Where to look |
| :--- | :--- |
| Wrong prompt behavior or reply style | `server/prompt.mjs`, `SANDBOX_AGENT_SYSTEM` in `server/tutor.mjs` |
| Good reply ignored or truncated | `parseTutorReply` in `core/protocol.mjs` |
| Quota, timeout, or API errors | `server/gemini.mjs`, `server/openai.mjs` |
| Streaming arrives all at once | `core/sse.mjs`, `sendTutor` in `server/tutor.mjs`, or proxy buffering |
| Sandbox tool mutation or overlap issue | `toolkit/sandboxTools.ts` |
| Measurement or explanation wrong | `toolkit/inspect.ts`, `toolkit/headless.ts` |
| *Fix with Pico* or instant fixes | `sandbox/fixBuild.ts`, `quickFix` in `toolkit/build.ts` |
| Offline / no-key responses | `sandbox/offline.ts` |
| Wrong Learn hint or mastery % | `learn/hints.mjs`, `learn/mastery.mjs` |

---

## Adding Tools, Hints & Golden Cases

- **Sandbox tool:** Add schema to `SANDBOX_TOOLS` in `core/protocol.mjs` and implementation in `toolkit/sandboxTools.ts`.
- **Legacy tool:** Add to `TOOLS` in `core/protocol.mjs` and implement in `HANDLERS` + `describeTool` in `toolkit/index.ts`.
- **Wiring hint:** Add an entry keyed by wiring-checker code in `WIRING` inside `learn/hints.mjs`.
- **Golden case:** Add to `evals/cases.ts` with a reference reply and test with `--replay`.

---

## Tests & Evaluations

```bash
npx vitest run agent             # Sandbox tutor, native agent, toolkit & acceptance tests
npm run test:learn               # Server, core, Learn tutor, and curriculum tests
npm run eval:tutor -- --replay   # Golden cases built & simulated with reference replies (no AI key)
npm run eval:tutor               # Live Gemini evaluation (needs GEMINI_API_KEY, uses quota)
```

Use `--only build-lcd,edit-resistor` to filter eval cases and `--json report.json` to save results. CI runs the replay suite without spending AI quota.

<p align="right"><a href="#top">⬆️ Back to top</a></p>
