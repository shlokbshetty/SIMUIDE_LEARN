/**
 * Parts with timing or a protocol, driven by sketches that use the libraries
 * people use for them (src/sim/__fixtures__; sources are next to each .hex).
 */
import { describe, expect, it, vi } from 'vitest';
import type { Part, Wire } from '../project/types';
import { OLED_WIDTH } from './devices';
import { FRAME_CYCLES, SimEngine, type SimView } from './engine';
import { keypadChannel, SEVEN_SEGMENTS } from './parts';
import { part, wire } from './testCircuits';
import lcdHex from './__fixtures__/lcd_hello.hex?raw';
import neopixelHex from './__fixtures__/neopixel_chain.hex?raw';
import dhtHex from './__fixtures__/dht_read.hex?raw';
import ultrasonicHex from './__fixtures__/ultrasonic.hex?raw';
import keypadHex from './__fixtures__/keypad_echo.hex?raw';
import oledHex from './__fixtures__/oled_draw.hex?raw';
import i2cHex from './__fixtures__/i2c_sensors.hex?raw';
import knobsHex from './__fixtures__/knobs.hex?raw';

// Some of these simulate several seconds, which can take as long on a slow machine.
vi.setConfig({ testTimeout: 30_000 });

function start(parts: Part[], wires: Wire[], hex: string) {
  const engine = new SimEngine(parts, wires, hex);
  const out = { engine, serial: '', run: (seconds: number): SimView => {
    let view!: SimView;
    for (let i = 0; i < Math.round(seconds * 60); i++) view = engine.step(FRAME_CYCLES);
    return view;
  } };
  engine.onSerial = (c) => { out.serial += c; };
  return out;
}
const uno = part('arduino-uno');
const power = (p: Part, vcc = 'VCC', gnd = 'GND') => [wire(uno, '5V', p, vcc), wire(uno, 'GND.1', p, gnd)];
const connect = (p: Part, pins: Record<string, string>) => Object.entries(pins).map(([pin, unoPin]) => wire(p, pin, uno, unoPin));
const LCD_WIRES = { RS: '12', E: '11', D4: '5', D5: '4', D6: '3', D7: '2', RW: 'GND.2' };

describe('character LCD', () => {
  it('shows text and custom characters from LiquidCrystal', () => {
    const lcd = part('lcd-16x2');
    const { run } = start([uno, lcd], [...power(lcd, 'VDD', 'VSS'), ...connect(lcd, LCD_WIRES)], lcdHex);
    const { characters, custom } = run(0.3).lcds[lcd.id];
    const row = (n: number) => String.fromCharCode(...characters.slice(n * 16, (n + 1) * 16));
    expect(row(0)).toBe('Hello, world!   ');
    expect(row(1)).toBe('   \x01ok          ');
    expect(custom.slice(8, 16)).toEqual([0, 10, 31, 31, 14, 4, 0, 16]);
  });

  it('stays blank and says why without power', () => {
    const lcd = part('lcd-16x2');
    const { run, engine } = start([uno, lcd], connect(lcd, LCD_WIRES), lcdHex);
    expect(run(0.3).lcds[lcd.id]).toBeUndefined();
    expect(engine.diagnostics.map((d) => d.key)).toContain(`unpowered-${lcd.id}`);
  });
});

describe('NeoPixels', () => {
  it('sets colours along a chain, each pixel passing on what is not its own', () => {
    const one = part('neopixel'), matrix = part('neopixel-matrix');
    const { run } = start([uno, one, matrix], [
      ...power(one, 'VDD', 'VSS'), ...power(matrix), ...connect(one, { DIN: '6' }), wire(one, 'DOUT', matrix, 'DIN'),
    ], neopixelHex);
    const { pixels } = run(0.2);
    expect(pixels[one.id]).toEqual([0xff0000]);
    expect(pixels[matrix.id][0]).toBe(0x008000);
    expect(pixels[matrix.id][63]).toBe(0x010203);
    expect(pixels[matrix.id].filter((c) => c !== 0)).toHaveLength(2);
  });
});

describe('pulse sensors', () => {
  it('gives the DHT library the temperature and humidity, below zero too', () => {
    for (const [temperature, humidity] of [['24', '50'], ['-10.5', '33.5']]) {
      const dht = part('dht22', { temperature, humidity });
      const sim = start([uno, dht], [...power(dht), ...connect(dht, { SDA: '7' })], dhtHex);
      sim.run(0.8);
      expect(sim.serial.trim()).toBe(`${Number(humidity).toFixed(1)} ${Number(temperature).toFixed(1)}`);
    }
  });

  it('keeps a DHT22 reading intact while its values are being changed', () => {
    const dht = part('dht22', { temperature: '24', humidity: '50' });
    const wires = [...power(dht), ...connect(dht, { SDA: '7' })];
    const sim = start([uno, dht], wires, dhtHex);
    // Like dragging a slider: a new value on every frame, ending at 30.
    for (let i = 47; i >= 0; i--) {
      sim.engine.setCircuit([uno, { ...dht, attrs: { temperature: String(30 + Math.max(0, i - 6)), humidity: '50' } }], wires);
      sim.run(1 / 60);
    }
    expect(sim.serial.trim()).toMatch(/^50\.0 \d+\.0$/);
    expect(sim.serial.trim()).not.toBe('50.0 24.0');
  });

  it('keeps a DHT22 reading intact while a wire is being recoloured', () => {
    const dht = part('dht22', { temperature: '24', humidity: '50' });
    const wires = [...power(dht), ...connect(dht, { SDA: '7' })];
    const sim = start([uno, dht], wires, dhtHex);
    for (let i = 0; i < 48; i++) {
      sim.engine.setCircuit([uno, dht], wires.map((w) => ({ ...w, color: String(i), bends: [{ x: i, y: 0 }] })));
      sim.run(1 / 60);
    }
    expect(sim.serial.trim()).toBe('50.0 24.0');
  });

  it('times an echo to the distance, and follows changes', () => {
    const sonar = part('hcsr04', { distance: '20' });
    const wires = [...power(sonar), ...connect(sonar, { TRIG: '9', ECHO: '10' })];
    const sim = start([uno, sonar], wires, ultrasonicHex);
    sim.run(0.3);
    const readings = () => sim.serial.trim().split(/\s+/).map(Number);
    expect(Math.abs(readings().slice(-1)[0] - 20)).toBeLessThanOrEqual(1);
    sim.engine.setCircuit([uno, { ...sonar, attrs: { distance: '150' } }], wires);
    sim.run(0.4);
    expect(Math.abs(readings().slice(-1)[0] - 150)).toBeLessThanOrEqual(2);
  });
});

describe('keypad', () => {
  it('reads each key once through the Keypad library', () => {
    const pad = part('membrane-keypad');
    const sim = start([uno, pad], connect(pad, { R1: '9', R2: '8', R3: '7', R4: '6', C1: '5', C2: '4', C3: '3', C4: '2' }), keypadHex);
    sim.run(0.1);
    for (const [row, column] of [[0, 0], [1, 2], [3, 3]]) {
      sim.engine.setInput(pad.id, 1, keypadChannel(row, column));
      sim.run(0.1);
      sim.engine.setInput(pad.id, 0, keypadChannel(row, column));
      sim.run(0.1);
    }
    expect(sim.serial).toBe('16D');
  });
});

describe('I²C', () => {
  it('draws what Adafruit_SSD1306 sends, the right way up', () => {
    const oled = part('ssd1306');
    const sim = start([uno, oled], [...power(oled, 'VIN'), ...connect(oled, { DATA: 'A4', CLK: 'A5' })], oledHex);
    const { pixels } = sim.run(0.5).oleds[oled.id];
    expect(sim.serial).toContain('drawn');
    const at = (x: number, y: number) => pixels[y * OLED_WIDTH + x];
    expect([at(0, 0), at(127, 0), at(10, 40), at(29, 44)]).toEqual([1, 1, 1, 1]);
    expect(pixels.reduce((a, b) => a + b, 0)).toBe(102);
  });

  it('does not answer when SDA and SCL are swapped', () => {
    const oled = part('ssd1306');
    const sim = start([uno, oled], [...power(oled, 'VIN'), ...connect(oled, { DATA: 'A5', CLK: 'A4' })], oledHex);
    expect(sim.run(0.3).oleds).toEqual({});
  });

  it('runs RTClib and Adafruit_MPU6050 on one bus', () => {
    const rtc = part('ds1307'), mpu = part('mpu6050', { accelX: '0.5', gyroY: '-100', temperature: '30' });
    const sim = start([uno, rtc, mpu], [
      ...power(rtc, '5V'), ...power(mpu), wire(mpu, 'AD0', uno, '5V'),
      ...connect(rtc, { SDA: 'A4', SCL: 'A5' }), ...connect(mpu, { SDA: 'A4', SCL: 'A5' }),
    ], i2cHex);
    sim.run(2.5);
    const lines = sim.serial.split(/\r?\n/);
    expect(lines.slice(0, 3)).toEqual(['rtc', 'running', 'mpu']);
    expect(lines).toContain('2024-02-29 00:00:00');
    expect(lines[4]).toBe('0.50 1.00 -100 30.0');
    expect(sim.engine.diagnostics).toEqual([]);
  });

  it('points out two devices with the same address', () => {
    const rtc = part('ds1307', {}, 'RTC1'), mpu = part('mpu6050', {}, 'S1');
    const { engine } = start([uno, rtc, mpu], [
      ...power(rtc, '5V'), ...power(mpu), ...connect(rtc, { SDA: 'A4', SCL: 'A5' }), ...connect(mpu, { SDA: 'A4', SCL: 'A5' }),
    ], i2cHex);
    expect(engine.diagnostics.find((d) => d.key === `i2c-address-${mpu.id}`)?.message).toContain('AD0');
  });
});

describe('knobs', () => {
  it('counts encoder clicks both ways, reads a joystick and drives a 7-segment display', () => {
    const enc = part('rotary-encoder'), stick = part('analog-joystick'), seg = part('7seg');
    const [r1, r2] = [part('resistor'), part('resistor')];
    const sim = start([uno, enc, stick, seg, r1, r2], [
      ...power(enc), ...power(stick), ...connect(enc, { CLK: '2', DT: '3' }), ...connect(stick, { HORZ: 'A0', VERT: 'A1', SEL: '4' }),
      wire(uno, '6', r1, '1'), wire(r1, '2', seg, 'B'), wire(uno, '7', r2, '1'), wire(r2, '2', seg, 'C'), wire(seg, 'COM.1', uno, 'GND.2'),
    ], knobsHex);
    const last = () => sim.serial.trim().split(/\r?\n/).slice(-1)[0].split(' ').map(Number);
    const view = sim.run(0.2);
    expect(SEVEN_SEGMENTS.filter((s) => view.segments[seg.id][s] > 0)).toEqual(['B', 'C']);
    expect(last()[0]).toBe(0);
    expect(Math.abs(last()[1] - 512)).toBeLessThan(3);
    // Quick turns queue up instead of being lost.
    for (let i = 0; i < 3; i++) sim.engine.setInput(enc.id, 1, 'turn');
    sim.engine.setInput(stick.id, 1, 'x');
    sim.engine.setInput(stick.id, 0, 'y');
    sim.engine.setInput(stick.id, 1, 'sel');
    sim.run(0.2);
    expect(last()).toEqual([3, 1023, 0, 0]);
    sim.engine.setInput(enc.id, -1, 'turn');
    sim.run(0.2);
    expect(last()[0]).toBe(2);
  });

  it('holds the PIR output high for five seconds', () => {
    const pir = part('pir'), r = part('resistor'), d = part('led');
    const sim = start([uno, pir, r, d], [...power(pir), wire(pir, 'OUT', r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', uno, 'GND.1')], ultrasonicHex);
    expect(sim.run(0.1).leds[d.id]).toBe(0);
    sim.engine.setInput(pir.id, 1, 'motion');
    expect(sim.run(4.8).leds[d.id]).toBeGreaterThan(0);
    expect(sim.run(0.4).leds[d.id]).toBe(0);
  });
});
