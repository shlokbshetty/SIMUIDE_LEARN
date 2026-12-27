/**
 * OpenAI provider adapter for Pico with native function/tool calling.
 * Accepts OPENAI_API_KEY or GPT_API_KEY from server environment variables only.
 */
import { TutorError } from "./gemini.mjs";

const API = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4.1-mini";
const TIMEOUT_MS = 30_000;

export const openaiApiKey = () => (process.env.OPENAI_API_KEY || process.env.GPT_API_KEY || "").trim();
export const openaiConfigured = () => Boolean(openaiApiKey());
export const openaiModel = () => (process.env.OPENAI_MODEL || process.env.GPT_MODEL || DEFAULT_MODEL).trim();

async function httpError(resp) {
  const json = await resp.json?.().catch(() => null);
  const detail = String(json?.error?.message ?? "").slice(0, 220);
  const message = `OpenAI API HTTP ${resp.status}${detail ? `: ${detail}` : ""}`;
  return new TutorError([401, 403, 429].includes(resp.status) ? resp.status : 502, message);
}

/**
 * Call OpenAI Chat Completions with optional native tool calling.
 * @param {{ system: string, messages: object[], tools?: object[], useNativeTools?: boolean }} input
 * @param {{ signal?: AbortSignal, fetchFn?: typeof fetch }} [options]
 */
export async function generateOpenAi(
  { system, messages, tools = [], useNativeTools = false },
  { signal, fetchFn = fetch } = {}
) {
  const key = openaiApiKey();
  if (!key) {
    throw new TutorError(503, "No OpenAI API key configured on the server.");
  }

  const controller = new AbortController();
  const stop = () => controller.abort();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; stop(); }, TIMEOUT_MS);
  if (signal?.aborted) stop();
  signal?.addEventListener("abort", stop, { once: true });

  try {
    const body = {
      model: openaiModel(),
      temperature: 0.2,
      messages: [{ role: "system", content: system }, ...messages],
      ...(useNativeTools && tools.length > 0
        ? {
          tools: tools.map((t) => ({
            type: "function",
            function: {
              name: t.name,
              description: t.description,
              parameters: t.parameters,
            },
          })),
          tool_choice: "auto",
        }
        : { response_format: { type: "json_object" } }),
    };

    const resp = await fetchFn(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      signal: controller.signal,
      body: JSON.stringify(body),
    });
    if (!resp.ok) throw await httpError(resp);
    const json = await resp.json();
    const message = json?.choices?.[0]?.message;
    if (!message) {
      throw new TutorError(502, "OpenAI returned no message.");
    }

    if (!useNativeTools) {
      const content = String(message.content ?? "");
      if (!content) throw new TutorError(502, "OpenAI returned an empty reply.");
      return content;
    }

    const toolCalls = Array.isArray(message.tool_calls)
      ? message.tool_calls
        .filter((tc) => tc?.type === "function" && tc.function?.name)
        .map((tc) => {
          let args = {};
          try {
            const parsed = JSON.parse(tc.function.arguments || "{}");
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) args = parsed;
          } catch {
            args = {};
          }
          return {
            id: String(tc.id || `call_${tc.function.name}`),
            name: String(tc.function.name),
            args,
          };
        })
      : [];

    return {
      text: typeof message.content === "string" ? message.content : "",
      toolCalls,
    };
  } catch (err) {
    if (timedOut) throw new TutorError(504, `OpenAI took longer than ${TIMEOUT_MS / 1000} s to answer.`);
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}
