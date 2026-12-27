const express = require("express");
const { hashPassword, verifyPassword, signToken } = require("../services/authService");

const publicUser = (u) => ({ id: u.id, username: u.username, email: u.email });

function authRoutes({ store, secret, requireAuth }) {
    const router = express.Router();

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
