# Pico, the tutor

Everything Pico does lives here: the chat in the Sandbox, the chat in Learn, the server that talks to Gemini, and the tools Pico uses to look at a circuit.

| Folder | What is in it | Runs in |
| --- | --- | --- |
| `core/` | What a request and a reply look like, and how a reply streams. Everything else depends on this. | Server and browser |
| `server/` | `/api/tutor` and `/api/tutor/speech`: the prompt, the call to Gemini, the debug trace. | Server |
| `toolkit/` | The tools: check wiring, measure a voltage, explain a part, build, simulate. Also the check that every change goes through. | Browser, tests and evals |
| `sandbox/` | The Sandbox tutor: chat panel, agent loop, Fix with Pico, voice, transcript. | Browser |
| `learn/` | The Learn tutor: hints, mastery, chat, voice. Plain JavaScript, loaded by `public/curriculum/preview/index.html`. | Browser |
| `evals/` | Golden cases, and the program that tries Gemini on them. | Command line and tests |

## What happens when a student asks something

In the Sandbox, `sandbox/agentLoop.ts` runs the turn:

1. It sends the question, circuit, code and live readings to `/api/tutor`.
2. If Pico asks for tools, the loop runs them in the browser and sends the results back.
3. If Pico changes the circuit or the code, `verifyProject` in `toolkit/index.ts` checks the wiring, builds the sketch and simulates it.
4. If that finds a problem, the problem goes back to Pico to repair, twice at most. If it is still broken, the chat says so.

A turn is seven requests at most. It stops if the student edits the project meanwhile, and Undo restores what was there before.

The server keeps nothing between requests, so the loop sends everything each time.

In Learn, Pico only replies. `learn/hints.mjs` picks the hint and its level; Gemini rewords it and must not go beyond that level. Without Gemini the student gets the hint as written.

## Finding out what went wrong

Set `PICO_DEBUG=1` in `.env` and restart. Each request then prints a line such as

```text
[pico] 200 1840 ms (first text 620 ms) measure_voltage
```

and <http://localhost:3000/api/tutor/trace> lists the last 50 requests with their tool results and replies. They include what students typed, so leave it off on a shared server.

| Symptom | Look in |
| --- | --- |
| Pico misunderstands, or answers in the wrong style | `server/prompt.mjs` |
| A good reply is ignored or cut | `parseTutorReply` in `core/protocol.mjs` |
| Quota, timeout or model errors | `server/gemini.mjs` |
| The text arrives all at once | `core/sse.mjs`, `sendTutor` in `server/tutor.mjs`, or a proxy that buffers |
| A circuit Pico sent is wired wrongly or loses parts | `toolkit/circuit.ts` |
| A measurement or explanation is wrong | `toolkit/inspect.ts`, `toolkit/headless.ts` |
| A working change is called broken, or the reverse | `verifyProject` in `toolkit/index.ts` |
| Fix with Pico | `sandbox/fixBuild.ts`; the instant fixes are `quickFix` in `toolkit/build.ts` |
| Answers without a Gemini key | `sandbox/offline.ts` |
| Wrong hint, or it gives away too much | `learn/hints.mjs` |
| Odd "Up next" suggestion or mastery % | `learn/mastery.mjs` |

## Adding things

**A tool:** add it to `TOOLS` in `core/protocol.mjs` (that puts it in the prompt), then its code to `HANDLERS` and its label to `describeTool` in `toolkit/index.ts`. A test fails if the two lists differ.

**A hint:** wiring hints are in `WIRING` in `learn/hints.mjs`, one entry per code from the wiring checker: a question, where to look, then the principle. The answer comes from the checker itself.

**A golden case:** add it to `evals/cases.ts` with a reference reply, then run the evals with `--replay`.

## Tests and evals

```bash
npx vitest run agent             # Sandbox tutor and toolkit
npm run test:learn               # server, core and Learn tutor
npm run eval:tutor -- --replay   # reference replies, really built and simulated; no AI
npm run eval:tutor               # Gemini; needs GEMINI_API_KEY and uses quota
```

Run `npm run eval:tutor` after changing the prompt, the protocol or the model. `--only build-lcd,edit-resistor` picks cases, and `--json report.json` saves the results to compare with the next run.

Gemini is not in CI: it needs a key, costs quota and doesn't answer the same way twice. CI runs the same cases on their reference replies, without the compiler.
