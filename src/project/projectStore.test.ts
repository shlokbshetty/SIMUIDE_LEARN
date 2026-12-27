import { beforeEach, describe, expect, it } from 'vitest';
import { useProjectStore, sketchFilesForBuild } from './projectStore';
import { emptyProject } from './starter';

const store = () => useProjectStore.getState();

beforeEach(() => {
  store().loadProject(emptyProject());
});

describe('project store', () => {
  it('gives each part a random id and the next free label', () => {
    const a = store().addPart('resistor', 0, 0);
    const b = store().addPart('resistor', 0, 0);
    expect(a.id).not.toBe(b.id);
    expect(a.id).not.toMatch(/^arduino/);
    expect([a.label, b.label]).toEqual(['R1', 'R2']);
  });

  it('counts when another circuit takes over, but not edits or undo', () => {
    const count = () => store().replaced;
    let before = count();
    const uno = store().addPart('arduino-uno', 0, 0);
    store().applyCircuitSnapshot([uno], []);
    store().clearCircuit();
    store().undo();
    expect(count()).toBe(before);

    before = count();
    store().replaceCircuit([], []);
    expect(count()).toBe(before + 1);
    store().undo();
    expect(store().parts).toEqual([uno]);
    store().newProject();
    expect(count()).toBe(before + 2);
    expect(store().getProject()).not.toHaveProperty('replaced');
  });

  it('removes a part together with its wires', () => {
    const uno = store().addPart('arduino-uno', 0, 0);
    const led = store().addPart('led', 0, 0);
    const r = store().addPart('resistor', 0, 0);
    store().addWire({ partId: uno.id, pin: '13' }, { partId: r.id, pin: '1' }, 'g');
    store().addWire({ partId: r.id, pin: '2' }, { partId: led.id, pin: 'A' }, 'g');
    store().removeParts([led.id]);
    expect(store().parts.map((p) => p.id)).toEqual([uno.id, r.id]);
    expect(store().wires).toHaveLength(1);
    expect(store().wires[0].to.partId).toBe(r.id);
  });

  it('ignores a duplicate or self wire', () => {
    const a = store().addPart('resistor', 0, 0);
    const b = store().addPart('led', 0, 0);
    expect(store().addWire({ partId: a.id, pin: '1' }, { partId: a.id, pin: '1' }, 'g')).toBeNull();
    store().addWire({ partId: a.id, pin: '1' }, { partId: b.id, pin: 'A' }, 'g');
    expect(store().addWire({ partId: b.id, pin: 'A' }, { partId: a.id, pin: '1' }, 'g')).toBeNull();
    expect(store().wires).toHaveLength(1);
  });

  it('undoes and redoes circuit changes', () => {
    const a = store().addPart('resistor', 0, 0);
    store().moveParts([a.id], 20, 40);
    expect(store().parts[0]).toMatchObject({ x: 20, y: 40 });
    store().undo();
    expect(store().parts[0]).toMatchObject({ x: 0, y: 0 });
    store().undo();
    expect(store().parts).toHaveLength(0);
    expect(store().undo()).toBe(false);
    store().redo();
    store().redo();
    expect(store().parts[0]).toMatchObject({ x: 20, y: 40 });
  });

  it('records one history entry per drag', () => {
    const a = store().addPart('resistor', 0, 0);
    const before = store().past.length;
    store().moveParts([a.id], 100, 60);
    expect(store().past.length).toBe(before + 1);
  });

  it('keeps edits of one gesture as one undo step', () => {
    const s = store().addPart('dht22', 0, 0);
    const steps = store().past.length;
    const temperature = () => store().parts[0].attrs.temperature;
    store().editPart(s.id, { attrs: { temperature: '10' } }, 'drag-1');
    store().editPart(s.id, { attrs: { temperature: '20' } }, 'drag-1');
    expect(store().past).toHaveLength(steps + 1);
    store().editPart(s.id, { attrs: { temperature: '30' } }, 'drag-2');
    expect(store().past).toHaveLength(steps + 2);
    store().undo();
    expect(temperature()).toBe('20');
    store().undo();
    expect(temperature()).toBeUndefined();
  });

  it('keeps a run of nudges as one undo step', () => {
    const a = store().addPart('resistor', 0, 0);
    const b = store().addPart('led', 200, 0);
    const steps = store().past.length;
    store().moveParts([a.id], 20, 0, 'nudge-a');
    store().moveParts([a.id], 0, 20, 'nudge-a');
    expect(store().past).toHaveLength(steps + 1);
    store().moveParts([b.id], 20, 0, 'nudge-b');
    expect(store().past).toHaveLength(steps + 2);
    store().undo();
    store().undo();
    expect(store().parts.map((p) => [p.x, p.y])).toEqual([[0, 0], [200, 0]]);
  });

  it('ends a gesture when the circuit changes in between', () => {
    const s = store().addPart('dht22', 0, 0);
    store().editPart(s.id, { attrs: { humidity: '10' } }, 'drag');
    store().moveParts([s.id], 20, 0);
    const steps = store().past.length;
    store().editPart(s.id, { attrs: { humidity: '20' } }, 'drag');
    expect(store().past).toHaveLength(steps + 1);
  });

  it('adds no undo step for an edit that changes nothing', () => {
    const r = store().addPart('resistor', 0, 0, { value: '220' });
    const { past } = store();
    store().editPart(r.id, { label: r.label, rotation: 0, attrs: { value: '220' } });
    store().editPart('missing', { label: 'X' });
    expect(store().past).toBe(past);
  });

  it('copies the selection, including wires inside it, and pastes new ids', () => {
    const a = store().addPart('resistor', 0, 0);
    const b = store().addPart('led', 0, 0);
    store().addWire({ partId: a.id, pin: '2' }, { partId: b.id, pin: 'A' }, 'g');
    store().select([a.id, b.id]);
    expect(store().copySelection()).toBe(2);
    expect(store().paste()).toBe(2);
    const { parts, wires, selectedIds } = store();
    expect(parts).toHaveLength(4);
    expect(wires).toHaveLength(2);
    expect(new Set(parts.map((p) => p.id)).size).toBe(4);
    expect(selectedIds).toHaveLength(2);
    expect(parts.map((p) => p.label).sort()).toEqual(['D1', 'D2', 'R1', 'R2']);
    const pasted = wires[1];
    expect(selectedIds).toContain(pasted.from.partId);
    expect(selectedIds).toContain(pasted.to.partId);
  });

  it('reads sketch files at build time', () => {
    const main = store().files[0];
    store().setFileContent(main.id, 'void setup(){}void loop(){}');
    expect(sketchFilesForBuild()).toEqual([{ name: main.name, content: 'void setup(){}void loop(){}' }]);
  });

  it('keeps at least one file', () => {
    store().deleteFile(store().files[0].id);
    expect(store().files).toHaveLength(1);
  });

  it('rotates parts with wrap-around and one undo step per batch', () => {
    const a = store().addPart('resistor', 0, 0);
    const b = store().addPart('led', 20, 0);
    store().rotatePart(a.id, 90);
    expect(store().parts.find((p) => p.id === a.id)?.rotation).toBe(90);
    store().rotatePart(a.id, -180);
    expect(store().parts.find((p) => p.id === a.id)?.rotation).toBe(270);
    store().rotatePart(a.id, 90);
    expect(store().parts.find((p) => p.id === a.id)?.rotation).toBe(0);

    const before = store().past.length;
    store().rotateParts([a.id, b.id], 90);
    expect(store().past.length).toBe(before + 1);
    expect(store().parts.map((p) => p.rotation)).toEqual([90, 90]);
    store().undo();
    expect(store().parts.map((p) => p.rotation)).toEqual([0, 0]);
  });

  it('moves and places several parts as one undo step each', () => {
    const a = store().addPart('resistor', 0, 0);
    const b = store().addPart('led', 35, 20);
    const at = () => store().parts.map((p) => [p.x, p.y]);
    const before = store().past.length;
    store().moveParts([a.id, b.id], 40, 20);
    expect(at()).toEqual([[40, 20], [75, 40]]);
    store().placeParts(new Map([[a.id, { x: 5, y: 6 }], [b.id, { x: 7, y: 8 }]]));
    expect(at()).toEqual([[5, 6], [7, 8]]);
    expect(store().past.length).toBe(before + 2);
    store().undo();
    expect(at()).toEqual([[40, 20], [75, 40]]);
    store().undo();
    expect(at()).toEqual([[0, 0], [35, 20]]);
  });

  it('adds no undo step when parts are already in place', () => {
    const a = store().addPart('resistor', 10, 10);
    const before = store().past.length;
    store().placeParts(new Map([[a.id, { x: 10 + 1e-9, y: 10 }]]));
    expect(store().past.length).toBe(before);
  });

  it('duplicates the selection with its inner wires, leaving the clipboard alone', () => {
    const a = store().addPart('resistor', 0, 0);
    const b = store().addPart('led', 0, 0);
    const c = store().addPart('buzzer', 0, 0);
    store().addWire({ partId: a.id, pin: '2' }, { partId: b.id, pin: 'A' }, 'g');
    store().addWire({ partId: b.id, pin: 'C' }, { partId: c.id, pin: '1' }, 'g');
    store().select([c.id]);
    store().copySelection();
    const clipboard = store().clipboard;
    store().select([a.id, b.id]);
    const before = store().past.length;
    expect(store().duplicateSelection()).toBe(2);
    expect(store().past.length).toBe(before + 1);
    expect(store().clipboard).toBe(clipboard);
    expect(store().parts).toHaveLength(5);
    expect(store().wires).toHaveLength(3);
    const copy = store().wires[2];
    expect([copy.from.partId, copy.to.partId]).toEqual(store().selectedIds);
    store().undo();
    expect(store().parts).toHaveLength(3);
    store().clearSelection();
    expect(store().duplicateSelection()).toBe(0);
  });

  describe('wires', () => {
    const wired = (bends?: { x: number; y: number }[]) => {
      const a = store().addPart('resistor', 0, 0);
      const b = store().addPart('led', 200, 0);
      const w = store().addWire({ partId: a.id, pin: '2' }, { partId: b.id, pin: 'A' }, '#000000', bends)!;
      return { a, b, w, wire: () => store().wires[0] };
    };

    it('undoes and redoes colours and bends', () => {
      const { w, wire } = wired();
      expect(wire()).not.toHaveProperty('bends');
      store().editWire(w.id, { color: '#ff0000' });
      store().editWire(w.id, { bends: [{ x: 5, y: 6 }] });
      store().undo();
      expect(wire()).toEqual({ ...w, color: '#ff0000' });
      store().undo();
      expect(wire().color).toBe('#000000');
      store().redo();
      store().redo();
      expect(wire()).toEqual({ ...w, color: '#ff0000', bends: [{ x: 5, y: 6 }] });
      store().editWire(w.id, { bends: [] });
      expect(wire()).not.toHaveProperty('bends');
    });

    it('adds no undo step when nothing changes', () => {
      const { w } = wired([{ x: 1, y: 1 }]);
      const { past } = store();
      store().editWire(w.id, { color: '#000000', bends: [{ x: 1, y: 1 }] });
      store().removeWires(['missing']);
      expect(store().past).toBe(past);
    });

    it('moves bends with both ends, but not with one', () => {
      const { a, b, wire } = wired([{ x: 100, y: 50 }]);
      store().moveParts([a.id, b.id], 20, 40);
      expect(wire().bends).toEqual([{ x: 120, y: 90 }]);
      store().moveParts([a.id], 20, 0);
      expect(wire().bends).toEqual([{ x: 120, y: 90 }]);
      store().placeParts(new Map([a, b].map(({ id }) => {
        const p = store().parts.find((x) => x.id === id)!;
        return [id, { x: p.x - 20, y: p.y }];
      })));
      expect(wire().bends).toEqual([{ x: 100, y: 90 }]);
      store().undo();
      expect(wire().bends).toEqual([{ x: 120, y: 90 }]);
    });

    it('copies bends along with the parts', () => {
      const { a, b } = wired([{ x: 100, y: 50 }]);
      store().select([a.id, b.id]);
      store().duplicateSelection();
      expect(store().wires[1].bends).toEqual([{ x: 140, y: 90 }]);
      expect(store().wires[0].bends).toEqual([{ x: 100, y: 50 }]);
    });

    it('never selects a wire and parts together', () => {
      const { a, w } = wired();
      store().selectWire(w.id);
      expect(store().selectedIds).toEqual([]);
      store().toggleSelect(a.id);
      expect(store().selectedWireId).toBeNull();
      store().selectWire(w.id);
      store().editWire(w.id, { color: '#ffffff' });
      expect(store().selectedWireId).toBe(w.id);
      store().removeParts([a.id]);
      expect(store().selectedWireId).toBeNull();
    });
  });

  it('toggles parts in and out of the selection', () => {
    store().select(['a']);
    store().toggleSelect('b');
    expect(store().selectedIds).toEqual(['a', 'b']);
    store().toggleSelect('a');
    expect(store().selectedIds).toEqual(['b']);
  });

  it('undoes and redoes an entire batched circuit + code transaction in one step', () => {
    const originalCode = store().files[0].content;
    const fileId = store().mainFileId;
    const pastBefore = store().past.length;

    store().beginBatch();
    const uno = store().addPart('arduino-uno', 60, 120);
    const r = store().addPart('resistor', 300, 120);
    const led = store().addPart('led-green', 460, 120);
    store().addWire({ partId: uno.id, pin: '12' }, { partId: r.id, pin: '1' }, '#16a34a');
    store().addWire({ partId: r.id, pin: '2' }, { partId: led.id, pin: 'A' }, '#16a34a');
    store().setFileContent(fileId, 'void setup(){pinMode(12,OUTPUT);} void loop(){digitalWrite(12,HIGH);}');
    store().commitBatch();

    expect(store().past.length).toBe(pastBefore + 1);
    expect(store().parts).toHaveLength(3);
    expect(store().wires).toHaveLength(2);
    expect(store().files[0].content).toContain('pinMode(12,OUTPUT)');

    // One Ctrl+Z restores BOTH circuit and sketch
    expect(store().undo()).toBe(true);
    expect(store().parts).toHaveLength(0);
    expect(store().wires).toHaveLength(0);
    expect(store().files[0].content).toBe(originalCode);

    // One Ctrl+Y re-applies BOTH
    expect(store().redo()).toBe(true);
    expect(store().parts).toHaveLength(3);
    expect(store().wires).toHaveLength(2);
    expect(store().files[0].content).toContain('pinMode(12,OUTPUT)');
  });
});
