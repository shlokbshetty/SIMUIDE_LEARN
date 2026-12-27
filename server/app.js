require("express-async-errors");
const crypto = require("node:crypto");
const express = require("express");
const path = require("path");
const arduinoRoutes = require("./routes/arduino");
const circuitRoutes = require("./routes/circuits");
const learnRoutes = require("./routes/learn");
const authRoutes = require("./routes/auth");
const progressRoutes = require("./routes/progress");
const { createAuthMiddleware } = require("./services/authService");
const { createStorageStore } = require("./services/storageStore");

/**
 * Build the Express app. Kept separate from index.js (which connects the
 * database and listens) so tests can start it on a free port.
 */
function createApp({ env = process.env, store = createStorageStore() } = {}) {
    const app = express();
    const isProduction = env.NODE_ENV === "production";
    const authSecret = env.JWT_SECRET || crypto.randomBytes(32).toString("hex");
    const requireAuth = createAuthMiddleware(authSecret);

    app.use(express.json({ limit: "2mb" }));

    const cloudSave = env.ENABLE_CLOUD_SAVE === "true";
    // Serial ports and upload need a board plugged into this machine, never a hosted server.
    const hardware = !isProduction;
    const health = (_req, res) => res.json({ ok: true, cloudSave, hardware });
    app.get("/api/health", health);
    app.get("/health", health); // Docker HEALTHCHECK

    app.use("/api/auth", authRoutes({ store, secret: authSecret, requireAuth, env }));
    app.use("/api/learn/progress", progressRoutes({ store, requireAuth }));
    app.use("/api", learnRoutes());
    app.use("/api/arduino", arduinoRoutes({ allowHardware: hardware }));

    if (cloudSave) {
        app.use("/api/circuits", circuitRoutes({ store, requireAuth }));
    }

    app.use("/api", (_req, res) => {
        res.status(404).json({ success: false, error: "API route not found" });
    });

    // The Learn page loads its half of the tutor straight from agent/.
    for (const part of ["core", "learn"]) {
        app.use(`/agent/${part}`, express.static(path.join(__dirname, "../agent", part)));
    }

    if (isProduction) {
        const distPath = path.join(__dirname, "../dist");
        app.get("/", (_req, res) => res.sendFile(path.join(distPath, "learn.html")));
        app.get(["/sandbox", "/sandbox/*"], (_req, res) => res.sendFile(path.join(distPath, "index.html")));
        app.use(express.static(distPath));
        app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
    } else {
        app.use(express.static(path.join(__dirname, "../public")));
    }

    app.use((err, _req, res, _next) => {
        console.error("[server error]", err);
        res.status(500).json({ success: false, error: "Internal server error" });
    });

    return app;
}

module.exports = { createApp };
