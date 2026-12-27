const express = require("express");
const {
    GUEST_DURATION_MS,
    GUEST_COOLDOWN_MS,
    memoryGuestDevices,
    createUser,
    authenticateUser,
    setSessionCookie,
    clearSessionCookie,
    readGuestToken,
    setGuestCookie,
} = require("../services/authService");

function getFirebaseConfig(env = process.env) {
    const config = {
        apiKey: env.VITE_FIREBASE_API_KEY || env.FIREBASE_API_KEY || "",
        authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || env.FIREBASE_AUTH_DOMAIN || "",
        projectId: env.VITE_FIREBASE_PROJECT_ID || env.FIREBASE_PROJECT_ID || "",
        storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || env.FIREBASE_STORAGE_BUCKET || "",
        messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || env.FIREBASE_MESSAGING_SENDER_ID || "",
        appId: env.VITE_FIREBASE_APP_ID || env.FIREBASE_APP_ID || "",
    };
    const configured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
    return { configured, config };
}

function authRoutes({ env = process.env } = {}) {
    const router = express.Router();

    router.get("/firebase-config", (_req, res) => {
        const { configured, config } = getFirebaseConfig(env);
        res.json({ ok: true, configured, config: configured ? config : null });
    });

    router.get("/guest", (req, res) => {
        const now = Date.now();
        const deviceId = String(req.headers["x-device-id"] || req.query.deviceId || "").trim();
        const existing = readGuestToken(req, env) || (deviceId ? memoryGuestDevices.get(deviceId) : null);
        if (!existing || now >= existing.cooldownUntil) {
            return res.json({ ok: true, active: false, canStart: true, remainingMs: 0, cooldownRemainingMs: 0 });
        }
        const active = now < existing.expiresAt;
        res.json({
            ok: true,
            active,
            canStart: active,
            expiresAt: existing.expiresAt,
            cooldownUntil: existing.cooldownUntil,
            remainingMs: active ? existing.expiresAt - now : 0,
            cooldownRemainingMs: Math.max(0, existing.cooldownUntil - now),
        });
    });

    router.post("/guest", (req, res) => {
        const now = Date.now();
        const deviceId = String(req.body?.deviceId || req.headers["x-device-id"] || "").trim().slice(0, 120);
        const existing = readGuestToken(req, env) || (deviceId ? memoryGuestDevices.get(deviceId) : null);

        if (existing && now < existing.cooldownUntil) {
            if (now < existing.expiresAt) {
                setGuestCookie(res, existing, env);
                return res.json({
                    ok: true,
                    active: true,
                    expiresAt: existing.expiresAt,
                    cooldownUntil: existing.cooldownUntil,
                    remainingMs: existing.expiresAt - now,
                });
            }
            return res.status(429).json({
                ok: false,
                active: false,
                error: "Guest session limit reached (1 hour per device per 24 hours). Sign in with Google to continue.",
                cooldownUntil: existing.cooldownUntil,
                cooldownRemainingMs: existing.cooldownUntil - now,
            });
        }

        const record = {
            deviceId: deviceId || "browser-device",
            sessionStartedAt: now,
            expiresAt: now + GUEST_DURATION_MS,
            cooldownUntil: now + GUEST_COOLDOWN_MS,
        };
        if (deviceId) memoryGuestDevices.set(deviceId, record);
        setGuestCookie(res, record, env);
        res.json({
            ok: true,
            active: true,
            expiresAt: record.expiresAt,
            cooldownUntil: record.cooldownUntil,
            remainingMs: GUEST_DURATION_MS,
        });
    });

    router.get("/me", (req, res) => {
        res.json({ ok: true, user: req.user || null });
    });

    router.post("/register", async (req, res) => {
        try {
            const user = await createUser(req.body || {});
            setSessionCookie(res, user, env);
            res.status(201).json({ ok: true, user });
        } catch (err) {
            res.status(err.statusCode || 400).json({ ok: false, error: err.message });
        }
    });

    router.post("/login", async (req, res) => {
        const user = await authenticateUser(req.body || {});
        if (!user) {
            return res.status(401).json({ ok: false, error: "Invalid email or password" });
        }
        setSessionCookie(res, user, env);
        res.json({ ok: true, user });
    });

    router.post("/logout", (_req, res) => {
        clearSessionCookie(res);
        res.json({ ok: true });
    });

    return router;
}

module.exports = authRoutes;
