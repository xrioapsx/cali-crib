import { STROKE_MET, activity, metForSpeed, type Activity, type Stroke } from '../data/activities';
import { setState, type AppState, type LogEntry } from './store';

export const EFFORTS = ['Easy', 'Moderate', 'Hard'] as const;

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const liveLog = (s: AppState) => s.log.filter((e) => !e.deleted);
export const entriesOn = (s: AppState, day: string) => liveLog(s).filter((e) => e.day === day);

export function saveEntry(e: LogEntry) {
  const next = { ...e, updatedAt: new Date().toISOString() };
  setState((s) => ({ ...s, log: [...s.log.filter((x) => x.id !== e.id), next] }));
}

export function deleteEntry(id: string) {
  setState((s) => ({
    ...s,
    log: s.log.map((x) => (x.id === id ? { id: x.id, day: x.day, act: x.act, effort: x.effort, updatedAt: new Date().toISOString(), deleted: true } : x)),
  }));
}

export function setAge(years: number) {
  setState((s) => ({ ...s, age: { years, at: new Date().toISOString() } }));
}

export function setBodyKg(kg: number) {
  setState((s) => ({ ...s, body: { kg, at: new Date().toISOString() } }));
}

/** Recently used activity ids, most recent first. */
export function recentActs(s: AppState, n = 6): string[] {
  const out: string[] = [];
  [...liveLog(s)].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).forEach((e) => {
    if (!out.includes(e.act) && activity(e.act)) out.push(e.act);
  });
  return out.slice(0, n);
}

// ---------- formatting ----------

export function fmtDur(sec: number) {
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function fmtDurWords(sec: number) {
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim();
}

const n1 = (x: number) => (Math.round(x * 10) / 10).toString();

/** Pace (min/km) or speed (km/h) for distance entries; pace / 100 m for swims. */
export function paceText(a: Activity, e: LogEntry): string | null {
  if (!e.duration) return null;
  if (a.measure === 'swim' && e.meters) return `${fmtDur(e.duration / (e.meters / 100))} /100 m`;
  if (a.measure === 'distance' && e.km) {
    if (a.showSpeed) return `${n1(e.km / (e.duration / 3600))} km/h`;
    return `${fmtDur(e.duration / e.km)} /km`;
  }
  return null;
}

export function summary(e: LogEntry): string {
  const a = activity(e.act);
  if (!a) return '';
  switch (a.measure) {
    case 'reps': {
      const total = (e.sets ?? 0) * (e.reps ?? 0);
      return `${e.sets} × ${e.reps}${(e.sets ?? 0) > 1 ? ` = ${total} reps` : ' reps'}${e.kg ? ` @ ${n1(e.kg)} kg` : ''}`;
    }
    case 'timeSets':
      return `${e.sets} × ${fmtDur(e.secs ?? 0)}${(e.sets ?? 0) > 1 ? ` = ${fmtDur((e.sets ?? 0) * (e.secs ?? 0))}` : ''}`;
    case 'distance':
      return [e.km ? `${n1(e.km)} km` : null, e.duration ? fmtDur(e.duration) : null, paceText(a, e)].filter(Boolean).join(' · ');
    case 'swim':
      return [e.meters ? `${e.meters} m` : null, e.stroke, e.duration ? fmtDur(e.duration) : null, paceText(a, e)].filter(Boolean).join(' · ');
    case 'rounds':
      if (!e.rounds) return fmtDurWords(e.duration ?? 0); // imported: time only
      return `${e.rounds} × ${e.roundMin} min = ${fmtDurWords(activeSeconds(e))}`;
    case 'match':
      return [fmtDurWords(e.duration ?? 0), e.count ? `${e.count} ${(a.countLabel ?? '').split(' ')[0].toLowerCase()}` : null].filter(Boolean).join(' · ');
    case 'duration':
      return fmtDurWords(e.duration ?? 0);
  }
}

// ---------- calories ----------

/** Time spent on the entry, in seconds. Sets-based entries use the entered duration, else an estimate (≈3 s/rep + 1 min rest between sets). */
export function activeSeconds(e: LogEntry): number {
  const a = activity(e.act);
  if (!a) return 0;
  if (e.duration) return e.duration;
  const sets = e.sets ?? 0;
  switch (a.measure) {
    case 'reps':
      return sets * (e.reps ?? 0) * 3 + Math.max(0, sets - 1) * 60;
    case 'timeSets':
      return sets * (e.secs ?? 0) + Math.max(0, sets - 1) * 60;
    case 'rounds':
      return (e.rounds ?? 0) * (e.roundMin ?? 0) * 60;
    default:
      return 0;
  }
}

export function metOf(e: LogEntry): number {
  const a = activity(e.act);
  if (!a) return 0;
  if (a.measure === 'swim') return (STROKE_MET[(e.stroke as Stroke) ?? 'Freestyle'] ?? a.met)[e.effort];
  if (a.measure === 'distance' && a.speed && e.km && e.duration) return metForSpeed(a.speed, e.km / (e.duration / 3600));
  return a.met[e.effort];
}

/** Estimated kcal, or null without a body weight. */
export function kcal(e: LogEntry, kg: number | undefined): number | null {
  if (!kg) return null;
  return Math.round(metOf(e) * kg * (activeSeconds(e) / 3600));
}

// ---------- totals ----------

export interface Totals {
  entries: number;
  days: number;
  seconds: number;
  kcal: number;
  perAct: { act: string; entries: number; reps: number; holdSecs: number; km: number; meters: number; seconds: number; count: number }[];
}

export function totals(list: LogEntry[], kg: number | undefined): Totals {
  const per = new Map<string, Totals['perAct'][number]>();
  let seconds = 0;
  let cal = 0;
  for (const e of list) {
    const a = activity(e.act);
    if (!a) continue;
    const t = per.get(e.act) ?? { act: e.act, entries: 0, reps: 0, holdSecs: 0, km: 0, meters: 0, seconds: 0, count: 0 };
    const secs = activeSeconds(e);
    t.entries++;
    t.seconds += secs;
    if (a.measure === 'reps') t.reps += (e.sets ?? 0) * (e.reps ?? 0);
    if (a.measure === 'timeSets') t.holdSecs += (e.sets ?? 0) * (e.secs ?? 0);
    t.km += e.km ?? 0;
    t.meters += e.meters ?? 0;
    t.count += e.count ?? 0;
    per.set(e.act, t);
    seconds += secs;
    cal += kcal(e, kg) ?? 0;
  }
  return {
    entries: list.length,
    days: new Set(list.map((e) => e.day)).size,
    seconds,
    kcal: cal,
    perAct: [...per.values()].sort((x, y) => y.entries - x.entries || y.seconds - x.seconds),
  };
}

export function totalText(t: Totals['perAct'][number]): string {
  const a = activity(t.act)!;
  switch (a.measure) {
    case 'reps': return `${t.reps} reps`;
    case 'timeSets': return fmtDur(t.holdSecs);
    case 'distance': return t.km ? `${n1(t.km)} km · ${fmtDurWords(t.seconds)}` : fmtDurWords(t.seconds);
    case 'swim': return `${t.meters} m · ${fmtDurWords(t.seconds)}`;
    default: return fmtDurWords(t.seconds);
  }
}
