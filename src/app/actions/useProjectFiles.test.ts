import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProjectStore } from '../../project/projectStore';
import { saveProjectToCloud } from './useProjectFiles';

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
