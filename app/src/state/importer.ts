// Import activity history from a Strava bulk export (activities.csv) or a Garmin Connect CSV export
// (Activities → All Activities → Export CSV). Everything happens on the device; nothing is uploaded.
// Rules agreed with the user:
// - effort from average heart rate (ACSM bands of max HR, max HR = 208 − 0.7 × age); no heart rate → Moderate
// - types with no match become "Strength training session" or "Other workout"
// - an import replaces a hand-logged entry of the same activity on the same day; re-importing never duplicates
// - imported activities older than 30 days before the import don't feed the panda or the streak (see countsForProgress)
import { activity } from '../data/activities';
import { liveLog, newId } from './log';
import { dayKey, setState, type AppState, type LogEntry } from './store';

export type Source = 'strava' | 'garmin';

export interface Parsed {
  ext: string;
  day: string;
  type: string; // the type as written in the file
  act: string; // CaliCrib activity id
  seconds: number;
  km?: number;
  meters?: number;
  hr?: number;
  title?: string;
}

export interface Plan {
  source: Source;
  rows: Parsed[];
  unreadable: number;
  from: string;
  to: string;
  byType: { type: string; act: string; n: number }[];
  fresh: Parsed[]; // to add
  replaces: number; // hand-logged entries that will be replaced
  already: number; // imported before (from this or the other service) → skipped
  hasHr: boolean;
}

export const MAX_LOG = 3000; // keeps the synced document well under Firestore's 1 MiB limit

// ---------- CSV ----------

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  const t = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"') {
        if (t[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && t[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim())) rows.push(row);
  return rows;
}

const num = (v: string | undefined) => {
  if (v === undefined) return NaN;
  const x = parseFloat(v.replace(/,/g, '').trim());
  return Number.isFinite(x) ? x : NaN;
};

/** "1:02:03", "45:12", "00:45:12.3" → seconds */
const hms = (v: string | undefined) => {
  if (!v || !/\d/.test(v)) return NaN;
  const p = v.trim().split(':').map((x) => parseFloat(x));
  if (p.some((x) => !Number.isFinite(x))) return NaN;
  return p.reduce((a, b) => a * 60 + b, 0);
};

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Strava writes "Mar 3, 2024, 6:12:45 AM" in UTC; returns the local day. */
function stravaDay(v: string): string | null {
  const m = v.match(/([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4}),? (\d{1,2}):(\d{2}):(\d{2})\s*([AP]M)?/i);
  if (m) {
    let h = +m[4] % 12;
    if (m[7]?.toUpperCase() === 'PM') h += 12;
    if (!m[7]) h = +m[4];
    const mo = MONTHS.indexOf(m[1].toLowerCase());
    if (mo < 0) return null;
    return dayKey(new Date(Date.UTC(+m[3], mo, +m[2], h, +m[5], +m[6])));
  }
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : dayKey(d);
}

/** Garmin writes local time "2024-03-03 06:12:45". */
function garminDay(v: string): string | null {
  const m = v.match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

// ---------- activity types ----------

const RULES: [RegExp, string][] = [
  [/table ?tennis|ping ?pong/, 'table_tennis'],
  [/trail ?run/, 'trail_run'],
  [/treadmill|virtual ?run|indoor ?run/, 'treadmill'],
  [/run/, 'run'],
  [/walk/, 'walk'],
  [/hik/, 'hike'],
  [/indoor ?(cycl|bik|rid)|virtual ?ride|spin/, 'indoor_cycle'],
  [/ride|cycl|bik|velo/, 'cycle'],
  [/open ?water/, 'open_swim'],
  [/swim/, 'pool_swim'],
  [/row/, 'rowing'],
  [/elliptic/, 'elliptical'],
  [/yoga/, 'yoga'],
  [/pilates/, 'pilates'],
  [/hiit|crossfit|bootcamp|circuit/, 'hiit'],
  [/danc|zumba|aerobic/, 'dance'],
  [/stretch|mobility|breath/, 'stretching'],
  [/climb|boulder/, 'climbing'],
  [/padel/, 'padel'],
  [/pickleball/, 'pickleball'],
  [/badminton/, 'badminton'],
  [/squash/, 'squash'],
  [/tennis/, 'tennis'],
  [/futsal/, 'futsal'],
  [/soccer|football/, 'football'],
  [/basketball/, 'basketball'],
  [/volleyball/, 'volleyball'],
  [/golf/, 'golf'],
  [/surf/, 'surfing'],
  [/skate/, 'skateboarding'],
  [/kickbox/, 'kickboxing'],
  [/muay/, 'muay_thai'],
  [/mixed martial|\bmma\b/, 'mma'],
  [/jump ?rope|skipping/, 'jump_rope'],
  [/box/, 'boxing'],
  [/jiu|bjj/, 'bjj'],
  [/judo/, 'judo'],
  [/karate/, 'karate'],
  [/taekwondo/, 'taekwondo'],
  [/wrestl/, 'wrestling'],
  [/strength|weight|lift|gym/, 'strength_session'],
];

export function matchType(type: string): string {
  const t = type.toLowerCase().replace(/[_-]/g, ' ');
  for (const [re, id] of RULES) if (re.test(t) && activity(id)) return id;
  return 'workout';
}

const DEFAULT_TITLE = /^(morning|afternoon|evening|night|lunch|midday)\b/i;

// ---------- reading a file ----------

export function readExport(text: string): { source: Source; rows: Parsed[]; unreadable: number } | null {
  const rows = parseCsv(text);
  if (rows.length < 2) return null;
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const first = (name: string) => head.indexOf(name);
  const last = (name: string) => head.lastIndexOf(name);
  const out: Parsed[] = [];
  let unreadable = 0;

  if (head.includes('activity id') && head.includes('activity date')) {
    // Strava: some columns appear twice (the second "Distance" is in metres, the second "Elapsed Time" in seconds)
    const c = {
      id: first('activity id'),
      date: first('activity date'),
      name: first('activity name'),
      type: first('activity type'),
      elapsed: last('elapsed time'),
      moving: first('moving time'),
      distKm: first('distance'),
      distM: last('distance') !== first('distance') ? last('distance') : -1,
      hr: first('average heart rate'),
    };
    for (const r of rows.slice(1)) {
      const day = stravaDay(r[c.date] ?? '');
      const type = (r[c.type] ?? '').trim();
      const moving = num(r[c.moving]);
      const seconds = moving > 0 ? moving : num(r[c.elapsed]);
      if (!day || !type || !(seconds > 0)) {
        unreadable++;
        continue;
      }
      const meters = c.distM >= 0 && num(r[c.distM]) > 0 ? num(r[c.distM]) : num(r[c.distKm]) * 1000;
      out.push(build('strava', r[c.id]?.trim() || `${day}-${type}-${seconds}`, day, type, seconds, meters, num(r[c.hr]), r[c.name]));
    }
    return { source: 'strava', rows: out, unreadable };
  }

  if (head.includes('activity type') && head.includes('date')) {
    // Garmin Connect: distance in km (swims in metres), times as h:mm:ss
    const c = {
      type: first('activity type'),
      date: first('date'),
      title: first('title'),
      dist: first('distance'),
      time: first('time'),
      moving: first('moving time'),
      elapsed: first('elapsed time'),
      hr: first('avg hr'),
    };
    for (const r of rows.slice(1)) {
      const day = garminDay(r[c.date] ?? '');
      const type = (r[c.type] ?? '').trim();
      const seconds = [hms(r[c.time]), hms(r[c.moving]), hms(r[c.elapsed])].find((x) => x > 0) ?? NaN;
      if (!day || !type || !(seconds > 0)) {
        unreadable++;
        continue;
      }
      const d = num(r[c.dist]);
      const swim = /swim/i.test(type);
      const meters = !(d > 0) ? NaN : swim && d > 20 ? d : d * 1000;
      out.push(build('garmin', `${(r[c.date] ?? '').trim()}|${type}`, day, type, seconds, meters, num(r[c.hr]), r[c.title]));
    }
    return { source: 'garmin', rows: out, unreadable };
  }
  return null;
}

function build(src: Source, id: string, day: string, type: string, seconds: number, meters: number, hr: number, title?: string): Parsed {
  const act = matchType(type);
  const a = activity(act)!;
  const p: Parsed = { ext: `${src}:${id}`, day, type, act, seconds: Math.round(seconds) };
  if (a.measure === 'swim' && meters > 0) p.meters = Math.round(meters);
  if (a.measure === 'distance' && meters > 0) p.km = Math.round(meters / 10) / 100;
  if (hr > 30 && hr < 230) p.hr = Math.round(hr);
  const t = title?.trim();
  if (t && !DEFAULT_TITLE.test(t)) p.title = t.slice(0, 60);
  return p;
}

// ---------- effort ----------

/** Easy / Moderate / Hard from average heart rate as % of estimated max (ACSM: <64% light, 64–76% moderate, ≥77% vigorous). */
export function effortFromHr(hr: number | undefined, age: number | undefined): 0 | 1 | 2 {
  if (!hr || !age) return 1;
  const max = 208 - 0.7 * age;
  const pct = hr / max;
  return pct < 0.64 ? 0 : pct < 0.77 ? 1 : 2;
}

// ---------- planning + applying ----------

export function planImport(s: AppState, file: { source: Source; rows: Parsed[]; unreadable: number }): Plan {
  const today = dayKey(new Date());
  const rows = file.rows.filter((r) => r.day <= today);
  const live = liveLog(s);
  const known = new Set(live.filter((e) => e.ext).map((e) => e.ext));
  // the same workout synced to both Strava and Garmin: same day + activity, time within 10%
  const twin = (r: Parsed) =>
    live.some((e) => e.src && e.src !== file.source && e.day === r.day && e.act === r.act && Math.abs((e.duration ?? 0) - r.seconds) <= r.seconds * 0.1);
  const fresh = rows.filter((r) => !known.has(r.ext) && !twin(r));
  const seen = new Set<string>();
  let replaces = 0;
  for (const r of fresh) {
    const k = `${r.day}|${r.act}`;
    if (seen.has(k)) continue;
    seen.add(k);
    replaces += live.filter((e) => !e.src && e.day === r.day && e.act === r.act).length;
  }
  const types = new Map<string, { type: string; act: string; n: number }>();
  rows.forEach((r) => {
    const t = types.get(r.type) ?? { type: r.type, act: r.act, n: 0 };
    t.n++;
    types.set(r.type, t);
  });
  const days = rows.map((r) => r.day).sort();
  return {
    source: file.source,
    rows,
    unreadable: file.unreadable,
    from: days[0] ?? '',
    to: days[days.length - 1] ?? '',
    byType: [...types.values()].sort((a, b) => b.n - a.n),
    fresh,
    replaces,
    already: rows.length - fresh.length,
    hasHr: rows.some((r) => r.hr),
  };
}

/** Adds the new activities (newest first if the log would get too big). Returns how many were added. */
export function applyImport(plan: Plan, age: number | undefined): { added: number; replaced: number; cut: number } {
  let result = { added: 0, replaced: 0, cut: 0 };
  setState((s) => {
    const now = new Date().toISOString();
    const imp = dayKey(new Date());
    const room = Math.max(0, MAX_LOG - s.log.length);
    const take = [...plan.fresh].sort((a, b) => b.day.localeCompare(a.day)).slice(0, room);
    const pairs = new Set(take.map((r) => `${r.day}|${r.act}`));
    let replaced = 0;
    // replace hand-logged entries of the same activity on the same day (tombstones keep the delete in sync)
    const log = s.log.map((e) => {
      if (!e.deleted && !e.src && pairs.has(`${e.day}|${e.act}`)) {
        replaced++;
        return { id: e.id, day: e.day, act: e.act, effort: e.effort, updatedAt: now, deleted: true } as LogEntry;
      }
      return e;
    });
    const added: LogEntry[] = take.map((r) => {
      const e: LogEntry = { id: newId(), day: r.day, act: r.act, effort: effortFromHr(r.hr, age), duration: r.seconds, src: plan.source, ext: r.ext, imp, updatedAt: now };
      if (r.km) e.km = r.km;
      if (r.meters) e.meters = r.meters;
      if (r.hr) e.hr = r.hr;
      if (r.title) e.note = r.title;
      return e;
    });
    result = { added: added.length, replaced, cut: plan.fresh.length - take.length };
    return { ...s, log: [...log, ...added] };
  });
  return result;
}
