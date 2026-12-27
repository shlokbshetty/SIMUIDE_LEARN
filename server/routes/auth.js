const express = require("express");
const crypto = require("node:crypto");
const { hashPassword, verifyPassword, signToken, verifyToken } = require("../services/authService");

const publicUser = (u) => ({ id: u.id, username: u.username, email: u.email });

const GUEST_COOKIE = "simuide_guest";
const GUEST_DURATION_MS = 60 * 60 * 1000;
const GUEST_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const guestDevices = new Map();

function parseCookies(header) {
    const out = {};
    for (const part of String(header || "").split(";")) {
        const idx = part.indexOf("=");
        if (idx <= 0) continue;
        out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
    return out;
}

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

function authRoutes({ store, secret, requireAuth, env = process.env }) {
    const router = express.Router();

    router.get("/firebase-config", (_req, res) => {
        const { configured, config } = getFirebaseConfig(env);
        res.json({ ok: true, configured, config: configured ? config : null });
    });

    router.get("/guest", (req, res) => {
        const now = Date.now();
        const deviceId = String(req.headers["x-device-id"] || req.query.deviceId || "").trim();
        const cookieToken = parseCookies(req.headers.cookie)[GUEST_COOKIE];
        const cookiePayload = cookieToken ? verifyToken(cookieToken, secret) : null;
        const existing = cookiePayload || (deviceId ? guestDevices.get(deviceId) : null);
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
        const cookieToken = parseCookies(req.headers.cookie)[GUEST_COOKIE];
        const cookiePayload = cookieToken ? verifyToken(cookieToken, secret) : null;
        const existing = cookiePayload || (deviceId ? guestDevices.get(deviceId) : null);

        if (existing && now < existing.cooldownUntil) {
            if (now < existing.expiresAt) {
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
            sub: deviceId || crypto.randomUUID(),
            sessionStartedAt: now,
            expiresAt: now + GUEST_DURATION_MS,
            cooldownUntil: now + GUEST_COOLDOWN_MS,
        };
        if (deviceId) guestDevices.set(deviceId, record);
        const token = signToken(record, secret, Math.ceil(GUEST_COOLDOWN_MS / 1000));
        res.setHeader(
            "Set-Cookie",
            `${GUEST_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${24 * 60 * 60}`
        );
        res.json({
            ok: true,
            active: true,
            expiresAt: record.expiresAt,
            cooldownUntil: record.cooldownUntil,
            remainingMs: GUEST_DURATION_MS,
        });
    });

    router.post("/register", async (req, res) => {
        const username = String(req.body?.username || "").trim();
        const email = String(req.body?.email || "").trim().toLowerCase();
        const password = String(req.body?.password || "");

        if (username.length < 2 || username.length > 60) {
            return res.status(400).json({ success: false, error: "Username must be 2–60 characters" });
        }
        if (!email.includes("@") || email.length < 5) {
            return res.status(400).json({ success: false, error: "Valid email is required" });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, error: "Password must be at least 6 characters" });
        }

        const existingByEmail = await store.findUserByIdentifier(email);
        const existingByName = await store.findUserByIdentifier(username);
        if (existingByEmail || existingByName) {
            return res.status(409).json({ success: false, error: "Username or email already registered" });
        }

        try {
            const user = await store.createUser({
                username,
                email,
                passwordHash: hashPassword(password),
            });
            const token = signToken({ sub: user.id, username: user.username, email: user.email }, secret);
            return res.status(201).json({ success: true, token, user: publicUser(user) });
        } catch (err) {
            if (err && (err.code === "DUPLICATE_USER" || err.code === 11000)) {
                return res.status(409).json({ success: false, error: "Username or email already registered" });
            }
            throw err;
        }
    });

    router.post("/login", async (req, res) => {
        const identifier = String(req.body?.identifier || req.body?.email || req.body?.username || "").trim();
        const password = String(req.body?.password || "");
        if (!identifier || !password) {
            return res.status(400).json({ success: false, error: "Username/email and password are required" });
        }
        const user = await store.findUserByIdentifier(identifier);
        if (!user || !verifyPassword(password, user.passwordHash)) {
            return res.status(401).json({ success: false, error: "Invalid credentials" });
        }
        const token = signToken({ sub: user.id, username: user.username, email: user.email }, secret);
        return res.json({ success: true, token, user: publicUser(user) });
    });

    router.get("/me", requireAuth, async (req, res) => {
        const user = await store.findUserById(req.user.id);
        if (!user) return res.status(404).json({ success: false, error: "Account not found" });
        return res.json({ success: true, user: publicUser(user) });
    });

    return router;
}

module.exports = authRoutes;
