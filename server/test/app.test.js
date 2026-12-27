const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../app");

async function withServer(env, fn) {
    const server = createApp({ env }).listen(0);
    await new Promise((r) => server.once("listening", r));
    const base = `http://127.0.0.1:${server.address().port}`;
    try {
        await fn(base);
    } finally {
        await new Promise((r) => server.close(r));
    }
}

const post = (url, body) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("GET /api/health and /health return ok and cloudSave capability", async () => {
    await withServer({}, async (base) => {
        for (const p of ["/api/health", "/health"]) {
            const res = await fetch(base + p);
            assert.equal(res.status, 200);
            assert.deepEqual(await res.json(), { ok: true, cloudSave: false, hardware: true });
        }
    });
    await withServer({ ENABLE_CLOUD_SAVE: "true" }, async (base) => {
        const res = await fetch(`${base}/api/health`);
        assert.equal(res.status, 200);
        assert.deepEqual(await res.json(), { ok: true, cloudSave: true, hardware: true });
    });
});

test("compile rejects a path-traversal file name with 400", async () => {
    await withServer({}, async (base) => {
        const res = await post(`${base}/api/arduino/compile`, {
            fqbn: "arduino:avr:uno",
            files: [{ name: "../../evil.ino", content: "" }],
        });
        assert.equal(res.status, 400);
        assert.match((await res.json()).error, /Invalid file name/);
    });
});

test("upload and ports are not served in production", async () => {
    await withServer({ NODE_ENV: "production" }, async (base) => {
        const up = await post(`${base}/api/arduino/upload`, { fqbn: "arduino:avr:uno", files: [], port: "COM3" });
        assert.equal(up.status, 404);
        const ports = await fetch(`${base}/api/arduino/ports`);
        assert.equal(ports.status, 404);
        const health = await fetch(`${base}/api/health`);
        assert.equal((await health.json()).hardware, false);
    });
});

test("cloud save is off unless ENABLE_CLOUD_SAVE=true", async () => {
    await withServer({}, async (base) => {
        const res = await fetch(`${base}/api/circuits`);
        assert.equal(res.status, 404);
        assert.equal((await res.json()).error, "API route not found");
    });
});

test("learn health reports gemini state and /api/tutor returns 503 without key", async () => {
    const prev = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
        await withServer({}, async (base) => {
            const health = await fetch(`${base}/api/learn/health`);
            assert.equal(health.status, 200);
            const hJson = await health.json();
            assert.equal(hJson.ok, true);
            assert.equal(hJson.gemini.configured, false);

            const tutor = await post(`${base}/api/tutor`, { question: "Build blink circuit", lessonId: "sandbox" });
            assert.equal(tutor.status, 503);
            assert.equal((await tutor.json()).configured, false);
        });
    } finally {
        if (prev !== undefined) process.env.GEMINI_API_KEY = prev;
    }
});

test("Firebase config endpoint and 1h/24h Guest Login server enforcement", async () => {
    await withServer({
        SESSION_SECRET: "guest-test-secret",
        VITE_FIREBASE_API_KEY: "demo-key",
        VITE_FIREBASE_AUTH_DOMAIN: "demo.firebaseapp.com",
        VITE_FIREBASE_PROJECT_ID: "demo-proj",
        VITE_FIREBASE_APP_ID: "1:123:web:abc",
    }, async (base) => {
        const cfg = await fetch(`${base}/api/auth/firebase-config`).then((r) => r.json());
        assert.equal(cfg.configured, true);
        assert.equal(cfg.config.projectId, "demo-proj");

        // Start 1h guest session
        const start = await post(`${base}/api/auth/guest`, { deviceId: "dev-test-1" });
        assert.equal(start.status, 200);
        const startJson = await start.json();
        assert.equal(startJson.ok, true);
        assert.equal(startJson.active, true);

        // Status reflects active session
        const st = await fetch(`${base}/api/auth/guest?deviceId=dev-test-1`).then((r) => r.json());
        assert.equal(st.active, true);
        assert.ok(st.remainingMs > 0);
    });
});
