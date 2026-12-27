import { readSse } from "./sse.mjs";

/**
 * Ask the tutor server. With `onText` the reply streams: it is called with the
 * whole text so far each time more arrives. Never throws for a server error;
 * it does throw if the request is aborted or the server can't be reached.
 *
 * @param {Record<string, unknown>} body
 * @param {{ onText?: (textSoFar: string) => void, signal?: AbortSignal, fetchFn?: typeof fetch, endpoint?: string }} [options]
 * @returns {Promise<{ status: number, payload: any }>}
 */
export async function askTutor(body, { onText, signal, fetchFn = fetch, endpoint = "/api/tutor" } = {}) {
  const resp = await fetchFn(endpoint, {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", ...(onText ? { Accept: "text/event-stream" } : {}) },
    body: JSON.stringify(body),
  });
  const streaming = resp.body && resp.headers?.get?.("content-type")?.includes("text/event-stream");
  if (!streaming) return { status: resp.status, payload: await resp.json().catch(() => ({})) };

  let text = "";
  for await (const { event, data } of readSse(resp.body)) {
    const payload = JSON.parse(data);
    if (event === "text") {
      text += payload.text;
      onText?.(text);
    } else if (event === "done" || event === "error") {
      const { status, ...rest } = payload;
      return { status, payload: rest };
    }
  }
  return { status: 502, payload: { ok: false, reason: "The connection closed before the reply was complete." } };
}
