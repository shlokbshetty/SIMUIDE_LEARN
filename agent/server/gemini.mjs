/**
 * The only file that talks to Gemini for text. To use another provider, write a
 * function with generate()'s signature and call it from tutor.mjs.
 */
import { readSse } from "../core/sse.mjs";

const API = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-2.5-flash";
/** Longest wait for a whole reply, or for the next piece of a streamed one. */
const TIMEOUT_MS = 25_000;

export const geminiConfigured = () => Boolean(process.env.GEMINI_API_KEY);
export const geminiModel = () => process.env.GEMINI_MODEL || DEFAULT_MODEL;

/** A failure with the HTTP status the browser should see. */
export class TutorError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function httpError(resp) {
  const json = await resp.json?.().catch(() => null);
  // A streaming request reports errors as a list.
  const detail = String((Array.isArray(json) ? json[0] : json)?.error?.message ?? "").slice(0, 200);
  const message = `Gemini API HTTP ${resp.status}${detail ? `: ${detail}` : ""}`;
  // Gemini answers 400 to a key it doesn't recognise.
  if (resp.status === 400 && /api key/i.test(detail)) return new TutorError(401, message);
  return new TutorError([401, 403, 429].includes(resp.status) ? resp.status : 502, message);
}

function textOf(json) {
  const candidate = json?.candidates?.[0];
  return (candidate?.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === "string").map((p) => p.text).join("");
}

function checkNotEmpty(raw, json) {
  if (raw) return raw;
  const why = json?.promptFeedback?.blockReason || json?.candidates?.[0]?.finishReason;
  throw new TutorError(502, `Gemini sent no reply${why ? ` (${why})` : ""}. Try rephrasing.`);
}

/**
 * Send one prompt and return the model's raw output.
 * @param {{ system: string, contents: object[] }} prompt
 * @param {{ onChunk?: (rawSoFar: string) => void, signal?: AbortSignal, fetchFn?: typeof fetch }} [options]
 *   With onChunk the reply is streamed.
 * @returns {Promise<string>}
 */
export async function generate({ system, contents }, { onChunk, signal, fetchFn = fetch } = {}) {
  const controller = new AbortController();
  const stop = () => controller.abort();
  let timedOut = false;
  let timer;
  const restartTimer = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { timedOut = true; stop(); }, TIMEOUT_MS);
  };
  if (signal?.aborted) stop();
  signal?.addEventListener("abort", stop, { once: true });
  restartTimer();
  try {
    const method = onChunk ? "streamGenerateContent?alt=sse" : "generateContent";
    const resp = await fetchFn(`${API}/${encodeURIComponent(geminiModel())}:${method}`, {
      method: "POST",
      // In a header, so the key never ends up in a logged URL.
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { responseMimeType: "application/json", temperature: 0.25 },
      }),
    });
    if (!resp.ok) throw await httpError(resp);
    if (!onChunk) {
      const json = await resp.json();
      return checkNotEmpty(textOf(json), json);
    }
    let raw = "";
    let last = null;
    for await (const { data } of readSse(resp.body)) {
      restartTimer();
      last = JSON.parse(data);
      if (last.error) throw new TutorError(502, `Gemini API: ${String(last.error.message).slice(0, 200)}`);
      raw += textOf(last);
      onChunk(raw);
    }
    return checkNotEmpty(raw, last);
  } catch (err) {
    if (timedOut) throw new TutorError(504, `Gemini took longer than ${TIMEOUT_MS / 1000} s to answer.`);
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}

/**
 * Call Gemini with native `functionDeclarations` tool calling.
 * @param {{ system: string, contents: object[], tools: object[] }} input
 * @param {{ signal?: AbortSignal, fetchFn?: typeof fetch }} [options]
 */
export async function generateGeminiWithTools({ system, contents, tools }, { signal, fetchFn = fetch } = {}) {
  const controller = new AbortController();
  const stop = () => controller.abort();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; stop(); }, TIMEOUT_MS);
  if (signal?.aborted) stop();
  signal?.addEventListener("abort", stop, { once: true });

  try {
    const resp = await fetchFn(`${API}/${encodeURIComponent(geminiModel())}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        tools: [{
          functionDeclarations: tools.map((t) => ({
            name: t.name,
            description: t.description,
            parameters: t.parameters,
          })),
        }],
        generationConfig: { temperature: 0.2 },
      }),
    });
    if (!resp.ok) throw await httpError(resp);
    const json = await resp.json();
    const parts = json?.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("");
    const toolCalls = parts
      .filter((p) => p?.functionCall?.name)
      .map((p, idx) => ({
        id: `gemini_call_${idx}_${p.functionCall.name}`,
        name: String(p.functionCall.name),
        args: p.functionCall.args && typeof p.functionCall.args === "object" ? p.functionCall.args : {},
      }));
    if (!text && toolCalls.length === 0) {
      checkNotEmpty("", json);
    }
    return { text, toolCalls };
  } catch (err) {
    if (timedOut) throw new TutorError(504, `Gemini took longer than ${TIMEOUT_MS / 1000} s to answer.`);
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}
