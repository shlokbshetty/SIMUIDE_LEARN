import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseSerialPlotterSeries, useSimulationStore } from './simulationStore';
import { SimEngine } from '../sim/engine';
import { part, wire } from '../sim/testCircuits';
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

  it('does nothing when no simulation is running', () => {
    sim().clearSerial();
    sim().sendSerial('hello', '\n');
    expect(sim().serialLog).toEqual([]);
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

describe('virtual instruments (#22)', () => {
  it('parses labeled and CSV serial plotter streams', () => {
    const labeled = parseSerialPlotterSeries([
      { id: 1, time: 0, text: 'temp:24.5 hum:60\n', type: 'output' },
      { id: 2, time: 1, text: 'temp:25.0 hum:58\n', type: 'output' },
    ]);
    expect(labeled.names).toEqual(['temp', 'hum']);
    expect(labeled.points).toEqual([[24.5, 60], [25, 58]]);

    const csv = parseSerialPlotterSeries([{ id: 3, time: 2, text: '100,200\n150,250\n', type: 'output' }]);
    expect(csv.names).toEqual(['ch1', 'ch2']);
    expect(csv.points).toEqual([[100, 200], [150, 250]]);
  });

  it('tracks multimeter probe pairs and reports live nodeVolts and continuity netIds', () => {
    const store = useSimulationStore.getState();
    store.clearProbes();
    store.setProbePin({ partId: 'u1', pin: '5V' });
    store.setProbePin({ partId: 'u1', pin: 'GND.1' });
    expect(useSimulationStore.getState().probePins).toHaveLength(2);
    expect(useSimulationStore.getState().probePins[0]?.pin).toBe('5V');
    expect(useSimulationStore.getState().probePins[1]?.pin).toBe('GND.1');

    const uno = part('arduino-uno'), r = part('resistor', { value: '220' }), d = part('led');
    const view = new SimEngine([uno, r, d], [wire(uno, '5V', r, '1'), wire(r, '2', d, 'A'), wire(d, 'C', uno, 'GND.1')], null).step(1);
    expect(view.nodeVolts?.[`${uno.id}:5V`]).toBeCloseTo(5, 1);
    expect(view.netIds?.[`${uno.id}:5V`]).toBe(view.netIds?.[`${r.id}:1`]);
  });
});
