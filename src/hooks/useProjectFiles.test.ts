import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProjectStore } from '../project/projectStore';
import { buildFritzingExport, buildKicadNetlist, saveProjectToCloud } from './useProjectFiles';
import { EXAMPLE_SKETCHES } from '../project/examples';

const store = () => useProjectStore.getState();
let sent: { _id?: string; projectName: string }[];

beforeEach(() => {
  sent = [];
  store().newProject();
  // Like the server: update the given document, or make a new one.
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    const body = JSON.parse(init.body as string);
    sent.push(body);
    return new Response(JSON.stringify({ success: true, id: body._id ?? `doc${sent.length}` }));
  });
});

describe('templates and KiCad / Fritzing export (#24)', () => {
  it('provides pre-wired runnable starter templates', () => {
    const blink = EXAMPLE_SKETCHES.find((e) => e.name === 'Blink');
    expect(blink?.parts?.length).toBeGreaterThanOrEqual(3);
    expect(blink?.wires?.length).toBeGreaterThanOrEqual(3);
  });

  it('exports valid KiCad S-expression netlist and Fritzing XML', () => {
    const blink = EXAMPLE_SKETCHES.find((e) => e.name === 'Blink')!;
    const kicad = buildKicadNetlist({ name: 'Blink Test', parts: blink.parts!, wires: blink.wires! });
    expect(kicad).toContain('(export (version "E")');
    expect(kicad).toContain('(comp (ref "U1")');
    expect(kicad).toContain('(net (code "1")');

    const fritz = buildFritzingExport({ name: 'Blink Test', parts: blink.parts!, wires: blink.wires! });
    expect(fritz).toContain('<module fritzingVersion=');
    expect(fritz).toContain('<instance moduleIdRef="arduino-uno"');
    expect(fritz).toContain('<wire from="tpl-uno:13"');
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('saving to the cloud', () => {
  it('updates the same copy when the name is unchanged', async () => {
    expect(await saveProjectToCloud('Blink')).toBe('created');
    expect(await saveProjectToCloud('Blink')).toBe('updated');
    expect(sent.map((s) => s._id)).toEqual([undefined, 'doc1']);
  });

  it('makes a separate copy under a new name, and for a new project', async () => {
    await saveProjectToCloud('A');
    await saveProjectToCloud('B');
    store().newProject();
    await saveProjectToCloud('B');
    expect(sent.map((s) => s._id)).toEqual([undefined, undefined, undefined]);
  });

  it('does not tie a project opened during the save to the saved copy', async () => {
    const saving = saveProjectToCloud('A');
    store().newProject();
    await saving;
    expect(store().cloud).toBeNull();
  });
});

describe('templates and KiCad / Fritzing export (#24)', () => {
  it('provides pre-wired runnable starter templates', () => {
    const blink = EXAMPLE_SKETCHES.find((e) => e.name === 'Blink');
    expect(blink?.parts?.length).toBeGreaterThanOrEqual(3);
    expect(blink?.wires?.length).toBeGreaterThanOrEqual(3);
  });

  it('exports valid KiCad S-expression netlist and Fritzing XML', () => {
    const blink = EXAMPLE_SKETCHES.find((e) => e.name === 'Blink')!;
    const kicad = buildKicadNetlist({ name: 'Blink Test', parts: blink.parts!, wires: blink.wires! });
    expect(kicad).toContain('(export (version "E")');
    expect(kicad).toContain('(comp (ref "U1")');
    expect(kicad).toContain('(net (code "1")');

    const fritz = buildFritzingExport({ name: 'Blink Test', parts: blink.parts!, wires: blink.wires! });
    expect(fritz).toContain('<module fritzingVersion=');
    expect(fritz).toContain('<instance moduleIdRef="arduino-uno"');
    expect(fritz).toContain('<wire from="tpl-uno:13"');
  });
});
