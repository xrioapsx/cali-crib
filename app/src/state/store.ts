import { useSyncExternalStore } from 'react';
import { ROTATION, type SessionKind } from '../data/program';
import { GATES, gateFor, type GateGroup, type TestItem } from '../data/tests';

export interface SessionLog {
  at: string; // ISO timestamp
  kind: SessionKind | 'light' | 'test';
  level: number;
  seconds: number;
}

export interface Attempt {
  at: string;
  result: number; // reps / seconds / cm (ankle: min side)
  passed: boolean;
  note?: string;
}

export interface AppState {
  version: 1;
  onboarded: boolean;
  name: string;
  screening: { at: string; anyYes: boolean } | null;
  level: number;
  levelStartedAt: string;
  programStartedAt: string;
  sessionsCompleted: number;
  history: SessionLog[];
  banked: Record<string, Attempt>;
  attempts: Record<string, Attempt[]>;
  ankle: { left: number; right: number; at: string } | null;
  branch: 'pistol' | 'shrimp';
  levelHistory: { level: number; at: string; via: 'start' | 'placement' | 'test' }[];
  advancedBadge: string | null;
  placementDone: boolean;
  sound: boolean;
}

export const LEGACY_KEY = 'calisthenics-guru.v1';
export const userKey = (uid: string) => `calicrib.v1:${uid}`;

export const fresh = (): AppState => {
  const now = new Date().toISOString();
  return {
    version: 1,
    onboarded: false,
    name: '',
    screening: null,
    level: 1,
    levelStartedAt: now,
    programStartedAt: now,
    sessionsCompleted: 0,
    history: [],
    banked: {},
    attempts: {},
    ankle: null,
    branch: 'pistol',
    levelHistory: [],
    advancedBadge: null,
    placementDone: false,
    sound: true,
  };
};

export function readLocal(key: string): AppState | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch {
    /* storage unavailable */
  }
  return null;
}

// Signed out → nothing is persisted. Signed in → cached per account on this device,
// and the cloud sync (src/cloud/sync.ts) mirrors every change to Firestore.
let storageKey: string | null = null;
let state: AppState = fresh();
const listeners = new Set<() => void>();

function save() {
  if (!storageKey) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export function setState(fn: (s: AppState) => AppState) {
  state = fn(state);
  save();
  emit();
}

/** Swap in a whole state (sign-in, sign-out, cloud merge). */
export function replaceState(next: AppState, key: string | null) {
  storageKey = key;
  state = next;
  save();
  emit();
}

export function getState() {
  return state;
}

export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, () => state);
}

/** Start over on this account (keeps the sign-in). */
export function resetAll() {
  state = fresh();
  save();
  emit();
}

// ---------- derived helpers ----------

const DAY = 86400000;
export const dayKey = (d: Date | string) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export function daysBetween(a: string, b: Date = new Date()) {
  const da = new Date(dayKey(a)).getTime();
  const db = new Date(dayKey(b)).getTime();
  return Math.round((db - da) / DAY);
}

export function nextKind(s: AppState): SessionKind {
  return ROTATION[s.sessionsCompleted % 7];
}

export function rotationDay(s: AppState) {
  return (s.sessionsCompleted % 7) + 1;
}

/** Week-1 / week-2 on-ramp, by sessions completed since start. */
export function onRampSets(s: AppState): number | null {
  if (s.sessionsCompleted < 7) return 1;
  if (s.sessionsCompleted < 14) return 2;
  return null;
}

export function doneToday(s: AppState) {
  const today = dayKey(new Date());
  return s.history.some((h) => dayKey(h.at) === today);
}

/** Streak of training days. One missed day in a row is forgiven (grace day). */
export function streak(s: AppState): number {
  const days = Array.from(new Set(s.history.map((h) => dayKey(h.at)))).sort().reverse();
  if (!days.length) return 0;
  if (daysBetween(days[0]) > 2) return 0;
  let n = 1;
  for (let i = 1; i < days.length; i++) {
    const gap = Math.round((new Date(days[i - 1]).getTime() - new Date(days[i]).getTime()) / DAY);
    if (gap <= 2) n++;
    else break;
  }
  return n;
}

export const MIN_DAYS_AT_LEVEL = 14;
export const RETRY_DAYS = 14;

export function daysAtLevel(s: AppState) {
  return daysBetween(s.levelStartedAt);
}

export function testsUnlocked(s: AppState) {
  return daysAtLevel(s) >= MIN_DAYS_AT_LEVEL;
}

export function itemRetryIn(s: AppState, id: string): number {
  const list = s.attempts[id];
  if (!list?.length) return 0;
  const last = list[list.length - 1];
  if (last.passed) return 0;
  return Math.max(0, RETRY_DAYS - daysBetween(last.at));
}

export function groupPassed(s: AppState, g: GateGroup) {
  const all = (items: TestItem[]) => items.every((i) => !!s.banked[i.id]);
  return all(g.items) || (!!g.alt && all(g.alt.items));
}

export function gateProgress(s: AppState) {
  const gate = gateFor(s.level);
  const passed = gate.groups.filter((g) => groupPassed(s, g)).length;
  return { gate, passed, total: gate.groups.length };
}

export function gatePassed(s: AppState) {
  const gate = gateFor(s.level);
  return gate.groups.every((g) => groupPassed(s, g));
}

/** Record a test attempt; bank on pass; level up if the whole gate is passed. Returns true if levelled up. */
export function recordAttempt(id: string, result: number, passed: boolean, via: 'placement' | 'test' = 'test'): boolean {
  let levelled = false;
  setState((s) => {
    const at = new Date().toISOString();
    const a: Attempt = { at, result, passed };
    const next: AppState = {
      ...s,
      attempts: { ...s.attempts, [id]: [...(s.attempts[id] ?? []), a] },
      banked: passed ? { ...s.banked, [id]: a } : s.banked,
    };
    if (gatePassed(next)) {
      levelled = true;
      if (next.level >= 6) {
        next.advancedBadge = next.advancedBadge ?? at;
      } else {
        next.level = next.level + 1;
        next.levelStartedAt = at;
        next.levelHistory = [...next.levelHistory, { level: next.level, at, via }];
      }
    }
    return next;
  });
  return levelled;
}

export function recordAnkle(left: number, right: number) {
  const pass = Math.min(left, right) >= 10 && Math.abs(left - right) < 1.5;
  setState((s) => ({
    ...s,
    ankle: { left, right, at: new Date().toISOString() },
    branch: pass ? 'pistol' : 'shrimp',
  }));
  return pass;
}

export function completeSession(kind: SessionLog['kind'], seconds: number) {
  setState((s) => ({
    ...s,
    sessionsCompleted: s.sessionsCompleted + 1,
    history: [...s.history, { at: new Date().toISOString(), kind, level: s.level, seconds }],
  }));
}

export function allGates() {
  return GATES;
}
