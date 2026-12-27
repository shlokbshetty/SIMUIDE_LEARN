/** Answers POST /api/tutor: prompt → Gemini → a checked reply, as JSON or as a stream. */
import { parseTutorReply, readPartialText } from "../core/protocol.mjs";
import { sseEvent } from "../core/sse.mjs";
import { generate, geminiConfigured, TutorError } from "./gemini.mjs";
import { buildPrompt } from "./prompt.mjs";
import { startTrace } from "./trace.mjs";

/**
 * @param {Record<string, any>} [body]
 * @param {{ onText?: (added: string) => void, signal?: AbortSignal, fetchFn?: typeof fetch }} [options]
 *   onText gets each new piece of the reply's text as it arrives.
 * @returns {Promise<{ status: number, payload: Record<string, any> }>}
 */
export async function requestTutor(body = {}, { onText, signal, fetchFn } = {}) {
  if (!geminiConfigured()) {
    return { status: 503, payload: { ok: false, configured: false, reason: "GEMINI_API_KEY is not configured on the server. Add it to .env and restart." } };
  }
  const trace = startTrace(body, Boolean(onText));
  const finish = (status, payload) => {
    trace.finish(status, payload);
    return { status, payload };
  };
  try {
    let sent = 0;
    const onChunk = onText && ((raw) => {
      const text = readPartialText(raw);
      if (text.length <= sent) return;
      trace.firstText();
      onText(text.slice(sent));
      sent = text.length;
    });
    const reply = parseTutorReply(await generate(buildPrompt(body), { onChunk, signal, fetchFn }));
    return finish(200, { ok: true, configured: true, ...reply });
  } catch (err) {
    return finish(err instanceof TutorError ? err.status : 502, { ok: false, configured: true, reason: err.message });
  }
}

/**
 * Handle one request. Works with Express and with a plain Node server.
 * The reply streams if the browser asks for text/event-stream.
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {Record<string, any>} body
 * @param {{ fetchFn?: typeof fetch }} [options]
 */
export async function sendTutor(req, res, body, { fetchFn } = {}) {
  const wantsStream = /text\/event-stream/.test(req.headers.accept ?? "");
  // Stop paying for a reply nobody is waiting for.
  const gone = new AbortController();
  res.on("close", () => { if (!res.writableEnded) gone.abort(); });

  const open = () => {
    if (res.headersSent) return;
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      // Tells nginx-style proxies not to hold the stream back.
      "X-Accel-Buffering": "no",
    });
  };
  const onText = wantsStream ? (text) => { open(); res.write(sseEvent("text", { text })); } : undefined;
  const { status, payload } = await requestTutor(body, { onText, signal: gone.signal, fetchFn });
  if (gone.signal.aborted) return;

  // A failure before any text keeps its real HTTP status.
  if (!wantsStream || (status !== 200 && !res.headersSent)) {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(payload));
    return;
  }
  open();
  res.end(sseEvent(status === 200 ? "done" : "error", { status, ...payload }));
}
