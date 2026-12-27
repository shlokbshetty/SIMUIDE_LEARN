const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { COMMAND_TIMEOUT_MS } = require("../services/arduinoCli");

const ROOT = path.resolve(__dirname, "../..");
const REQUIRED_ENV_VARS = [
    "GEMINI_API_KEY",
    "GEMINI_MODEL",
    "ENABLE_CLOUD_SAVE",
    "MONGODB_URI",
];
const RENDER_SECRET_VARS = [
    "JWT_SECRET",
    "GPT_API_KEY",
    "GEMINI_API_KEY",
    "VITE_FIREBASE_API_KEY",
    "VITE_FIREBASE_AUTH_DOMAIN",
    "VITE_FIREBASE_PROJECT_ID",
    "VITE_FIREBASE_STORAGE_BUCKET",
    "VITE_FIREBASE_MESSAGING_SENDER_ID",
    "VITE_FIREBASE_APP_ID",
];

test("docker-compose.yml forwards Gemini AI and Cloud Save env vars with safe defaults", () => {
    const compose = fs.readFileSync(path.join(ROOT, "docker-compose.yml"), "utf8");
    for (const key of REQUIRED_ENV_VARS) {
        assert.match(
            compose,
            new RegExp(`${key}:\\s*\\$\\{${key}:-[^}]*\\}`),
            `docker-compose.yml must forward ${key} with a default fallback`
        );
    }
});

test(".env.example documents every forwarded Docker env var", () => {
    const example = fs.readFileSync(path.join(ROOT, ".env.example"), "utf8");
    for (const key of REQUIRED_ENV_VARS) {
        assert.match(
            example,
            new RegExp(`^${key}=`, "m"),
            `.env.example must define ${key}`
        );
    }
});

test("compiler timeouts are set to 110_000 ms for hosted builds", async () => {
    assert.equal(COMMAND_TIMEOUT_MS, 110_000);
    const mod = await import(pathToFileURL(path.join(ROOT, "server/services/compiler-server.mjs")).href);
    assert.equal(mod.COMPILE_TIMEOUT_MS, 110_000);
});

test("render.yaml defines a free Docker web service with /api/health and dashboard-only secrets", () => {
    const render = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
    assert.match(render, /^\s*-\s*type:\s*web\b/m);
    assert.match(render, /^\s*runtime:\s*docker\b/m);
    assert.match(render, /^\s*plan:\s*free\b/m);
    assert.match(render, /^\s*healthCheckPath:\s*\/api\/health\b/m);
    for (const key of RENDER_SECRET_VARS) {
        assert.match(
            render,
            new RegExp(`- key:\\s*${key}\\s*\\r?\\n\\s*sync:\\s*false`),
            `render.yaml must declare ${key} with sync: false`
        );
    }
});

test("vercel.json configures Vite build output and /api + /sandbox rewrites", () => {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
    assert.equal(cfg.framework, "vite");
    assert.equal(
        cfg.buildCommand,
        "npm run build && cp dist/index.html dist/sandbox.html && cp dist/learn.html dist/index.html"
    );
    assert.equal(cfg.outputDirectory, "dist");
    assert.ok(Array.isArray(cfg.rewrites));
    assert.ok(cfg.rewrites.some((r) => r.source === "/api/:path*" && /^https:\/\/.+\/api\/:path\*$/.test(r.destination)));
    assert.ok(cfg.rewrites.some((r) => r.source === "/sandbox" && r.destination === "/sandbox.html"));
    assert.ok(cfg.rewrites.some((r) => r.source === "/sandbox/:path*" && r.destination === "/sandbox.html"));
});

test("Dockerfile installs edge-tts and configures PYTHON for hosted Aria Neural voice", () => {
    const dockerfile = fs.readFileSync(path.join(ROOT, "Dockerfile"), "utf8");
    assert.match(dockerfile, /python3 -m venv \/opt\/tts-venv/);
    assert.match(dockerfile, /\/opt\/tts-venv\/bin\/pip install --no-cache-dir edge-tts/);
    assert.match(dockerfile, /^ENV PYTHON=\/opt\/tts-venv\/bin\/python\b/m);
});
