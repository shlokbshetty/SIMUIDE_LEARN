const express = require("express");
const crypto = require("node:crypto");
const mongoose = require("mongoose");
const Circuit = require("../models/Circuit");
const { isMongoReady, memoryCircuits } = require("../services/authService");

const router = express.Router();
const shareRouter = express.Router();

const validId = (id) => mongoose.isValidObjectId(id);

function requireAuth(req, res) {
    if (!req.user) {
        res.status(401).json({ success: false, error: "Sign in required" });
        return false;
    }
    return true;
}

/**
 * POST /api/circuits
 * Body: { projectName, project, _id?, isPublic? }. Owner-scoped to req.user.
 */
router.post("/", async (req, res) => {
    if (!requireAuth(req, res)) return;
    const { _id, projectName, project, isPublic } = req.body || {};
    if (!projectName || typeof projectName !== "string") {
        return res.status(400).json({ success: false, error: "projectName is required" });
    }
    if (!project || typeof project !== "object" || project.format !== "simuide-project") {
        return res.status(400).json({ success: false, error: "project must be a SimuIDE project" });
    }

    if (isMongoReady()) {
        if (_id && validId(_id)) {
            const existing = await Circuit.findById(_id);
            if (existing) {
                if (existing.ownerId && existing.ownerId !== req.user.id) {
                    return res.status(403).json({ success: false, error: "Forbidden" });
                }
                existing.projectName = projectName;
                existing.schemaVersion = project.version;
                existing.project = project;
                if (typeof isPublic === "boolean") {
                    existing.isPublic = isPublic;
                    if (isPublic && !existing.shareId) existing.shareId = crypto.randomBytes(6).toString("hex");
                }
                await existing.save();
                return res.json({ success: true, id: existing._id, shareId: existing.shareId || null });
            }
        }
        const shareId = isPublic ? crypto.randomBytes(6).toString("hex") : undefined;
        const created = await Circuit.create({
            ownerId: req.user.id,
            shareId,
            isPublic: Boolean(isPublic),
            projectName,
            schemaVersion: project.version,
            project,
        });
        return res.json({ success: true, id: created._id, shareId: created.shareId || null });
    }

    const now = new Date().toISOString();
    if (_id && memoryCircuits.has(_id)) {
        const existing = memoryCircuits.get(_id);
        if (existing.ownerId !== req.user.id) {
            return res.status(403).json({ success: false, error: "Forbidden" });
        }
        existing.projectName = projectName;
        existing.schemaVersion = project.version;
        existing.project = project;
        if (typeof isPublic === "boolean") {
            existing.isPublic = isPublic;
            if (isPublic && !existing.shareId) existing.shareId = crypto.randomBytes(6).toString("hex");
        }
        existing.updatedAt = now;
        return res.json({ success: true, id: existing._id, shareId: existing.shareId || null });
    }
    const id = crypto.randomUUID();
    const shareId = isPublic ? crypto.randomBytes(6).toString("hex") : null;
    memoryCircuits.set(id, {
        _id: id,
        ownerId: req.user.id,
        shareId,
        isPublic: Boolean(isPublic),
        projectName,
        schemaVersion: project.version,
        project,
        createdAt: now,
        updatedAt: now,
    });
    res.json({ success: true, id, shareId });
});

/** GET /api/circuits: owner-scoped summaries, newest first. */
router.get("/", async (req, res) => {
    if (!requireAuth(req, res)) return;
    if (isMongoReady()) {
        const circuits = await Circuit.find({ ownerId: req.user.id }).sort({ updatedAt: -1 }).lean();
        return res.json({
            success: true,
            circuits: circuits.map((c) => ({
                _id: c._id,
                projectName: c.projectName,
                shareId: c.shareId || null,
                isPublic: Boolean(c.isPublic),
                componentCount: c.project?.parts?.length ?? c.components?.length ?? 0,
                createdAt: c.createdAt,
                updatedAt: c.updatedAt,
            })),
        });
    }
    const circuits = [...memoryCircuits.values()]
        .filter((c) => c.ownerId === req.user.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    res.json({
        success: true,
        circuits: circuits.map((c) => ({
            _id: c._id,
            projectName: c.projectName,
            shareId: c.shareId || null,
            isPublic: Boolean(c.isPublic),
            componentCount: c.project?.parts?.length ?? 0,
            createdAt: c.createdAt,
            updatedAt: c.updatedAt,
        })),
    });
});

/** POST /api/circuits/:id/share: generate a public share link for an owned circuit. */
router.post("/:id/share", async (req, res) => {
    if (!requireAuth(req, res)) return;
    if (isMongoReady()) {
        const circuit = validId(req.params.id) ? await Circuit.findById(req.params.id) : null;
        if (!circuit) return res.status(404).json({ success: false, error: "Circuit not found" });
        if (circuit.ownerId && circuit.ownerId !== req.user.id) {
            return res.status(403).json({ success: false, error: "Forbidden" });
        }
        circuit.isPublic = true;
        if (!circuit.shareId) circuit.shareId = crypto.randomBytes(6).toString("hex");
        await circuit.save();
        return res.json({ success: true, shareId: circuit.shareId });
    }
    const mem = memoryCircuits.get(req.params.id);
    if (!mem) return res.status(404).json({ success: false, error: "Circuit not found" });
    if (mem.ownerId !== req.user.id) return res.status(403).json({ success: false, error: "Forbidden" });
    mem.isPublic = true;
    if (!mem.shareId) mem.shareId = crypto.randomBytes(6).toString("hex");
    res.json({ success: true, shareId: mem.shareId });
});

/** GET /api/circuits/:id: owner or public shared circuit. */
router.get("/:id", async (req, res) => {
    let circuit = null;
    if (isMongoReady()) {
        circuit = validId(req.params.id) ? await Circuit.findById(req.params.id).lean() : null;
    } else {
        circuit = memoryCircuits.get(req.params.id) || null;
    }
    if (!circuit) return res.status(404).json({ success: false, error: "Circuit not found" });
    if (!circuit.isPublic && (!req.user || circuit.ownerId !== req.user.id)) {
        return res.status(req.user ? 403 : 401).json({ success: false, error: "Forbidden" });
    }
    res.json({ success: true, circuit });
});

router.delete("/:id", async (req, res) => {
    if (!requireAuth(req, res)) return;
    if (isMongoReady()) {
        const circuit = validId(req.params.id) ? await Circuit.findById(req.params.id) : null;
        if (!circuit) return res.status(404).json({ success: false, error: "Circuit not found" });
        if (circuit.ownerId && circuit.ownerId !== req.user.id) {
            return res.status(403).json({ success: false, error: "Forbidden" });
        }
        await circuit.deleteOne();
        return res.json({ success: true });
    }
    const mem = memoryCircuits.get(req.params.id);
    if (!mem) return res.status(404).json({ success: false, error: "Circuit not found" });
    if (mem.ownerId !== req.user.id) return res.status(403).json({ success: false, error: "Forbidden" });
    memoryCircuits.delete(req.params.id);
    res.json({ success: true });
});

/** GET /api/share/:shareId: public read-only/forkable circuit lookup. */
shareRouter.get("/:shareId", async (req, res) => {
    const shareId = String(req.params.shareId || "").trim();
    if (!shareId) return res.status(400).json({ success: false, error: "shareId required" });
    let circuit = null;
    if (isMongoReady()) {
        circuit = await Circuit.findOne({ shareId, isPublic: true }).lean();
    } else {
        circuit = [...memoryCircuits.values()].find((c) => c.shareId === shareId && c.isPublic) || null;
    }
    if (!circuit) return res.status(404).json({ success: false, error: "Shared circuit not found" });
    res.json({
        success: true,
        circuit: {
            _id: circuit._id,
            shareId: circuit.shareId,
            projectName: circuit.projectName,
            project: circuit.project,
            readOnly: true,
        },
    });
});

module.exports = router;
module.exports.shareRouter = shareRouter;
