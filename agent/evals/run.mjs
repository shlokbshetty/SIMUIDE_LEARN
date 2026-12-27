/**
 * Try the tutor on every golden case: ask, build with arduino-cli, simulate, grade.
 *
 *   npm run eval:tutor                         ask Gemini (needs GEMINI_API_KEY, uses quota)
 *   npm run eval:tutor -- --replay             use the reference replies, no AI
 *   npm run eval:tutor -- --only build-lcd     one case, or several separated by commas
 *   npm run eval:tutor -- --json report.json   save the full results
 *
 * Exits with 1 if any case fails.
 */
import { existsSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createServer } from "vite";
import { geminiConfigured, geminiModel } from "../server/gemini.mjs";
import { requestTutor } from "../server/tutor.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { values: args } = parseArgs({ options: { replay: { type: "boolean" }, only: { type: "string" }, json: { type: "string" } } });

for (const file of [".env", "server/.env"]) {
  const full = path.join(root, file);
  if (existsSync(full)) process.loadEnvFile(full);
}
if (!args.replay && !geminiConfigured()) {
  console.error("GEMINI_API_KEY is not set, so there is no AI to test. Add it to .env, or run with --replay to check the golden cases themselves.");
  process.exit(1);
}

const { compileSketch } = createRequire(import.meta.url)("../../server/services/arduinoCli.js");
// Vite runs the simulator's TypeScript in Node, as the tests do.
const vite = await createServer({ root, configFile: path.join(root, "vite.config.ts"), server: { middlewareMode: true }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] } });
let failed = 0;
try {
  const { CASES } = await vite.ssrLoadModule("/agent/evals/cases.ts");
  const { runCase, replay } = await vite.ssrLoadModule("/agent/evals/harness.ts");
  const { parseCompileErrors } = await vite.ssrLoadModule("/agent/toolkit/build.ts");

  const wanted = args.only?.split(",");
  const cases = CASES.filter((c) => !wanted || wanted.includes(c.id));
  if (cases.length === 0) throw new Error(`No case is called ${args.only}. There are: ${CASES.map((c) => c.id).join(", ")}`);

  const build = async (code) => {
    const res = await compileSketch([{ name: "sketch.ino", content: code }], "arduino:avr:uno");
    if (res.success) return { ok: true, hex: res.hex, errors: [] };
    const errors = parseCompileErrors(res.error ?? "", ["sketch.ino"]);
    return { ok: false, hex: null, errors, ...(errors.length ? {} : { unavailable: String(res.error).trim().split("\n").pop() }) };
  };
  const ask = (body, options) => requestTutor(body, { signal: options?.signal });

  console.log(`${cases.length} cases, ${args.replay ? "reference replies" : geminiModel()}\n`);
  const results = [];
  const queue = [...cases];
  const worker = async () => {
    for (let c = queue.shift(); c; c = queue.shift()) {
      const r = await runCase(c, { ask: args.replay ? replay(c.reference) : ask, build }).catch((err) => ({
        id: c.id, passed: false, failures: [err.message], requests: 0, repairs: 0, ms: 0, text: "",
      }));
      results.push(r);
      const notes = r.repairs ? `, ${r.repairs} repair${r.repairs === 1 ? "" : "s"}` : "";
      console.log(`${r.passed ? "✓" : "✗"} ${r.id} (${(r.ms / 1000).toFixed(1)} s${notes})${r.failures.map((f) => `\n    ${f}`).join("")}`);
    }
  };
  await Promise.all([worker(), worker()]);

  failed = results.filter((r) => !r.passed).length;
  console.log(`\n${results.length - failed} of ${results.length} passed`);
  if (args.json) writeFileSync(args.json, JSON.stringify({ model: args.replay ? "reference" : geminiModel(), at: new Date().toISOString(), results }, null, 2));
} finally {
  await vite.close();
}
process.exit(failed > 0 ? 1 : 0);
