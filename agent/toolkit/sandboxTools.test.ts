import { beforeEach, describe, expect, it } from 'vitest';
import blinkHex from '@/sim/__fixtures__/blink.hex?raw';
import { useProjectStore } from '@/project/projectStore';
import { starterProject } from '@/project/starter';
import { SANDBOX_TOOLS } from '../core/protocol.mjs';
import {
  checkLedResistorAndPinRules,
  createProjectStoreAdapter,
  executeSandboxTool,
  findFreeDigitalPins,
  findNonOverlappingPosition,
} from './sandboxTools';

const store = () => useProjectStore.getState();

function makeAdapter(buildResult = { ok: true, hex: blinkHex, errors: [] }) {
  return createProjectStoreAdapter({
    build: async () => buildResult,
  });
}

beforeEach(() => {
  store().loadProject(starterProject());
});

describe('sandboxTools (all 15 tools)', () => {
  it('declares exactly the 15 required tools in protocol schema', () => {
    const names = SANDBOX_TOOLS.map((t) => t.name).sort();
    expect(names).toEqual([
      'add_component',
      'connect_pins',
      'disconnect_wire',
      'get_circuit',
      'list_parts',
      'move_component',
      'read_code',
      'read_pin',
      'read_serial',
      'remove_component',
      'run_simulation',
      'set_property',
      'stop_simulation',
      'verify_build',
      'write_code',
    ]);
  });

  it('excludes serial pins 0 and 1 and already-used pins from findFreeDigitalPins', () => {
    const free = findFreeDigitalPins(store().parts, store().wires);
    expect(free).not.toContain('0');
    expect(free).not.toContain('1');
    expect(free).not.toContain('13'); // starter blink uses pin 13
    expect(free).toContain('12');
    expect(free).toContain('2');
  });

  it('places new components without overlapping existing parts or wires', () => {
    const pos = findNonOverlappingPosition(store().parts, store().wires, 'led-blue', 440, 80);
    const existing = store().parts;
    for (const p of existing) {
      expect(Math.hypot(pos.x - p.x, pos.y - p.y)).toBeGreaterThan(20);
    }
  });

  it('enforces per-LED series resistor rule and flags serial pins 0/1', () => {
    const uno = store().parts.find((p) => p.type === 'arduino-uno')!;
    const bareLed = store().addPart('led-green', 500, 300);
    store().addWire({ partId: uno.id, pin: '1' }, { partId: bareLed.id, pin: 'A' }, '#16a34a');
    store().addWire({ partId: bareLed.id, pin: 'C' }, { partId: uno.id, pin: 'GND.1' }, '#000000');

    const issues = checkLedResistorAndPinRules(store().parts, store().wires);
    expect(issues.some((i) => /pin 1/i.test(i))).toBe(true);
    expect(issues.some((i) => /series resistor/i.test(i))).toBe(true);
  });

  it('executes every editing, reading, verification, and simulation tool cleanly', async () => {
    const adapter = makeAdapter();

    const list = await executeSandboxTool(adapter, { name: 'list_parts', args: {} });
    expect((list.parts as unknown[]).length).toBeGreaterThanOrEqual(35);

    const before = await executeSandboxTool(adapter, { name: 'get_circuit', args: {} });
    expect((before.parts as unknown[]).length).toBe(3);

    // Block wiring onto serial pin 0/1
    const badPin = await executeSandboxTool(adapter, {
      name: 'connect_pins',
      args: { from_part: 'U1', from_pin: '0', to_part: 'D1', to_pin: 'A' },
    });
    expect(String(badPin.error)).toMatch(/Serial/i);

    // Add, move, update property
    const added = await executeSandboxTool(adapter, {
      name: 'add_component',
      args: { type: 'led-blue', label: 'BLUE1' },
    });
    expect(added.ok).toBe(true);
    const addedPart = added.part as { id: string; label: string };
    const rAdd = await executeSandboxTool(adapter, {
      name: 'add_component',
      args: { type: 'resistor', label: 'RB1', attrs: { value: '220' } },
    });
    expect(rAdd.ok).toBe(true);

    const moved = await executeSandboxTool(adapter, {
      name: 'move_component',
      args: { id: addedPart.label, x: 700, y: 260 },
    });
    expect(moved.ok).toBe(true);
    expect(store().parts.find((p) => p.id === addedPart.id)?.x).toBe(700);

    const updated = await executeSandboxTool(adapter, {
      name: 'set_property',
      args: { id: 'RB1', attrs: { value: '330' } },
    });
    expect((updated.part as { attrs: { value: string } }).attrs.value).toBe('330');

    // Connect & disconnect
    const w1 = await executeSandboxTool(adapter, {
      name: 'connect_pins',
      args: { from_part: 'U1', from_pin: '12', to_part: 'RB1', to_pin: '1' },
    });
    expect(w1.ok).toBe(true);
    const w2 = await executeSandboxTool(adapter, {
      name: 'connect_pins',
      args: { from_part: 'RB1', from_pin: '2', to_part: 'BLUE1', to_pin: 'A' },
    });
    expect(w2.ok).toBe(true);
    const w3 = await executeSandboxTool(adapter, {
      name: 'connect_pins',
      args: { from_part: 'BLUE1', from_pin: 'C', to_part: 'U1', to_pin: 'GND.1' },
    });
    expect(w3.ok).toBe(true);

    const disc = await executeSandboxTool(adapter, {
      name: 'disconnect_wire',
      args: { from_part: 'U1', from_pin: '12', to_part: 'RB1', to_pin: '1' },
    });
    expect(disc.ok).toBe(true);

    // Read & write code
    const codeRead = await executeSandboxTool(adapter, { name: 'read_code', args: {} });
    expect(String(codeRead.code)).toContain('void setup');
    const codeWrite = await executeSandboxTool(adapter, {
      name: 'write_code',
      args: { code: 'void setup(){pinMode(13,OUTPUT);} void loop(){digitalWrite(13,HIGH);}' },
    });
    expect(codeWrite.ok).toBe(true);

    // Verify, simulate, read_pin, read_serial, stop_simulation
    const verify = await executeSandboxTool(adapter, { name: 'verify_build', args: {} });
    expect(verify.ok).toBe(true);

    const sim = await executeSandboxTool(adapter, {
      name: 'run_simulation',
      args: { seconds: 0.5, start_canvas: false },
    });
    expect(sim.ok).toBe(true);
    expect(Array.isArray(sim.ledSequence)).toBe(true);

    const pin = await executeSandboxTool(adapter, {
      name: 'read_pin',
      args: { part: 'U1', pin: '5V', seconds: 0.2 },
    });
    expect((pin.reading as { average: number }).average).toBeCloseTo(5, 1);

    const serial = await executeSandboxTool(adapter, { name: 'read_serial', args: {} });
    expect(serial.ok).toBe(true);

    const stopped = await executeSandboxTool(adapter, { name: 'stop_simulation', args: {} });
    expect(stopped.ok).toBe(true);

    // Remove component cascades wires
    const rem = await executeSandboxTool(adapter, { name: 'remove_component', args: { id: 'BLUE1' } });
    expect(rem.ok).toBe(true);
    expect(store().parts.some((p) => p.label === 'BLUE1')).toBe(false);
  });
});
