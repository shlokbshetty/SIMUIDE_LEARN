import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSimulationStore } from './simulationStore';
import { useProjectStore } from '../project/projectStore';
import { checkCircuit } from '../sim/engine';
import { part, wire } from '../sim/testCircuits';
import { starterProject } from '../project/starter';
import { appendOutput, type SerialEntry } from './serialLog';
import echoHex from '../sim/__fixtures__/serial_echo.hex?raw';
import blinkHex from '../sim/__fixtures__/blink.hex?raw';

let callback: ((now: number) => void) | null = null;
let now = 0;
const sim = () => useSimulationStore.getState();
const output = () => sim().serialLog.filter((e) => e.type === 'output').map((e) => e.text).join('');
function frames(n: number) {
  for (let i = 0; i < n; i++) { now += 1000 / 60; const cb = callback; callback = null; cb?.(now); }
}

describe('serial log in the simulation store', () => {
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (cb: (now: number) => void) => { callback = cb; return 1; });
    vi.stubGlobal('cancelAnimationFrame', () => { callback = null; });
  });
  afterEach(() => { sim().stop(); vi.unstubAllGlobals(); });

  it('shows output again after a restart', () => {
    sim().start(blinkHex);
    frames(3);
    sim().setMonitorBaud(sim().sketchBaud!);
    sim().start(blinkHex);
    expect(sim().serialLog).toEqual([]);
    frames(10);
    const first = output();
    expect(first).toContain('ready');
    sim().stop();
    sim().start(blinkHex);
    frames(10);
    expect(output()).toBe(first);
  });

  it('sends text to the sketch, including non-ASCII, and logs both directions', () => {
    sim().setMonitorBaud(9600);
    sim().start(echoHex);
    frames(6);
    sim().sendSerial('21 °C', '\n');
    frames(6);
    expect(sim().serialLog.map((e) => [e.type, e.text])).toEqual([['sent', '21 °C'], ['output', '21 °C\n']]);
  });

  it('keeps the pin history after a stop and starts afresh on the next run', () => {
    sim().start(blinkHex);
    frames(8);
    sim().stop();
    const first = sim().logic!;
    const kept = first.trace('13')!.count;
    expect(kept).toBeGreaterThan(1);
    sim().start(blinkHex);
    expect(sim().logic).not.toBe(first);
    frames(8);
    expect(first.trace('13')!.count).toBe(kept);

    sim().clearLogic();
    expect(sim().logic!.trace('13')!.count).toBe(0);
    sim().stop();
    sim().clearLogic();
    expect(sim().logic).toBeNull();
  });

  it('does nothing when no simulation is running', () => {
    sim().clearSerial();
    sim().sendSerial('hello', '\n');
    expect(sim().serialLog).toEqual([]);
  });
});

describe('opening another circuit', () => {
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
  });
  afterEach(() => { sim().stop(); vi.unstubAllGlobals(); });

  it('stops the run and drops its problems', () => {
    const { parts, wires } = starterProject();
    const project = useProjectStore.getState();
    for (const open of [() => project.newProject(), () => project.loadProject(starterProject()), () => project.replaceCircuit(parts, wires)]) {
      sim().start(blinkHex);
      sim().setProblems([{ level: 'warning', key: 'old', message: 'Old' }]);
      open();
      expect(sim().isRunning).toBe(false);
      expect(sim().problems).toEqual([]);
    }
  });

  it('keeps running while the circuit is edited', () => {
    const project = useProjectStore.getState();
    sim().start(blinkHex);
    const led = project.addPart('led', 0, 0);
    project.applyCircuitSnapshot([led], []);
    project.undo();
    expect(sim().isRunning).toBe(true);
  });
});

describe('appendOutput', () => {
  it('joins text split across frames into lines', () => {
    let log: SerialEntry[] = [];
    for (const t of ['he', 'llo\r', '\nwor', 'ld\n\n']) log = appendOutput(log, t);
    expect(log.map((e) => e.text)).toEqual(['hello\r\n', 'world\n', '\n']);
  });

  it('keeps showing new output once the log is full', () => {
    let log: SerialEntry[] = [];
    for (let i = 0; i < 5000; i++) log = appendOutput(log, `${i}\n`);
    expect(log).toHaveLength(1000);
    expect(log[999].text).toBe('4999\n');
  });
});

describe('the problems list', () => {
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (cb: (now: number) => void) => { callback = cb; return 1; });
    vi.stubGlobal('cancelAnimationFrame', () => { callback = null; });
  });
  afterEach(() => { sim().stop(); useProjectStore.getState().newProject(); vi.unstubAllGlobals(); });

  const uno = part('arduino-uno'), led = part('led'), r = part('resistor', { value: '220' });
  const loop = [wire(uno, '13', led, 'A'), wire(led, 'C', uno, 'GND.1')];
  const safe = [wire(uno, '13', r, '1'), wire(r, '2', led, 'A'), loop[1]];
  const short = wire(uno, '5V', uno, 'GND.2');
  const keys = () => sim().problems.map((p) => p.key).sort();
  const edit = (...circuit: Parameters<ReturnType<typeof useProjectStore.getState>['applyCircuitSnapshot']>) => useProjectStore.getState().applyCircuitSnapshot(...circuit);

  it('drops what an edit fixed and keeps the rest, while stopped', () => {
    edit([uno, r], [short]);
    sim().setProblems(checkCircuit([uno, r], [short]));
    expect(keys()).toEqual(['short-5V', 'short-GND', `unconnected-${r.id}`].sort());
    edit([uno, r], []);
    expect(keys()).toEqual([`unconnected-${r.id}`]);
    edit([uno], []);
    expect(keys()).toEqual([]);
  });

  it('does the same while running', () => {
    edit([uno, led], loop);
    sim().start(blinkHex);
    frames(30);
    expect(keys()).toContain(`led-current-${led.id}`);
    // Still wrong after an unrelated edit.
    edit([uno, { ...led, x: 80 }], loop);
    frames(30);
    expect(keys()).toContain(`led-current-${led.id}`);
    edit([uno, led, r], safe);
    frames(30);
    expect(keys()).toEqual([]);
  });

  it('says nothing about a circuit nobody has checked', () => {
    edit([uno, r], [short]);
    expect(keys()).toEqual([]);
  });
});

describe('wiring faults before a run', () => {
  afterEach(() => { useProjectStore.getState().clearCircuit(); sim().setProblems([]); });

  it('stay when a part moves and clear when the short is removed', () => {
    const uno = part('arduino-uno'), short = wire(uno, '5V', uno, 'GND.1');
    const project = useProjectStore.getState();
    project.applyCircuitSnapshot([uno], [short]);
    expect(sim().wiringFaults).toEqual([]);
    sim().setProblems(checkCircuit([uno], [short]));
    expect(sim().wiringFaults.map((f) => f.pin)).toEqual(['5V', 'GND.1']);
    project.applyCircuitSnapshot([{ ...uno, x: 40 }], [short]);
    expect(sim().wiringFaults).toHaveLength(2);
    project.applyCircuitSnapshot([uno], []);
    expect(sim().wiringFaults).toEqual([]);
  });
});
