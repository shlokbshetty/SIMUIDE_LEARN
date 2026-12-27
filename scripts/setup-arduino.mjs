#!/usr/bin/env node
/**
 * Idempotent local Arduino toolchain setup for SimuIDE & SimuIDE Learn.
 * Installs `arduino:avr` core and all allowlisted Arduino libraries.
 * Pass `--check` to verify without modifying, or `--with-esp32` to also install `esp32:esp32`.
 */
import { spawnSync } from "node:child_process";
import { resolveArduinoCliBinary, getInstallInstructions } from "../server/services/compiler-server.mjs";

const REQUIRED_LIBS = [
  "Servo",
  "DHT sensor library",
  "LiquidCrystal I2C",
  "Adafruit GFX Library",
  "Adafruit SSD1306",
  "Keypad",
  "PubSubClient",
  "RTClib",
  "Adafruit MPU6050",
];

const args = new Set(process.argv.slice(2));
const checkOnly = args.has("--check");
const withEsp32 = args.has("--with-esp32") || process.env.SETUP_ESP32 === "1";

const cli = resolveArduinoCliBinary();

function run(cmdArgs) {
  return spawnSync(cli, cmdArgs, { encoding: "utf8", shell: false });
}

const ver = run(["version"]);
if (ver.status !== 0) {
  console.error(`[setup:arduino] arduino-cli not found (${cli}).`);
  console.error(`Install it first: ${getInstallInstructions("arduino-cli")}`);
  process.exit(1);
}
console.log(`[setup:arduino] Found ${ver.stdout.trim()}`);

const coreList = run(["core", "list"]);
const installedCores = coreList.stdout || "";
const hasAvr = /arduino:avr/i.test(installedCores);
const hasEsp32 = /esp32:esp32/i.test(installedCores);

if (!hasAvr) {
  if (checkOnly) {
    console.log("[setup:arduino] Missing core: arduino:avr");
  } else {
    console.log("[setup:arduino] Installing arduino:avr core...");
    run(["core", "update-index"]);
    const inst = run(["core", "install", "arduino:avr"]);
    if (inst.status !== 0) {
      console.error(inst.stderr || inst.stdout);
      process.exit(1);
    }
  }
} else {
  console.log("[setup:arduino] Core arduino:avr already installed.");
}

if (withEsp32 && !hasEsp32) {
  if (checkOnly) {
    console.log("[setup:arduino] Missing core: esp32:esp32");
  } else {
    console.log("[setup:arduino] Installing esp32:esp32 core...");
    run([
      "config", "add", "board_manager.additional_urls",
      "https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json",
    ]);
    run(["core", "update-index"]);
    const inst = run(["core", "install", "esp32:esp32"]);
    if (inst.status !== 0) {
      console.error(inst.stderr || inst.stdout);
      process.exit(1);
    }
  }
}

const libList = run(["lib", "list"]);
const installedLibs = libList.stdout || "";
for (const lib of REQUIRED_LIBS) {
  const present = installedLibs.toLowerCase().includes(lib.toLowerCase());
  if (present) {
    console.log(`[setup:arduino] Library already installed: ${lib}`);
    continue;
  }
  if (checkOnly) {
    console.log(`[setup:arduino] Missing library: ${lib}`);
    continue;
  }
  console.log(`[setup:arduino] Installing library: ${lib}...`);
  const res = run(["lib", "install", lib]);
  if (res.status !== 0) {
    console.error(`[setup:arduino] Failed to install ${lib}: ${res.stderr || res.stdout}`);
    process.exit(1);
  }
}

console.log("[setup:arduino] Done.");
