const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../app");

async function withServer(env, fn) {
    const server = createApp({ env: { JWT_SECRET: "test-secret-key", ...env } }).listen(0);
    await new Promise((r) => server.once("listening", r));
    const base = `http://127.0.0.1:${server.address().port}`;
    try {
        await fn(base);
    } finally {
        await new Promise((r) => server.close(r));
    }
}

const jsonReq = (method, url, body, token) => fetch(url, {
    method,
    headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
});

const sampleProject = (name = "Blink") => ({
    format: "simuide-project",
    version: 1,
    name,
    parts: [{ id: "p1", type: "arduino-uno", label: "UNO1", x: 0, y: 0, rotation: 0, attrs: {} }],
    wires: [],
    files: [{ id: "f1", name: "sketch.ino", content: "void setup(){} void loop(){}" }],
});

test("auth register, duplicate check, login, /me, and invalid token rejection", async () => {
    await withServer({ ENABLE_CLOUD_SAVE: "true" }, async (base) => {
        const reg = await jsonReq("POST", `${base}/api/auth/register`, {
            username: "alice",
            email: "alice@example.com",
            password: "password123",
        });
        assert.equal(reg.status, 201);
        const regJson = await reg.json();
        assert.ok(regJson.token);
        assert.equal(regJson.user.username, "alice");
        assert.equal(regJson.user.passwordHash, undefined);

        const dup = await jsonReq("POST", `${base}/api/auth/register`, {
            username: "alice",
            email: "alice2@example.com",
            password: "password123",
        });
        assert.equal(dup.status, 409);

        const badLogin = await jsonReq("POST", `${base}/api/auth/login`, {
            identifier: "alice@example.com",
            password: "wrong",
        });
        assert.equal(badLogin.status, 401);

        const login = await jsonReq("POST", `${base}/api/auth/login`, {
            identifier: "alice",
            password: "password123",
        });
        assert.equal(login.status, 200);
        const { token } = await login.json();

        const me = await jsonReq("GET", `${base}/api/auth/me`, undefined, token);
        assert.equal(me.status, 200);
        assert.equal((await me.json()).user.email, "alice@example.com");

        const tampered = await jsonReq("GET", `${base}/api/auth/me`, undefined, `${token}x`);
        assert.equal(tampered.status, 401);
    });
});

test("circuits enforce owner isolation and support public read-only share links", async () => {
    await withServer({ ENABLE_CLOUD_SAVE: "true" }, async (base) => {
        const alice = await (await jsonReq("POST", `${base}/api/auth/register`, {
            username: "alice", email: "a@example.com", password: "password123",
        })).json();
        const bob = await (await jsonReq("POST", `${base}/api/auth/register`, {
            username: "bob", email: "b@example.com", password: "password123",
        })).json();

        // Unauthenticated CRUD rejected
        assert.equal((await jsonReq("GET", `${base}/api/circuits`)).status, 401);

        // Alice saves a circuit
        const saved = await (await jsonReq("POST", `${base}/api/circuits`, {
            projectName: "Alice Blink",
            project: sampleProject("Alice Blink"),
        }, alice.token)).json();
        assert.equal(saved.success, true);

        // Bob cannot list, read, share, overwrite, or delete Alice's circuit
        const bobList = await (await jsonReq("GET", `${base}/api/circuits`, undefined, bob.token)).json();
        assert.equal(bobList.circuits.length, 0);
        assert.equal((await jsonReq("GET", `${base}/api/circuits/${saved.id}`, undefined, bob.token)).status, 404);
        assert.equal((await jsonReq("POST", `${base}/api/circuits/${saved.id}/share`, {}, bob.token)).status, 404);
        assert.equal((await jsonReq("DELETE", `${base}/api/circuits/${saved.id}`, undefined, bob.token)).status, 404);
        assert.equal((await jsonReq("POST", `${base}/api/circuits`, {
            _id: saved.id, projectName: "Hacked", project: sampleProject("Hacked"),
        }, bob.token)).status, 404);

        // Alice enables public share link; anyone can read it read-only
        const share = await (await jsonReq("POST", `${base}/api/circuits/${saved.id}/share`, {}, alice.token)).json();
        assert.ok(share.shareId);

        const pub = await jsonReq("GET", `${base}/api/circuits/share/${share.shareId}`);
        assert.equal(pub.status, 200);
        const pubJson = await pub.json();
        assert.equal(pubJson.circuit.projectName, "Alice Blink");

        assert.equal((await jsonReq("GET", `${base}/api/circuits/share/does-not-exist`)).status, 404);

        // Alice deletes her circuit cleanly
        assert.equal((await jsonReq("DELETE", `${base}/api/circuits/${saved.id}`, undefined, alice.token)).status, 200);
    });
});

test("learn progress sync endpoints require auth and isolate users", async () => {
    await withServer({}, async (base) => {
        assert.equal((await jsonReq("GET", `${base}/api/learn/progress`)).status, 401);

        const alice = await (await jsonReq("POST", `${base}/api/auth/register`, {
            username: "alice", email: "a@example.com", password: "password123",
        })).json();
        const bob = await (await jsonReq("POST", `${base}/api/auth/register`, {
            username: "bob", email: "b@example.com", password: "password123",
        })).json();

        const putRes = await jsonReq("PUT", `${base}/api/learn/progress`, {
            completedLabs: ["m0-l1-breadboard", "m1-l1-blink-external-led", "m0-l1-breadboard"],
            lastLessonId: "m1-l2-traffic-light",
            stepDoneByLesson: { "m1-l1-blink-external-led": ["predict", "wire"] },
        }, alice.token);
        assert.equal(putRes.status, 200);

        const aliceProgress = (await (await jsonReq("GET", `${base}/api/learn/progress`, undefined, alice.token)).json()).progress;
        assert.deepEqual(aliceProgress.completedLabs, ["m0-l1-breadboard", "m1-l1-blink-external-led"]);
        assert.equal(aliceProgress.lastLessonId, "m1-l2-traffic-light");

        const bobProgress = (await (await jsonReq("GET", `${base}/api/learn/progress`, undefined, bob.token)).json()).progress;
        assert.deepEqual(bobProgress.completedLabs, []);
    });
});
