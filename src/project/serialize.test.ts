import { describe, expect, it } from 'vitest';
import cloudExample from '../../examples/circuit-diagram-mongodb.json';
import { fromJSON, parseProject, stringifyProject, ProjectFormatError } from './serialize';
import { starterProject } from './starter';

describe('serialize', () => {
  it('round-trips a project, code included', () => {
    const p = starterProject();
    const { project, warnings } = parseProject(stringifyProject(p));
    expect(project).toEqual(p);
    expect(warnings).toEqual([]);
  });

  it('drops wires to missing parts and says so', () => {
    const p = starterProject();
    p.wires.push({ id: 'w', from: { partId: 'gone', pin: '1' }, to: { partId: p.parts[0].id, pin: '13' }, color: 'g' });
    const { project, warnings } = fromJSON(JSON.parse(stringifyProject(p)));
    expect(project.wires).toHaveLength(3);
    expect(warnings[0]).toMatch(/1 wire/);
  });

  it('keeps wire colours and bends, and drops malformed bends', () => {
    const p = starterProject();
    p.wires[0] = { ...p.wires[0], color: '#9333ea', bends: [{ x: 10, y: 20.5 }, { x: 30, y: 40 }] };
    expect(parseProject(stringifyProject(p)).project).toEqual(p);

    const raw = JSON.parse(stringifyProject(p));
    raw.wires[0].bends = [{ x: 1, y: 2 }, { x: '3', y: 4 }, null, { x: 5 }];
    raw.wires[1].bends = 'none';
    const { project } = fromJSON(raw);
    expect(project.wires[0].bends).toEqual([{ x: 1, y: 2 }]);
    expect(project.wires[1]).not.toHaveProperty('bends');
  });

  it('rejects files from a newer version and non-projects', () => {
    expect(() => fromJSON({ format: 'simuide-project', version: 2 })).toThrow(/newer version/);
    expect(() => fromJSON({ hello: 1 })).toThrow(ProjectFormatError);
    expect(() => parseProject('{')).toThrow(/not valid JSON/);
  });

  it('migrates the old canvas JSON', () => {
    const old = {
      components: [
        { id: '1', type: 'arduino-uno', label: 'U1', x: 140, y: 150, rotation: 0, selected: false },
        { id: '1700000000000', type: 'led', label: 'D1', x: 470, y: 175, rotation: 0, selected: true, attrs: { color: 'red' } },
      ],
      wires: [
        { id: 'w-1', fromComponentId: '1', fromPinName: '13', toComponentId: '1700000000000', toPinName: 'A', color: '#1b9e1b' },
        { id: 'w-2', fromComponentId: '1', fromPinName: 'GND.1', toComponentId: 'deleted', toPinName: 'C', color: '#000' },
      ],
    };
    const { project, warnings } = fromJSON(old);
    expect(project.parts.map((p) => p.type)).toEqual(['arduino-uno', 'led']);
    expect(project.parts[1].attrs).toEqual({ color: 'red' });
    expect(project.wires).toEqual([
      { id: 'w-1', from: { partId: '1', pin: '13' }, to: { partId: '1700000000000', pin: 'A' }, color: '#1b9e1b' },
    ]);
    expect(project.files).toHaveLength(1);
    expect(warnings.join(' ')).toMatch(/without its sketch/);
    expect(warnings.join(' ')).toMatch(/1 wire/);
  });

  it('migrates an old cloud document, keeping its code', () => {
    const doc = structuredClone(cloudExample) as typeof cloudExample & { code?: string };
    doc.code = 'void setup(){}\nvoid loop(){}';
    const { project } = fromJSON(doc);
    expect(project.parts.length).toBe(doc.components.length);
    expect(project.parts[0]).toMatchObject({ type: 'led', x: 120, y: 85 });
    expect(project.files[0].content).toBe(doc.code);
    expect(project.name).toBe('LED Circuit');
  });

  it('reads a new-format cloud document', () => {
    const p = starterProject();
    const { project } = fromJSON({ _id: 'x', projectName: 'Blink', project: JSON.parse(stringifyProject(p)) });
    expect(project.parts).toEqual(p.parts);
  });
});
