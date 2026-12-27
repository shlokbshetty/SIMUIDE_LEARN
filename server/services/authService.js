const crypto = require("node:crypto");

const DEFAULT_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function base64UrlEncode(input) {
    return Buffer.from(input).toString("base64url");
}

function base64UrlDecode(input) {
    return Buffer.from(input, "base64url").toString("utf8");
}

/** Hash a plaintext password using scrypt with a random 16-byte salt. */
function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
    return `${salt}:${derived}`;
}

/** Verify a plaintext password against a stored `salt:hash` value in constant time. */
function verifyPassword(password, stored) {
    if (typeof stored !== "string" || !stored.includes(":")) return false;
    const [salt, keyHex] = stored.split(":");
    if (!salt || !keyHex) return false;
    try {
        const expected = Buffer.from(keyHex, "hex");
        const actual = crypto.scryptSync(String(password), salt, expected.length);
        return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    } catch {
        return false;
    }
}

/** Sign a compact HS256 JWT-compatible token using Node crypto. */
function signToken(payload, secret, ttlSeconds = DEFAULT_TTL_SECONDS) {
    const now = Math.floor(Date.now() / 1000);
    const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const body = base64UrlEncode(JSON.stringify({
        ...payload,
        iat: now,
        exp: now + ttlSeconds,
    }));
    const signingInput = `${header}.${body}`;
    const signature = crypto
        .createHmac("sha256", String(secret))
        .update(signingInput)
        .digest("base64url");
    return `${signingInput}.${signature}`;
}

/** Verify signature and expiration of a signed token; returns payload or null. */
function verifyToken(token, secret) {
    if (typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerB64, bodyB64, sigB64] = parts;
    const signingInput = `${headerB64}.${bodyB64}`;
    const expectedSig = crypto
        .createHmac("sha256", String(secret))
        .update(signingInput)
        .digest();
    let actualSig;
    try {
        actualSig = Buffer.from(sigB64, "base64url");
    } catch {
        return null;
    }
    if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
        return null;
    }
    try {
        const payload = JSON.parse(base64UrlDecode(bodyB64));
        const now = Math.floor(Date.now() / 1000);
        if (typeof payload.exp === "number" && payload.exp < now) return null;
        return payload;
    } catch {
        return null;
    }
}

/** Create Express middleware that validates Bearer tokens and sets `req.user`. */
function createAuthMiddleware(secret) {
    return function requireAuth(req, res, next) {
        const authHeader = String(req.headers?.authorization || "");
        if (!authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ success: false, error: "Authentication required" });
        }
        const token = authHeader.slice(7).trim();
        const payload = verifyToken(token, secret);
        if (!payload || !payload.sub) {
            return res.status(401).json({ success: false, error: "Invalid or expired token" });
        }
        req.user = {
            id: String(payload.sub),
            username: String(payload.username || ""),
            email: String(payload.email || ""),
        };
        return next();
    };
}

module.exports = {
    hashPassword,
    verifyPassword,
    signToken,
    verifyToken,
    createAuthMiddleware,
};
