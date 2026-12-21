import { useSyncExternalStore } from 'react';
import { MAX_TIER, ROTATION, type AnyKind, type SessionKind } from '../data/program';
import { GATES, TESTS, gateFor, type TestId } from '../data/tests';
import type { RunPlanSettings } from './runplan';

export interface SessionLog {
  at: string; // ISO timestamp
  kind: AnyKind;
  level: number; // tier at the time
  seconds: number;
}

export interface Attempt {
  at: string;
  tier: number;
  result: number; // reps or seconds
  formOk: boolean;
  passed: boolean; // met the target of the tier's gate with good form
}

/** One entry in "My exercises". Deleted entries stay as tombstones so deletes sync across devices. */
export interface LogEntry {
  id: string;
  day: string; // YYYY-MM-DD (local)
  act: string; // activity id
  effort: 0 | 1 | 2; // easy / moderate / hard
  note?: string;
  sets?: number;
  reps?: number;
  kg?: number; // added weight
  secs?: number; // timeSets: seconds per set
  km?: number;
  meters?: number; // swim
  stroke?: string;
  rounds?: number;
  roundMin?: number;
  duration?: number; // seconds (distance, swim, match, duration; optional for reps/holds)
  count?: number; // match: matches / sets / rolls
  hr?: number; // average heart rate (imported)
  src?: 'strava' | 'garmin'; // imported from a Strava / Garmin Connect export
  ext?: string; // the activity's id in that export, so re-importing never duplicates
  imp?: string; // day it was imported (YYYY-MM-DD)
  updatedAt: string;
  deleted?: boolean;
}

/** Version 2 = military calisthenics program. Older saved progress is ignored (user decision). */
export const STATE_VERSION = 2;

export interface AppState {
  version: 2;
  onboarded: boolean;
  name: string;
  screening: { at: string; anyYes: boolean } | null;
  level: number; // tier 1–4
  levelStartedAt: string;
  programStartedAt: string;
  sessionsCompleted: number;
  history: SessionLog[];
  banked: Record<string, Attempt>; // key `${tier}:${testId}`
  attempts: Record<string, Attempt[]>; // key testId
  levelHistory: { level: number; at: string; via: 'start' | 'placement' | 'test' }[];
  advancedBadge: string | null; // Commando badge
  placementDone: boolean;
  sound: boolean;
  log: LogEntry[]; // My exercises
  body: { kg: number; at: string } | null; // body weight for calorie estimates
  age: { years: number; at: string } | null; // for heart-rate based effort of imported activities
  panda: { name: string; seenStage: number }; // the panda character (its strength is computed from the logs)
  runPlan: RunPlanSettings | null; // the Run plan menu (weeks are computed from these settings)
}

export const LEGACY_KEY = 'calisthenics-guru.v1';
export const userKey = (uid: string) => `calicrib.v1:${uid}`;

export const fresh = (): AppState => {
  const now = new Date().toISOString();
  return {
    version: 2,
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
    levelHistory: [],
    advancedBadge: null,
    placementDone: false,
    sound: true,
    log: [],
    body: null,
    age: null,
    panda: { name: 'Bao', seenStage: 0 },
    runPlan: null,
  };
};

export function readLocal(key: string): AppState | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.version === STATE_VERSION) return { ...fresh(), ...parsed };
    }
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

export function doneToday(s: AppState) {
  const today = dayKey(new Date());
  return s.history.some((h) => dayKey(h.at) === today);
}

/** Imported activities only feed the panda and the streak when they are no older than 30 days before the import (user decision). */
export function countsForProgress(e: LogEntry) {
  if (e.deleted) return false;
  if (!e.imp) return true;
  const cut = new Date(`${e.imp}T12:00:00`);
  cut.setDate(cut.getDate() - 30);
  return e.day >= dayKey(cut);
}

/** Streak of training days (program sessions and My exercises entries). One missed day in a row is forgiven (grace day). */
export function streak(s: AppState): number {
  const days = Array.from(new Set([...s.history.map((h) => dayKey(h.at)), ...s.log.filter(countsForProgress).map((e) => e.day)]))
    .filter((d) => d <= dayKey(new Date()))
    .sort()
    .reverse();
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
export const RETRY_DAYS = 7;

export const bankKey = (tier: number, id: TestId) => `${tier}:${id}`;

export function daysAtLevel(s: AppState) {
  return daysBetween(s.levelStartedAt);
}

export function testsUnlocked(s: AppState) {
  return daysAtLevel(s) >= MIN_DAYS_AT_LEVEL;
}

export function itemPassed(s: AppState, id: TestId, tier = s.level) {
  return !!s.banked[bankKey(tier, id)];
}

/** Days until a failed item can be tried again at the current tier (0 = now). */
export function itemRetryIn(s: AppState, id: TestId): number {
  const list = (s.attempts[id] ?? []).filter((a) => a.tier === s.level);
  const last = list[list.length - 1];
  if (!last || last.passed || itemPassed(s, id)) return 0;
  return Math.max(0, RETRY_DAYS - daysBetween(last.at));
}

export function gateProgress(s: AppState) {
  const gate = gateFor(s.level);
  const passed = TESTS.filter((t) => itemPassed(s, t.id)).length;
  return { gate, passed, total: TESTS.length };
}

export function gatePassed(s: AppState) {
  return TESTS.every((t) => itemPassed(s, t.id));
}

export function badgeEarned(s: AppState) {
  return !!s.advancedBadge;
}

/**
 * Record a test attempt. Banks the item for the current tier if it meets the target with good form, and
 * moves up a tier when all four items are banked. In placement, results also count toward the next tiers
 * (one strong attempt can place you several tiers up). Returns how many tiers you moved (badge counts as 1).
 */
export function recordAttempt(id: TestId, result: number, formOk: boolean, placement: boolean): number {
  let moved = 0;
  setState((s) => {
    const at = new Date().toISOString();
    const target = gateFor(s.level).targets[id];
    const a: Attempt = { at, tier: s.level, result, formOk, passed: formOk && result >= target };
    let next: AppState = {
      ...s,
      attempts: { ...s.attempts, [id]: [...(s.attempts[id] ?? []), a] },
      banked: a.passed ? { ...s.banked, [bankKey(s.level, id)]: a } : s.banked,
    };
    // level up (and in placement, keep cascading with the best results from this placement)
    for (let guard = 0; guard < GATES.length && gatePassed(next) && !next.advancedBadge; guard++) {
      moved++;
      if (next.level >= MAX_TIER) {
        next = { ...next, advancedBadge: at };
        break;
      }
      const tier = next.level + 1;
      next = { ...next, level: tier, levelStartedAt: at, levelHistory: [...next.levelHistory, { level: tier, at, via: placement ? 'placement' : 'test' }] };
      if (!placement) break;
      const banked = { ...next.banked };
      for (const t of TESTS) {
        const best = (next.attempts[t.id] ?? []).filter((x) => x.formOk).reduce((m, x) => Math.max(m, x.result), -1);
        if (best >= gateFor(tier).targets[t.id]) banked[bankKey(tier, t.id)] = { at, tier, result: best, formOk: true, passed: true };
      }
      next = { ...next, banked };
    }
    return next;
  });
  return moved;
}

export function completeSession(kind: SessionLog['kind'], seconds: number) {
  setState((s) => ({
    ...s,
    sessionsCompleted: s.sessionsCompleted + 1,
    history: [...s.history, { at: new Date().toISOString(), kind, level: s.level, seconds }],
  }));
}
