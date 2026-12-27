import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { part, wire } from '@/sim/testCircuits';
import blinkHex from '@/sim/__fixtures__/blink.hex?raw';
import buttonHex from '@/sim/__fixtures__/button_led.hex?raw';
import { checkCircuit } from '@/sim/engine';
import { exerciseInputs } from './headless';
import { verifyProject } from './index';
import { built, context, ledOn } from './testContext';

// Runs whole simulations, which takes a while on a busy computer.
vi.setConfig({ testTimeout: 60_000 });
// Stops the clock that cuts runs short, so a slow computer gets the same results.
beforeEach(() => { vi.spyOn(performance, 'now').mockReturnValue(0); });
afterEach(() => { vi.restoreAllMocks(); });

describe('verifyProject', () => {
  it('passes a working circuit, and one that waits for a button', async () => {
    const c = ledOn('13');
    const steps: string[] = [];
    const result = await verifyProject(context(c, built(blinkHex)), (s) => steps.push(s.label));
    expect(result).toMatchObject({ status: 'passed', issues: [], hex: blinkHex });
    expect(steps).toEqual(['Wiring checked', 'Sketch built', 'Simulated 3 s']);

    const button = part('pushbutton', {}, 'SW1');
    const withButton = { parts: [...c.parts, button], wires: [...c.wires, wire(c.uno, '2', button, '1.l'), wire(button, '2.r', c.uno, 'GND.2')] };
    expect(exerciseInputs(withButton.parts)).toHaveLength(2);
    expect((await verifyProject(context(withButton, built(buttonHex)))).status).toBe('passed');
  });

  it('fails an LED on the wrong pin after a longer look', async () => {
    const result = await verifyProject(context(ledOn('7'), built(blinkHex)));
    expect(result.status).toBe('failed');
    expect(result.issues.join()).toMatch(/D1 never lit during a 10 s run/);
  });

  it('fails an LED without a resistor and a blank display', async () => {
    const uno = part('arduino-uno', {}, 'U1'), d = part('led', {}, 'D1'), lcd = part('lcd-16x2', {}, 'DS1');
    const c = { parts: [uno, d, lcd], wires: [wire(uno, '13', d, 'A'), wire(d, 'C', uno, 'GND.1'), wire(uno, '5V', lcd, 'VDD'), wire(uno, 'GND.2', lcd, 'VSS')] };
    const { issues } = await verifyProject(context(c, built(blinkHex)));
    expect(issues.join()).toMatch(/D1 has \d+ mA/);
    expect(issues.join()).toMatch(/DS1 never showed anything/);
  });

  it('leaves out faults that were there before the change', async () => {
    const c = ledOn('13'), spare = part('led', {}, 'D2');
    const circuit = { parts: [...c.parts, spare], wires: c.wires };
    expect((await verifyProject(context(circuit, built(blinkHex)))).issues).toEqual(["D2 isn't connected to anything."]);
    expect(await verifyProject(context(circuit, built(blinkHex)), undefined, checkCircuit(circuit.parts, circuit.wires)))
      .toMatchObject({ status: 'passed', issues: [] });
    // Code for a circuit that can't run yet only has to build.
    expect(await verifyProject(context({ parts: [], wires: [] }, built(blinkHex)), undefined, checkCircuit([], [])))
      .toMatchObject({ status: 'passed', run: null });
  });

  it('stops at compiler errors, and never blames the sketch when the compiler is missing', async () => {
    const c = ledOn('13');
    const error = { file: 'sketch.ino', line: 3, column: 1, message: 'nope' };
    expect(await verifyProject(context(c, { ok: false, hex: null, errors: [error] })))
      .toMatchObject({ status: 'failed', issues: ['sketch.ino line 3: nope'], run: null });
    expect(await verifyProject(context(c, { ok: false, hex: null, errors: [], unavailable: 'arduino-cli not found' })))
      .toMatchObject({ status: 'unchecked', issues: [], reason: 'arduino-cli not found' });
  });
});
