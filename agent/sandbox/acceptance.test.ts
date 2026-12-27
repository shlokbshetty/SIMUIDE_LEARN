import { beforeEach, describe, expect, it, vi } from 'vitest';
import blinkHex from '@/sim/__fixtures__/blink.hex?raw';
import { useProjectStore } from '@/project/projectStore';
import { starterProject } from '@/project/starter';
import { createProjectStoreAdapter, checkLedResistorAndPinRules } from '../toolkit/sandboxTools';
import { answerOffline, MODEL_UNAVAILABLE_MESSAGE } from './offline';
import { runSandboxAgent, type SandboxAgentHost } from './sandboxAgent';

// Each acceptance flow runs a real headless ATmega328P simulation (3s simulated time).
vi.setConfig({ testTimeout: 60_000 });

const store = () => useProjectStore.getState();

function makeHost(
  replies: Array<{ status: number; payload: Record<string, unknown> }>,
  opts: {
    build?: () => Promise<{ ok: boolean; hex: string | null; errors: { file: string; line: number; column: number; message: string }[] }>;
  } = {}
) {
  let idx = 0;
  const requests: Record<string, unknown>[] = [];
  const adapter = createProjectStoreAdapter({
    build: opts.build ?? (async () => ({ ok: true, hex: blinkHex, errors: [] })),
  });
  const host: SandboxAgentHost = {
    adapter,
    board: () => 'arduino:avr:uno',
    describeErrors: () => [],
    compilerDiagnostics: () => [],
    beginBatch: () => store().beginBatch(),
    commitBatch: () => store().commitBatch(),
    abortBatch: () => store().abortBatch(),
    ask: async (body) => {
      requests.push(body);
      return replies[idx++] ?? { status: 200, payload: { ok: true, text: 'Done.', toolCalls: [] } };
    },
  };
  return { host, requests };
}

beforeEach(() => {
  store().loadProject(starterProject());
});

describe('Pico Sandbox Acceptance Flows', () => {
  it('1. Bug repro: adds red, green, blue, yellow LEDs with resistors on free pins, writes non-sequential sketch, verifies, and undoes in ONE Ctrl+Z', async () => {
    const initialParts = store().parts.length;
    const initialCode = store().files[0].content;

    const nonSequentialSketch = `
const int PINS[] = {13, 11, 12, 10}; // non-sequential order: red, blue, green, yellow
void setup() { for (int i = 0; i < 4; i++) pinMode(PINS[i], OUTPUT); }
void loop() {
  for (int i = 0; i < 4; i++) {
    digitalWrite(PINS[i], HIGH); delay(200);
    digitalWrite(PINS[i], LOW); delay(100);
  }
}`.trim();

    const { host } = makeHost([
      {
        status: 200,
        payload: {
          ok: true,
          text: 'Adding green, blue, and yellow LEDs with 220 Ω resistors on free pins 12, 11, and 10.',
          toolCalls: [
            { id: 'c1', name: 'add_component', args: { type: 'led-green', label: 'LED_G' } },
            { id: 'c2', name: 'add_component', args: { type: 'resistor', label: 'R_G', attrs: { value: '220' } } },
            { id: 'c3', name: 'connect_pins', args: { from_part: 'U1', from_pin: '12', to_part: 'R_G', to_pin: '1' } },
            { id: 'c4', name: 'connect_pins', args: { from_part: 'R_G', from_pin: '2', to_part: 'LED_G', to_pin: 'A' } },
            { id: 'c5', name: 'connect_pins', args: { from_part: 'LED_G', from_pin: 'C', to_part: 'U1', to_pin: 'GND.1' } },
            { id: 'c6', name: 'add_component', args: { type: 'led-blue', label: 'LED_B' } },
            { id: 'c7', name: 'add_component', args: { type: 'resistor', label: 'R_B', attrs: { value: '220' } } },
            { id: 'c8', name: 'connect_pins', args: { from_part: 'U1', from_pin: '11', to_part: 'R_B', to_pin: '1' } },
            { id: 'c9', name: 'connect_pins', args: { from_part: 'R_B', from_pin: '2', to_part: 'LED_B', to_pin: 'A' } },
            { id: 'c10', name: 'connect_pins', args: { from_part: 'LED_B', from_pin: 'C', to_part: 'U1', to_pin: 'GND.1' } },
            { id: 'c11', name: 'add_component', args: { type: 'led-yellow', label: 'LED_Y' } },
            { id: 'c12', name: 'add_component', args: { type: 'resistor', label: 'R_Y', attrs: { value: '220' } } },
            { id: 'c13', name: 'connect_pins', args: { from_part: 'U1', from_pin: '10', to_part: 'R_Y', to_pin: '1' } },
            { id: 'c14', name: 'connect_pins', args: { from_part: 'R_Y', from_pin: '2', to_part: 'LED_Y', to_pin: 'A' } },
            { id: 'c15', name: 'connect_pins', args: { from_part: 'LED_Y', from_pin: 'C', to_part: 'U1', to_pin: 'GND.1' } },
            { id: 'c16', name: 'write_code', args: { code: nonSequentialSketch } },
          ],
        },
      },
      {
        status: 200,
        payload: {
          ok: true,
          text: 'Added green (D12), blue (D11), and yellow (D10) LEDs alongside red (D13), each with its own 220 Ω resistor, and verified the non-sequential loop.',
          toolCalls: [],
        },
      },
    ]);

    const res = await runSandboxAgent(host, {
      question: 'can you add multiple leds of different color and make them loop in a different order, light up and off',
    });

    expect(res.status).toBe('changed');
    expect(res.verified).toBe(true);
    expect(store().parts.length).toBe(initialParts + 6);
    expect(checkLedResistorAndPinRules(store().parts, store().wires)).toEqual([]);
    expect(store().files[0].content).toContain('{13, 11, 12, 10}');

    // ONE Ctrl+Z restores ALL parts, wires, and original code!
    expect(store().undo()).toBe(true);
    expect(store().parts.length).toBe(initialParts);
    expect(store().files[0].content).toBe(initialCode);
  });

  it('2. "Make it faster" edits only timing in code and leaves circuit untouched', async () => {
    const partsBefore = store().parts;
    const wiresBefore = store().wires;
    const fastCode = store().files[0].content.replace(/500/g, '100');

    const { host } = makeHost([
      {
        status: 200,
        payload: {
          ok: true,
          text: '',
          toolCalls: [{ id: 'c1', name: 'write_code', args: { code: fastCode } }],
        },
      },
      {
        status: 200,
        payload: { ok: true, text: 'Reduced the blink delay from 500 ms to 100 ms.', toolCalls: [] },
      },
    ]);

    const res = await runSandboxAgent(host, { question: 'Make it faster' });
    expect(res.status).toBe('changed');
    expect(store().parts).toBe(partsBefore);
    expect(store().wires).toBe(wiresBefore);
    expect(store().files[0].content).toContain('100');
  });

  it('3. "Why isn\'t my LED lighting?" diagnoses using read-only tools without modifying the circuit', async () => {
    const partsBefore = store().parts;
    const wiresBefore = store().wires;
    const codeBefore = store().files[0].content;

    const { host } = makeHost([
      {
        status: 200,
        payload: {
          ok: true,
          text: '',
          toolCalls: [{ id: 'c1', name: 'read_pin', args: { part: 'D1', pin: 'C', seconds: 0.2 } }],
        },
      },
      {
        status: 200,
        payload: { ok: true, text: 'D1 cathode reads 0.00 V and is connected to GND.', toolCalls: [] },
      },
    ]);

    const res = await runSandboxAgent(host, { question: "Why isn't my LED lighting?" });
    expect(res.status).toBe('answered');
    expect(res.mutated).toBe(false);
    expect(store().parts).toBe(partsBefore);
    expect(store().wires).toBe(wiresBefore);
    expect(store().files[0].content).toBe(codeBefore);
  });

  it('4. "Remove the blue LED" removes LED, resistor, wires, and code updates cleanly', async () => {
    const uno = store().parts.find((p) => p.type === 'arduino-uno')!;
    const rBlue = store().addPart('resistor', 500, 200, { value: '220' });
    const ledBlue = store().addPart('led-blue', 640, 200);
    store().addWire({ partId: uno.id, pin: '11' }, { partId: rBlue.id, pin: '1' }, '#2563eb');
    store().addWire({ partId: rBlue.id, pin: '2' }, { partId: ledBlue.id, pin: 'A' }, '#2563eb');
    store().addWire({ partId: ledBlue.id, pin: 'C' }, { partId: uno.id, pin: 'GND.1' }, '#000000');

    const { host } = makeHost([
      {
        status: 200,
        payload: {
          ok: true,
          text: '',
          toolCalls: [
            { id: 'c1', name: 'remove_component', args: { id: ledBlue.label } },
            { id: 'c2', name: 'remove_component', args: { id: rBlue.label } },
            { id: 'c3', name: 'write_code', args: { code: 'void setup(){pinMode(13,OUTPUT);} void loop(){digitalWrite(13,HIGH);}' } },
          ],
        },
      },
      {
        status: 200,
        payload: { ok: true, text: 'Removed the blue LED, its resistor, wires, and pin 11 code.', toolCalls: [] },
      },
    ]);

    const res = await runSandboxAgent(host, { question: 'Remove the blue LED' });
    expect(res.status).toBe('changed');
    expect(store().parts.some((p) => p.type === 'led-blue')).toBe(false);
    expect(store().parts.some((p) => p.id === rBlue.id)).toBe(false);
    expect(store().files[0].content).not.toContain('11');
  });

  it('5. Model offline returns clear unavailable message and never dumps a voltage reading', async () => {
    const partsBefore = store().parts;
    const wiresBefore = store().wires;
    const reply = await answerOffline(
      'can you add multiple leds of different color and make them loop in a different order, light up and off',
      {
        circuit: () => ({ parts: store().parts, wires: store().wires }),
        build: async () => ({ ok: true, hex: blinkHex, errors: [] }),
        live: () => null,
        serial: () => '',
      }
    );
    expect(reply).toBe(MODEL_UNAVAILABLE_MESSAGE);
    expect(reply).not.toMatch(/1\.99\s*V|reads\s+\d/i);
    expect(store().parts).toBe(partsBefore);
    expect(store().wires).toBe(wiresBefore);
  });

  it('asks confirmation before deleting an unrequested user component and self-repairs compile errors up to 3 times', async () => {
    // Unrequested deletion asks for confirmation
    const { host: guardHost } = makeHost([
      {
        status: 200,
        payload: {
          ok: true,
          text: 'Removing D1.',
          toolCalls: [{ id: 'c1', name: 'remove_component', args: { id: 'D1' } }],
        },
      },
    ]);
    const guardRes = await runSandboxAgent(guardHost, { question: 'Tidy up my project' });
    expect(guardRes.status).toBe('needs_confirmation');
    expect(store().parts.some((p) => p.label === 'D1')).toBe(true);

    // Self-repair compile error automatically
    let buildCalls = 0;
    const { host: repairHost } = makeHost(
      [
        {
          status: 200,
          payload: {
            ok: true,
            text: 'Wrote blink sketch.',
            toolCalls: [{ id: 'c1', name: 'write_code', args: { code: 'void setup() { pinMode(13, OUTPUT) } void loop() {}' } }],
          },
        },
        { status: 200, payload: { ok: true, text: 'Done.', toolCalls: [] } },
        {
          status: 200,
          payload: {
            ok: true,
            text: 'Fixed missing semicolon.',
            toolCalls: [{ id: 'c2', name: 'write_code', args: { code: 'void setup() { pinMode(13, OUTPUT); } void loop() {}' } }],
          },
        },
        { status: 200, payload: { ok: true, text: 'Fixed and verified.', toolCalls: [] } },
      ],
      {
        build: async () => {
          buildCalls++;
          if (buildCalls === 1) {
            return { ok: false, hex: null, errors: [{ file: 'sketch.ino', line: 1, column: 34, message: "expected ';' before '}'" }] };
          }
          return { ok: true, hex: blinkHex, errors: [] };
        },
      }
    );

    const repairRes = await runSandboxAgent(repairHost, { question: 'Write a simple blink sketch' });
    expect(repairRes.status).toBe('changed');
    expect(repairRes.repairAttempts).toBe(1);
    expect(repairRes.verified).toBe(true);
  });
});
