const express = require("express");
const { compileSketch, uploadSketch, listPorts } = require("../services/arduinoCli");
const { validateSketch, SketchValidationError } = require("../services/sketchValidation");

function readSketch(body) {
    const { files, code, fqbn } = body || {};
    // Accept a single "code" string for backward compatibility.
    const sketchFiles = files || (typeof code === "string" ? [{ name: "sketch.ino", content: code }] : null);
    return validateSketch(sketchFiles, fqbn);
}

/**
 * @param {{ allowHardware: boolean }} opts  Serial ports and upload only make
 *   sense on a machine with a board plugged in, never on a hosted server.
 */
function arduinoRoutes({ allowHardware }) {
    const router = express.Router();

    router.post("/compile", async (req, res) => {
        let files;
        try {
            files = readSketch(req.body);
        } catch (err) {
            if (err instanceof SketchValidationError) {
                return res.status(400).json({ success: false, error: err.message });
            }
            throw err;
        }
        res.json(await compileSketch(files, req.body.fqbn));
    });

    if (!allowHardware) return router;

    router.get("/ports", async (_req, res) => {
        const result = await listPorts();
        if (!result.success) {
            return res.status(500).json({ success: false, ports: [], error: result.error || "Failed to list ports" });
        }
        let ports = [];
        try {
            const parsed = JSON.parse(result.output);
            const detected = parsed.detected_ports || parsed || [];
            ports = detected.map((entry) => ({
                address: entry.port?.address || entry.address || "",
                label: entry.matching_boards?.[0]?.name || entry.port?.address || entry.address || "Unknown device",
                protocol: entry.port?.protocol || "serial",
            })).filter((p) => p.address);
        } catch {
            ports = [];
        }
        res.json({ success: true, ports });
    });

    router.post("/upload", async (req, res) => {
        let files;
        try {
            files = readSketch(req.body);
        } catch (err) {
            if (err instanceof SketchValidationError) {
                return res.status(400).json({ success: false, error: err.message });
            }
            throw err;
        }
        const { port } = req.body;
        if (!port || typeof port !== "string" || port.startsWith("-")) {
            return res.status(400).json({ success: false, error: "port is required" });
        }
        res.json(await uploadSketch(files, req.body.fqbn, port));
    });

    return router;
}

module.exports = arduinoRoutes;
