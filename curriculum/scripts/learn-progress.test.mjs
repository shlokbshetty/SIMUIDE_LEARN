import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  CERTIFICATES, applyBackup, certificateStatus, completionDate, createBackup, fromCloudProgress, lessonsWorkedOn, loadProgressStore,
  markLessonComplete, mergeLearnProgress, normalizeProgress, readBackup, saveCanvas, savedCanvas, saveProgressStore, switchOwner, toCloudProgress,
} from '../../public/curriculum/preview/progress.mjs';

const dir = new URL('../lessons/', import.meta.url);
const lessons = readdirSync(dir).filter((f) => f !== 'index.json').sort().map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
const blink = lessons.find((l) => l.id === 'm1-l1-blink-external-led');
const CODE_KEY = `${blink.id}::arduino-cpp`;
const WIRES = [['uno:8', 'r1:1', 'green', []], ['led1:C', 'uno:GND.1', 'black', []]];
const CANVAS = { wires: WIRES, positions: { led1: { x: 480, y: 64 } }, rotations: { r1: 90 }, attrs: { r1: { value: '330' }, led1: { color: 'blue' } } };

function progress(changes = {}) {
  const store = normalizeProgress({ completedLabs: ['m0-l1-breadboard'], stepDoneByLesson: { [blink.id]: ['theory', 'build'] }, codeByKey: { [CODE_KEY]: 'void setup() {}' }, ...changes });
  saveCanvas(store, blink.id, structuredClone(CANVAS), new Date('2026-12-01T10:00:00Z'));
  return store;
}
const read = (backup) => readBackup(typeof backup === 'string' ? backup : JSON.stringify(backup), lessons);
/** A valid backup with one thing changed. */
function damaged(change) {
  const backup = createBackup(progress(), lessons);
  change(backup.progress, backup);
  return JSON.parse(JSON.stringify(backup));
}

// ── Storage and migration ──

test('progress saved before wires and dates were kept still loads', () => {
  const old = { teacherMode: true, lastLessonId: 'm0-l2-complete-circuit', completedLabs: ['m0-l1-breadboard'], stepDoneByLesson: { a: ['theory'] }, codeByKey: { k: 'x' }, calcByLesson: { a: '10' } };
  const store = normalizeProgress(old);
  assert.deepEqual({ ...store, ...old }, store);
  assert.deepEqual([store.canvasByLesson, store.completedAtByLesson], [{}, {}]);
});

test('damaged storage falls back to empty progress', () => {
  const saved = {};
  globalThis.localStorage = { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = v; } };
  try {
    assert.deepEqual(loadProgressStore(), normalizeProgress(null));
    for (const raw of ['{', 'null', '[]', '"x"', '{"completedLabs":"m0","canvasByLesson":[],"stepDoneByLesson":{"a":1}}']) {
      saved['simuide.learn.v1'] = raw;
      assert.deepEqual(loadProgressStore(), normalizeProgress(null), raw);
    }
    saveProgressStore(progress());
    assert.deepEqual(loadProgressStore(), progress());
  } finally {
    delete globalThis.localStorage;
  }
});

// ── Whose progress it is ──

/** Runs with an empty localStorage. */
function onDevice(run) {
  const saved = new Map();
  globalThis.localStorage = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => { saved.set(k, String(v)); }, removeItem: (k) => { saved.delete(k); } };
  try { run(saved); } finally { delete globalThis.localStorage; }
}
const finish = (id) => { const store = loadProgressStore(); markLessonComplete(store, id); saveProgressStore(store); };
const done = () => loadProgressStore().completedLabs;
const never = () => assert.fail('asked about guest work');

test('accounts on one device keep their progress apart, and find it again', () => onDevice(() => {
  switchOwner('ana', never);
  finish('m0-l1-breadboard');
  assert.equal(switchOwner('ana', never), false, 'still the same learner');
  assert.equal(switchOwner(null, never), true);
  assert.deepEqual(done(), [], 'a guest starts afresh');
  assert.equal(switchOwner('ben', never), true);
  assert.deepEqual(done(), []);
  finish('m0-l2-complete-circuit');
  switchOwner('ana', never);
  assert.deepEqual(done(), ['m0-l1-breadboard']);
  switchOwner('ben', never);
  assert.deepEqual(done(), ['m0-l2-complete-circuit']);
}));

test('work done as a guest is only added to an account that accepts it', () => onDevice(() => {
  switchOwner(null, never);
  finish('m0-l1-breadboard');
  const asked = [];
  switchOwner('ana', (n) => { asked.push(n); return false; });
  assert.deepEqual([asked, done()], [[1], []]);
  finish('m0-l2-complete-circuit');

  switchOwner(null, never);
  assert.deepEqual(done(), ['m0-l1-breadboard'], 'kept for guests');
  switchOwner('ana', () => true);
  assert.deepEqual([...done()].sort(), ['m0-l1-breadboard', 'm0-l2-complete-circuit']);
  switchOwner(null, never);
  assert.deepEqual(done(), [], 'it now belongs to the account');
}));

test('progress from before owners were kept stays with whoever is using it', () => onDevice(() => {
  finish('m0-l1-breadboard');
  assert.equal(switchOwner('ana', never), false);
  assert.deepEqual(done(), ['m0-l1-breadboard']);
  switchOwner('ben', never);
  assert.deepEqual(done(), []);
}));

test('nothing is lost when the storage is full', () => onDevice((saved) => {
  switchOwner('ana', never);
  finish('m0-l1-breadboard');
  localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
  assert.equal(switchOwner('ben', never), false);
  assert.deepEqual(done(), ['m0-l1-breadboard']);
  assert.equal(saved.get('simuide.learn.owner'), 'ana');
}));

test('any kind of work in a lesson counts, once', () => {
  assert.deepEqual(lessonsWorkedOn(null), []);
  assert.deepEqual(lessonsWorkedOn(progress({ calcByLesson: { a: '1' } })).sort(), ['a', 'm0-l1-breadboard', blink.id].sort());
});

// ── Wires ──

test("a lesson's canvas comes back exactly as it was left", () => {
  const stored = JSON.parse(JSON.stringify(progress()));
  assert.deepEqual(savedCanvas(stored, blink), CANVAS);
  assert.equal(savedCanvas(stored, lessons[0]), null);
});

test('an emptied canvas is remembered, not replaced by the starting wires', () => {
  const store = progress();
  saveCanvas(store, blink.id, { wires: [], positions: {}, rotations: {}, attrs: {} });
  assert.deepEqual(savedCanvas(store, blink).wires, []);
});

test('every lesson keeps its own target and fault wires', () => {
  for (const lesson of lessons) {
    const { targetConnections, faultDiagram } = lesson.rightPane.canvas;
    for (const wires of [targetConnections, (lesson.faultDiagram || faultDiagram).connections]) {
      const store = normalizeProgress(null);
      saveCanvas(store, lesson.id, { wires });
      assert.deepEqual(savedCanvas(store, lesson).wires.map((w) => w.slice(0, 3)), wires.map((w) => w.slice(0, 3)), lesson.id);
    }
  }
});

test('parts a lesson no longer has, and values that are not plain, are dropped', () => {
  const store = normalizeProgress(null);
  saveCanvas(store, blink.id, {
    wires: [...WIRES, ['gone:1', 'uno:8', 'red', []], ['uno:8', 'r1:<b>', 'red', []], 'x', ['uno:8', 'r1:2', '"/><script>', []]],
    positions: { gone: { x: 1, y: 1 }, r1: { x: '1', y: 2 }, led1: { x: 1e9, y: 0 } },
    rotations: { r1: 45 },
    attrs: { led1: { onclick: 'alert(1)', color: 'red;x' }, r1: { value: '220', onload: 'x' } },
  });
  assert.deepEqual(savedCanvas(store, blink), { wires: [...WIRES, ['uno:8', 'r1:2', 'green', []]], positions: {}, rotations: {}, attrs: { r1: { value: '220' } } });
});

// ── Merging and the cloud ──

test('merging loses nothing finished on either device, and keeps the newer canvas', () => {
  const local = progress({ stepDoneByLesson: { [blink.id]: ['theory'] }, completedAtByLesson: { a: '2026-12-05T00:00:00.000Z' } });
  const remote = progress({ completedLabs: ['m0-l2-complete-circuit'], stepDoneByLesson: { [blink.id]: ['build'] }, completedAtByLesson: { a: '2026-12-02T00:00:00.000Z', b: '2026-12-03T00:00:00.000Z' } });
  saveCanvas(remote, blink.id, { ...CANVAS, wires: [] }, new Date('2026-12-02T00:00:00Z'));
  const merged = mergeLearnProgress(local, remote);
  assert.deepEqual(merged.completedLabs, ['m0-l1-breadboard', 'm0-l2-complete-circuit']);
  assert.deepEqual(merged.stepDoneByLesson[blink.id], ['theory', 'build']);
  assert.deepEqual(merged.completedAtByLesson, { a: '2026-12-02T00:00:00.000Z', b: '2026-12-03T00:00:00.000Z' });
  assert.deepEqual(savedCanvas(merged, blink).wires, []);
  assert.deepEqual(savedCanvas(mergeLearnProgress(remote, local), blink).wires, []);
});

test('slips and hints from two devices are not counted twice', () => {
  const local = progress({ practiceByLesson: { a: { misses: { compile: 2, theory: 1 }, hints: 1 }, c: { misses: {}, hints: 1 } } });
  const remote = progress({ practiceByLesson: { a: { misses: { compile: 5 }, hints: 0 }, b: { misses: {}, hints: 3 } } });
  const expected = { a: { misses: { compile: 5, theory: 1 }, hints: 1 }, b: { misses: {}, hints: 3 }, c: { misses: {}, hints: 1 } };
  assert.deepEqual(mergeLearnProgress(local, remote).practiceByLesson, expected);
  assert.deepEqual(fromCloudProgress(toCloudProgress(mergeLearnProgress(remote, local))).practiceByLesson, expected);
});

test('the cloud copy has no lists inside lists, which Firestore rejects, and reads back the same', () => {
  const nested = (value, inList = false) => (Array.isArray(value) ? inList || value.some((v) => nested(v, true)) : value && typeof value === 'object' ? Object.values(value).some((v) => nested(v)) : false);
  const doc = toCloudProgress(progress());
  assert.equal(nested(doc), false);
  assert.deepEqual(fromCloudProgress({ ...doc, updatedAt: {} }).canvasByLesson, progress().canvasByLesson);
  assert.deepEqual(fromCloudProgress(doc).completedLabs, ['m0-l1-breadboard']);
});

test('a cloud copy from before wires were kept, or a damaged one, is still read', () => {
  assert.deepEqual(fromCloudProgress({ completedLabs: ['a'] }).canvasByLesson, {});
  assert.deepEqual(fromCloudProgress({ completedLabs: ['a'], canvasJson: '{' }).completedLabs, ['a']);
  assert.equal(fromCloudProgress(null), null);
});

// ── Backup ──

test('a backup restores everything on a new device', () => {
  const before = progress({ completedAtByLesson: { 'm0-l1-breadboard': '2026-12-01T09:00:00.000Z' }, calcByLesson: { [blink.id]: '15' }, explainByLesson: { [blink.id]: 'Because of Ohm.' }, practiceByLesson: { [blink.id]: { misses: { 'wiring:REVERSED_LED': 2, compile: 1 }, hints: 3 } }, lastLessonId: 'm0-l2-complete-circuit', teacherMode: true });
  const { progress: found, skipped, exportedAt } = read(createBackup(before, lessons, new Date('2026-12-27T00:00:00Z')));
  assert.equal(skipped, 0);
  assert.equal(exportedAt, '2026-12-27T00:00:00.000Z');
  const after = applyBackup(normalizeProgress(null), { progress: found });
  assert.deepEqual(savedCanvas(after, blink), CANVAS);
  for (const key of ['completedLabs', 'stepDoneByLesson', 'completedAtByLesson', 'codeByKey', 'calcByLesson', 'explainByLesson', 'practiceByLesson', 'lastLessonId']) assert.deepEqual(after[key], before[key], key);
  assert.equal(after.teacherMode, false, 'a setting, not progress');
});

test('importing keeps completed lessons, and uses the wires and code of the backup', () => {
  const backup = read(createBackup(progress(), lessons));
  const now = progress({ completedLabs: ['m0-l2-complete-circuit'], codeByKey: { [CODE_KEY]: 'newer', 'm0-l2-complete-circuit::arduino-cpp': 'kept' } });
  saveCanvas(now, blink.id, { ...CANVAS, wires: [] });
  const after = applyBackup(now, backup);
  assert.deepEqual([...after.completedLabs].sort(), ['m0-l1-breadboard', 'm0-l2-complete-circuit']);
  assert.deepEqual(savedCanvas(after, blink).wires, WIRES);
  assert.deepEqual(after.codeByKey, { [CODE_KEY]: 'void setup() {}', 'm0-l2-complete-circuit::arduino-cpp': 'kept' });
});

test('files that are not backups are rejected with a reason', () => {
  for (const [file, reason] of [
    ['', /not valid JSON/], ['{"format":', /not valid JSON/], ['null', /not a SimuIDE Learn/], ['[]', /not a SimuIDE Learn/],
    ['{"parts":[]}', /not a SimuIDE Learn/], [' '.repeat(6 * 1024 * 1024), /too large/],
    [damaged((_, file) => { file.version = 2; }), /newer version/], [damaged((_, file) => { file.version = '1'; }), /version number/],
    [damaged((_, file) => { delete file.progress; }), /no progress/],
  ]) assert.throws(() => read(file), reason);
});

test('work that no longer fits a changed lesson is left out, and the rest is imported', () => {
  const renamed = structuredClone(lessons);
  const lesson = renamed.find((l) => l.id === blink.id);
  lesson.rightPane.canvas.starterDiagram.parts.find((p) => p.id === 'led1').id = 'led2';
  const backup = JSON.stringify(createBackup(progress(), lessons));
  const found = readBackup(backup, renamed);
  assert.equal(found.changed, 1);
  assert.deepEqual(found.progress.completedLabs, ['m0-l1-breadboard']);
  assert.deepEqual(found.progress.canvasByLesson[blink.id].wires, [WIRES[0]]);
  assert.equal(found.progress.codeByKey[CODE_KEY], 'void setup() {}');

  // With no wires left, the canvas the learner has now stays.
  for (const p of lesson.rightPane.canvas.starterDiagram.parts) p.id = `new-${p.id}`;
  const none = readBackup(backup, renamed);
  assert.deepEqual([none.changed, none.progress.canvasByLesson], [1, {}]);

  for (const [change, check] of [
    [(p) => { p.codeByKey[`${blink.id}::cobol`] = 'x'; }, (p) => assert.deepEqual(Object.keys(p.codeByKey), [CODE_KEY])],
    [(p) => { p.stepDoneByLesson[blink.id].push('retired'); }, (p) => assert.deepEqual(p.stepDoneByLesson[blink.id], ['theory', 'build'])],
    [(p) => { p.canvasByLesson[blink.id].wires.push(['nope:1', 'uno:8', 'red', []]); }, (p) => assert.deepEqual(p.canvasByLesson[blink.id].wires, WIRES)],
  ]) {
    const result = read(damaged(change));
    assert.equal(result.changed, 1);
    check(result.progress);
  }
  assert.equal(read(damaged(() => {})).changed, 0);
});

test('a backup with any damaged part is rejected as a whole', () => {
  for (const [change, reason] of [
    [(p) => { p.completedLabs = 'all'; }, /completed lessons/],
    [(p) => { p.completedLabs = [1]; }, /completed lessons/],
    [(p) => { p.stepDoneByLesson = []; }, /finished steps/],
    [(p) => { p.stepDoneByLesson[blink.id] = [1]; }, /finished steps for "Blink/],
    [(p) => { p.completedAtByLesson[blink.id] = 'yesterday'; }, /completion dates/],
    [(p) => { p.codeByKey[CODE_KEY] = 5; }, /sketches/],
    [(p) => { p.codeByKey[`${blink.id}::cobol`] = 5; }, /sketches/],
    [(p) => { p.explainByLesson[blink.id] = {}; }, /explanations/],
    [(p) => { p.practiceByLesson[blink.id] = { misses: { compile: 'x' }, hints: 0 }; }, /practice records for "Blink/],
    [(p) => { p.practiceByLesson[blink.id] = { misses: { '<b>': 1 }, hints: 0 }; }, /practice records/],
    [(p) => { p.canvasByLesson[blink.id] = {}; }, /wires for "Blink/],
    [(p) => { p.canvasByLesson[blink.id].wires.push(['uno:8']); }, /wires/],
    [(p) => { p.canvasByLesson[blink.id].wires.push(['uno:<b>', 'r1:1', 'red', []]); }, /wires/],
  ]) assert.throws(() => read(damaged(change)), reason);
});

test('lessons the course no longer has are skipped and counted', () => {
  const found = read(damaged((p) => { p.completedLabs.push('m99-old'); p.stepDoneByLesson['m99-old'] = ['theory']; p.codeByKey['m98-old::arduino-cpp'] = 'x'; }));
  assert.equal(found.skipped, 2);
  assert.deepEqual(found.progress.completedLabs, ['m0-l1-breadboard']);
});

test('a backup cannot reach object prototypes', () => {
  const text = JSON.stringify(createBackup(progress(), lessons)).replace('"stepDoneByLesson":{', '"stepDoneByLesson":{"__proto__":["theory"],');
  assert.equal(read(text).skipped, 1);
  assert.equal({}.theory, undefined);
});

test('a backup made after a lesson changed can still be imported', () => {
  const store = progress();
  store.canvasByLesson[blink.id].wires.push(['removed:1', 'uno:8', 'red', []]);
  assert.deepEqual(read(createBackup(store, lessons)).progress.canvasByLesson[blink.id].wires, WIRES);
});

// ── Certificates ──

const status = (id, completedLabs, extra) => certificateStatus(id, lessons, normalizeProgress({ completedLabs, ...extra }));
const all = lessons.map((l) => l.id);

test('certificates cover the tracks shown to learners', () => {
  assert.deepEqual(CERTIFICATES.map(({ id }) => status(id, []).total), [6, 8, 16, 30]);
  assert.deepEqual(status('beginner', []).modules.map((m) => m.number), [0, 1]);
  assert.equal(status('wave-1', []), null);
});

test('a certificate is earned only when every lesson in it is complete', () => {
  const beginner = all.filter((id) => /^m[01]-/.test(id));
  assert.equal(status('beginner', beginner).earned, true);
  assert.equal(status('course', beginner).earned, false);
  const short = status('beginner', beginner.slice(1));
  assert.deepEqual([short.earned, short.done, short.remaining.map((l) => l.id)], [false, 5, [beginner[0]]]);
  assert.equal(status('beginner', [], { teacherMode: true }).earned, false, 'teacher mode only unlocks');
  assert.equal(certificateStatus('course', lessons, normalizeProgress({ completedLabs: all })).earned, true);
  assert.equal(certificateStatus('course', [], normalizeProgress(null)).earned, false);
});

test('the date is that of the last lesson, and does not change afterwards', () => {
  const store = normalizeProgress(null);
  markLessonComplete(store, 'm0-l1-breadboard', new Date('2026-12-03T12:00:00Z'));
  markLessonComplete(store, 'm0-l2-complete-circuit', new Date('2026-12-01T12:00:00Z'));
  markLessonComplete(store, 'm0-l1-breadboard', new Date('2026-12-09T12:00:00Z'));
  const two = lessons.slice(0, 2);
  assert.equal(completionDate(store, two).toISOString(), '2026-12-03T12:00:00.000Z');
  // Finished before dates were kept.
  store.completedLabs.push('m0-l3-ohm-series-parallel');
  const three = lessons.slice(0, 3);
  completionDate(store, three, new Date('2026-12-27T12:00:00Z'));
  assert.equal(completionDate(store, three, new Date('2027-01-05T12:00:00Z')).toISOString(), '2026-12-27T12:00:00.000Z');
});
