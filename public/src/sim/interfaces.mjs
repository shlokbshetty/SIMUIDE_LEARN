/**
 * Replaceable service adapters owned cleanly behind narrow contracts:
 *   - compile({ source, fqbn })
 *   - Simulator (loadHex, start, stop, reset, setInputPin, setAnalog, writeSerial, terminate)
 *   - tutor.explain({ lesson, question, checkerResult, hintLevel, stepIndex })
 */

export function createHttpCompiler({ baseUrl = "" } = {}) {
  return {
    async compile({ source, fqbn = "arduino:avr:uno" }) {
      const resp = await fetch(`${baseUrl}/api/compile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, fqbn })
      });
      if (!resp.ok) {
        return {
          ok: false,
          hex: null,
          diagnostics: [{ line: 1, column: 1, message: `Compiler HTTP ${resp.status}`, plainExplanation: "Ensure local compiler server (127.0.0.1:4173) is running." }]
        };
      }
      return resp.json();
    },
    async health() {
      try {
        let resp = await fetch(`${baseUrl}/api/learn/health`); if (resp.status === 404) resp = await fetch(`${baseUrl}/api/health`);
        if (!resp.ok) return { ok: false, arduinoCli: false };
        return resp.json();
      } catch {
        return { ok: false, arduinoCli: false };
      }
    }
  };
}

export function createWorkerSimulator(workerUrl = "/src/sim/sim-worker.mjs") {
  let worker = null;
  let listeners = new Set();

  function ensureWorker() {
    if (worker) return worker;
    worker = new Worker(workerUrl, { type: "module" });
    worker.onmessage = (event) => {
      for (const fn of listeners) fn(event.data);
    };
    worker.onerror = (err) => {
      for (const fn of listeners) fn({ type: "error", message: err?.message || "Simulator worker error." });
    };
    return worker;
  }

  return {
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    loadHex(hex) { ensureWorker().postMessage({ type: "load", hex }); },
    configurePeripherals(config) { ensureWorker().postMessage({ type: "configurePeripherals", config }); },
    setDistanceCm(distanceCm) { worker?.postMessage({ type: "setDistanceCm", distanceCm }); },
    setDht22Values({ temperatureC, humidityPct }) { worker?.postMessage({ type: "setDht22Values", temperatureC, humidityPct }); },
    setKeypadKey(key) { worker?.postMessage({ type: "setKeypadKey", key }); },
    start() { ensureWorker().postMessage({ type: "start" }); },
    stop() { worker?.postMessage({ type: "stop" }); },
    reset() { worker?.postMessage({ type: "reset" }); },
    setInputPin(pin, level) { worker?.postMessage({ type: "setInputPin", pin, level }); },
    schedulePinSequence(pin, events) { worker?.postMessage({ type: "schedulePinSequence", pin, events }); },
    setAnalog(pinOrChannel, volts) { worker?.postMessage({ type: "setAnalog", pinOrChannel, volts }); },
    writeSerial(text) { worker?.postMessage({ type: "serialInput", text }); },
    terminate() {
      if (worker) { worker.terminate(); worker = null; }
      listeners.clear();
    }
  };
}

export function createLocalTutor({ endpoint = "/api/tutor" } = {}) {
  let geminiConfigured = false;
  let geminiModel = null;

  return {
    get connected() { return geminiConfigured; },
    get statusLabel() { return geminiConfigured ? `Gemini AI tutor (${geminiModel || "online"})` : "AI tutor not connected (local)"; },
    async syncHealth(baseUrl = "") {
      try {
        let resp = await fetch(`${baseUrl}/api/learn/health`); if (resp.status === 404) resp = await fetch(`${baseUrl}/api/health`);
        if (!resp.ok) return { configured: false };
        const data = await resp.json();
        geminiConfigured = Boolean(data?.gemini?.configured);
        geminiModel = data?.gemini?.model || null;
        return data?.gemini || { configured: false };
      } catch {
        geminiConfigured = false;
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
    async explainAsync(payload) {
      if (!geminiConfigured) {
        return { ...this.explain(payload), source: "local" };
      }
      try {
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: payload.question,
            lessonId: payload.lesson?.id,
            lessonTitle: payload.lesson?.title,
            board: payload.lesson?.board,
            language: payload.language || payload.lesson?.rightPane?.code?.defaultLanguage,
            pinPlan: (payload.wiringSteps || []).map((w) => `${w.from} -> ${w.to}`),
            ...(Array.isArray(payload.parts) ? { parts: payload.parts.slice(0, 40) } : {}),
            ...(Array.isArray(payload.wires) ? { wires: payload.wires.slice(0, 80) } : {}),
            stepIndex: payload.stepIndex,
            faultPlanted: payload.faultPlanted,
            wiringSummary: payload.checkerResult?.diagnostics?.slice(0, 3) || [],
            compilerDiagnostics: payload.compilerDiagnostics || [],
            code: String(payload.code || "").slice(0, 4000),
            ...(Array.isArray(payload.history) ? { history: payload.history.slice(-10) } : {}),
            ...(payload.voiceMode ? { voiceMode: true } : {})
          })
        });
        if (!resp.ok) {
          return { ...this.explain(payload), source: "local" };
        }
        const data = await resp.json();
        if (data?.ok && data?.text) {
          return {
            text: data.text,
            action: data.action || undefined,
            code: typeof data.code === "string" && data.code.trim() ? data.code : undefined,
            circuit: data.circuit && typeof data.circuit === "object" ? data.circuit : undefined,
            source: "gemini"
          };
        }
      } catch {}
      return { ...this.explain(payload), source: "local" };
    }
  };
}
