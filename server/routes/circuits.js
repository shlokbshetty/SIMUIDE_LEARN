const express = require("express");
const mongoose = require("mongoose");
const Circuit = require("../models/Circuit");

const router = express.Router();

const validId = (id) => mongoose.isValidObjectId(id);

/**
 * POST /api/circuits
 * Body: { projectName, project, _id? }. `project` is a .simuide.json object.
 */
router.post("/", async (req, res) => {
    const { _id, projectName, project } = req.body || {};
    if (!projectName || typeof projectName !== "string") {
        return res.status(400).json({ success: false, error: "projectName is required" });
    }
    if (!project || typeof project !== "object" || project.format !== "simuide-project") {
        return res.status(400).json({ success: false, error: "project must be a SimuIDE project" });
    }
    const doc = { projectName, schemaVersion: project.version, project };
    let circuit = null;
    if (_id && validId(_id)) {
        circuit = await Circuit.findByIdAndUpdate(_id, doc, { new: true, runValidators: true });
    }
    if (!circuit) circuit = await Circuit.create(doc);
    res.json({ success: true, id: circuit._id });
});

/** GET /api/circuits: summaries, newest first. */
router.get("/", async (_req, res) => {
    const circuits = await Circuit.find({}).sort({ updatedAt: -1 }).lean();
    res.json({
        success: true,
        circuits: circuits.map((c) => ({
            _id: c._id,
            projectName: c.projectName,
            componentCount: c.project?.parts?.length ?? c.components?.length ?? 0,
            createdAt: c.createdAt,
            updatedAt: c.updatedAt,
        })),
    });
});

/** GET /api/circuits/:id: the stored document, old or new format. */
router.get("/:id", async (req, res) => {
    const circuit = validId(req.params.id) ? await Circuit.findById(req.params.id).lean() : null;
    if (!circuit) return res.status(404).json({ success: false, error: "Circuit not found" });
    res.json({ success: true, circuit });
});

router.delete("/:id", async (req, res) => {
    const result = validId(req.params.id) ? await Circuit.findByIdAndDelete(req.params.id) : null;
    if (!result) return res.status(404).json({ success: false, error: "Circuit not found" });
    res.json({ success: true });
});

module.exports = router;
