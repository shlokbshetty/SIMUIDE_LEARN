require("express-async-errors");
const express = require("express");
const path = require("path");
const arduinoRoutes = require("./routes/arduino");
const circuitRoutes = require("./routes/circuits");
const learnRoutes = require("./routes/learn");

/**
 * Build the Express app. Kept separate from index.js (which connects the
 * database and listens) so tests can start it on a free port.
 */
function createApp({ env = process.env } = {}) {
    const app = express();
    const isProduction = env.NODE_ENV === "production";

    app.use(express.json({ limit: "2mb" }));

    const cloudSave = env.ENABLE_CLOUD_SAVE === "true";
    const health = (_req, res) => res.json({ ok: true, cloudSave });
    app.get("/api/health", health);
    app.get("/health", health); // Docker HEALTHCHECK

    app.use("/api", learnRoutes());
    app.use("/api/arduino", arduinoRoutes({ allowHardware: !isProduction }));

    // No accounts yet, so saved projects stay off unless explicitly enabled.
    if (cloudSave) {
        app.use("/api/circuits", circuitRoutes);
    }

    app.use("/api", (_req, res) => {
        res.status(404).json({ success: false, error: "API route not found" });
    });

    if (isProduction) {
        const distPath = path.join(__dirname, "../dist");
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
