/**
 * The engine running real compiled sketches (src/sim/__fixtures__, built with
 * arduino-cli for arduino:avr:uno; sources sit next to each .hex).
 */
import { describe, expect, it } from 'vitest';
import { FRAME_CYCLES, SimEngine, type SimView } from './engine';
import { part, wire } from './testCircuits';
import blinkHex from './__fixtures__/blink.hex?raw';
import buttonHex from './__fixtures__/button_led.hex?raw';
import analogHex from './__fixtures__/analog_serial.hex?raw';
import servoHex from './__fixtures__/servo_pos.hex?raw';
import toneHex from './__fixtures__/tone_pin8.hex?raw';
import fadeHex from './__fixtures__/fade_quarter.hex?raw';
import ultrasonicHex from './__fixtures__/ultrasonic.hex?raw';
import { levelBefore, measure } from './logicCapture';
import { CPU_HZ } from './avr';

const FPS = 60;
function runFor(engine: SimEngine, seconds: number): SimView {
  let view!: SimView;
  for (let i = 0; i < Math.round(seconds * FPS); i++) view = engine.step(FRAME_CYCLES);
  return view;
}

/** Uno + 220 Ω + LED on a pin, cathode to GND. */
function ledOn(pin: string) {
  const uno = part('arduino-uno'), r = part('resistor', { value: '220' }), d = part('led');
  return { uno, d, parts: [uno, r, d], wires: [wire(uno, pin, r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', uno, 'GND.1')] };
}

describe('firmware', () => {
  it('blinks the LED on pin 13 and prints to Serial', () => {
    const c = ledOn('13');
    const engine = new SimEngine(c.parts, c.wires, blinkHex);
    let serial = '';
    engine.onSerial = (ch) => { serial += ch; };
    const seen = new Set<number>();
    for (let i = 0; i < 30; i++) seen.add(Math.round(engine.step(FRAME_CYCLES).leds[c.d.id]));
    expect(seen).toEqual(new Set([0, 1]));
    expect(serial).toContain('ready');
  });

  it('does not light the LED when its ground wire is missing', () => {
    const c = ledOn('13');
    const engine = new SimEngine(c.parts, c.wires.slice(0, 2), blinkHex);
    for (let i = 0; i < 30; i++) expect(engine.step(FRAME_CYCLES).leds[c.d.id]).toBe(0);
  });

  it('reads a button through INPUT_PULLUP: pressed is LOW', () => {
    const c = ledOn('13');
    const btn = part('pushbutton'), bb = part('breadboard');
    const wires = [...c.wires, wire(c.uno, '2', bb, 'a20'), wire(btn, '1.l', bb, 'c20'), wire(btn, '2.l', bb, 'c22'), wire(bb, 'e22', c.uno, 'GND.2')];
    const engine = new SimEngine([...c.parts, btn, bb], wires, buttonHex);
    expect(runFor(engine, 0.2).leds[c.d.id]).toBe(0);
    engine.setInput(btn.id, 1);
    expect(runFor(engine, 0.1).leds[c.d.id]).toBe(1);
    engine.setInput(btn.id, 0);
    expect(runFor(engine, 0.1).leds[c.d.id]).toBe(0);
    expect(engine.diagnostics).toEqual([]);
  });

  it('reads a potentiometer on A0 with analogRead', () => {
    const uno = part('arduino-uno'), pot = part('potentiometer');
    const wires = [wire(uno, '5V', pot, 'VCC'), wire(uno, 'GND.1', pot, 'GND'), wire(uno, 'A0', pot, 'SIG')];
    const engine = new SimEngine([uno, pot], wires, analogHex);
    let serial = '';
    engine.onSerial = (ch) => { serial += ch; };
    const lastReading = () => Number(serial.trim().split(/\s+/).pop());
    engine.setInput(pot.id, 0.25);
    runFor(engine, 0.2);
    expect(lastReading()).toBeGreaterThan(245);
    expect(lastReading()).toBeLessThan(265); // 1.25 V → ~256
    engine.setInput(pot.id, 1);
    runFor(engine, 0.1);
    expect(lastReading()).toBe(1023);
  });

  it('moves a powered servo to the angle the sketch writes', () => {
    const uno = part('arduino-uno'), servo = part('servo');
    const power = [wire(uno, '5V', servo, 'V+'), wire(uno, 'GND.1', servo, 'GND')];
    const engine = new SimEngine([uno, servo], [...power, wire(uno, '9', servo, 'PWM')], servoHex);
    expect(Math.abs(runFor(engine, 0.5).servos[servo.id] - 45)).toBeLessThanOrEqual(2);
    expect(Math.abs(runFor(engine, 1).servos[servo.id] - 135)).toBeLessThanOrEqual(2);
  });

  it('leaves an unpowered servo where it is', () => {
    const uno = part('arduino-uno'), servo = part('servo');
    const engine = new SimEngine([uno, servo], [wire(uno, '9', servo, 'PWM')], servoHex);
    expect(runFor(engine, 0.5).servos[servo.id]).toBe(90);
  });

  it('sounds a buzzer at the tone() frequency', () => {
    const uno = part('arduino-uno'), bz = part('buzzer');
    const engine = new SimEngine([uno, bz], [wire(uno, '8', bz, '2'), wire(bz, '1', uno, 'GND.1')], toneHex);
    const hz = runFor(engine, 0.2).buzzers[bz.id];
    expect(Math.abs(hz - 1000)).toBeLessThan(80);
  });

  it('dims an LED with PWM', () => {
    const c = ledOn('9');
    const engine = new SimEngine(c.parts, c.wires, fadeHex);
    const b = runFor(engine, 0.2).leds[c.d.id];
    expect(b).toBeGreaterThan(0.2);
    expect(b).toBeLessThan(0.3);
  });

  it('drives onboard Uno power, L (pin 13), and TX LEDs', () => {
    const c = ledOn('13');
    const engine = new SimEngine(c.parts, c.wires, blinkHex);
    const seenL = new Set<boolean>();
    let sawPower = false;
    let sawTx = false;
    for (let i = 0; i < 30; i++) {
      const u = engine.step(FRAME_CYCLES).unos[c.uno.id];
      expect(u).toBeDefined();
      sawPower = sawPower || u.power;
      sawTx = sawTx || u.tx;
      seenL.add(u.l);
    }
    expect(sawPower).toBe(true);
    expect(sawTx).toBe(true);
    expect(seenL).toEqual(new Set([false, true]));
  });
});

describe('logic capture', () => {
  it.each([
    { name: 'PWM', hex: fadeHex, pin: '9', seconds: 0.1, hz: 490.2, duty: 0.25 },
    { name: 'tone()', hex: toneHex, pin: '8', seconds: 0.1, hz: 1000, duty: 0.5 },
    { name: 'a blink', hex: blinkHex, pin: '13', seconds: 0.3, hz: 5, duty: 0.5 },
  ])('measures $name from a real sketch', ({ hex, pin, seconds, hz, duty }) => {
    const engine = new SimEngine([part('arduino-uno')], [], hex);
    runFor(engine, seconds);
    const m = measure(engine.logic.trace(pin)!, engine.logic.now)!;
    expect(Math.abs(m.hz / hz - 1)).toBeLessThan(0.01);
    expect(m.duty).toBeCloseTo(duty, 2);
  });

  it('follows a button on an input pin, without a false dip when its pull-up turns on', () => {
    const uno = part('arduino-uno'), btn = part('pushbutton');
    const engine = new SimEngine([uno, btn], [wire(uno, '2', btn, '1.l'), wire(btn, '2.l', uno, 'GND.1')], buttonHex);
    const trace = engine.logic.trace('2')!;
    runFor(engine, 0.1);
    expect(trace).toMatchObject({ count: 1, high: true });
    engine.setInput(btn.id, 1);
    expect(trace).toMatchObject({ count: 2, high: false });
    runFor(engine, 0.1);
    engine.setInput(btn.id, 0);
    expect(trace).toMatchObject({ count: 3, high: true });
  });

  it('times an ultrasonic echo that is much shorter than a frame', () => {
    const uno = part('arduino-uno'), sonar = part('hcsr04', { distance: '20' });
    const wires = [
      wire(uno, '5V', sonar, 'VCC'), wire(uno, 'GND.1', sonar, 'GND'),
      wire(uno, '9', sonar, 'TRIG'), wire(uno, '10', sonar, 'ECHO'),
    ];
    const engine = new SimEngine([uno, sonar], wires, ultrasonicHex);
    runFor(engine, 0.1);
    const echo = engine.logic.trace('10')!;
    const rise = [...Array(echo.count).keys()].find((i) => !levelBefore(echo, i))!;
    const micros = ((echo.at(rise + 1) - echo.at(rise)) / CPU_HZ) * 1e6;
    expect(Math.abs(micros - 20 * 58)).toBeLessThan(10);
  });
});

describe('supply current from a sketch', () => {
  it('counts a HIGH pin, and drops to nothing when it goes LOW', () => {
    const c = ledOn('13');
    const engine = new SimEngine(c.parts, c.wires, blinkHex);
    const seen = Array.from({ length: 30 }, () => engine.step(FRAME_CYCLES).power.boardAmps);
    // (5 − 1.8) / (220 + 15 + 25)
    expect(Math.max(...seen)).toBeCloseTo(0.0123, 3);
    expect(Math.min(...seen)).toBeCloseTo(0, 4);
  });

  it('averages PWM steadily', () => {
    const c = ledOn('9');
    const engine = new SimEngine(c.parts, c.wires, fadeHex);
    runFor(engine, 0.1);
    for (let i = 0; i < 30; i++) {
      const share = engine.step(FRAME_CYCLES).power.boardAmps / 0.0123;
      expect(share).toBeGreaterThan(0.2);
      expect(share).toBeLessThan(0.3);
    }
  });

  it('marks an overloaded pin and its LED, without flicker on PWM', () => {
    const uno = part('arduino-uno'), d = part('led');
    const engine = new SimEngine([uno, d], [wire(uno, '9', d, 'A'), wire(d, 'C', uno, 'GND.1')], fadeHex);
    runFor(engine, 0.5);
    for (let i = 0; i < 60; i++) {
      const faults = engine.step(FRAME_CYCLES).faults.map((f) => [f.partId, f.pin, f.level]);
      expect(faults).toContainEqual([uno.id, '9', 'error']);
      expect(faults).toContainEqual([d.id, undefined, 'warning']);
    }
  });
});
