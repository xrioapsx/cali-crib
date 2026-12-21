// Run plan: a week-by-week plan to a goal race, built from the user's settings and their recent logged runs.
// Only the settings are stored; the weeks are recomputed, so the plan never drifts between devices.
import { liveLog } from './log';
import { dayKey, setState, type AppState } from './store';

export interface RunPlanSettings {
  goalKm: number; // 5, 10, 21.0975, 42.195
  raceDate: string; // YYYY-MM-DD
  runDays: number[]; // 0 = Monday … 6 = Sunday
  caliDays: number[]; // days for a CaliCrib program session
  startKm: number; // weekly km at the start (from the last 4 weeks of runs)
  anchor: { km: number; min: number; from: string } | null; // effort used for paces
  createdAt: string; // YYYY-MM-DD
  updatedAt: string; // ISO; newest wins when syncing
  deleted?: boolean;
}

export const GOALS = [
  { km: 5, name: '5K' },
  { km: 10, name: '10K' },
  { km: 21.0975, name: 'Half marathon' },
  { km: 42.195, name: 'Marathon' },
] as const;
export const goalName = (km: number) => GOALS.find((g) => g.km === km)?.name ?? `${km} km`;
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MIN_WEEKS = 4;
export const MAX_WEEKS = 24;

const RUN_ACTS = new Set(['run', 'treadmill', 'trail_run']);
const PEAK = { 5: 25, 10: 30, 21.0975: 40, 42.195: 55 } as Record<number, number>;
const LONG_CAP = { 5: 10, 10: 14, 21.0975: 18, 42.195: 32 } as Record<number, number>;

const at = (d: string) => new Date(`${d}T12:00:00`);
const addDays = (d: string, n: number) => {
  const x = at(d);
  x.setDate(x.getDate() + n);
  return dayKey(x);
};
/** Monday of the week that holds d. */
export const mondayOf = (d: string) => addDays(d, -((at(d).getDay() + 6) % 7));
const weekday = (d: string) => (at(d).getDay() + 6) % 7;

export const runsOf = (s: AppState) => liveLog(s).filter((e) => RUN_ACTS.has(e.act));

/** Average weekly running km over the last 4 full weeks (at least 10). */
export function recentWeeklyKm(s: AppState, today = dayKey(new Date())) {
  const end = mondayOf(today);
  const start = addDays(end, -28);
  const km = runsOf(s).filter((e) => e.day >= start && e.day < end).reduce((a, e) => a + (e.km ?? 0), 0);
  return Math.max(10, Math.round((km / 4) * 10) / 10);
}

/** Fastest logged run of 4.5–11 km in the last 120 days, as the basis for training paces. */
export function suggestAnchor(s: AppState, today = dayKey(new Date())): RunPlanSettings['anchor'] {
  const from = addDays(today, -120);
  const c = runsOf(s).filter((e) => e.day >= from && e.km && e.km >= 4.5 && e.km <= 11 && e.duration);
  if (!c.length) return null;
  const b = c.reduce((x, y) => (y.duration! / y.km! < x.duration! / x.km! ? y : x));
  return { km: Math.round(b.km! * 100) / 100, min: Math.round((b.duration! / 60) * 10) / 10, from: b.day };
}

/** Riegel: T2 = T1 × (D2 / D1)^1.06, in minutes. */
export const predict = (a: { km: number; min: number }, km: number) => a.min * Math.pow(km / a.km, 1.06);

export function paces(a: RunPlanSettings['anchor'], goalKm: number) {
  if (!a) return null;
  const p10 = predict(a, 10) / 10;
  const p5 = predict(a, 5) / 5;
  return {
    easy: [p10 + 1.0, p10 + 1.5] as const,
    tempo: [p10 + 0.1, p10 + 0.25] as const,
    interval: [p5 - 0.05, p5 + 0.05] as const,
    race: predict(a, goalKm) / goalKm,
    raceTime: predict(a, goalKm),
  };
}

export type SessionType = 'easy' | 'quality' | 'long' | 'race' | 'cali';
export interface PlanSession { day: string; type: SessionType; title: string; km?: number; detail: string }
export interface PlanWeek { n: number; start: string; kind: 'build' | 'easy' | 'taper'; km: number; sessions: PlanSession[] }

export function weeksUntil(raceDate: string, today = dayKey(new Date())) {
  return Math.round((at(mondayOf(raceDate)).getTime() - at(mondayOf(today)).getTime()) / (7 * 86400000)) + 1;
}

/** Long run on the last chosen weekend day, else the last chosen day; quality run on the first chosen day. */
function roles(runDays: number[]) {
  const d = [...runDays].sort((a, b) => a - b);
  const weekend = d.filter((x) => x >= 5);
  const long = weekend.length ? weekend[weekend.length - 1] : d[d.length - 1];
  const rest = d.filter((x) => x !== long);
  return { long, quality: d.length >= 3 ? rest[0] : null, easy: d.length >= 3 ? rest.slice(1) : rest };
}

export function buildPlan(p: RunPlanSettings): PlanWeek[] {
  const first = mondayOf(p.createdAt);
  const N = Math.max(1, Math.min(MAX_WEEKS, weeksUntil(p.raceDate, p.createdAt)));
  const runs = p.runDays.length;
  const peak = PEAK[p.goalKm] * (runs <= 2 ? 0.75 : runs >= 5 ? 1.15 : runs === 4 ? 1.07 : 1);
  const longCap = LONG_CAP[p.goalKm];
  const taper = p.goalKm >= 21 ? 2 : 1;
  const r = roles(p.runDays);
  let km = Math.max(10, p.startKm);
  let long = Math.max(5, Math.min(10, Math.round(km * 0.45)));
  const out: PlanWeek[] = [];
  for (let w = 1; w <= N; w++) {
    const start = addDays(first, 7 * (w - 1));
    const kind: PlanWeek['kind'] = w > N - taper ? 'taper' : w % 4 === 0 ? 'easy' : 'build';
    let wk: number;
    if (kind === 'build') {
      if (w > 1) km = Math.min(peak, km * 1.1);
      wk = km;
      long = Math.min(longCap, long + (w === 1 ? 0 : 2), wk * 0.55);
    } else wk = kind === 'easy' ? km * 0.75 : km * (w === N ? 0.5 : 0.7);
    const isRace = w === N;
    let lr = kind === 'taper' ? Math.round(long * 0.6) : kind === 'easy' ? Math.round(long * 0.75) : Math.round(long);
    const quality = kind === 'build' && w >= 3 && r.quality !== null
      ? w % 2 ? (p.goalKm >= 42 ? 'mp' : 'tempo') : 'intervals'
      : kind === 'taper' && !isRace && r.quality !== null ? 'short' : null;
    const easyDays = [...r.easy, ...(quality ? [] : r.quality !== null ? [r.quality] : [])];
    const qKm = quality ? Math.min(10, Math.max(5, Math.round(wk * 0.3))) : 0;
    let easyKm = Math.max(3, Math.round((wk - lr - qKm) / Math.max(1, easyDays.length)));
    if (easyKm > lr) lr = easyKm = Math.round((wk - qKm) / (easyDays.length + 1)); // the long run is never shorter than an easy run
    const sessions: PlanSession[] = [];
    const raceDay = isRace ? p.raceDate : null;
    for (let d = 0; d < 7; d++) {
      const day = addDays(start, d);
      if (day < p.createdAt) continue;
      if (raceDay) {
        if (day === raceDay) { sessions.push({ day, type: 'race', title: `Race: ${goalName(p.goalKm)}`, km: p.goalKm, detail: 'Start easy, settle into race pace, finish strong.' }); continue; }
        if (day > raceDay) continue;
        if (p.runDays.includes(d) && weekday(raceDay) - d >= 2) sessions.push({ day, type: 'easy', title: 'Easy run + strides', km: 4, detail: '3–4 km easy, then 4 × 20 s quicker strides.' });
        continue;
      }
      if (d === r.long && p.runDays.includes(d)) sessions.push({ day, type: 'long', title: `Long run ${lr} km`, km: lr, detail: 'Easy, conversational pace the whole way.' });
      else if (d === r.quality && quality) {
        const q = {
          tempo: ['Tempo run', 'Warm up 2 km, 15–25 min at tempo pace, cool down.'],
          mp: ['Marathon-pace run', 'Warm up 2 km, 6–12 km at race pace, cool down.'],
          intervals: ['Intervals', 'Warm up 2 km, 5–6 × 1 km at interval pace with 2 min jog, cool down.'],
          short: ['Short tempo', 'Warm up, 10–15 min at tempo pace, cool down.'],
        }[quality];
        sessions.push({ day, type: 'quality', title: `${q[0]} · ${qKm} km`, km: qKm, detail: q[1] });
      } else if (easyDays.includes(d)) sessions.push({ day, type: 'easy', title: `Easy run ${easyKm} km`, km: easyKm, detail: 'Easy pace — you can talk in full sentences.' });
      if (p.caliDays.includes(d) && !(kind === 'taper' && w === N && d >= weekday(p.raceDate) - 2))
        sessions.push({ day, type: 'cali', title: 'CaliCrib session', detail: 'Today’s calisthenics program session.' });
    }
    out.push({ n: w, start, kind, km: Math.round(sessions.reduce((a, x) => a + (x.km ?? 0), 0)), sessions });
  }
  return out;
}

export type Status = 'done' | 'missed' | 'today' | 'upcoming';
export function statusOf(s: AppState, x: PlanSession, today = dayKey(new Date())): Status {
  const done = x.type === 'cali'
    ? s.history.some((h) => dayKey(h.at) === x.day)
    : runsOf(s).some((e) => e.day === x.day);
  if (done) return 'done';
  if (x.day < today) return 'missed';
  return x.day === today ? 'today' : 'upcoming';
}

export function activePlan(s: AppState) {
  return s.runPlan && !s.runPlan.deleted ? s.runPlan : null;
}

export function saveRunPlan(p: Omit<RunPlanSettings, 'updatedAt'>) {
  setState((s) => ({ ...s, runPlan: { ...p, updatedAt: new Date().toISOString() } }));
}

export function deleteRunPlan() {
  setState((s) => (s.runPlan ? { ...s, runPlan: { ...s.runPlan, deleted: true, updatedAt: new Date().toISOString() } } : s));
}

export function fmtPace(min: number) {
  const t = Math.round(min * 60);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
export function fmtTime(min: number) {
  const t = Math.round(min * 60);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), x = t % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
}
