import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import { validatePassword } from './passwordRules';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  deleteDoc,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import type { Project } from '../project/types';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export interface AuthUserSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let runtimeConfig: FirebaseWebConfig | null = null;

function readEnvConfig(): FirebaseWebConfig | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY || '';
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '';
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || '';
  const appId = import.meta.env.VITE_FIREBASE_APP_ID || '';
  if (!apiKey || !authDomain || !projectId || !appId) return null;
  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId,
  };
}

export async function ensureFirebase(): Promise<{ configured: boolean; auth: Auth | null; db: Firestore | null }> {
  if (cachedAuth && cachedDb) return { configured: true, auth: cachedAuth, db: cachedDb };
  let cfg = runtimeConfig || readEnvConfig();
  if (!cfg && typeof fetch !== 'undefined') {
    try {
      const resp = await fetch('/api/auth/firebase-config');
      const data = await resp.json().catch(() => null);
      if (data?.configured && data?.config) {
        cfg = data.config as FirebaseWebConfig;
        runtimeConfig = cfg;
      }
    } catch {
      // Offline or unconfigured
    }
  }
  if (!cfg) return { configured: false, auth: null, db: null };

  cachedApp = getApps()[0] ?? initializeApp(cfg);
  cachedAuth = getAuth(cachedApp);
  cachedDb = getFirestore(cachedApp);
  return { configured: true, auth: cachedAuth, db: cachedDb };
}

export function toUserSummary(user: User | null): AuthUserSummary | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
}

export async function signInWithGoogle(): Promise<AuthUserSummary> {
  const { configured, auth, db } = await ensureFirebase();
  if (!configured || !auth || !db) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys to .env first.');
  }
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const u = result.user;
  await setDoc(
    doc(db, 'users', u.uid),
    {
      uid: u.uid,
      email: u.email,
      displayName: u.displayName,
      photoURL: u.photoURL,
      lastLoginAt: serverTimestamp(),
    },
    { merge: true }
  );
  return toUserSummary(u)!;
}

function friendlyFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Incorrect email or password.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Try signing in.';
  }
  if (code === 'auth/weak-password') {
    return 'Password does not meet security requirements.';
  }
  if (code === 'auth/invalid-email') {
    return 'Enter a valid email address.';
  }
  return err instanceof Error ? err.message : 'Authentication failed.';
}

export async function signInWithEmail(email: string, password: string): Promise<AuthUserSummary> {
  const { configured, auth, db } = await ensureFirebase();
  if (!configured || !auth || !db) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys to .env first.');
  }
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const u = cred.user;
    await setDoc(
      doc(db, 'users', u.uid),
      { uid: u.uid, email: u.email, displayName: u.displayName || email.split('@')[0], lastLoginAt: serverTimestamp() },
      { merge: true }
    );
    return toUserSummary(u)!;
  } catch (err) {
    throw new Error(friendlyFirebaseAuthError(err));
  }
}

export async function signUpWithEmail(name: string, email: string, password: string): Promise<AuthUserSummary> {
  const { configured, auth, db } = await ensureFirebase();
  if (!configured || !auth || !db) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys to .env first.');
  }
  const check = validatePassword(password);
  if (!check.valid) throw new Error(check.firstFailure || 'Weak password.');
  try {
    const cleanName = name.trim().slice(0, 80) || email.split('@')[0];
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const u = cred.user;
    await updateProfile(u, { displayName: cleanName });
    await setDoc(
      doc(db, 'users', u.uid),
      { uid: u.uid, email: u.email, displayName: cleanName, photoURL: null, lastLoginAt: serverTimestamp() },
      { merge: true }
    );
    return { uid: u.uid, email: u.email, displayName: cleanName, photoURL: null };
  } catch (err) {
    throw new Error(friendlyFirebaseAuthError(err));
  }
}

export async function signOutFirebase(): Promise<void> {
  const { auth } = await ensureFirebase();
  if (auth) await signOut(auth);
}

export async function subscribeFirebaseAuth(cb: (user: AuthUserSummary | null, configured: boolean) => void): Promise<() => void> {
  const { configured, auth } = await ensureFirebase();
  if (!configured || !auth) {
    cb(null, false);
    return () => {};
  }
  if (typeof auth.authStateReady === 'function') {
    await auth.authStateReady();
  }
  return new Promise((resolve) => {
    let settled = false;
    const unsub = onAuthStateChanged(auth, (u) => {
      cb(toUserSummary(u), true);
      if (!settled) {
        settled = true;
        resolve(unsub);
      }
    });
  });
}

export async function saveUserPreferencesToFirestore(
  uid: string,
  prefs: { theme?: 'light' | 'dark'; teacherMode?: boolean; preferredBoard?: string }
): Promise<void> {
  const { db } = await ensureFirebase();
  if (!db) return;
  await setDoc(doc(db, 'users', uid), { ...prefs, lastLoginAt: serverTimestamp() }, { merge: true });
}

export async function saveCircuitToFirestore(uid: string, circuitId: string, project: Project, shareId?: string): Promise<void> {
  const { db } = await ensureFirebase();
  if (!db) throw new Error('Firestore is not configured');
  await setDoc(
    doc(db, 'users', uid, 'circuits', circuitId),
    {
      projectName: project.name,
      parts: project.parts,
      wires: project.wires,
      files: project.files,
      mainFileId: project.mainFileId,
      shareId: shareId || null,
      isPublic: Boolean(shareId),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function listCircuitsFromFirestore(uid: string): Promise<Array<{ id: string; projectName: string; partCount: number }>> {
  const { db } = await ensureFirebase();
  if (!db) return [];
  const snap = await getDocs(collection(db, 'users', uid, 'circuits'));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      projectName: String(data.projectName || 'Untitled'),
      partCount: Array.isArray(data.parts) ? data.parts.length : 0,
    };
  });
}

export async function deleteCircuitFromFirestore(uid: string, circuitId: string): Promise<void> {
  const { db } = await ensureFirebase();
  if (!db) return;
  await deleteDoc(doc(db, 'users', uid, 'circuits', circuitId));
}

export async function publishSharedCircuitToFirestore(
  uid: string,
  ownerName: string,
  shareId: string,
  project: Project
): Promise<void> {
  const { db } = await ensureFirebase();
  if (!db) throw new Error('Firestore is not configured');
  await setDoc(doc(db, 'sharedCircuits', shareId), {
    ownerUid: uid,
    ownerName,
    projectName: project.name,
    project,
    createdAt: serverTimestamp(),
  });
}

export async function loadSharedCircuitFromFirestore(shareId: string): Promise<{ projectName: string; project: Project } | null> {
  const { db } = await ensureFirebase();
  if (!db) return null;
  const snap = await getDoc(doc(db, 'sharedCircuits', shareId));
  if (!snap.exists()) return null;
  const data = snap.data();
  return { projectName: String(data.projectName || 'Shared Circuit'), project: data.project as Project };
}
