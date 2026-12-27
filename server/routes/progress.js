const express = require("express");

function progressRoutes({ store, requireAuth }) {
    const router = express.Router();
    router.use(requireAuth);

    router.get("/", async (req, res) => {
        const progress = await store.getLearnProgress(req.user.id);
        return res.json({ success: true, progress });
    });

    router.put("/", async (req, res) => {
        const progress = await store.saveLearnProgress(req.user.id, req.body || {});
        return res.json({ success: true, progress });
    });

    return router;
}

module.exports = progressRoutes;
