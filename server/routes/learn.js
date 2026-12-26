const express = require("express");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

let modulePromise = null;
function loadLearnCompiler() {
    if (!modulePromise) {
        const modUrl = pathToFileURL(path.join(__dirname, "../services/compiler-server.mjs")).href;
        modulePromise = import(modUrl);
    }
    return modulePromise;
}

/**
 * Exposes SimuIDE Learn endpoints (`/api/compile`, `/api/tutor`, `/api/health`)
 * backed by the hardened `arduino-cli` compiler service and optional Gemini tutor.
 */
function learnRoutes() {
    const router = express.Router();

    router.get("/learn/health", async (_req, res) => {
        const mod = await loadLearnCompiler();
        res.json(mod.getCompilerHealthPayload());
    });

    router.post("/compile", async (req, res) => {
        const mod = await loadLearnCompiler();
        const result = await mod.compileUnoSketch({
            source: req.body?.source ?? "",
            fqbn: req.body?.fqbn || "arduino:avr:uno"
        });
        res.json(result);
    });

    router.post("/tutor/speech", async (req, res) => {
        const { sendSpeech } = await import("../services/pico-speech.mjs");
        await sendSpeech(res, req.body);
    });

    router.post("/tutor", async (req, res) => {
        const mod = await loadLearnCompiler();
        const result = await mod.requestGeminiTutor(req.body || {});
        res.status(result.status).json(result.payload);
    });

    return router;
}

module.exports = learnRoutes;
