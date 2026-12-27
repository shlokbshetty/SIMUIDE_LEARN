const express = require("express");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { memoryProgress } = require("../services/authService");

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
 * backed by the hardened `arduino-cli` compiler service and the tutor in agent/server.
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
        const { sendSpeech } = await import("../../agent/server/speech.mjs");
        await sendSpeech(res, req.body);
    });

    router.post("/tutor", async (req, res) => {
        const { sendTutor } = await import("../../agent/server/tutor.mjs");
        await sendTutor(req, res, req.body || {});
    });

    // What the last tutor requests did. Only exists while PICO_DEBUG=1.
    router.get("/tutor/trace", async (_req, res, next) => {
        const { recentTraces, traceEnabled } = await import("../../agent/server/trace.mjs");
        if (!traceEnabled()) return next();
        res.json(recentTraces());
    });

    router.get("/learn/progress", (req, res) => {
        if (!req.user) {
            return res.json({ ok: true, authenticated: false, progress: null });
        }
        res.json({ ok: true, authenticated: true, progress: memoryProgress.get(req.user.id) || null });
    });

    router.put("/learn/progress", (req, res) => {
        if (!req.user) {
            return res.status(401).json({ ok: false, error: "Sign in to sync Learn progress" });
        }
        const body = req.body || {};
        const saved = {
            completedLabs: Array.isArray(body.completedLabs) ? body.completedLabs.slice(0, 100) : [],
            codeByLesson: body.codeByLesson && typeof body.codeByLesson === "object" ? body.codeByLesson : {},
            teacherMode: Boolean(body.teacherMode),
            updatedAt: new Date().toISOString(),
        };
        memoryProgress.set(req.user.id, saved);
        res.json({ ok: true, progress: saved });
    });

    return router;
}

module.exports = learnRoutes;
