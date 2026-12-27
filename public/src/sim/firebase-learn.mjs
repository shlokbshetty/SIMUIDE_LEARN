import { fromCloudProgress, switchOwner, toCloudProgress } from "../../curriculum/preview/progress.mjs";

const FIREBASE_CDN = "https://www.gstatic.com/firebasejs/11.4.0";

let state = { configured: false, app: null, auth: null, db: null, mods: null, user: null };

export async function initFirebaseLearn() {
  if (state.auth) return state;
  try {
    const resp = await fetch("/api/auth/firebase-config");
    const data = await resp.json();
    if (!data?.configured || !data?.config) return state;

    const [appMod, authMod, fsMod] = await Promise.all([
      import(/* @vite-ignore */ `${FIREBASE_CDN}/firebase-app.js`),
      import(/* @vite-ignore */ `${FIREBASE_CDN}/firebase-auth.js`),
      import(/* @vite-ignore */ `${FIREBASE_CDN}/firebase-firestore.js`),
    ]);

    const app = appMod.getApps()[0] || appMod.initializeApp(data.config);
    const auth = authMod.getAuth(app);
    const db = fsMod.getFirestore(app);
    state = { configured: true, app, auth, db, mods: { appMod, authMod, fsMod }, user: auth.currentUser || null };
    return state;
  } catch {
    return state;
  }
}

/** Put this learner's own progress in place. Pages that show progress listen for the event. */
function showProgressOf(user) {
  const switched = switchOwner(user?.uid ?? null, (lessons) => window.confirm(
    `Add the work on ${lessons} lesson${lessons === 1 ? "" : "s"} done as a guest to this account?\n\nIf it isn't yours, choose Cancel. It is then kept for guests on this device.`
  ));
  if (switched) window.dispatchEvent(new Event("simuide-learn-switched"));
}

export async function signInLearnGoogle() {
  const s = await initFirebaseLearn();
  if (!s.configured) throw new Error("Firebase is not configured. Add VITE_FIREBASE_* keys to .env.");
  const { authMod, fsMod } = s.mods;
  const provider = new authMod.GoogleAuthProvider();
  const cred = await authMod.signInWithPopup(s.auth, provider);
  const u = cred.user;
  s.user = u;
  showProgressOf(u);
  await fsMod.setDoc(
    fsMod.doc(s.db, "users", u.uid),
    {
      uid: u.uid,
      email: u.email,
      displayName: u.displayName,
      photoURL: u.photoURL,
      lastLoginAt: fsMod.serverTimestamp(),
    },
    { merge: true }
  );
  return { uid: u.uid, email: u.email, displayName: u.displayName, photoURL: u.photoURL };
}

export function validatePassword(password) {
  const p = String(password || "");
  const rules = [
    { key: "length", label: "8+ characters", passed: p.length >= 8 },
    { key: "upper", label: "Uppercase (A-Z)", passed: /[A-Z]/.test(p) },
    { key: "lower", label: "Lowercase (a-z)", passed: /[a-z]/.test(p) },
    { key: "digit", label: "Number (0-9)", passed: /[0-9]/.test(p) },
    { key: "special", label: "Symbol (!@#$...)", passed: /[^A-Za-z0-9]/.test(p) },
  ];
  const failed = rules.find((r) => !r.passed);
  return { valid: !failed, rules, firstFailure: failed ? `Password must include: ${failed.label}.` : null };
}

function friendlyAuthError(err) {
  const code = err?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Incorrect email or password.";
  }
  if (code === "auth/email-already-in-use") return "An account with this email already exists. Switch to Sign in.";
  if (code === "auth/weak-password") return "Password does not meet security requirements.";
  if (code === "auth/invalid-email") return "Enter a valid email address.";
  return err?.message || "Authentication failed.";
}

export async function signInLearnEmail(email, password) {
  const s = await initFirebaseLearn();
  if (!s.configured) throw new Error("Firebase is not configured. Add VITE_FIREBASE_* keys to .env.");
  const { authMod, fsMod } = s.mods;
  try {
    const cred = await authMod.signInWithEmailAndPassword(s.auth, String(email || "").trim(), String(password || ""));
    const u = cred.user;
    s.user = u;
    showProgressOf(u);
    await fsMod.setDoc(
      fsMod.doc(s.db, "users", u.uid),
      { uid: u.uid, email: u.email, displayName: u.displayName || String(email).split("@")[0], lastLoginAt: fsMod.serverTimestamp() },
      { merge: true }
    );
    return { uid: u.uid, email: u.email, displayName: u.displayName, photoURL: u.photoURL };
  } catch (err) {
    throw new Error(friendlyAuthError(err));
  }
}

export async function signUpLearnEmail(name, email, password) {
  const s = await initFirebaseLearn();
  if (!s.configured) throw new Error("Firebase is not configured. Add VITE_FIREBASE_* keys to .env.");
  const check = validatePassword(password);
  if (!check.valid) throw new Error(check.firstFailure);
  const { authMod, fsMod } = s.mods;
  try {
    const cleanName = String(name || "").trim().slice(0, 80) || String(email).split("@")[0];
    const cred = await authMod.createUserWithEmailAndPassword(s.auth, String(email || "").trim(), String(password || ""));
    const u = cred.user;
    await authMod.updateProfile(u, { displayName: cleanName });
    s.user = u;
    showProgressOf(u);
    await fsMod.setDoc(
      fsMod.doc(s.db, "users", u.uid),
      { uid: u.uid, email: u.email, displayName: cleanName, photoURL: null, lastLoginAt: fsMod.serverTimestamp() },
      { merge: true }
    );
    return { uid: u.uid, email: u.email, displayName: cleanName, photoURL: null };
  } catch (err) {
    throw new Error(friendlyAuthError(err));
  }
}

export async function signOutLearnGoogle() {
  const s = await initFirebaseLearn();
  if (s.auth && s.mods?.authMod) {
    await s.mods.authMod.signOut(s.auth);
    s.user = null;
    showProgressOf(null);
  }
}

export async function onLearnAuthChanged(cb) {
  const s = await initFirebaseLearn();
  if (!s.configured) {
    cb(null, false);
    return () => {};
  }
  if (typeof s.auth.authStateReady === "function") {
    await s.auth.authStateReady();
  }
  return new Promise((resolve) => {
    let settled = false;
    const unsub = s.mods.authMod.onAuthStateChanged(s.auth, (u) => {
      s.user = u;
      showProgressOf(u);
      cb(u ? { uid: u.uid, email: u.email, displayName: u.displayName, photoURL: u.photoURL } : null, true);
      if (!settled) {
        settled = true;
        resolve(unsub);
      }
    });
  });
}

export async function loadLearnProgressFromFirestore(uid) {
  const s = await initFirebaseLearn();
  if (!s.configured || !uid) return null;
  const { fsMod } = s.mods;
  const snap = await fsMod.getDoc(fsMod.doc(s.db, "users", uid, "learnProgress", "summary"));
  return snap.exists() ? fromCloudProgress(snap.data()) : null;
}

export async function saveLearnProgressToFirestore(uid, store) {
  const s = await initFirebaseLearn();
  if (!s.configured || !uid) return;
  const { fsMod } = s.mods;
  const progress = toCloudProgress(store);
  await fsMod.setDoc(
    fsMod.doc(s.db, "users", uid, "learnProgress", "summary"),
    { ...progress, updatedAt: fsMod.serverTimestamp() },
    // Unlike `merge: true`, this replaces each map, so what was reset doesn't come back.
    { mergeFields: [...Object.keys(progress), "updatedAt"] }
  );
  await fsMod.setDoc(
    fsMod.doc(s.db, "users", uid),
    { teacherMode: Boolean(store.teacherMode), lastLoginAt: fsMod.serverTimestamp() },
    { merge: true }
  );
}
