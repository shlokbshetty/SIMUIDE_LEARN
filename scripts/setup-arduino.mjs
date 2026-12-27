import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REQUIRED_CORE = 'arduino:avr';

export const REQUIRED_LIBRARIES = Object.freeze([
  'Servo',
  'LiquidCrystal',
  'LiquidCrystal I2C',
  'Keypad',
  'RTClib',
  'Adafruit GFX Library',
  'Adafruit NeoPixel',
  'Adafruit SSD1306',
  'Adafruit MPU6050',
  'DHT sensor library',
]);

/** Resolve local arduino-cli binary without shell interpolation. */
export function resolveCliBinary() {
  const configured = (process.env.ARDUINO_CLI_PATH || process.env.ARDUINO_CLI_BIN || '').replace(/^"(.*)"$/, '$1');
  if (configured && fs.existsSync(configured)) return configured;

  const candidates = process.platform === 'win32'
    ? [
      process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Arduino CLI', 'arduino-cli.exe'),
      process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Arduino CLI', 'arduino-cli.exe'),
      process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'Arduino CLI', 'arduino-cli.exe'),
    ].filter(Boolean)
    : ['/usr/local/bin/arduino-cli', '/usr/bin/arduino-cli'];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli';
}

/** Build ordered arduino-cli commands to install the AVR core and all required libraries. */
export function buildSetupCommands(cliBinary = resolveCliBinary()) {
  return [
    { bin: cliBinary, args: ['core', 'update-index'], label: 'Updating Arduino core index' },
    { bin: cliBinary, args: ['core', 'install', REQUIRED_CORE], label: `Installing core ${REQUIRED_CORE}` },
    { bin: cliBinary, args: ['lib', 'install', ...REQUIRED_LIBRARIES], label: `Installing ${REQUIRED_LIBRARIES.length} Arduino libraries` },
  ];
}

function main() {
  const commands = buildSetupCommands();
  for (const cmd of commands) {
    console.log(`→ ${cmd.label}...`);
    const res = spawnSync(cmd.bin, cmd.args, { stdio: 'inherit', shell: false });
    if (res.error) {
      console.error(`Failed to run ${cmd.bin}: ${res.error.message}`);
      console.error(
        process.platform === 'win32'
          ? 'Install Arduino CLI first: winget install ArduinoSA.CLI'
          : 'Install Arduino CLI first: https://arduino.github.io/arduino-cli/latest/installation/'
      );
      process.exit(1);
    }
    if (res.status !== 0) {
      process.exit(res.status ?? 1);
    }
  }
  console.log('✓ Arduino CLI toolchain and SimuIDE libraries are ready.');
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isEntrypoint) {
  main();
}
