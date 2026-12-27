/**
 * What SimuIDE Learn remembers about a learner: how it is stored, merged with
 * the cloud copy, backed up to a file, and turned into certificates.
 */

export const STORAGE_KEY = "simuide.learn.v1";
/** Whose progress is under `STORAGE_KEY`: an account's uid, or "guest". */
export const OWNER_KEY = "simuide.learn.owner";
export const STEP_KEYS = ["theory", "calculate", "build", "measure", "explain", "fixFault", "challenge"];

const FIRST_LESSON = "m1-l1-blink-external-led";
/** The parts of the progress that are maps by lesson (or by lesson and language). */
const MAPS = ["stepDoneByLesson", "completedAtByLesson", "canvasByLesson", "codeByKey", "calcByLesson", "measureByLesson", "explainByLesson", "practiceByLesson"];

const isMap = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const union = (a, b) => [...new Set([...a, ...b])];

// ── Storage ────────────────────────────────────────────────────────────────

/** Progress in today's shape, from whatever an earlier version or the cloud stored. */
export function normalizeProgress(raw) {
  const from = isMap(raw) ? raw : {};
  const progress = {
    ...from,
    teacherMode: Boolean(from.teacherMode),
    lastLessonId: typeof from.lastLessonId === "string" && from.lastLessonId ? from.lastLessonId : FIRST_LESSON,
    completedLabs: Array.isArray(from.completedLabs) ? union(from.completedLabs.filter((id) => typeof id === "string"), []) : [],
  };
  for (const key of MAPS) progress[key] = isMap(from[key]) ? { ...from[key] } : {};
  for (const [id, steps] of Object.entries(progress.stepDoneByLesson)) if (!Array.isArray(steps)) delete progress.stepDoneByLesson[id];
  return progress;
}

export function loadProgressStore() {
  try {
    return normalizeProgress(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return normalizeProgress(null);
  }
}

export function saveProgressStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {}
}

/** The lessons a learner has done anything in. */
export function lessonsWorkedOn(store) {
  const { completedLabs, ...rest } = normalizeProgress(store);
  return union(completedLabs, MAPS.flatMap((key) => Object.keys(rest[key]).map((id) => id.split("::")[0])));
}

const GUEST = "guest";
const asideKey = (owner) => `${STORAGE_KEY}:${owner}`;

/**
 * Give each account on this device, and its guests, progress of their own.
 * What the last one did is set aside until they are back.
 * @param {string | null} uid the account that is signed in, or null for a guest
 * @param {(lessons: number) => boolean} addGuestWork asked when there is work done as a guest
 * @returns whether other progress is now in place
 */
export function switchOwner(uid, addGuestWork = () => false) {
  const owner = uid || GUEST;
  try {
    const before = localStorage.getItem(OWNER_KEY);
    if (before === owner) return false;
    // Progress from before owners were kept belongs to whoever is using it.
    if (before !== null) {
      let own = localStorage.getItem(asideKey(owner));
      const guestWork = before === GUEST ? loadProgressStore() : null;
      const lessons = guestWork ? lessonsWorkedOn(guestWork).length : 0;
      if (lessons > 0 && addGuestWork(lessons)) {
        own = JSON.stringify(mergeLearnProgress(own ? JSON.parse(own) : {}, guestWork));
      } else {
        const current = localStorage.getItem(STORAGE_KEY);
        if (current !== null) localStorage.setItem(asideKey(before), current);
      }
      if (own === null) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, own);
      localStorage.removeItem(asideKey(owner));
    }
    // Last, because other tabs reload when it changes.
    localStorage.setItem(OWNER_KEY, owner);
    return before !== null;
  } catch {
    return false;
  }
}

export function markLessonComplete(store, lessonId, now = new Date()) {
  if (store.completedLabs.includes(lessonId)) return;
  store.completedLabs.push(lessonId);
  store.completedAtByLesson[lessonId] ??= now.toISOString();
}

/** One lesson's slips and hints from two devices. Counts only grow, so the larger one is the later one. */
function mergePractice(a, b) {
  const misses = { ...b?.misses };
  for (const [skill, n] of Object.entries(a?.misses || {})) misses[skill] = Math.max(n, misses[skill] || 0);
  return { misses, hints: Math.max(a?.hints || 0, b?.hints || 0) };
}

/** Both copies combined. Nothing finished in either is lost; `local` wins where they differ. */
export function mergeLearnProgress(local = {}, remote = {}) {
  const a = normalizeProgress(local);
  const b = normalizeProgress(remote);
  const merged = { ...a, completedLabs: union(a.completedLabs, b.completedLabs) };
  for (const key of MAPS) merged[key] = { ...b[key], ...a[key] };
  for (const [id, steps] of Object.entries(b.stepDoneByLesson)) {
    merged.stepDoneByLesson[id] = union(a.stepDoneByLesson[id] || [], steps);
  }
  for (const [id, date] of Object.entries(b.completedAtByLesson)) {
    if (!(a.completedAtByLesson[id] <= date)) merged.completedAtByLesson[id] = date;
  }
  for (const [id, canvas] of Object.entries(b.canvasByLesson)) {
    if (String(canvas?.savedAt || "") > String(a.canvasByLesson[id]?.savedAt || "")) merged.canvasByLesson[id] = canvas;
  }
  for (const [id, practice] of Object.entries(b.practiceByLesson)) {
    merged.practiceByLesson[id] = mergePractice(a.practiceByLesson[id], practice);
  }
  if (!local?.lastLessonId) merged.lastLessonId = b.lastLessonId;
  return merged;
}

// ── A lesson's canvas ──────────────────────────────────────────────────────

const PIN = /^[^\s:<>"'&]{1,40}:[^\s:<>"'&]{1,40}$/;
const COLOR = /^(?:[a-z]{1,20}|#[0-9a-f]{3,8})$/i;
const partIds = (lesson) => new Set((lesson.rightPane.canvas.starterDiagram.parts || []).map((p) => p.id));

const isWire = (wire) => Array.isArray(wire) && [wire[0], wire[1]].every((end) => typeof end === "string" && PIN.test(end));

/** A saved wire as the canvas draws it, or null if it can't belong to these parts. */
function cleanWire(wire, parts) {
  if (!isWire(wire)) return null;
  const [from, to, color] = wire;
  if (![from, to].every((end) => parts.has(end.split(":")[0]))) return null;
  return [from, to, typeof color === "string" && COLOR.test(color) ? color : "green", []];
}

const isCoordinate = (n) => Number.isFinite(n) && n >= -700 && n <= 700;

/** Keep the entries of `map` for parts of the lesson, as `clean` returns them. */
function cleanParts(map, parts, clean) {
  const kept = {};
  for (const [id, value] of Object.entries(isMap(map) ? map : {})) {
    const cleaned = parts.has(id) ? clean(value) : null;
    if (cleaned) kept[id] = cleaned;
  }
  return kept;
}

function cleanCanvas(canvas, lesson) {
  const parts = partIds(lesson);
  return {
    wires: canvas.wires.map((w) => cleanWire(w, parts)).filter(Boolean),
    positions: cleanParts(canvas.positions, parts, (p) => (isCoordinate(p?.x) && isCoordinate(p?.y) ? { x: p.x, y: p.y } : null)),
    rotations: cleanParts(canvas.rotations, parts, (deg) => ([90, 180, 270].includes(deg) ? deg : null)),
    // These become attributes in the page, so only the two a learner can change.
    attrs: cleanParts(canvas.attrs, parts, (a) => {
      const kept = {};
      if (/^\d{1,9}(?:\.\d{1,3})?$/.test(a?.value)) kept.value = String(a.value);
      if (typeof a?.color === "string" && COLOR.test(a.color)) kept.color = a.color;
      return Object.keys(kept).length ? kept : null;
    }),
  };
}

/** The learner's canvas for a lesson, or null when they haven't changed it. */
export function savedCanvas(store, lesson) {
  const canvas = store.canvasByLesson[lesson.id];
  return isMap(canvas) && Array.isArray(canvas.wires) ? cleanCanvas(canvas, lesson) : null;
}

export function saveCanvas(store, lessonId, canvas, now = new Date()) {
  store.canvasByLesson[lessonId] = { ...canvas, savedAt: now.toISOString() };
}

// ── Cloud ──────────────────────────────────────────────────────────────────

/** Fields of the cloud document. Firestore has no lists inside lists, which wires are, so the canvases go as text. */
export function toCloudProgress(store) {
  const { completedLabs, lastLessonId, canvasByLesson, ...rest } = normalizeProgress(store);
  const doc = { completedLabs, lastLessonId, canvasJson: JSON.stringify(canvasByLesson) };
  for (const key of MAPS) if (key !== "canvasByLesson") doc[key] = rest[key];
  return doc;
}

export function fromCloudProgress(doc) {
  if (!isMap(doc)) return null;
  const { canvasJson, ...progress } = doc;
  try {
    progress.canvasByLesson = JSON.parse(canvasJson);
  } catch {}
  return normalizeProgress(progress);
}

// ── Backup file ────────────────────────────────────────────────────────────

const BACKUP_FORMAT = "simuide-learn-progress";
const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

/** A backup that `readBackup` accepts: wires for parts a lesson no longer has are left out. */
export function createBackup(store, lessons, now = new Date()) {
  const { completedLabs, lastLessonId, ...rest } = normalizeProgress(store);
  const progress = { completedLabs, lastLessonId };
  for (const key of MAPS) progress[key] = rest[key];
  for (const lesson of lessons) {
    const canvas = savedCanvas(progress, lesson);
    if (canvas) progress.canvasByLesson[lesson.id] = { ...canvas, savedAt: progress.canvasByLesson[lesson.id].savedAt };
  }
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now.toISOString(), progress };
}

class BackupError extends Error {}
const reject = (message) => { throw new BackupError(message); };

const isDate = (value) => typeof value === "string" && value.length <= 40 && !Number.isNaN(Date.parse(value));

/**
 * Check a backup file completely before any of it is used. A damaged file is
 * rejected as a whole. Work that is fine but no longer fits the course, because
 * a lesson changed since, is left out.
 * @returns {{ progress: object, exportedAt: string | null, skipped: number, changed: number }}
 *   `skipped` counts lessons this course doesn't have, and `changed` those with something left out
 * @throws {Error} with a message for the learner
 */
export function readBackup(text, lessons) {
  if (text.length > MAX_BACKUP_BYTES) reject("This file is too large to be a progress backup.");
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    reject("This file is not valid JSON, so it may be damaged or cut short.");
  }
  if (!isMap(file) || file.format !== BACKUP_FORMAT) reject("This is not a SimuIDE Learn progress backup.");
  if (!Number.isInteger(file.version) || file.version < 1) reject("This backup has no valid version number.");
  if (file.version > BACKUP_VERSION) reject("This backup was made by a newer version of SimuIDE Learn.");
  const from = file.progress;
  if (!isMap(from)) reject("This backup has no progress in it.");

  const byId = new Map(lessons.map((l) => [l.id, l]));
  const unknown = new Set();
  const changed = new Set();
  const known = (id) => byId.has(id) || (unknown.add(id), false);
  const progress = normalizeProgress(null);

  if (!Array.isArray(from.completedLabs) || from.completedLabs.some((id) => typeof id !== "string")) {
    reject("The list of completed lessons in this backup is damaged.");
  }
  progress.completedLabs = union(from.completedLabs.filter(known), []);
  if (byId.has(from.lastLessonId)) progress.lastLessonId = from.lastLessonId;

  /**
   * Copy one map, checking each value. Lessons that no longer exist are skipped.
   * `check` returns what to keep, null to leave it out, or undefined if it is damaged.
   */
  const copy = (key, what, check) => {
    if (from[key] === undefined) return;
    if (!isMap(from[key])) reject(`The ${what} in this backup are damaged.`);
    for (const [id, value] of Object.entries(from[key])) {
      const [lessonId, lang] = id.split("::");
      if (!known(lessonId)) continue;
      const lesson = byId.get(lessonId);
      const checked = check(value, lesson, lang);
      if (checked === undefined) reject(`The ${what} for "${lesson.title}" are damaged.`);
      if (checked === null) changed.add(lessonId);
      else progress[key][id] = checked;
    }
  };
  const string = (value) => (typeof value === "string" ? value : undefined);
  const answer = (value) => (Number.isFinite(value) ? value : string(value));
  const isCount = (n) => Number.isInteger(n) && n >= 0;

  copy("stepDoneByLesson", "finished steps", (steps, lesson) => {
    if (!Array.isArray(steps) || steps.some((s) => typeof s !== "string")) return undefined;
    const kept = union(steps.filter((s) => STEP_KEYS.includes(s)), []);
    if (steps.some((s) => !STEP_KEYS.includes(s))) changed.add(lesson.id);
    return kept;
  });
  copy("completedAtByLesson", "completion dates", (date) => (isDate(date) ? new Date(date).toISOString() : undefined));
  copy("codeByKey", "sketches", (code, lesson, lang) => (
    typeof code !== "string" ? undefined : lesson.supportedLanguages.includes(lang) ? code : null));
  copy("calcByLesson", "calculations", answer);
  copy("measureByLesson", "measurements", answer);
  copy("explainByLesson", "explanations", string);
  // What went wrong and how many hints it took; see agent/learn/mastery.mjs.
  copy("practiceByLesson", "practice records", (practice) => {
    if (!isMap(practice) || !isMap(practice.misses) || !isCount(practice.hints)) return undefined;
    const valid = Object.entries(practice.misses).every(([skill, n]) => /^[a-z]+(?::[A-Z0-9_]+)?$/.test(skill) && isCount(n));
    return valid ? { misses: { ...practice.misses }, hints: practice.hints } : undefined;
  });
  copy("canvasByLesson", "wires", (canvas, lesson) => {
    if (!isMap(canvas) || !Array.isArray(canvas.wires) || !canvas.wires.every(isWire)) return undefined;
    const cleaned = cleanCanvas(canvas, lesson);
    if (cleaned.wires.length < canvas.wires.length) changed.add(lesson.id);
    // With none of its wires left, it would only clear the learner's present canvas.
    return cleaned.wires.length === 0 && canvas.wires.length > 0 ? null : cleaned;
  });

  return { progress, exportedAt: isDate(file.exportedAt) ? file.exportedAt : null, skipped: unknown.size, changed: changed.size };
}

/** Add a backup to the current progress. Where both have wires, code or answers for a lesson, the backup's are used. */
export function applyBackup(store, { progress }, now = new Date()) {
  const canvasByLesson = {};
  // Dated now, so an older cloud copy doesn't replace them.
  for (const [id, canvas] of Object.entries(progress.canvasByLesson)) canvasByLesson[id] = { ...canvas, savedAt: now.toISOString() };
  return { ...mergeLearnProgress({ ...progress, canvasByLesson }, store), teacherMode: Boolean(store.teacherMode) };
}

// ── Certificates ───────────────────────────────────────────────────────────

export const MODULE_TITLES = [
  "Circuits Without Code",
  "First Firmware & Outputs",
  "Digital Input & Debounce",
  "Analog ADC & PWM",
  "Sound & Motion",
  "Sensors & Displays",
  "Integrated Systems",
  "Under the Hood (AVR)",
  "ESP32 Hardware Basics",
  "Connected IoT Devices",
];

const trackOf = (lesson) => (lesson.module < 2 ? "beginner" : lesson.wave > 1 || lesson.module >= 8 ? "advanced" : "intermediate");

export const CERTIFICATES = [
  { id: "beginner", level: "Beginner", title: "Circuit basics" },
  { id: "intermediate", level: "Intermediate", title: "Arduino projects" },
  { id: "advanced", level: "Advanced", title: "Sensors & IoT" },
  { id: "course", level: "Full course", title: "Electronics, Arduino & IoT" },
];

/** What a certificate covers and how much of it is done, or null for an unknown id. */
export function certificateStatus(id, lessons, store) {
  const certificate = CERTIFICATES.find((c) => c.id === id);
  if (!certificate) return null;
  const covered = lessons.filter((l) => id === "course" || trackOf(l) === id);
  const remaining = covered.filter((l) => !store.completedLabs.includes(l.id));
  const modules = [...new Set(covered.map((l) => l.module))].sort((a, b) => a - b)
    .map((number) => ({ number, title: MODULE_TITLES[number] || `Module ${number}`, lessons: covered.filter((l) => l.module === number) }));
  return { ...certificate, modules, total: covered.length, done: covered.length - remaining.length, remaining, earned: covered.length > 0 && remaining.length === 0 };
}

/**
 * The day the last of these lessons was completed. Lessons finished before dates
 * were kept get today's, which is stored so the certificate doesn't change.
 */
export function completionDate(store, lessons, now = new Date()) {
  for (const { id } of lessons) if (!isDate(store.completedAtByLesson[id])) store.completedAtByLesson[id] = now.toISOString();
  return new Date(Math.max(...lessons.map(({ id }) => Date.parse(store.completedAtByLesson[id]))));
}
