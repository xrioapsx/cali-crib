import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  type Auth,
  type User,
} from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, type Firestore } from 'firebase/firestore';
import { firebaseConfig, firebaseConfigured } from './firebase-config';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
/** Resolves to an auth error code if a redirect sign-in came back with an error, else ''. */
export let redirectResult: Promise<string> = Promise.resolve('');

export function fb() {
  if (!firebaseConfigured) return null;
  if (!app) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      // offline cache: sessions done without signal are saved and synced later
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
    // completes a redirect sign-in if one was started (fallback path)
    redirectResult = getRedirectResult(auth)
      .then(() => '')
      .catch((e) => {
        console.warn('Redirect sign-in failed', e);
        return (e as { code?: string }).code ?? 'unknown';
      });
  }
  return { app: app!, auth: auth!, db: db! };
}

export function watchAuth(cb: (u: User | null) => void) {
  const f = fb();
  if (!f) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(f.auth, cb);
}

export async function signInWithGoogle() {
  const f = fb();
  if (!f) throw new Error('Firebase is not configured yet.');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await signInWithPopup(f.auth, provider);
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    // Popups can be blocked, e.g. in some home-screen web apps: fall back to a full-page redirect.
    console.warn('Popup sign-in failed', code, e);
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/cancelled-popup-request') {
      await signInWithRedirect(f.auth, provider);
      return;
    }
    throw e;
  }
}

export async function signOut() {
  const f = fb();
  if (f) await fbSignOut(f.auth);
}
