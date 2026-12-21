import { useMemo, useState } from 'react';
import { ACTIVITIES, GROUPS, STROKES, activity, type Activity } from '../data/activities';
import { dayKey, useAppState, type LogEntry } from '../state/store';
import { DAILY_CAP, dailyPoints } from '../state/panda';
import {
  EFFORTS,
  deleteEntry,
  entriesOn,
  fmtDurWords,
  kcal,
  liveLog,
  newId,
  paceText,
  recentActs,
  saveEntry,
  setBodyKg,
  summary,
  totalText,
  totals,
} from '../state/log';
import { hasWorkout } from '../state/share';
import { ShareSheet } from './ShareSheet';
import { ImportSheet } from './Import';

const today = () => dayKey(new Date());
const shiftDay = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
const dayLabel = (day: string) => {
  if (day === today()) return 'Today';
  if (day === shiftDay(today(), -1)) return 'Yesterday';
  return new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
};

// ---------------- Day screen ----------------

export function LogDay() {
  const s = useAppState();
  const [day, setDay] = useState(today());
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState<LogEntry | null>(null);
  const [sharing, setSharing] = useState(false);
  const [importing, setImporting] = useState(false);
  const list = entriesOn(s, day);
  const t = totals(list, s.body?.kg);
  const isToday = day === today();
  const end = shiftDay(day, 3) < today() ? shiftDay(day, 3) : today(); // keep the picked day in view, never show the future
  const week = Array.from({ length: 7 }, (_, i) => shiftDay(end, i - 6));
  const logged = new Set(liveLog(s).map((e) => e.day));

  if (importing) return <ImportSheet onClose={() => setImporting(false)} />;
  if (sharing) return <ShareSheet day={day} onClose={() => setSharing(false)} />;
  if (editing) return <EntryEditor entry={editing} onClose={() => setEditing(null)} />;
  if (picking)
    return (
      <ActivityPicker
        onClose={() => setPicking(false)}
        onPick={(a) => {
          setPicking(false);
          setEditing(blankEntry(a, day, s.log));
        }}
      />
    );

  return (
    <div className="screen">
      <div className="row between">
        <div>
          <div className="eyebrow">My exercises</div>
          <h1 className="title">{dayLabel(day)}</h1>
        </div>
        <label className="iconbtn datepick" aria-label="Pick a day from the calendar" title="Pick a day">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
          <input type="date" value={day} max={today()} onChange={(e) => e.target.value && setDay(e.target.value)} />
        </label>
      </div>

      <div className="row" style={{ gap: 6 }}>
        <button className="iconbtn" aria-label="Previous day" onClick={() => setDay(shiftDay(day, -1))}>‹</button>
        <div className="week grow">
          {week.map((d) => (
            <button
              key={d}
              className={`d ${d === day ? 'now' : ''} ${logged.has(d) ? 'done' : ''}`}
              disabled={d > today()}
              onClick={() => setDay(d)}
              aria-label={dayLabel(d)}
              style={{ cursor: 'pointer', opacity: d > today() ? 0.3 : 1 }}
            >
              <span style={{ fontSize: 10 }}>{new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
              <span>{Number(d.slice(8))}</span>
            </button>
          ))}
        </div>
        <button className="iconbtn" aria-label="Next day" disabled={isToday} onClick={() => setDay(shiftDay(day, 1))}>›</button>
      </div>
      {!isToday && <button className="btn small ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setDay(today())}>Back to today</button>}

      {list.length > 0 && (
        <div className="row" style={{ gap: 10 }}>
          <div className="card grow"><div className="eyebrow">Entries</div><b style={{ fontSize: 20, whiteSpace: 'nowrap' }}>{list.length}</b></div>
          <div className="card grow"><div className="eyebrow">Time</div><b style={{ fontSize: 20, whiteSpace: 'nowrap' }}>{fmtDurWords(t.seconds)}</b></div>
          <div className="card grow"><div className="eyebrow">Calories</div><b style={{ fontSize: 20, whiteSpace: 'nowrap' }}>{s.body ? `${t.kcal}` : '—'}</b>{s.body && <span className="muted small"> kcal est.</span>}</div>
        </div>
      )}

      <div className="card">
        {list.length === 0 ? (
          <p className="muted">{isToday ? 'Nothing logged yet today.' : 'Nothing logged on this day.'} Add the exercises, workouts and sports you did.</p>
        ) : (
          <div className="list">
            {list.map((e) => {
              const a = activity(e.act);
              if (!a) return null;
              const k = kcal(e, s.body?.kg);
              return (
                <div className="list-item" key={e.id}>
                  <button onClick={() => setEditing(e)}>
                    <div className="grow">
                      <div style={{ fontWeight: 700 }}>{a.name}</div>
                      <div className="small">{summary(e)}</div>
                      <div className="muted small">{EFFORTS[e.effort]}{k !== null ? ` · ≈ ${k} kcal` : ''}{e.hr ? ` · ♥ ${e.hr}` : ''}{e.src ? ` · ${e.src === 'strava' ? 'Strava' : 'Garmin'}` : ''}{e.note ? ` · ${e.note}` : ''}</div>
                    </div>
                    <span className="muted">›</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
        <button className="btn primary block" onClick={() => setPicking(true)}>+ Add exercise or activity</button>
        {list.length > 0 && (() => {
          const pts = Math.round(Math.min(DAILY_CAP, dailyPoints(s).get(day) ?? 0));
          return <p className="muted small">🐼 {s.panda.name} gained <b className="accent">+{pts}</b> strength {isToday ? 'today' : 'this day'}{pts >= DAILY_CAP ? ' (daily max)' : ''}.</p>;
        })()}
      </div>

      {hasWorkout(s, day) && (
        <button className="card tap row share-cta" onClick={() => setSharing(true)}>
          <span style={{ fontSize: 26 }}>📣</span>
          <div className="grow" style={{ textAlign: 'left' }}>
            <b>Share {isToday ? 'today’s' : 'this'} workout</b>
            <div className="muted small">See-through PNG sticker + caption with a quick analysis</div>
          </div>
          <span className="muted">›</span>
        </button>
      )}

      <button className="btn small ghost" style={{ alignSelf: 'center' }} onClick={() => setImporting(true)}>⇪ Import from Strava or Garmin</button>
    </div>
  );
}

function blankEntry(a: Activity, day: string, log: LogEntry[]): LogEntry {
  // start from the last values used for this activity, if any
  const last = [...log].filter((e) => e.act === a.id && !e.deleted).sort((x, y) => y.updatedAt.localeCompare(x.updatedAt))[0];
  const base: LogEntry = { id: newId(), day, act: a.id, effort: 1, updatedAt: '' };
  if (last) {
    // copy the numbers only, never the import markers of an imported entry
    const { id: _id, day: _d, note: _n, updatedAt: _u, src: _s, ext: _x, imp: _i, hr: _h, ...rest } = last;
    void _id; void _d; void _n; void _u; void _s; void _x; void _i; void _h;
    const e = { ...base, ...rest };
    if (a.measure === 'rounds' && !e.rounds) return { ...e, rounds: 3, roundMin: 3, duration: undefined };
    return e;
  }
  switch (a.measure) {
    case 'reps': return { ...base, sets: 3, reps: 10 };
    case 'timeSets': return { ...base, sets: 3, secs: 30 };
    case 'swim': return { ...base, stroke: 'Freestyle' };
    case 'rounds': return { ...base, rounds: 3, roundMin: 3 };
    default: return base;
  }
}

// ---------------- Activity picker ----------------

function ActivityPicker({ onPick, onClose }: { onPick: (a: Activity) => void; onClose: () => void }) {
  const s = useAppState();
  const [q, setQ] = useState('');
  const recent = recentActs(s).map((id) => activity(id)!);
  const query = q.trim().toLowerCase();
  const found = query ? ACTIVITIES.filter((a) => a.name.toLowerCase().includes(query)) : null;
  const Row = ({ a }: { a: Activity }) => (
    <div className="list-item">
      <button onClick={() => onPick(a)}>
        <div className="grow"><b>{a.name}</b></div>
        <span className="muted small">{MEASURE_HINT[a.measure]}</span>
      </button>
    </div>
  );
  return (
    <div className="sheet">
      <div className="sheet-head">
        <button className="iconbtn" aria-label="Back" onClick={onClose}>←</button>
        <b className="grow">Add exercise or activity</b>
      </div>
      <div className="screen full">
        <input className="input" placeholder="Search: push-up, running, padel…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
        {found ? (
          <div className="card">
            {found.length === 0 && <p className="muted small">No match. The list is fixed — try another name.</p>}
            <div className="list">{found.map((a) => <Row key={a.id} a={a} />)}</div>
          </div>
        ) : (
          <>
            {recent.length > 0 && (
              <div className="card">
                <b>Recent</b>
                <div className="list">{recent.map((a) => <Row key={a.id} a={a} />)}</div>
              </div>
            )}
            {GROUPS.map((g) => (
              <div className="card" key={g.id}>
                <b>{g.label}</b>
                <div className="list">{ACTIVITIES.filter((a) => a.group === g.id).map((a) => <Row key={a.id} a={a} />)}</div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

const MEASURE_HINT: Record<Activity['measure'], string> = {
  reps: 'sets × reps',
  timeSets: 'sets × time',
  distance: 'distance + time',
  swim: 'distance + time',
  rounds: 'rounds × min',
  match: 'time played',
  duration: 'time',
};

// ---------------- Entry editor ----------------

function Num({ label, value, onChange, unit, step = 1, decimals = false }: { label: string; value: number | undefined; onChange: (v: number | undefined) => void; unit?: string; step?: number; decimals?: boolean }) {
  const set = (v: number | undefined) => onChange(v === undefined || Number.isNaN(v) ? undefined : Math.max(0, decimals ? v : Math.round(v)));
  return (
    <label className="numfield">
      <span className="muted small">{label}</span>
      <div className="row" style={{ gap: 6 }}>
        <button type="button" className="iconbtn" aria-label={`Decrease ${label}`} onClick={() => set(+(((value ?? 0) - step).toFixed(2)))}>−</button>
        <input className="input" inputMode={decimals ? 'decimal' : 'numeric'} value={value ?? ''} placeholder="0" onChange={(e) => set(e.target.value === '' ? undefined : Number(e.target.value.replace(',', '.')))} />
        <button type="button" className="iconbtn" aria-label={`Increase ${label}`} onClick={() => set(+(((value ?? 0) + step).toFixed(2)))}>+</button>
      </div>
      {unit && <span className="muted small">{unit}</span>}
    </label>
  );
}

function DurationInput({ label, value, onChange, withSeconds }: { label: string; value: number | undefined; onChange: (v: number | undefined) => void; withSeconds: boolean }) {
  const v = value ?? 0;
  const h = Math.floor(v / 3600);
  const m = Math.floor((v % 3600) / 60);
  const sec = v % 60;
  const set = (nh: number, nm: number, ns: number) => {
    const t = Math.max(0, (nh || 0) * 3600 + (nm || 0) * 60 + (ns || 0));
    onChange(t || undefined);
  };
  const field = (val: number, unit: string, fn: (x: number) => void) => (
    <label className="numfield" style={{ flex: 1 }}>
      <input className="input" inputMode="numeric" value={value ? String(val) : ''} placeholder="0" onChange={(e) => fn(Number(e.target.value) || 0)} />
      <span className="muted small">{unit}</span>
    </label>
  );
  return (
    <div>
      <div className="muted small" style={{ marginBottom: 6 }}>{label}</div>
      <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
        {field(h, 'hours', (x) => set(x, m, sec))}
        {field(m, 'min', (x) => set(h, x, sec))}
        {withSeconds && field(sec, 'sec', (x) => set(h, m, x))}
      </div>
    </div>
  );
}

function EntryEditor({ entry, onClose }: { entry: LogEntry; onClose: () => void }) {
  const s = useAppState();
  const a = activity(entry.act)!;
  const [e, setE] = useState<LogEntry>(entry);
  const [kgText, setKgText] = useState('');
  const isNew = !entry.updatedAt;
  const up = (patch: Partial<LogEntry>) => setE((x) => ({ ...x, ...patch }));
  const k = kcal(e, s.body?.kg);
  const pace = paceText(a, e);

  const valid = (() => {
    switch (a.measure) {
      case 'reps': return !!e.sets && !!e.reps;
      case 'timeSets': return !!e.sets && !!e.secs;
      case 'distance': return !!e.duration;
      case 'swim': return !!e.meters && !!e.duration;
      case 'rounds': return !!e.rounds && !!e.roundMin;
      default: return !!e.duration;
    }
  })();

  return (
    <div className="sheet">
      <div className="sheet-head">
        <button className="iconbtn" aria-label="Back" onClick={onClose}>←</button>
        <b className="grow">{isNew ? 'Add' : 'Edit'} · {dayLabel(e.day)}</b>
      </div>
      <div className="screen full">
        <div>
          <div className="eyebrow">{GROUPS.find((g) => g.id === a.group)?.label}</div>
          <h1 className="title">{a.name}</h1>
        </div>

        <div className="card">
          {a.measure === 'reps' && (
            <>
              <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                <Num label="Sets" value={e.sets} onChange={(v) => up({ sets: v })} />
                <Num label="Reps per set" value={e.reps} onChange={(v) => up({ reps: v })} />
              </div>
              {a.weight && <Num label="Weight" unit="kg (leave empty for bodyweight)" value={e.kg} onChange={(v) => up({ kg: v })} step={2.5} decimals />}
              {!!e.sets && !!e.reps && <p className="accent" style={{ fontWeight: 800 }}>{summary(e)}</p>}
            </>
          )}
          {a.measure === 'timeSets' && (
            <>
              <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                <Num label="Sets" value={e.sets} onChange={(v) => up({ sets: v })} />
                <Num label="Seconds per set" value={e.secs} onChange={(v) => up({ secs: v })} step={5} />
              </div>
              {!!e.sets && !!e.secs && <p className="accent" style={{ fontWeight: 800 }}>{summary(e)}</p>}
            </>
          )}
          {a.measure === 'distance' && (
            <>
              <Num label="Distance" unit="km" value={e.km} onChange={(v) => up({ km: v })} step={0.5} decimals />
              <DurationInput label="Duration" value={e.duration} onChange={(v) => up({ duration: v })} withSeconds />
              {pace && <p className="accent" style={{ fontWeight: 800 }}>{a.showSpeed ? 'Speed' : 'Pace'}: {pace}</p>}
            </>
          )}
          {a.measure === 'swim' && (
            <>
              <Num label="Distance" unit="metres" value={e.meters} onChange={(v) => up({ meters: v })} step={25} />
              <DurationInput label="Duration" value={e.duration} onChange={(v) => up({ duration: v })} withSeconds />
              <div className="muted small">Stroke</div>
              <div className="row wrap" style={{ gap: 6 }}>
                {STROKES.map((st) => (
                  <button key={st} className={`chip ${e.stroke === st ? 'accent' : ''}`} style={{ cursor: 'pointer', padding: '8px 12px' }} onClick={() => up({ stroke: st })}>{st}</button>
                ))}
              </div>
              {pace && <p className="accent" style={{ fontWeight: 800 }}>Pace: {pace}</p>}
            </>
          )}
          {a.measure === 'rounds' && (
            <>
              <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                <Num label="Rounds" value={e.rounds} onChange={(v) => up({ rounds: v })} />
                <Num label="Minutes per round" value={e.roundMin} onChange={(v) => up({ roundMin: v })} step={0.5} decimals />
              </div>
              {!!e.rounds && !!e.roundMin && <p className="accent" style={{ fontWeight: 800 }}>{summary(e)}</p>}
            </>
          )}
          {(a.measure === 'match' || a.measure === 'duration') && (
            <>
              <DurationInput label={a.measure === 'match' ? 'Time played' : 'Duration'} value={e.duration} onChange={(v) => up({ duration: v })} withSeconds={false} />
              {a.countLabel && <Num label={`${a.countLabel} (optional)`} value={e.count} onChange={(v) => up({ count: v })} />}
            </>
          )}
          {(a.measure === 'reps' || a.measure === 'timeSets') && (
            <details>
              <summary className="muted small" style={{ cursor: 'pointer' }}>Total time (optional, for a better calorie estimate)</summary>
              <DurationInput label="Time including rests" value={e.duration} onChange={(v) => up({ duration: v })} withSeconds={false} />
            </details>
          )}
        </div>

        <div className="card">
          <b>Effort</b>
          <div className="seg" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            {EFFORTS.map((x, i) => (
              <button key={x} className={e.effort === i ? 'on' : ''} onClick={() => up({ effort: i as 0 | 1 | 2 })}>{x}</button>
            ))}
          </div>
          <input className="input" placeholder="Note (optional)" value={e.note ?? ''} maxLength={120} onChange={(x) => up({ note: x.target.value || undefined })} />
        </div>

        <div className="card">
          {s.body ? (
            <div className="row between">
              <b>Calories</b>
              <span className="accent" style={{ fontWeight: 800 }}>{valid && k !== null ? `≈ ${k} kcal` : '—'}</span>
            </div>
          ) : (
            <>
              <b>Estimate calories?</b>
              <p className="muted small">Enter your body weight once. It's used only for calorie estimates and can be changed in Stats.</p>
              <div className="row">
                <input className="input" inputMode="decimal" placeholder="Body weight (kg)" value={kgText} onChange={(x) => setKgText(x.target.value)} />
                <button className="btn small" disabled={!(Number(kgText.replace(',', '.')) >= 25 && Number(kgText.replace(',', '.')) <= 300)} onClick={() => setBodyKg(Number(kgText.replace(',', '.')))}>Save</button>
              </div>
            </>
          )}
          <p className="muted small">Estimate from standard MET values (Compendium of Physical Activities). Real burn varies.</p>
        </div>

        <button className="btn primary block" disabled={!valid} onClick={() => { saveEntry(e); onClose(); }}>{isNew ? 'Add to log' : 'Save changes'}</button>
        {!isNew && (
          <button className="btn danger block" onClick={() => { if (confirm(`Delete ${a.name} from this day?`)) { deleteEntry(e.id); onClose(); } }}>Delete entry</button>
        )}
      </div>
    </div>
  );
}

// ---------------- Stats ----------------

type Range = 'week' | 'month' | 'all';

export function LogStats() {
  const s = useAppState();
  const [range, setRange] = useState<Range>('week');
  const [kgText, setKgText] = useState('');
  const list = useMemo(() => {
    const all = liveLog(s);
    if (range === 'all') return all;
    const from = range === 'week' ? dayKey(new Date(Date.now() - 6 * 86400000)) : dayKey(new Date(Date.now() - 29 * 86400000));
    return all.filter((e) => e.day >= from);
  }, [s, range]);
  const t = totals(list, s.body?.kg);
  return (
    <div className="screen">
      <div>
        <div className="eyebrow">My exercises</div>
        <h1 className="title">Stats</h1>
      </div>
      <div className="seg" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        {(['week', 'month', 'all'] as Range[]).map((r) => (
          <button key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r === 'week' ? 'Last 7 days' : r === 'month' ? 'Last 30 days' : 'All time'}</button>
        ))}
      </div>
      <div className="row" style={{ gap: 10 }}>
        <div className="card grow"><div className="eyebrow">Active days</div><b style={{ fontSize: 20, whiteSpace: 'nowrap' }}>{t.days}</b></div>
        <div className="card grow"><div className="eyebrow">Time</div><b style={{ fontSize: 20, whiteSpace: 'nowrap' }}>{fmtDurWords(t.seconds)}</b></div>
        <div className="card grow"><div className="eyebrow">Calories</div><b style={{ fontSize: 20, whiteSpace: 'nowrap' }}>{s.body ? t.kcal : '—'}</b></div>
      </div>
      <div className="card">
        <b>By activity</b>
        {t.perAct.length === 0 && <p className="muted small">Nothing logged in this period.</p>}
        <div className="list">
          {t.perAct.map((p) => (
            <div className="list-item small" key={p.act}>
              <span className="grow"><b>{activity(p.act)!.name}</b> <span className="muted">· {p.entries}×</span></span>
              <span>{totalText(p)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <b>Body weight</b>
        <p className="muted small">{s.body ? `${s.body.kg} kg — used for calorie estimates.` : 'Not set. Add it to see calorie estimates.'}</p>
        <div className="row">
          <input className="input" inputMode="decimal" placeholder="kg" value={kgText} onChange={(x) => setKgText(x.target.value)} />
          <button
            className="btn small"
            disabled={!(Number(kgText.replace(',', '.')) >= 25 && Number(kgText.replace(',', '.')) <= 300)}
            onClick={() => { setBodyKg(Number(kgText.replace(',', '.'))); setKgText(''); }}
          >
            {s.body ? 'Update' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
