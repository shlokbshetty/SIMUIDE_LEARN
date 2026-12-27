import { askTutor } from "../core/client.mjs";

const TIMEOUT_MS = 60_000;

/**
 * Pico on the Learn page: Gemini when the server has a key, otherwise the
 * built-in answers in tutor.js. A failed request also falls back to those.
 */
export function createLocalTutor() {
  let configured = false;
  let model = null;

  return {
    get connected() { return configured; },
    get statusLabel() { return configured ? `Gemini AI tutor (${model || "online"})` : "AI tutor not connected (local)"; },
    async syncHealth(baseUrl = "") {
      try {
        let resp = await fetch(`${baseUrl}/api/learn/health`);
        if (resp.status === 404) resp = await fetch(`${baseUrl}/api/health`);
        if (!resp.ok) return { configured: false };
        const data = await resp.json();
        configured = Boolean(data?.gemini?.configured);
        model = data?.gemini?.model || null;
        return data?.gemini || { configured: false };
      } catch {
        configured = false;
        return { configured: false };
      }
    },
    explain({ lesson, question, checkerResult, hintLevel = 0, stepIndex = 2, wires = [], wiringSteps = [], wireIndex = 0, pending = null, guiding = false, faultPlanted = false }) {
      if (checkerResult && !checkerResult.ok && checkerResult.diagnostics?.length && /how am i doing|progress|check/i.test(String(question || ""))) {
        const d = checkerResult.diagnostics[0];
        return { text: `${d.message} ${d.fix || ""}`.trim() };
      }
      if (globalThis.SimuTutor?.reply) {
        return globalThis.SimuTutor.reply(question, {
          lesson, stepIndex, wiringSteps, wires, wireIndex, pending, guiding, hintLevel, faultPlanted
        });
      }
      return { text: lesson?.hints?.[hintLevel] || lesson?.leftPane?.hints?.[hintLevel] || "Run the checker to inspect wiring and behaviour." };
    },
    /** With `onText`, called with the reply so far while Gemini is still writing it. */
    async explainAsync(payload, { onText } = {}) {
      const local = () => ({ ...this.explain(payload), source: "local" });
      if (!configured) return local();
      try {
        const { status, payload: data } = await askTutor({
          question: payload.question,
          lessonId: payload.lesson?.id,
          lessonTitle: payload.lesson?.title,
          board: payload.lesson?.board,
          language: payload.language || payload.lesson?.rightPane?.code?.defaultLanguage,
          pinPlan: (payload.wiringSteps || []).map((w) => `${w.from} -> ${w.to}`),
          ...(Array.isArray(payload.parts) ? { parts: payload.parts } : {}),
          ...(Array.isArray(payload.wires) ? { wires: payload.wires } : {}),
          stepIndex: payload.stepIndex,
          faultPlanted: payload.faultPlanted,
          wiringSummary: payload.checkerResult?.diagnostics?.slice(0, 3) || [],
          compilerDiagnostics: payload.compilerDiagnostics || [],
          code: String(payload.code || ""),
          ...(Array.isArray(payload.history) ? { history: payload.history.slice(-10) } : {}),
          ...(payload.hint ? { hint: payload.hint } : {}),
          ...(payload.voiceMode ? { voiceMode: true } : {})
        }, { onText, signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (status === 200 && data?.ok && data.text) {
          return {
            text: data.text,
            action: data.action || undefined,
            code: typeof data.code === "string" && data.code.trim() ? data.code : undefined,
            circuit: data.circuit && typeof data.circuit === "object" ? data.circuit : undefined,
            source: "gemini"
          };
        }
        console.warn("[pico] Gemini reply failed, using the local tutor:", status, data?.reason);
      } catch (err) {
        console.warn("[pico] Could not reach the tutor, using the local one:", err);
      }
      return local();
    }
  };
}
