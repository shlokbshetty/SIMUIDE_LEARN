import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeLearnProgress,
  pushProgressToServer,
  syncProgressFromServer,
} from '../../public/curriculum/preview/lab-engine.mjs';

test('mergeLearnProgress unions completedLabs and preserves local steps', () => {
  const merged = mergeLearnProgress(
    { completedLabs: ['m0-l1'], stepDoneByLesson: { 'm1-l1': ['predict'] }, lastLessonId: 'm1-l1' },
    { completedLabs: ['m0-l1', 'm0-l2'], stepDoneByLesson: { 'm0-l2': ['wire'] }, lastLessonId: 'm0-l2' }
  );
  assert.deepEqual(merged.completedLabs, ['m0-l1', 'm0-l2']);
  assert.deepEqual(merged.stepDoneByLesson, { 'm0-l2': ['wire'], 'm1-l1': ['predict'] });
  assert.equal(merged.lastLessonId, 'm1-l1');
});

test('syncProgressFromServer and pushProgressToServer handle auth token and offline fallback', async () => {
  assert.equal(await syncProgressFromServer(null), null);
  assert.equal(await pushProgressToServer(null, { completedLabs: [] }), false);

  let seenAuth = '';
  let seenMethod = '';
  const mockFetch = async (_url, init) => {
    seenAuth = init?.headers?.Authorization || '';
    seenMethod = init?.method || 'GET';
    return { ok: true, json: async () => ({ progress: { completedLabs: ['m0-l1'] } }) };
  };

  const fetched = await syncProgressFromServer('tok-123', mockFetch);
  assert.equal(seenAuth, 'Bearer tok-123');
  assert.equal(seenMethod, 'GET');
  assert.deepEqual(fetched, { completedLabs: ['m0-l1'] });

  const pushed = await pushProgressToServer('tok-123', { completedLabs: ['m0-l1', 'm1-l1'] }, mockFetch);
  assert.equal(pushed, true);
  assert.equal(seenMethod, 'PUT');

  const failingFetch = async () => { throw new Error('offline'); };
  assert.equal(await syncProgressFromServer('tok-123', failingFetch), null);
  assert.equal(await pushProgressToServer('tok-123', { completedLabs: [] }, failingFetch), false);
});
