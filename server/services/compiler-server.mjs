import http from "node:http";
import { sendSpeech, speechEnabled } from "../../agent/server/speech.mjs";
import { sendTutor } from "../../agent/server/tutor.mjs";
import { geminiConfigured, geminiModel } from "../../agent/server/gemini.mjs";
import { llmConfigured, llmModel, llmProvider } from "../../agent/server/tutor.mjs";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const DEFAULT_HOST = "127.0.0.1";
export const DEFAULT_PORT = 4173;
export const MAX_SOURCE_BYTES = 64 * 1024;
export const COMPILE_TIMEOUT_MS = 110_000;

export const ALLOWED_LIBRARIES = Object.freeze([
  "Arduino.h",
  "avr/io.h",
  "avr/interrupt.h",
  "avr/pgmspace.h",
  "util/delay.h",
  "stdint.h",
  "stdbool.h",
  "math.h",
  "Servo.h",
  "DHT.h",
  "Wire.h",
  "LiquidCrystal_I2C.h",
  "Adafruit_GFX.h",
  "Adafruit_SSD1306.h",
  "Keypad.h",
  "SPI.h",
  "SD.h",
  "WiFi.h",
  "WebServer.h",
  "PubSubClient.h",
  "esp_camera.h"
]);

export const SUPPORTED_FQBNS = Object.freeze([
  "arduino:avr:uno",
  "arduino:avr:nano",
  "arduino:avr:mega",
  "esp32:esp32:esp32"
]);

const SUPPORTED_FQBN_SET = new Set(SUPPORTED_FQBNS);

const ALLOWED_HEADER_SET = new Set(ALLOWED_LIBRARIES);

const HEADER_TO_LIB_INSTALL = {
  "Servo.h": "Servo",
  "DHT.h": "DHT sensor library",
  "LiquidCrystal_I2C.h": "LiquidCrystal I2C",
  "Adafruit_GFX.h": "Adafruit GFX Library",
  "Adafruit_SSD1306.h": "Adafruit SSD1306",
  "Keypad.h": "Keypad",
  "PubSubClient.h": "PubSubClient"
};

const AGENT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../agent");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8"
};

/**
 * Resolve local arduino-cli binary cleanly without invoking any shell.
 */
export function resolveArduinoCliBinary() {
  const configured = (process.env.ARDUINO_CLI_PATH || process.env.ARDUINO_CLI_BIN || "").replace(/^"(.*)"$/, "$1");
  if (configured && fs.existsSync(configured)) return configured;

  const candidates = process.platform === "win32"
    ? [
      process.env.ProgramFiles && path.join(process.env.ProgramFiles, "Arduino CLI", "arduino-cli.exe"),
      process.env["ProgramFiles(x86)"] && path.join(process.env["ProgramFiles(x86)"], "Arduino CLI", "arduino-cli.exe"),
      process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Programs", "Arduino CLI", "arduino-cli.exe")
    ].filter(Boolean)
    : ["/usr/local/bin/arduino-cli", "/usr/bin/arduino-cli"];

  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return process.platform === "win32" ? "arduino-cli.exe" : "arduino-cli";
}

export function getInstallInstructions(missing = "arduino-cli", header = "", fqbn = "arduino:avr:uno") {
  const isEsp32 = String(fqbn).startsWith("esp32:");
  if (missing === "arduino-cli") {
    return process.platform === "win32"
      ? "winget install ArduinoSA.CLI && arduino-cli core install arduino:avr"
      : "Install arduino-cli, then run: arduino-cli core install arduino:avr";
  }
  if (missing === "core") {
    if (isEsp32) {
      return "arduino-cli config add board_manager.additional_urls https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json && arduino-cli core update-index && arduino-cli core install esp32:esp32";
    }
    return "arduino-cli core update-index && arduino-cli core install arduino:avr";
  }
  if (missing === "library" && HEADER_TO_LIB_INSTALL[header]) {
    return `arduino-cli lib install "${HEADER_TO_LIB_INSTALL[header]}"`;
  }
  return isEsp32 ? "arduino-cli core install esp32:esp32" : "arduino-cli core install arduino:avr";
}

/**
 * Validate student C/C++ source before writing or invoking arduino-cli.
 * Blocks oversized sketches, #include path traversal, absolute paths, and non-allowlisted headers.
 */
export function validateSourceSecurity(source) {
  if (typeof source !== "string" || !source.trim()) {
    return {
      ok: false,
      diagnostics: [{ line: 1, column: 1, message: "Source code cannot be empty.", plainExplanation: "Write setup() and loop() code before compiling." }]
    };
  }
  const byteLen = Buffer.byteLength(source, "utf8");
  if (byteLen > MAX_SOURCE_BYTES) {
    return {
      ok: false,
      diagnostics: [{ line: 1, column: 1, message: `Source exceeds ${MAX_SOURCE_BYTES} byte limit (${byteLen} bytes).`, plainExplanation: "Reduce sketch size below 64 KB." }]
    };
  }

  const lines = source.split(/\r?\n/);
  const diagnostics = [];
  for (let i = 0; i < lines.length; i++) {
    const match = /^\s*#\s*include\s*([<"])([^>"]+)[>"]/i.exec(lines[i]);
    if (!match) continue;
    const header = match[2].trim();
    if (
      header.startsWith("/") ||
      header.startsWith("\\") ||
      /^[A-Za-z]:/.test(header) ||
      header.includes("/..") ||
      header.includes("\\..") ||
      header === ".." ||
      header.startsWith("../") ||
      header.startsWith("..\\")
    ) {
      diagnostics.push({
        line: i + 1,
        column: 1,
        message: `Blocked unsafe #include path "${header}".`,
        plainExplanation: "Do not include absolute filesystem paths or parent directory segments (..)."
      });
      continue;
    }
    if (!ALLOWED_HEADER_SET.has(header)) {
      diagnostics.push({
        line: i + 1,
        column: 1,
        message: `Library header "${header}" is not in the SimuIDE allow-list.`,
        plainExplanation: `Allowed headers: ${ALLOWED_LIBRARIES.join(", ")}.`
      });
    }
  }

  return diagnostics.length > 0 ? { ok: false, diagnostics } : { ok: true, diagnostics: [] };
}

export function explainCompilerDiagnostic(rawMessage) {
  const m = String(rawMessage || "");
  if (m.includes("expected ';'") || m.includes("expected ',' or ';'")) {
    return "Missing a semicolon (;) — usually at the end of this line or the previous line.";
  }
  if (m.includes("was not declared in this scope")) {
    return "Name is misspelled, missing its variable type, or missing an #include header.";
  }
  if (m.includes("too few arguments to function")) {
    return "Missing an argument inside function parentheses, e.g. pinMode(pin, OUTPUT).";
  }
  if (m.includes("too many arguments to function")) {
    return "Extra argument inside function parentheses; check the comma count.";
  }
  if (m.includes("expected declaration before '}'")) {
    return "Extra closing curly brace } or missing opening { above this line.";
  }
  if (m.includes("at end of input")) {
    return "A curly brace { or parenthesis ( was opened and never closed.";
  }
  if (m.includes("No such file or directory")) {
    return "That header library is not installed for arduino-cli yet.";
  }
  return "Check syntax, variable names, and matching semicolons/braces near this line.";
}

export function parseCompilerDiagnostics(output) {
  const lines = String(output || "").split(/\r?\n/);
  const diagnostics = [];
  const seen = new Set();

  for (const line of lines) {
    const match = /(?:sketch\.ino|main\.c|sketch\.S):(\d+):(?:(\d+):)?\s*(?:fatal\s+)?(error|warning):\s*(.+)$/i.exec(line);
    if (!match) continue;
    const ln = Number(match[1]) || 1;
    const col = Number(match[2]) || 1;
    const severity = match[3].toLowerCase();
    const msg = match[4].trim();
    if (severity === "warning" && diagnostics.some((d) => d.line === ln)) continue;
    const key = `${ln}:${col}:${msg}`;
    if (seen.has(key)) continue;
    seen.add(key);
    diagnostics.push({
      line: ln,
      column: col,
      message: msg,
      plainExplanation: explainCompilerDiagnostic(msg)
    });
  }

  return diagnostics;
}

let compileMutex = Promise.resolve();
/**
 * Compile Uno sketch via arduino-cli in an isolated temp folder with zero shell interpolation.
 */
export function compileUnoSketch({ source, fqbn = "arduino:avr:uno", timeoutMs = COMPILE_TIMEOUT_MS, cliBinary = resolveArduinoCliBinary() } = {}) {
  if (!SUPPORTED_FQBN_SET.has(fqbn)) {
    return Promise.resolve({
      ok: false,
      hex: null,
      diagnostics: [{ line: 1, column: 1, message: `Unsupported compiler target "${fqbn}". Supported targets: ${SUPPORTED_FQBNS.join(", ")}.`, plainExplanation: "Select an Arduino AVR or ESP32 board target to compile." }],
      rawOutput: ""
    });
  }

  const isEsp32 = fqbn.startsWith("esp32:");
  const sec = validateSourceSecurity(source);
  if (!sec.ok) {
    return Promise.resolve({ ok: false, hex: null, diagnostics: sec.diagnostics, rawOutput: "" });
  }

  const runCompile = () => new Promise((resolve) => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "simuide-compile-"));
    const sketchDir = path.join(tmpRoot, "sketch");
    const outDir = path.join(tmpRoot, "out");
    const buildDir = path.join(tmpRoot, "build");
    fs.mkdirSync(sketchDir, { recursive: true });
    fs.mkdirSync(outDir, { recursive: true });
    fs.mkdirSync(buildDir, { recursive: true });
    fs.writeFileSync(path.join(sketchDir, "sketch.ino"), source, "utf8");

    const cleanup = () => {
      try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch { }
    };

    const proc = spawn(
      cliBinary,
      ["compile", "--fqbn", fqbn, "--build-path", buildDir, "--output-dir", outDir, sketchDir],
      { shell: false, env: { ...process.env } }
    );

    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill("SIGKILL");
    }, timeoutMs);

    proc.stdout.on("data", (d) => { stdout += d.toString("utf8"); });
    proc.stderr.on("data", (d) => { stderr += d.toString("utf8"); });

    proc.on("error", (err) => {
      clearTimeout(timer);
      cleanup();
      const isMissing = err.code === "ENOENT";
      const installCmd = getInstallInstructions("arduino-cli", "", fqbn);
      resolve({
        ok: false,
        hex: null,
        missingTool: isMissing ? "arduino-cli" : "spawn-error",
        installCommand: isMissing ? installCmd : undefined,
        diagnostics: [{
          line: 1,
          column: 1,
          message: isMissing ? `arduino-cli not found (${cliBinary}).` : err.message,
          plainExplanation: isMissing ? `Install Arduino CLI locally: ${installCmd}` : err.message
        }],
        rawOutput: err.message
      });
    });

    proc.on("close", (code) => {
      clearTimeout(timer);
      const rawOutput = [stderr, stdout].filter(Boolean).join("\n");
      if (timedOut) {
        cleanup();
        resolve({
          ok: false,
          hex: null,
          diagnostics: [{ line: 1, column: 1, message: `Compilation timed out after ${timeoutMs} ms.`, plainExplanation: "Simplify includes or retry compilation." }],
          rawOutput
        });
        return;
      }

      if (code !== 0) {
        let missingTool;
        let installCommand;
        if (/Platform .* not found|unknown fqbn/i.test(rawOutput)) {
          missingTool = "core";
          installCommand = getInstallInstructions("core", "", fqbn);
        } else {
          const libMatch = /No such file or directory.*?([A-Za-z0-9_/.]+\.h)/is.exec(rawOutput)
            || /([A-Za-z0-9_]+\.h): No such file or directory/i.exec(rawOutput);
          if (libMatch) {
            missingTool = "library";
            installCommand = getInstallInstructions("library", libMatch[1], fqbn);
          }
        }
        const diags = parseCompilerDiagnostics(rawOutput);
        if (diags.length === 0) {
          diags.push({
            line: 1,
            column: 1,
            message: rawOutput.split(/\r?\n/).find(Boolean) || "Compilation failed.",
            plainExplanation: installCommand ? `Missing toolchain dependency. Run: ${installCommand}` : "Review compiler output below."
          });
        }
        cleanup();
        resolve({ ok: false, hex: null, missingTool, installCommand, diagnostics: diags, rawOutput });
        return;
      }

      let hex = null;
      let binCompiled = false;
      try {
        const files = fs.readdirSync(outDir);
        const hexFile = files.find((f) => f.endsWith(".with_bootloader.hex")) || files.find((f) => f.endsWith(".hex"));
        if (hexFile) hex = fs.readFileSync(path.join(outDir, hexFile), "utf8");
        binCompiled = files.some((f) => f.endsWith(".bin") || f.endsWith(".elf"));
      } catch { }
      cleanup();

      if (!isEsp32 && !hex) {
        resolve({
          ok: false,
          hex: null,
          diagnostics: [{ line: 1, column: 1, message: "Compiler exited 0 but produced no .hex output.", plainExplanation: "Ensure arduino:avr core is installed completely." }],
          rawOutput
        });
        return;
      }

      if (isEsp32 && !binCompiled && !hex) {
        resolve({
          ok: false,
          hex: null,
          diagnostics: [{ line: 1, column: 1, message: "Compiler exited 0 but produced no ESP32 .bin/.elf output.", plainExplanation: "Ensure esp32:esp32 core is installed completely." }],
          rawOutput
        });
        return;
      }

      resolve({ ok: true, hex, binCompiled, fqbn, diagnostics: [], rawOutput });
    });
  });

  const next = compileMutex.then(runCompile, runCompile);
  compileMutex = next.catch(() => {});
  return next;
}

export const compileSketch = compileUnoSketch;

function readJsonBody(req, limitBytes = MAX_SOURCE_BYTES + 4096) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(Object.assign(new Error("Request body too large."), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(Object.assign(new Error("Invalid JSON body."), { statusCode: 400 }));
      }
    });
    req.on("error", reject);
  });
}

export function getCompilerHealthPayload() {
  const cli = resolveArduinoCliBinary();
  let cliOk = false;
  let coreOk = false;
  let esp32CoreOk = false;
  try {
    const v = spawnSync(cli, ["version"], { encoding: "utf8", shell: false, timeout: 2500 });
    cliOk = v.status === 0;
    if (cliOk) {
      const c = spawnSync(cli, ["core", "list"], { encoding: "utf8", shell: false, timeout: 3000 });
      const out = c.stdout || "";
      coreOk = c.status === 0 && /arduino:avr/i.test(out);
      esp32CoreOk = c.status === 0 && /esp32:esp32/i.test(out);
    }
  } catch { }
  return {
    ok: true,
    arduinoCli: cliOk,
    avrCore: coreOk,
    esp32Core: esp32CoreOk,
    gemini: {
      configured: llmConfigured(),
      provider: llmProvider(),
      model: llmConfigured() ? llmModel() : geminiModel(),
      speech: speechEnabled(),
    },
    installCommand: !cliOk ? getInstallInstructions("arduino-cli") : (!coreOk ? getInstallInstructions("core") : null),
    esp32InstallCommand: !cliOk ? getInstallInstructions("arduino-cli") : (!esp32CoreOk ? getInstallInstructions("core", "", "esp32:esp32:esp32") : null)
  };
}

export function createCompilerAppServer({
  rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public"),
  compileFn = compileUnoSketch
} = {}) {
  return http.createServer(async (req, res) => {
    const urlPath = (req.url || "/").split("?")[0];

    res.setHeader("Access-Control-Allow-Origin", "http://127.0.0.1");
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (req.method === "GET" && (urlPath === "/api/health" || urlPath === "/api/learn/health")) {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(getCompilerHealthPayload()));
      return;
    }

    if (req.method === "POST" && urlPath === "/api/tutor/speech") {
      try {
        await sendSpeech(res, await readJsonBody(req, 4096));
      } catch {
        if (!res.headersSent) res.writeHead(400);
        res.end();
      }
      return;
    }

    if (req.method === "POST" && urlPath === "/api/tutor") {
      try {
        await sendTutor(req, res, await readJsonBody(req));
      } catch (err) {
        if (res.headersSent) { res.end(); return; }
        res.writeHead(err.statusCode || 500, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false, reason: err.message }));
      }
      return;
    }

    if (req.method === "POST" && urlPath === "/api/compile") {
      try {
        const body = await readJsonBody(req);
        const result = await compileFn({
          source: body.source ?? "",
          fqbn: body.fqbn || "arduino:avr:uno"
        });
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(result));
      } catch (err) {
        const status = err.statusCode || 400;
        res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({
          ok: false,
          hex: null,
          diagnostics: [{ line: 1, column: 1, message: err.message, plainExplanation: err.message }]
        }));
      }
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405);
      res.end();
      return;
    }

    let relPath = urlPath === "/" ? "index.html" : decodeURIComponent(urlPath);
    if (relPath.startsWith("/")) relPath = relPath.slice(1);
    // The browser half of the tutor lives in agent/, not public/.
    const agentPart = /^agent\/(core|learn)\//.exec(relPath);
    const baseDir = agentPart ? path.join(AGENT_DIR, agentPart[1]) : rootDir;
    const fullPath = path.resolve(baseDir, agentPart ? relPath.slice(agentPart[0].length) : relPath);
    const relative = path.relative(baseDir, fullPath);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      res.writeHead(403, { "Content-Type": "text/plain" });
      res.end("Forbidden");
      return;
    }

    fs.stat(fullPath, (err, st) => {
      if (err || !st.isFile()) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Not found");
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      if (req.method === "HEAD") { res.end(); return; }
      fs.createReadStream(fullPath).pipe(res);
    });
  });
}

export function startServer({ host = DEFAULT_HOST, port = DEFAULT_PORT } = {}) {
  if (host !== "127.0.0.1") {
    throw new Error("Compiler server must bind strictly to 127.0.0.1.");
  }
  const server = createCompilerAppServer();
  return new Promise((resolve) => {
    server.listen(port, host, () => {
      const addr = server.address();
      console.log(`SimuIDE compiler & lab server listening on http://${host}:${addr.port}/`);
      resolve(server);
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || DEFAULT_PORT);
  startServer({ host: DEFAULT_HOST, port });
}
