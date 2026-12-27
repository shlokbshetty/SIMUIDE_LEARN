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

export async function signInLearnGoogle() {
  const s = await initFirebaseLearn();
  if (!s.configured) throw new Error("Firebase is not configured. Add VITE_FIREBASE_* keys to .env.");
  const { authMod, fsMod } = s.mods;
  const provider = new authMod.GoogleAuthProvider();
  const cred = await authMod.signInWithPopup(s.auth, provider);
  const u = cred.user;
  s.user = u;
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

export async function signOutLearnGoogle() {
  const s = await initFirebaseLearn();
  if (s.auth && s.mods?.authMod) {
    await s.mods.authMod.signOut(s.auth);
    s.user = null;
  }
}

export async function onLearnAuthChanged(cb) {
  const s = await initFirebaseLearn();
  if (!s.configured) {
    cb(null, false);
    return () => {};
  }
  return s.mods.authMod.onAuthStateChanged(s.auth, (u) => {
    s.user = u;
    cb(u ? { uid: u.uid, email: u.email, displayName: u.displayName, photoURL: u.photoURL } : null, true);
  });
}

export async function loadLearnProgressFromFirestore(uid) {
  const s = await initFirebaseLearn();
  if (!s.configured || !uid) return null;
  const { fsMod } = s.mods;
  const snap = await fsMod.getDoc(fsMod.doc(s.db, "users", uid, "learnProgress", "summary"));
  return snap.exists() ? snap.data() : null;
}

export async function saveLearnProgressToFirestore(uid, store) {
  const s = await initFirebaseLearn();
  if (!s.configured || !uid) return;
  const { fsMod } = s.mods;
  await fsMod.setDoc(
    fsMod.doc(s.db, "users", uid, "learnProgress", "summary"),
    {
      completedLabs: store.completedLabs || [],
      lastLessonId: store.lastLessonId || "m1-l1-blink-external-led",
      stepDoneByLesson: store.stepDoneByLesson || {},
      calcByLesson: store.calcByLesson || {},
      measureByLesson: store.measureByLesson || {},
      explainByLesson: store.explainByLesson || {},
      codeByKey: store.codeByKey || {},
      updatedAt: fsMod.serverTimestamp(),
    },
    { merge: true }
  );
  await fsMod.setDoc(
    fsMod.doc(s.db, "users", uid),
    { teacherMode: Boolean(store.teacherMode), lastLoginAt: fsMod.serverTimestamp() },
    { merge: true }
  );
}
