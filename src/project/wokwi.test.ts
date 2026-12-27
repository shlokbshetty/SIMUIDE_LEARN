import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { elementAttrs } from '../features/canvas/partVisuals';
import { pinPosition, recordTypePins } from '../features/canvas/pins';
import { projectRoutes } from '../features/canvas/projectRoute';
import { isLed, ledColor, PART_DEFS } from '../sim/parts';
import type { Part, Wire } from './types';
import { fromWokwi, isWokwiDiagram, toWokwi } from './wokwi';
import { readWokwiZip } from './wokwiZip';

const lessons = import.meta.glob<Record<string, unknown>>('../../curriculum/lessons/*.json', { eager: true, import: 'default' });

const part = (type: string, label: string, extra: Partial<Part> = {}): Part =>
  ({ id: `id-${label}`, type, label, x: 40, y: 60, rotation: 0, attrs: {}, ...extra });
const wire = (a: Part, from: string, b: Part, to: string, extra: Partial<Wire> = {}): Wire =>
  ({ id: `${from}-${to}`, from: { partId: a.id, pin: from }, to: { partId: b.id, pin: to }, color: '#1b9e1b', ...extra });
const roundTrip = (parts: Part[], wires: Wire[] = []) => fromWokwi(JSON.parse(JSON.stringify(toWokwi({ parts, wires }).diagram)));
const route = (w: Wire, parts: Part[]) => projectRoutes([w], parts).get(w)!;
const ends = (parts: Part[], w: Wire) => [w.from, w.to].map((e) => `${parts.find((p) => p.id === e.partId)?.label}:${e.pin}`);

describe('SimuIDE to Wokwi and back', () => {
  it('keeps every supported part, its place, settings and pins', () => {
    const hub = part('arduino-uno', 'HUB');
    for (const [type, def] of PART_DEFS) {
      for (const rotation of [0, 90, 180, 270]) {
        const p = part(type, 'P1', { rotation, attrs: { custom: 'x' } });
        // Rail holes past Wokwi's shorter rails are checked on their own.
        const pins = def.pins.filter((pin) => !/^[tb][pn](\d+)$/.test(pin) || Number(pin.slice(2)) <= 25);
        const wires = pins.map((pin) => wire(p, pin, hub, '13'));
        const back = roundTrip([p, hub], wires);
        expect(back.warnings, type).toEqual([]);
        const [q] = back.parts;
        expect(q.type).toBe(isLed(type) ? 'led' : type);
        expect(ledColor(q)).toBe(ledColor(p));
        expect(q).toMatchObject({ label: 'P1', rotation, attrs: { custom: 'x' } });
        expect(q.x, type).toBeCloseTo(p.x, 1);
        expect(q.y, type).toBeCloseTo(p.y, 1);
        expect(back.wires.map((w) => ends(back.parts, w)[0]), type).toEqual(pins.map((pin) => `P1:${pin}`));
      }
    }
  });

  it('keeps settings, colours and assumed values', () => {
    const parts = [
      part('resistor', 'R1', { attrs: { value: '4.7k' } }), part('resistor', 'R2'), part('hcsr04', 'S1'), part('dht22', 'S2'),
      part('mpu6050', 'S3', { attrs: { gyroX: '12', accelZ: '1' } }), part('led-green', 'D1'),
    ];
    const { diagram } = toWokwi({ parts, wires: [] });
    expect(diagram.parts.map((p) => p.attrs)).toEqual([
      { value: '4700' }, { value: '220' }, { distance: '100' }, { humidity: '50' }, { rotationX: '12', accelZ: '1' }, { color: 'green' },
    ]);
    expect(fromWokwi(diagram).parts[4].attrs).toEqual({ gyroX: '12', accelZ: '1' });
    const [a, b] = parts;
    const wires = [wire(a, '1', b, '1', { color: '#000000' }), wire(a, '2', b, '2', { color: '#123456' })];
    expect(toWokwi({ parts, wires }).diagram.connections.map((c) => c[2])).toEqual(['black', '#123456']);
    expect(roundTrip(parts, wires).wires.map((w) => w.color)).toEqual(['#000000', '#123456']);
  });

  it('keeps the path of bent wires', () => {
    recordTypePins('arduino-uno', [{ name: '13', x: 115.5, y: 9 }]);
    recordTypePins('led', [{ name: 'A', x: 25, y: 42 }]);
    const u = part('arduino-uno', 'U1', { y: 200 }), d = part('led', 'D1', { x: 500, y: 80 });
    const w = wire(u, '13', d, 'A', { bends: [{ x: 300, y: 40 }, { x: 420, y: 160 }] });
    const plain = { ...w, bends: undefined };
    const back = roundTrip([u, d], [w, plain]);
    const corners = (points: { x: number; y: number }[]) => points.filter((p, i) => {
      const a = points[i - 1], b = points[i + 1];
      return !a || !b || !((a.x === p.x && b.x === p.x) || (a.y === p.y && b.y === p.y));
    });
    expect(corners(route(back.wires[0], back.parts).points)).toEqual(corners(route(w, [u, d]).points));
    expect(back.wires[1]).not.toHaveProperty('bends');
  });

  it('makes ids Wokwi accepts, and moves far rail holes along the rail', () => {
    const parts = [part('led', 'My LED: 1'), part('led', 'My LED_ 1', { id: 'other' }), part('breadboard-half', 'BB')];
    const { diagram } = toWokwi({ parts, wires: [wire(parts[2], 'tp30', parts[0], 'A'), wire(parts[2], 'j3', parts[1], 'C')] });
    const ids = diagram.parts.map((p) => p.id);
    expect(new Set(ids).size).toBe(3);
    for (const id of ids) expect(id).toMatch(/^[\w-]+$/);
    expect(diagram.connections.map((c) => c[0])).toEqual(['BB:tp.25', 'BB:3b.j']);
  });

  it('says which parts Wokwi lacks', () => {
    const { warnings } = toWokwi({ parts: [part('battery', 'BT1'), part('led', 'D1')], wires: [] });
    expect(warnings).toEqual([expect.stringContaining('BT1')]);
  });
});

describe('reading Wokwi diagrams', () => {
  const diagram = (parts: unknown[], connections: unknown[] = []) => ({ version: 1, author: 'a', editor: 'wokwi', parts, connections });

  it('reads the board and display types Wokwi uses now', () => {
    const { parts, wires, warnings } = fromWokwi(diagram([
      { type: 'board-esp32-devkit-c-v4', id: 'esp', top: 0, left: 0, attrs: {} },
      { type: 'board-ssd1306', id: 'oled', top: 10, left: 200, attrs: {} },
    ], [
      ['esp:TX', '$serialMonitor:RX', '', []],
      ['esp:21', 'oled:SDA', 'violet', []], ['esp:22', 'oled:SCL', '', []], ['oled:VCC', 'esp:3V3', 'red', ['v0']], ['esp:16', 'oled:GND', 'black'],
      ['esp:D2', 'oled:GND', 'black', []],
    ]));
    expect(parts.map((p) => p.type)).toEqual(['esp32', 'ssd1306']);
    expect(wires.map((w) => ends(parts, w))).toEqual([
      ['esp:D21', 'oled:DATA'], ['esp:D22', 'oled:CLK'], ['oled:VIN', 'esp:3V3'], ['esp:RX2', 'oled:GND'],
    ]);
    expect(wires.map((w) => w.color)).toEqual(['violet', '#1b9e1b', '#ff0000', '#000000']);
    // "D2" on that board is a flash pin, not GPIO 2.
    expect(warnings).toEqual([expect.stringContaining('esp:D2')]);
  });

  it('fills in the values Wokwi assumes', () => {
    const { parts } = fromWokwi(diagram(['wokwi-resistor', 'wokwi-hc-sr04', 'wokwi-dht22', 'wokwi-gas-sensor'].map((type, i) => ({ type, id: `p${i}` }))));
    expect(parts.map((p) => p.attrs)).toEqual([{ value: '1000' }, { distance: '400' }, { humidity: '40' }, { ppm: '400' }]);
  });

  it('follows moves from both ends', () => {
    recordTypePins('resistor', [{ name: '1', x: 0, y: 5.65 }, { name: '2', x: 58.8, y: 5.65 }]);
    const { parts, wires } = fromWokwi(diagram([
      { type: 'wokwi-resistor', id: 'r1', top: 0, left: 0 }, { type: 'wokwi-resistor', id: 'r2', top: 100, left: 300 },
    ], [['r1:2', 'r2:1', 'green', ['h20', 'v30', '*', 'v-15', 'h-10']]]));
    const from = pinPosition(parts[0], '2')!, to = pinPosition(parts[1], '1')!;
    const at = (x: number, y: number) => ({ x: expect.closeTo(x, 1), y: expect.closeTo(y, 1) });
    expect(wires[0].bends).toEqual([
      at(from.x + 20, from.y), at(from.x + 20, from.y + 30), at(to.x - 10, to.y - 15), at(to.x - 10, to.y),
    ]);
    // The wire turns where Wokwi turns, even this close to the part.
    const short = { ...wires[0], bends: [{ x: from.x + 5, y: from.y }, { x: from.x + 5, y: from.y + 60 }] };
    expect(route(short, parts).points[1]).toEqual(short.bends[0]);
  });

  it('keeps parts it does not know, and warns about what differs', () => {
    const raw = diagram([
      { type: 'wokwi-74hc595', id: 'sr1', top: 5, left: 6, rotate: 90, attrs: { a: '1' } },
      { type: 'wokwi-rgb-led', id: 'rgb1' }, { type: 'wokwi-rgb-led', id: 'rgb2', attrs: { common: 'cathode' } },
    ], [['sr1:DS', 'rgb2:R', 'green', []]]);
    const read = fromWokwi(raw);
    expect(read.warnings).toEqual([expect.stringContaining('wokwi-74hc595'), expect.stringMatching(/common cathode here: rgb1$/)]);
    const again = toWokwi(read).diagram;
    expect(again.parts[0]).toEqual({ type: 'wokwi-74hc595', id: 'sr1', top: 5, left: 6, rotate: 90, attrs: { a: '1' } });
    expect(again.parts[1].attrs.common).toBe('anode');
    expect(again.connections[0].slice(0, 2)).toEqual(['sr1:DS', 'rgb2:R']);
  });

  it('survives malformed input', () => {
    expect(isWokwiDiagram({ format: 'simuide-project', parts: [], connections: [] })).toBe(false);
    for (const raw of [null, [], {}, { parts: [] }]) expect(() => fromWokwi(raw)).toThrow(/diagram\.json/);
    const { parts, wires, warnings } = fromWokwi(diagram(
      [null, { id: 'a' }, { id: 'r', type: 'wokwi-resistor', left: 'x', attrs: 5 }, { id: 'r', type: 'wokwi-led' }],
      [null, ['r:1'], ['r:1', 'gone:2', 'red', []], ['r:1', 'r:2', 'url(#x)', ['zz', 4, 'h']]]
    ));
    expect(parts).toHaveLength(1);
    expect(parts[0].x).toBe(0);
    expect(wires).toHaveLength(1);
    expect(wires[0].color).toBe('#1b9e1b');
    expect(warnings).toEqual([expect.stringContaining('Skipped 6')]);
  });

  it('imports the diagrams in our lessons with their connections', () => {
    const diagrams: { parts: { id: string; type: string }[]; connections: string[][] }[] = [];
    const collect = (v: unknown) => {
      if (typeof v !== 'object' || v === null) return;
      if (isWokwiDiagram(v)) diagrams.push(v as never);
      Object.values(v).forEach(collect);
    };
    Object.values(lessons).forEach(collect);
    expect(diagrams.length).toBeGreaterThan(50);
    for (const d of diagrams) {
      const { parts, wires, warnings } = fromWokwi(d);
      expect(parts).toHaveLength(d.parts.length);
      const lost = d.connections.length - wires.length;
      // Only the I²C pins of the LCD, which we don't simulate, may be missing.
      const lcd = d.parts.find((p) => p.type === 'wokwi-lcd1602')?.id;
      const expected = d.connections.filter((c) => lcd && c.slice(0, 2).some((e) => /:(SDA|SCL|VCC|GND)$/.test(e) && e.startsWith(`${lcd}:`))).length;
      expect(lost, warnings.join()).toBe(expected);
    }
  });
});

describe('settings on the page', () => {
  it('never include event handlers or anything else that is not a look', () => {
    expect(elementAttrs({
      color: 'red', onclick: 'alert(1)', onMouseOver: 'x', style: 'x', dangerouslySetInnerHTML: 'x', children: 'x', id: 'x', pins: 'i2c', lux: '5',
    })).toEqual({ color: 'red' });
  });
});

describe('Wokwi ZIP', () => {
  const diagram = JSON.stringify({ version: 1, parts: [{ type: 'wokwi-led', id: 'led1' }], connections: [] });
  const zip = async (files: Record<string, string>) => {
    const z = new JSZip();
    for (const [name, text] of Object.entries(files)) z.file(name, text);
    return z.generateAsync({ type: 'uint8array' });
  };

  it('reads the circuit and the sketch, and names the libraries', async () => {
    const { project, warnings } = await readWokwiZip(await zip({
      'diagram.json': diagram, 'sketch.ino': 'void setup() {}', 'pins.h': '#define A 1', 'libraries.txt': '# comment\nServo\n', 'wokwi-project.txt': 'x', 'main.py': 'x',
    }), 'demo');
    expect(project.name).toBe('demo');
    expect(project.parts[0].label).toBe('led1');
    expect(project.files.map((f) => f.name).sort()).toEqual(['pins.h', 'sketch.ino']);
    expect(project.files.find((f) => f.id === project.mainFileId)?.name).toBe('sketch.ino');
    expect(warnings).toEqual([expect.stringContaining('Servo'), expect.stringContaining('main.py')]);
  });

  it('explains what is wrong with other files', async () => {
    await expect(readWokwiZip(new Uint8Array([1, 2, 3]), 'x')).rejects.toThrow(/valid ZIP/);
    await expect(readWokwiZip(await zip({ 'a.txt': '' }), 'x')).rejects.toThrow(/no diagram\.json/);
    await expect(readWokwiZip(await zip({ 'diagram.json': '{' }), 'x')).rejects.toThrow(/not valid JSON/);
  });
});
