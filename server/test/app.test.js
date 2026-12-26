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

test("GET /api/health and /health return ok", async () => {
    await withServer({}, async (base) => {
        for (const p of ["/api/health", "/health"]) {
            const res = await fetch(base + p);
            assert.equal(res.status, 200);
            assert.deepEqual(await res.json(), { ok: true });
        }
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
    });
});

test("cloud save is off unless ENABLE_CLOUD_SAVE=true", async () => {
    await withServer({}, async (base) => {
        const res = await fetch(`${base}/api/circuits`);
        assert.equal(res.status, 404);
        assert.equal((await res.json()).error, "API route not found");
    });
});
