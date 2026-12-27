const express = require("express");

/**
 * Owner-scoped Cloud Save routes plus read-only public share link lookup.
 */
function circuitRoutes({ store, requireAuth }) {
    const router = express.Router();

    /** Public read-only access to a circuit explicitly shared by its owner. */
    router.get("/share/:shareId", async (req, res) => {
        const circuit = await store.getCircuitByShareId(req.params.shareId);
        if (!circuit) return res.status(404).json({ success: false, error: "Shared circuit not found" });
        return res.json({
            success: true,
            circuit: {
                _id: circuit._id,
                projectName: circuit.projectName,
                schemaVersion: circuit.schemaVersion,
                project: circuit.project,
                shareId: circuit.shareId,
                updatedAt: circuit.updatedAt,
            },
        });
    });

    router.use(requireAuth);

    /** POST /api/circuits — Body: { projectName, project, _id? } */
    router.post("/", async (req, res) => {
        const { _id, projectName, project } = req.body || {};
        if (!projectName || typeof projectName !== "string") {
            return res.status(400).json({ success: false, error: "projectName is required" });
        }
        if (!project || typeof project !== "object" || project.format !== "simuide-project") {
            return res.status(400).json({ success: false, error: "project must be a SimuIDE project" });
        }
        const saved = await store.saveCircuit({
            ownerId: req.user.id,
            _id,
            projectName,
            project,
        });
        if (!saved) {
            return res.status(404).json({ success: false, error: "Circuit not found" });
        }
        return res.json({ success: true, id: saved._id, shareId: saved.shareId || null });
    });

    /** GET /api/circuits — summaries owned by the signed-in user, newest first. */
    router.get("/", async (req, res) => {
        const circuits = await store.listCircuitsByOwner(req.user.id);
        return res.json({
            success: true,
            circuits: circuits.map((c) => ({
                _id: c._id,
                projectName: c.projectName,
                componentCount: c.project?.parts?.length ?? c.components?.length ?? 0,
                shareId: c.isPublic ? c.shareId : null,
                createdAt: c.createdAt,
                updatedAt: c.updatedAt,
            })),
        });
    });

    /** GET /api/circuits/:id — owner-only fetch. */
    router.get("/:id", async (req, res) => {
        const circuit = await store.getCircuitByIdForOwner(req.params.id, req.user.id);
        if (!circuit) return res.status(404).json({ success: false, error: "Circuit not found" });
        return res.json({ success: true, circuit });
    });

    /** POST /api/circuits/:id/share — enable public read-only link for owner's circuit. */
    router.post("/:id/share", async (req, res) => {
        const circuit = await store.enableShareForOwner(req.params.id, req.user.id);
        if (!circuit) return res.status(404).json({ success: false, error: "Circuit not found" });
        return res.json({ success: true, shareId: circuit.shareId, path: `/?share=${circuit.shareId}` });
    });

    /** DELETE /api/circuits/:id — owner-only delete. */
    router.delete("/:id", async (req, res) => {
        const removed = await store.deleteCircuitForOwner(req.params.id, req.user.id);
        if (!removed) return res.status(404).json({ success: false, error: "Circuit not found" });
        return res.json({ success: true });
    });

    return router;
}

module.exports = circuitRoutes;
