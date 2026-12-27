/**
 * Replaceable service adapters owned cleanly behind narrow contracts:
 *   - compile({ source, fqbn })
 *   - Simulator (loadHex, start, stop, reset, setInputPin, setAnalog, writeSerial, terminate)
 * The tutor client is in agent/learn/client.mjs.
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
