import { describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import { deflateRawSync } from 'node:zlib';
import { createShareLink, LONG_LINK, MAX_LINK, readSharedData, sharedData } from './shareLink';
import { stringifyProject } from './serialize';
import { starterProject } from './starter';

const ORIGIN = 'https://simuide.test';
const dataOf = (link: string) => sharedData(new URL(link).hash)!;
const pack = (text: string) => `1.${deflateRawSync(text).toString('base64url')}`;

describe('share links', () => {
  it('bring a project back, with its files, bends and any language', async () => {
    const p = starterProject();
    p.name = 'Ampel – 信号 🚦';
    p.files.push({ id: 'second', name: 'pins.h', content: '// größer als √2 — привет' });
    p.wires[0] = { ...p.wires[0], color: '#9333ea', bends: [{ x: 10, y: 20 }] };
    const link = await createShareLink(p, ORIGIN);
    const url = new URL(link);
    expect(url.pathname + url.search).toBe('/sandbox');
    expect(url.hash).toMatch(/^#circuit=1\.[\w-]+$/);
    expect(link.length).toBeLessThan(LONG_LINK);

    const { project, warnings } = await readSharedData(dataOf(link));
    expect(warnings).toEqual([]);
    expect(project.name).toBe(p.name);
    expect(project.parts.map(({ id: _id, ...rest }) => rest)).toEqual(p.parts.map(({ id: _id, ...rest }) => rest));
    expect(project.files.map((f) => [f.name, f.content])).toEqual(p.files.map((f) => [f.name, f.content]));
    expect(project.files.find((f) => f.id === project.mainFileId)?.name).toBe(p.files.find((f) => f.id === p.mainFileId)?.name);
    const joined = (q: typeof p) => q.wires.map((w) => [w.color, w.bends, ...[w.from, w.to].map((e) => `${q.parts.find((x) => x.id === e.partId)?.label}:${e.pin}`)]);
    expect(joined(project)).toEqual(joined(p));
  });

  it('refuse a project that is too large', async () => {
    const p = starterProject();
    p.files[0].content = randomBytes(MAX_LINK).toString('hex');
    await expect(createShareLink(p, ORIGIN)).rejects.toThrow(/too large/);
    p.files[0].content = 'x'.repeat(3_000_000);
    await expect(createShareLink(p, ORIGIN)).rejects.toThrow(/too large/);
  });

  it('explain damaged, cut, newer and oversized links', async () => {
    const data = dataOf(await createShareLink(starterProject(), ORIGIN));
    for (const bad of ['', 'nonsense', '1.', '1.%%%', data.slice(0, -20), data.slice(0, 12), pack('not json'), pack('{"hello":1}')]) {
      await expect(readSharedData(bad), bad).rejects.toThrow(/damaged or incomplete/);
    }
    await expect(readSharedData(data.replace(/^1/, '2'))).rejects.toThrow(/newer version/);
    await expect(readSharedData(pack(`"${'a'.repeat(5_000_000)}"`))).rejects.toThrow(/too large/);
    await expect(readSharedData(pack(stringifyProject(starterProject())))).resolves.toBeTruthy();
  });

  it('are only looked for under their own name', () => {
    expect(sharedData('')).toBeNull();
    expect(sharedData('#section')).toBeNull();
    expect(sharedData('#circuit=1.abc')).toBe('1.abc');
  });
});
