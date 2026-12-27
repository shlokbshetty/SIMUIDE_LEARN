const crypto = require("node:crypto");
const mongoose = require("mongoose");
const User = require("../models/User");

const SESSION_COOKIE = "simuide_session";
const GUEST_COOKIE = "simuide_guest";
const GUEST_DURATION_MS = 60 * 60 * 1000;
const GUEST_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const RUNTIME_SECRET = crypto.randomBytes(32).toString("hex");

function getSecret(env = process.env) {
    return env.SESSION_SECRET || RUNTIME_SECRET;
}

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = crypto.pbkdf2Sync(String(password), salt, 100_000, 32, "sha256").toString("hex");
    return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
    const [salt, expectedHex] = String(stored || "").split(":");
    if (!salt || !expectedHex) return false;
    const derived = crypto.pbkdf2Sync(String(password), salt, 100_000, 32, "sha256");
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
}

function signSession(payload, env = process.env) {
    const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const sig = crypto.createHmac("sha256", getSecret(env)).update(data).digest("base64url");
    return `${data}.${sig}`;
}

function verifySession(token, env = process.env) {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [data, sig] = parts;
    const expectedSig = crypto.createHmac("sha256", getSecret(env)).update(data).digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
        const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
        if (parsed.exp && Date.now() > parsed.exp) return null;
        return parsed;
    } catch {
        return null;
    }
}

function parseCookies(header) {
    const out = {};
    for (const part of String(header || "").split(";")) {
        const idx = part.indexOf("=");
        if (idx <= 0) continue;
        const k = part.slice(0, idx).trim();
        const v = part.slice(idx + 1).trim();
        out[k] = decodeURIComponent(v);
    }
    return out;
}

function isMongoReady() {
    return mongoose.connection && mongoose.connection.readyState === 1;
}

// In-memory fallback store used when MONGODB_URI is not configured (local dev & unit tests).
const memoryUsers = new Map();
const memoryCircuits = new Map();
const memoryProgress = new Map();
const memoryGuestDevices = new Map();

async function createUser({ email, password, name }) {
    const normEmail = String(email || "").trim().toLowerCase();
    const displayName = String(name || normEmail.split("@")[0] || "Maker").trim().slice(0, 100);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normEmail)) {
        throw Object.assign(new Error("Valid email is required"), { statusCode: 400 });
    }
    if (typeof password !== "string" || password.length < 6) {
        throw Object.assign(new Error("Password must be at least 6 characters"), { statusCode: 400 });
    }
    const passwordHash = hashPassword(password);

    if (isMongoReady()) {
        const exists = await User.findOne({ email: normEmail }).lean();
        if (exists) throw Object.assign(new Error("Email already registered"), { statusCode: 409 });
        const doc = await User.create({ email: normEmail, name: displayName, passwordHash });
        return { id: String(doc._id), email: doc.email, name: doc.name };
    }

    if (memoryUsers.has(normEmail)) {
        throw Object.assign(new Error("Email already registered"), { statusCode: 409 });
    }
    const id = crypto.randomUUID();
    memoryUsers.set(normEmail, { id, email: normEmail, name: displayName, passwordHash });
    return { id, email: normEmail, name: displayName };
}

async function authenticateUser({ email, password }) {
    const normEmail = String(email || "").trim().toLowerCase();
    if (!normEmail || !password) return null;

    if (isMongoReady()) {
        const doc = await User.findOne({ email: normEmail }).lean();
        if (!doc || !verifyPassword(password, doc.passwordHash)) return null;
        return { id: String(doc._id), email: doc.email, name: doc.name };
    }

    const mem = memoryUsers.get(normEmail);
    if (!mem || !verifyPassword(password, mem.passwordHash)) return null;
    return { id: mem.id, email: mem.email, name: mem.name };
}

function attachSessionUser(env = process.env) {
    return (req, _res, next) => {
        const cookies = parseCookies(req.headers.cookie);
        const token = cookies[SESSION_COOKIE];
        const session = verifySession(token, env);
        req.user = session ? { id: session.id, email: session.email, name: session.name } : null;
        next();
    };
}

function setSessionCookie(res, user, env = process.env) {
    const token = signSession({
        id: user.id,
        email: user.email,
        name: user.name,
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }, env);
    res.setHeader(
        "Set-Cookie",
        `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 60 * 60}`
    );
}

function clearSessionCookie(res) {
    res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

function readGuestToken(req, env = process.env) {
    const cookies = parseCookies(req.headers.cookie);
    return verifySession(cookies[GUEST_COOKIE], env);
}

function setGuestCookie(res, guestPayload, env = process.env) {
    const token = signSession({ ...guestPayload, exp: guestPayload.cooldownUntil }, env);
    res.setHeader(
        "Set-Cookie",
        `${GUEST_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${24 * 60 * 60}`
    );
}

module.exports = {
    SESSION_COOKIE,
    GUEST_COOKIE,
    GUEST_DURATION_MS,
    GUEST_COOLDOWN_MS,
    hashPassword,
    verifyPassword,
    signSession,
    verifySession,
    isMongoReady,
    memoryCircuits,
    memoryProgress,
    memoryGuestDevices,
    createUser,
    authenticateUser,
    attachSessionUser,
    setSessionCookie,
    clearSessionCookie,
    readGuestToken,
    setGuestCookie,
};
