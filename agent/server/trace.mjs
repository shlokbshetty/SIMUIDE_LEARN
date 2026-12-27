/**
 * What each tutor request did, for debugging. Off unless PICO_DEBUG=1, because
 * it holds what students typed. When on, each request also prints one line.
 */
const MAX_ENTRIES = 50;
const entries = [];

export const traceEnabled = () => process.env.PICO_DEBUG === "1";

/** The latest requests, newest first. */
export const recentTraces = () => [...entries].reverse();

/** @param {Record<string, any>} body @param {boolean} streamed */
export function startTrace(body, streamed) {
  if (!traceEnabled()) return { firstText() {}, finish() {} };
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);
  const entry = {
    at: new Date().toISOString(), lesson: body.lessonId, question: body.question, streamed,
    toolResults: body.toolResults?.map((r) => ({ tool: r.tool, args: r.args, result: r.result })),
    repair: body.repair, hint: body.hint, firstTextMs: null,
  };
  return {
    firstText() { entry.firstTextMs ??= elapsed(); },
    /** @param {number} status @param {Record<string, any>} payload */
    finish(status, payload) {
      Object.assign(entry, { ms: elapsed(), status, reply: payload });
      entries.push(entry);
      if (entries.length > MAX_ENTRIES) entries.shift();
      const did = payload.tools?.map((t) => t.name).join(", ") || payload.action || payload.reason || "answer";
      console.log(`[pico] ${status} ${entry.ms} ms (first text ${entry.firstTextMs ?? "-"} ms) ${did}`);
    },
  };
}
