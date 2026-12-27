const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../..");
const REQUIRED_ENV_VARS = [
    "GEMINI_API_KEY",
    "GEMINI_MODEL",
    "ENABLE_CLOUD_SAVE",
    "MONGODB_URI",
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
