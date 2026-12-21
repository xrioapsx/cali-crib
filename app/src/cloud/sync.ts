import { useSyncExternalStore } from 'react';
import type { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { fb } from './firebase';
import {
  LEGACY_KEY,
  STATE_VERSION,
  fresh,
  getState,
  readLocal,
  replaceState,
  subscribe,
  userKey,
  type AppState,
} from '../state/store';

// ---------- sync status (for the UI) ----------

export type SyncStatus = 'idle' | 'loading' | 'saving' | 'synced' | 'offline' | 'error';
let status: SyncStatus = 'idle';
let lastError = '';
const statusListeners = new Set<() => void>();
function setStatus(s: SyncStatus, err = '') {
  status = s;
  lastError = err;
  statusListeners.forEach((l) => l());
}
export function useSyncStatus() {
  return useSyncExternalStore(
    (cb) => {
      statusListeners.add(cb);
      return () => statusListeners.delete(cb);
    },
    () => status,
  );
}
export const syncError = () => lastError;

// ---------- merge: keep the further-along progress, union the logs ----------

function rank(s: AppState): number[] {
  return [s.onboarded ? 1 : 0, s.level, s.advancedBadge ? 1 : 0, s.sessionsCompleted, s.history.length];
}

function further(a: AppState, b: AppState): boolean {
  const ra = rank(a);
  const rb = rank(b);
  for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return ra[i] > rb[i];
  return false; // tie → caller's default
}

const byAt = <T extends { at: string }>(xs: T[]) => {
  const seen = new Map<string, T>();
  xs.forEach((x) => seen.set(x.at, x));
  return [...seen.values()].sort((p, q) => p.at.localeCompare(q.at));
};

/** Union by id; the most recently updated copy of an entry wins (including deletions). */
function mergeLog(a: AppState['log'], b: AppState['log']): AppState['log'] {
  const m = new Map<string, AppState['log'][number]>();
  [...a, ...b].forEach((e) => {
    const cur = m.get(e.id);
    if (!cur || e.updatedAt > cur.updatedAt) m.set(e.id, e);
  });
  return [...m.values()].sort((p, q) => (p.day + p.id).localeCompare(q.day + q.id));
}

export function mergeStates(local: AppState | null, cloud: AppState | null): AppState {
  if (!local) return cloud ?? fresh();
  if (!cloud) return local;
  const primary = further(local, cloud) ? local : cloud; // tie → cloud
  const other = primary === local ? cloud : local;
  const attempts: AppState['attempts'] = {};
  for (const id of new Set([...Object.keys(local.attempts), ...Object.keys(cloud.attempts)])) {
    attempts[id] = byAt([...(local.attempts[id] ?? []), ...(cloud.attempts[id] ?? [])]);
  }
  return {
    ...primary,
    history: byAt([...local.history, ...cloud.history]),
    levelHistory: byAt([...local.levelHistory, ...cloud.levelHistory]),
    attempts,
    banked: { ...other.banked, ...primary.banked },
    advancedBadge: primary.advancedBadge ?? other.advancedBadge,
    log: mergeLog(local.log ?? [], cloud.log ?? []),
    body: !local.body ? cloud.body : !cloud.body ? local.body : local.body.at >= cloud.body.at ? local.body : cloud.body,
    age: !local.age ? (cloud.age ?? null) : !cloud.age ? local.age : local.age.at >= cloud.age.at ? local.age : cloud.age,
    runPlan: !local.runPlan ? (cloud.runPlan ?? null) : !cloud.runPlan ? local.runPlan : local.runPlan.updatedAt >= cloud.runPlan.updatedAt ? local.runPlan : cloud.runPlan,
  };
}

const clean = (s: AppState) => JSON.parse(JSON.stringify(s)) as AppState;
const same = (a: AppState, b: AppState) => JSON.stringify(a) === JSON.stringify(b);

// ---------- live sync ----------

let uid: string | null = null;
let email = '';
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let unsubStore: (() => void) | null = null;
let applying = false;
let onlineBound = false;

async function pull(): Promise<AppState | null> {
  const f = fb();
  if (!f || !uid) return null;
  const snap = await getDoc(doc(f.db, 'users', uid));
  if (!snap.exists()) return null;
  const st = snap.data().state as AppState | undefined;
  // progress from the old program (version 1) is ignored: the new program starts fresh
  return st?.version === STATE_VERSION ? { ...fresh(), ...st } : null;
}

async function push() {
  const f = fb();
  if (!f || !uid) return;
  setStatus('saving');
  try {
    await setDoc(doc(f.db, 'users', uid), { state: clean(getState()), email, updatedAt: serverTimestamp() });
    setStatus(navigator.onLine === false ? 'offline' : 'synced');
  } catch (e) {
    setStatus('error', (e as Error).message);
  }
}

function schedulePush() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => void push(), 1200);
}

async function refreshFromCloud() {
  if (!uid) return;
  try {
    const cloud = await pull();
    const merged = mergeStates(getState(), cloud);
    if (!same(merged, getState())) {
      applying = true;
      replaceState(merged, userKey(uid));
      applying = false;
    }
    if (!cloud || !same(merged, cloud)) await push();
    else setStatus('synced');
  } catch (e) {
    setStatus(navigator.onLine === false ? 'offline' : 'error', (e as Error).message);
  }
}

function onVisible() {
  if (document.visibilityState === 'visible') void refreshFromCloud();
}

/** Called when Firebase reports the signed-in user (or null on sign-out). */
export async function startSync(user: User | null) {
  unsubStore?.();
  unsubStore = null;
  document.removeEventListener('visibilitychange', onVisible);
  if (saveTimer) clearTimeout(saveTimer);

  if (!user) {
    uid = null;
    replaceState(fresh(), null);
    setStatus('idle');
    return;
  }

  uid = user.uid;
  email = user.email ?? '';
  setStatus('loading');

  // Local copy for this account, plus any progress made before accounts existed (migrated once).
  const legacy = readLocal(LEGACY_KEY);
  const local = mergeStates(readLocal(userKey(uid)), legacy);
  replaceState(local.onboarded ? local : { ...local, name: local.name || user.displayName?.split(' ')[0] || '' }, userKey(uid));
  try {
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    /* ignore */
  }

  await refreshFromCloud();

  unsubStore = subscribe(() => {
    if (!applying) schedulePush();
  });
  document.addEventListener('visibilitychange', onVisible);
  if (!onlineBound) {
    onlineBound = true;
    window.addEventListener('online', () => void push());
  }
}
