// "Share today's workout": builds a social post (image card data + caption) from what was recorded on one day,
// plus a short rule-based analysis of the user's current condition. Nothing leaves the device until the user shares.
import { SESSION_TITLE, tierOf } from '../data/program';
import { TESTS } from '../data/tests';
import { activity, type Group } from '../data/activities';
import { DAILY_CAP, STAGES, computePanda, dailyPoints, type PandaInfo } from './panda';
import { activeSeconds, entriesOn, fmtDur, fmtDurWords, kcal, liveLog, summary } from './log';
import { countsForProgress, dayKey, streak, type AppState, type LogEntry } from './store';

export interface PostLine {
  name: string;
  detail: string;
}

export interface Post {
  day: string;
  single: boolean; // one activity rather than the whole day
  dateLabel: string; // "Tue, Dec 16"
  heading: string; // "Today's workout"
  lines: PostLine[];
  seconds: number;
  kcal: number | null;
  streak: number;
  condition: { label: string; emoji: string };
  insights: string[]; // short analysis lines (no panda line)
  pandaLine: string;
  panda: PandaInfo;
  pandaName: string;
  caption: string;
}

const shift = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};

const STRENGTH: Group[] = ['bodyweight', 'holds', 'gym'];
const CARDIO: Group[] = ['cardio', 'swim', 'rounds', 'martial', 'sports', 'classes'];

const TAGS: Partial<Record<Group, string>> = {
  bodyweight: '#calisthenics',
  holds: '#core',
  gym: '#gym',
  cardio: '#cardio',
  swim: '#swimming',
  rounds: '#boxing',
  martial: '#martialarts',
  sports: '#sports',
  classes: '#workout',
};

/** Is there anything to share on this day? */
export function hasWorkout(s: AppState, day: string) {
  return entriesOn(s, day).length > 0 || s.history.some((h) => dayKey(h.at) === day);
}

/** Active days in [from, to] (program sessions or logged entries). */
function activeDays(s: AppState, from: string, to: string) {
  const days = new Set<string>();
  s.history.forEach((h) => days.add(dayKey(h.at)));
  liveLog(s).forEach((e) => days.add(e.day));
  return [...days].filter((d) => d >= from && d <= to).length;
}

/** Minutes trained per day, program + log. */
function minutesByDay(s: AppState) {
  const m = new Map<string, number>();
  const add = (d: string, sec: number) => m.set(d, (m.get(d) ?? 0) + sec / 60);
  s.history.forEach((h) => add(dayKey(h.at), h.seconds));
  liveLog(s).forEach((e) => add(e.day, activeSeconds(e)));
  return m;
}

/** A score for "best" per activity type (higher is better), plus how to say it. */
function bestOf(e: LogEntry): { score: number; text: string } | null {
  const a = activity(e.act);
  if (!a) return null;
  switch (a.measure) {
    case 'reps': {
      const r = (e.sets ?? 0) * (e.reps ?? 0);
      return r ? { score: r, text: `${r} ${a.name.toLowerCase()} reps in one go` } : null;
    }
    case 'timeSets':
      return e.secs ? { score: e.secs, text: `${a.name.toLowerCase()} held for ${fmtDur(e.secs)}` } : null;
    case 'distance':
      if (e.km && e.duration && e.km >= 1 && !a.showSpeed) return { score: -e.duration / e.km, text: `${a.name.toLowerCase()} pace of ${fmtDur(e.duration / e.km)} /km` };
      return e.km ? { score: e.km, text: `longest ${a.name.toLowerCase()}: ${Math.round(e.km * 10) / 10} km` } : null;
    case 'swim':
      return e.meters ? { score: e.meters, text: `longest swim: ${e.meters} m` } : null;
    default: {
      const sec = activeSeconds(e);
      return sec ? { score: sec, text: `longest ${a.name.toLowerCase()} session: ${fmtDurWords(sec)}` } : null;
    }
  }
}

/** Things that can be shared from a day: the program sessions ("p:<at>") and logged entries (their id). */
export function shareItems(s: AppState, day: string): { key: string; label: string }[] {
  return [
    ...s.history.filter((h) => dayKey(h.at) === day).map((h) => ({ key: `p:${h.at}`, label: `Program · ${SESSION_TITLE[h.kind]}` })),
    ...entriesOn(s, day)
      .filter((e) => activity(e.act))
      .map((e) => ({ key: e.id, label: `${activity(e.act)!.name} · ${summary(e)}` })),
  ];
}

/** Builds the post for a whole day, or for one item of it (`only` = a key from shareItems). */
export function buildPost(s: AppState, day: string, only: string | null = null, now = new Date()): Post {
  const today = dayKey(now);
  const isToday = day === today;
  const single = only !== null;
  const entries = entriesOn(s, day).filter((e) => !single || e.id === only);
  const sessions = s.history.filter((h) => dayKey(h.at) === day && (!single || `p:${h.at}` === only));
  const kg = s.body?.kg;

  // ---- what was done ----
  const lines: PostLine[] = [
    ...sessions.map((h) => ({ name: `Program · ${SESSION_TITLE[h.kind]}`, detail: `${fmtDurWords(h.seconds)} · Tier ${h.level} ${tierOf(h.level).name}` })),
    ...entries.filter((e) => activity(e.act)).map((e) => ({ name: activity(e.act)!.name, detail: summary(e) })),
  ];
  const seconds = sessions.reduce((n, h) => n + h.seconds, 0) + entries.reduce((n, e) => n + activeSeconds(e), 0);
  // program sessions: moderate calisthenics (MET 3.8)
  const cal = kg ? Math.round(sessions.reduce((n, h) => n + 3.8 * kg * (h.seconds / 3600), 0) + entries.reduce((n, e) => n + (kcal(e, kg) ?? 0), 0)) : null;

  // ---- condition (as of this day) ----
  const asOf = new Date(`${day}T20:00:00`);
  const st = isToday ? streak(s) : streakAt(s, day);
  const week = activeDays(s, shift(day, -6), day);
  const prevWeek = activeDays(s, shift(day, -13), shift(day, -7));
  const panda = computePanda(s, isToday ? now : asOf);
  const condition =
    week >= 5 ? { label: 'On fire', emoji: '🔥' } : week >= 3 ? { label: 'Strong & steady', emoji: '💪' } : panda.decaying || (prevWeek === 0 && week <= 2) ? { label: 'Comeback mode', emoji: '⚡' } : { label: 'Building up', emoji: '🌱' };

  const insights: string[] = [];
  // consistency
  insights.push(
    `Trained ${week} of the last 7 days` +
      (week > prevWeek ? ` (up from ${prevWeek}) 📈` : week < prevWeek ? ` (${prevWeek} the week before)` : prevWeek ? ' — same as the week before' : ''),
  );

  // tests passed this day
  if (!single) Object.entries(s.attempts).forEach(([id, list]) =>
    list.filter((x) => x.passed && dayKey(x.at) === day).forEach(() => insights.push(`Passed the ${TESTS.find((t) => t.id === id)?.name.toLowerCase() ?? id} test 🎖️`)),
  );

  // personal records vs everything before this day
  const before = liveLog(s).filter((e) => e.day < day);
  let record: string | null = null;
  let first: string | null = null;
  for (const e of entries) {
    const b = bestOf(e);
    if (!b) continue;
    const prior = before.filter((x) => x.act === e.act).map(bestOf).filter(Boolean) as { score: number }[];
    if (!prior.length) first ??= activity(e.act)?.name ?? null;
    else if (b.score > Math.max(...prior.map((p) => p.score))) {
      record = `New personal best: ${b.text} 🏅`;
      break;
    }
  }
  if (record) insights.push(record);
  else if (first && before.length) insights.push(`First ${first.toLowerCase()} session logged 🎉`);
  else if (single && entries[0]) {
    // compare with the last time this activity was done
    const e = entries[0];
    const prev = before.filter((x) => x.act === e.act).sort((a, b) => b.day.localeCompare(a.day) || b.updatedAt.localeCompare(a.updatedAt))[0];
    const now1 = bestOf(e);
    const was = prev && bestOf(prev);
    if (now1 && was && now1.score > was.score) insights.push(`Better than last time (${summary(prev)}) 📈`);
    else if (prev) insights.push(`Last time: ${summary(prev)}`);
  }
  if (single && sessions[0]) {
    const n = s.history.filter((h) => dayKey(h.at) <= day).length;
    insights.push(`Program session #${n} done ✅`);
  }

  // bigger than usual?
  const mins = minutesByDay(s);
  const past = [...mins.entries()].filter(([d, m]) => d < day && d >= shift(day, -28) && m > 0).map(([, m]) => m);
  const todayMin = seconds / 60;
  if (!single && past.length >= 3 && todayMin > 0) {
    const avg = past.reduce((a, b) => a + b, 0) / past.length;
    const x = todayMin / avg;
    if (x >= 1.9) insights.push(`${Math.round(x * 10) / 10}× my usual training time`);
    else if (x >= 1.25) insights.push(`${Math.round((x - 1) * 100)}% more training time than usual`);
    else if (Math.max(...past) < todayMin) insights.push('Biggest training day of the month');
  }

  // balance over the last 7 days
  let strength = 0;
  let cardio = 0;
  s.history.filter((h) => dayKey(h.at) >= shift(day, -6) && dayKey(h.at) <= day).forEach((h) => (h.kind === 'cardio' ? (cardio += h.seconds) : (strength += h.seconds)));
  liveLog(s)
    .filter((e) => e.day >= shift(day, -6) && e.day <= day)
    .forEach((e) => {
      const g = activity(e.act)?.group;
      if (g && STRENGTH.includes(g)) strength += activeSeconds(e);
      else if (g && CARDIO.includes(g)) cardio += activeSeconds(e);
    });
  const total = strength + cardio;
  if (!single && total > 20 * 60) {
    const sp = strength / total;
    if (sp >= 0.8) insights.push('Mostly strength this week. Next: some cardio 🏃');
    else if (sp <= 0.2) insights.push('Mostly cardio this week. Next: some strength work 💪');
    else insights.push(`Good balance: ${Math.round(sp * 100)}% strength, ${100 - Math.round(sp * 100)}% cardio`);
  }

  const stage = STAGES[panda.stage];
  const pandaLine =
    `🐼 ${s.panda.name} is a ${stage.name} (level ${panda.level})` +
    (panda.nextAt !== null ? `, ${panda.nextAt - panda.points} pts to ${STAGES[panda.stage + 1].name}` : ' — top stage!');

  const dateLabel = new Date(`${day}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const heading = single
    ? sessions[0]
      ? SESSION_TITLE[sessions[0].kind]
      : (activity(entries[0]?.act ?? '')?.name ?? 'Workout')
    : isToday ? 'Today’s workout' : day === shift(today, -1) ? 'Yesterday’s workout' : 'Workout';

  const groups = new Set<Group>(entries.map((e) => activity(e.act)?.group).filter(Boolean) as Group[]);
  if (sessions.length) groups.add('bodyweight');
  const tags = ['#CaliCrib', ...new Set([...groups].map((g) => TAGS[g]).filter(Boolean) as string[]), '#homeworkout', '#fitnessjourney'];

  const stats = [`⏱ ${fmtDurWords(seconds)}`, cal !== null ? `🔥 ≈ ${cal} kcal` : null, st > 1 ? `📅 ${st}-day streak` : null].filter(Boolean).join(' · ');
  const top = insights.slice(0, 3);
  const caption = [
    `💪 ${heading} · ${dateLabel}`,
    '',
    ...lines.map((l) => `• ${l.name}: ${l.detail}`),
    '',
    stats,
    '',
    `📊 Condition: ${condition.label} ${condition.emoji}`,
    ...top.map((x) => `– ${x}`),
    `– ${pandaLine.replace('🐼 ', '')} 🐼`,
    '',
    tags.join(' '),
  ].join('\n');

  return { day, single, dateLabel, heading, lines, seconds, kcal: cal, streak: st, condition, insights: top, pandaLine, panda, pandaName: s.panda.name, caption };
}

/** Streak as it stood at the end of a past day (same rule as streak(): one missed day is forgiven). */
function streakAt(s: AppState, day: string) {
  const days = new Set([...s.history.map((h) => dayKey(h.at)), ...s.log.filter(countsForProgress).map((e) => e.day)]);
  if (!days.has(day)) return 0;
  let n = 1;
  let d = day;
  for (;;) {
    if (days.has(shift(d, -1))) d = shift(d, -1);
    else if (days.has(shift(d, -2))) d = shift(d, -2);
    else break;
    n++;
  }
  return n;
}

/** Panda strength earned on a day (after the daily cap). */
export const pointsOn = (s: AppState, day: string) => Math.round(Math.min(DAILY_CAP, dailyPoints(s).get(day) ?? 0));
