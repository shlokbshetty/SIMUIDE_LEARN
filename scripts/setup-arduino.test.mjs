import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REQUIRED_CORE, REQUIRED_LIBRARIES, buildSetupCommands } from './setup-arduino.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('REQUIRED_LIBRARIES includes every library needed by SimuIDE lessons and compiler', () => {
  for (const lib of [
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
  ]) {
    assert.ok(REQUIRED_LIBRARIES.includes(lib), `Missing required library: ${lib}`);
  }
  assert.equal(REQUIRED_CORE, 'arduino:avr');
});

test('Dockerfile and Dockerfile.dev install every required Arduino library', () => {
  for (const dockerfile of ['Dockerfile', 'Dockerfile.dev']) {
    const text = fs.readFileSync(path.join(ROOT, dockerfile), 'utf8');
    for (const lib of REQUIRED_LIBRARIES) {
      assert.ok(text.includes(lib), `${dockerfile} is missing library "${lib}"`);
    }
  }
});

test('buildSetupCommands produces safe array-based arduino-cli invocations', () => {
  const cmds = buildSetupCommands('/usr/local/bin/arduino-cli');
  assert.equal(cmds.length, 3);
  assert.deepEqual(cmds[0].args, ['core', 'update-index']);
  assert.deepEqual(cmds[1].args, ['core', 'install', 'arduino:avr']);
  assert.equal(cmds[2].args[0], 'lib');
  assert.equal(cmds[2].args[1], 'install');
  for (const lib of REQUIRED_LIBRARIES) {
    assert.ok(cmds[2].args.includes(lib), `lib install args missing "${lib}"`);
  }
  assert.ok(cmds.every((c) => c.bin === '/usr/local/bin/arduino-cli' && Array.isArray(c.args)));
});
