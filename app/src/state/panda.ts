// The panda's strength is worked out from everything recorded (program sessions, passed tests, My exercises),
// so it is always consistent across devices. Rules agreed with the user:
// - 1 point per active minute × effort (Easy 1, Moderate 1.5, Hard 2); program sessions count as Moderate.
// - +20 for each passed tier test. At most 150 points per day.
// - 2 rest days are free; from the 3rd inactive day in a row it loses 2% of its points per day.
import type { PandaMood } from '../figure/Panda';
import { activeSeconds, liveLog } from './log';
import { countsForProgress, dayKey, setState, type AppState } from './store';

export const EFFORT_MULT = [1, 1.5, 2] as const;
export const PROGRAM_MULT = 1.5;
export const TEST_BONUS = 20;
export const DAILY_CAP = 150;
export const FREE_REST_DAYS = 2;
export const DECAY = 0.02;
export const POINTS_PER_LEVEL = 50;

export const STAGES = [
  { at: 0, name: 'Couch Potato', blurb: 'Lazy, round and munching pizza on the floor. Every workout counts!' },
  { at: 150, name: 'Snack Breaker', blurb: 'Pizza down, up on its feet: first squats and jumping jacks.' },
  { at: 450, name: 'Rookie', blurb: 'Headband and gym shorts on. Learns boxing.' },
  { at: 900, name: 'Fighter', blurb: 'Big arms, chest and the first abs. Dumbbell curls unlocked.' },
  { at: 1500, name: 'Beast', blurb: 'Six-pack, wristbands and a fierce look.' },
  { at: 2400, name: 'Champion', blurb: 'Eight-pack and the title belt. Keep training to hold it!' },
] as const;

const DAY = 86400000;
const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};

/** Raw (uncapped) points earned per day. */
export function dailyPoints(s: AppState): Map<string, number> {
  const m = new Map<string, number>();
  const add = (day: string, p: number) => p > 0 && m.set(day, (m.get(day) ?? 0) + p);
  s.history.forEach((h) => add(dayKey(h.at), (h.seconds / 60) * PROGRAM_MULT));
  liveLog(s).filter(countsForProgress).forEach((e) => add(e.day, (activeSeconds(e) / 60) * EFFORT_MULT[e.effort]));
  Object.values(s.attempts).flat().forEach((a) => a.passed && add(dayKey(a.at), TEST_BONUS));
  return m;
}

export interface PandaInfo {
  points: number;
  stage: number;
  level: number;
  stageAt: number;
  nextAt: number | null;
  daysInactive: number; // full days since the last active day (0 = active today)
  decaying: boolean;
  lost: number; // points lost to rest days in the last 7 days
  mood: PandaMood;
  today: number; // points earned today (after cap)
  week: { day: string; points: number }[]; // last 7 days, capped
}

export function stageOf(points: number) {
  let st = 0;
  STAGES.forEach((x, i) => points >= x.at && (st = i));
  return st;
}

export function computePanda(s: AppState, now = new Date()): PandaInfo {
  const raw = dailyPoints(s);
  const today = dayKey(now);
  const days = [...raw.keys()].filter((d) => d <= today).sort();
  const weekFrom = addDays(today, -6);
  const week: PandaInfo['week'] = [];
  let points = 0;
  let rest = 0;
  let lost = 0;
  let lastActive: string | null = null;
  if (days.length) {
    for (let d = days[0]; d <= today; d = addDays(d, 1)) {
      const earned = Math.min(DAILY_CAP, raw.get(d) ?? 0);
      if (earned > 0) {
        points += earned;
        rest = 0;
        lastActive = d;
      } else {
        rest++;
        if (rest > FREE_REST_DAYS) {
          const drop = points * DECAY;
          points -= drop;
          if (d >= weekFrom) lost += drop;
        }
      }
    }
  }
  for (let i = 6; i >= 0; i--) {
    const d = addDays(today, -i);
    week.push({ day: d, points: Math.round(Math.min(DAILY_CAP, raw.get(d) ?? 0)) });
  }
  const daysInactive = lastActive ? Math.round((new Date(`${today}T12:00:00`).getTime() - new Date(`${lastActive}T12:00:00`).getTime()) / DAY) : Infinity;
  const stage = stageOf(points);
  const p = Math.round(points);
  return {
    points: p,
    stage,
    level: Math.floor(p / POINTS_PER_LEVEL) + 1,
    stageAt: STAGES[stage].at,
    nextAt: stage < STAGES.length - 1 ? STAGES[stage + 1].at : null,
    daysInactive: Number.isFinite(daysInactive) ? daysInactive : -1,
    decaying: rest > FREE_REST_DAYS,
    lost: Math.round(lost),
    mood: !lastActive ? 'ok' : daysInactive === 0 ? 'happy' : daysInactive <= FREE_REST_DAYS ? 'ok' : 'tired',
    today: Math.round(Math.min(DAILY_CAP, raw.get(today) ?? 0)),
    week,
  };
}

export function renamePanda(name: string) {
  setState((s) => ({ ...s, panda: { ...s.panda, name: name.trim().slice(0, 20) || 'Bao' } }));
}

export function markStageSeen(stage: number) {
  setState((s) => ({ ...s, panda: { ...s.panda, seenStage: stage } }));
}
