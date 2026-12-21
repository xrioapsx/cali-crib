// Run plan menu: set up a plan to a goal race, then follow it week by week.
// Sessions tick off by themselves when a run is logged or imported that day (or a program session is done).
import { useMemo, useState } from 'react';
import {
  DAYS, GOALS, MAX_WEEKS, MIN_WEEKS, activePlan, buildPlan, deleteRunPlan, fmtPace, fmtTime, goalName, mondayOf, paces,
  recentWeeklyKm, saveRunPlan, statusOf, suggestAnchor, weeksUntil, type PlanSession, type RunPlanSettings, type Status,
} from '../state/runplan';
import { dayKey, useAppState } from '../state/store';

const fmtDay = (d: string, o: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  new Date(`${d}T12:00:00`).toLocaleDateString(undefined, o);
const ICON: Record<PlanSession['type'], string> = { easy: '🏃', quality: '⚡', long: '🛣️', race: '🏁', cali: '💪' };
const MARK: Record<Status, string> = { done: '✓', missed: '–', today: '•', upcoming: '' };

export function RunPlan({ onLog, onProgram }: { onLog: () => void; onProgram: () => void }) {
  const s = useAppState();
  const plan = activePlan(s);
  const [editing, setEditing] = useState(false);
  if (!plan || editing) return <Setup current={plan} onDone={() => setEditing(false)} onCancel={plan ? () => setEditing(false) : undefined} />;
  return <PlanView plan={plan} onEdit={() => setEditing(true)} onLog={onLog} onProgram={onProgram} />;
}

function PlanView({ plan, onEdit, onLog, onProgram }: { plan: RunPlanSettings; onEdit: () => void; onLog: () => void; onProgram: () => void }) {
  const s = useAppState();
  const today = dayKey(new Date());
  const weeks = useMemo(() => buildPlan(plan), [plan]);
  const thisMonday = mondayOf(today);
  const [open, setOpen] = useState<number | null>(null);
  const current = weeks.find((w) => w.start === thisMonday) ?? (today < weeks[0].start ? weeks[0] : null);
  const all = weeks.flatMap((w) => w.sessions);
  const todays = all.filter((x) => x.day === today);
  const past = all.filter((x) => x.day < today || (x.day === today && statusOf(s, x, today) === 'done'));
  const done = past.filter((x) => statusOf(s, x, today) === 'done').length;
  const daysLeft = Math.round((new Date(`${plan.raceDate}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
  const pc = paces(plan.anchor, plan.goalKm);
  const finished = daysLeft < 0;

  return (
    <div className="screen">
      <div className="row between">
        <div>
          <div className="eyebrow">Run plan</div>
          <h1 className="title">{goalName(plan.goalKm)}</h1>
          <div className="muted small">{fmtDay(plan.raceDate, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        </div>
        <span className="chip accent">{finished ? 'Race done 🏁' : daysLeft === 0 ? 'Race day!' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} to go`}</span>
      </div>

      <div className="card">
        <div className="row between">
          <b>Today</b>
          <span className="muted small">{fmtDay(today)}</span>
        </div>
        {todays.length ? todays.map((x) => <SessionRow key={x.type} x={x} status={statusOf(s, x, today)} big />) : <p className="muted small">{finished ? 'The plan is over. Set up a new one for your next race.' : 'Rest day — or an easy walk and some stretching.'}</p>}
        {todays.some((x) => x.type !== 'cali' && statusOf(s, x, today) !== 'done') && (
          <button className="btn primary block" onClick={onLog}>Log today’s run</button>
        )}
        {todays.some((x) => x.type === 'cali' && statusOf(s, x, today) !== 'done') && (
          <button className="btn block" onClick={onProgram}>Start today’s CaliCrib session</button>
        )}
        <p className="muted small">Runs tick off when you log or import a run that day; CaliCrib sessions when you finish the day’s program session.</p>
      </div>

      {past.length > 0 && <div className="card">
        <div className="row between">
          <b>Done so far</b>
          <span className="small muted">{done} of {past.length} sessions</span>
        </div>
        <div className="progressbar"><div style={{ width: `${(done / past.length) * 100}%` }} /></div>
      </div>}

      {pc ? (
        <div className="card">
          <b>Your paces</b>
          <table className="mini">
            <tbody>
              <tr><td>Easy & long runs</td><td>{fmtPace(pc.easy[0])}–{fmtPace(pc.easy[1])} /km</td></tr>
              <tr><td>Tempo</td><td>{fmtPace(pc.tempo[0])}–{fmtPace(pc.tempo[1])} /km</td></tr>
              <tr><td>Intervals (1 km)</td><td>{fmtPace(pc.interval[0])}–{fmtPace(pc.interval[1])} /km</td></tr>
              <tr><td>Race pace</td><td>{fmtPace(pc.race)} /km · about {fmtTime(pc.raceTime)}</td></tr>
            </tbody>
          </table>
          <p className="muted small">From your {plan.anchor!.km} km in {fmtTime(plan.anchor!.min)} ({fmtDay(plan.anchor!.from, { day: 'numeric', month: 'short' })}). Easy pace matters most: you should be able to talk in full sentences.</p>
        </div>
      ) : (
        <div className="notice info">No recent 5–10 km run to set paces from. Run easy runs at a pace where you can talk in full sentences, and add a recent time under Edit plan.</div>
      )}

      <div className="stack">
        <b>Weeks</b>
        {weeks.map((w) => {
          const isOpen = open === w.n || (open === null && w === current);
          const st = w.sessions.map((x) => statusOf(s, x, today));
          return (
            <div key={w.n} className={`card plan-week ${w === current ? 'now' : ''}`}>
              <button className="plan-week-head" onClick={() => setOpen(isOpen ? -1 : w.n)} aria-expanded={isOpen}>
                <span><b>Week {w.n}</b> <span className="muted small">· {fmtDay(w.start, { day: 'numeric', month: 'short' })}{w.kind !== 'build' ? ` · ${w.kind === 'easy' ? 'easier week' : 'taper'}` : ''}</span></span>
                <span className="small muted">{w.km} km · {st.filter((x) => x === 'done').length}/{w.sessions.length} {isOpen ? '▴' : '▾'}</span>
              </button>
              {isOpen && <div className="list">{w.sessions.map((x, i) => <SessionRow key={x.day + x.type} x={x} status={st[i]} />)}</div>}
            </div>
          );
        })}
      </div>

      <div className="row">
        <button className="btn grow" onClick={onEdit}>Edit plan</button>
        <button
          className="btn grow"
          onClick={() => { if (confirm('Delete this run plan? Your logged runs stay.')) deleteRunPlan(); }}
        >
          Delete plan
        </button>
      </div>
      <p className="muted small">A general template, not coaching or medical advice. Ease off if something hurts.</p>
    </div>
  );
}

function SessionRow({ x, status, big }: { x: PlanSession; status: Status; big?: boolean }) {
  return (
    <div className={`list-item plan-session ${status}`}>
      <span className="plan-icon" aria-hidden>{ICON[x.type]}</span>
      <div className="grow">
        <div className={big ? '' : 'small'}>
          {!big && <span className="muted">{fmtDay(x.day, { weekday: 'short' })} · </span>}
          <b>{x.title}</b>
        </div>
        {(big || status === 'today') && <div className="muted small">{x.detail}</div>}
      </div>
      <span className={`plan-mark ${status}`} aria-label={status}>{MARK[status]}</span>
    </div>
  );
}

function Setup({ current, onDone, onCancel }: { current: RunPlanSettings | null; onDone: () => void; onCancel?: () => void }) {
  const s = useAppState();
  const today = dayKey(new Date());
  const auto = suggestAnchor(s);
  const defDate = (() => { const d = new Date(); d.setDate(d.getDate() + 7 * 12); return dayKey(d); })();
  const [goal, setGoal] = useState(current?.goalKm ?? 10);
  const [date, setDate] = useState(current?.raceDate ?? defDate);
  const [runDays, setRunDays] = useState<number[]>(current?.runDays ?? [1, 3, 6]);
  const [caliDays, setCaliDays] = useState<number[]>(current?.caliDays ?? [0, 2, 4]);
  const anchor0 = current?.anchor ?? auto;
  const [useAuto, setUseAuto] = useState(!!anchor0 && (!current || current.anchor?.from === auto?.from));
  const [aKm, setAKm] = useState(anchor0 ? String(anchor0.km) : '5');
  const [aTime, setATime] = useState(anchor0 ? fmtTime(anchor0.min) : '');

  const weeks = weeksUntil(date, today);
  const startKm = recentWeeklyKm(s);
  const parsedMin = (() => {
    const p = aTime.trim().split(':').map((x) => parseInt(x, 10));
    if (!p.length || p.some((x) => isNaN(x))) return null;
    const sec = p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0] * 60;
    return sec > 0 ? sec / 60 : null;
  })();
  const kmNum = parseFloat(aKm);
  const manual = parsedMin && kmNum >= 1 && kmNum <= 50 ? { km: kmNum, min: parsedMin, from: today } : null;
  const anchor = useAuto && auto ? auto : manual;
  const err =
    date <= today ? 'Pick a race date in the future.'
      : weeks < MIN_WEEKS ? `Give yourself at least ${MIN_WEEKS} weeks (the race is ${weeks} week${weeks === 1 ? '' : 's'} away).`
        : weeks > MAX_WEEKS ? `Plans go up to ${MAX_WEEKS} weeks. Pick a closer date, or set this up later.`
          : runDays.length < 2 ? 'Pick at least 2 run days.'
            : runDays.length > 5 ? 'Pick at most 5 run days.'
              : runDays.filter((d) => caliDays.includes(d)).length > 2 ? 'Keep CaliCrib on at most 2 of your run days.'
                : null;
  const toggle = (set: React.Dispatch<React.SetStateAction<number[]>>, d: number) => set((list) => (list.includes(d) ? list.filter((x) => x !== d) : [...list, d].sort()));

  const save = () => {
    if (err) return;
    saveRunPlan({ goalKm: goal, raceDate: date, runDays, caliDays, startKm: current && current.raceDate === date && current.goalKm === goal ? current.startKm : startKm, anchor, createdAt: current && current.raceDate === date && current.goalKm === goal ? current.createdAt : today });
    onDone();
  };

  return (
    <div className="screen">
      <div>
        <div className="eyebrow">Run plan</div>
        <h1 className="title">{current ? 'Edit your plan' : 'Plan your next race'}</h1>
        <p className="muted small">A week-by-week plan from your current running ({startKm} km a week over the last 4 weeks), adding about 10% a week, with an easier week every 4th week and a taper before the race.</p>
      </div>

      <div className="q">
        <b>Goal race</b>
        <div className="seg" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {GOALS.map((g) => <button key={g.km} className={goal === g.km ? 'on' : ''} onClick={() => setGoal(g.km)}>{g.name}</button>)}
        </div>
      </div>

      <div className="q">
        <b>Race date</b>
        <input className="input" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
        <span className="muted small">{weeks >= 1 ? `${weeks} week${weeks === 1 ? '' : 's'} of training` : ''}</span>
      </div>

      <div className="q">
        <b>Days you can run</b>
        <DayPicker value={runDays} onToggle={(d) => toggle(setRunDays, d)} />
        <span className="muted small">The long run goes on your last weekend day (or your last day), the hard session on your first day once you run 3+ days.</span>
      </div>

      <div className="q">
        <b>CaliCrib program days</b>
        <DayPicker value={caliDays} onToggle={(d) => toggle(setCaliDays, d)} />
        <span className="muted small">Strength keeps you injury-free as the kilometres go up. 2–3 days is ideal; none is fine too.</span>
      </div>

      <div className="q">
        <b>Pace from a recent run</b>
        {auto && (
          <label className="check"><input type="checkbox" checked={useAuto} onChange={(e) => setUseAuto(e.target.checked)} />
            <span>Use my fastest recent run: {auto.km} km in {fmtTime(auto.min)} ({fmtDay(auto.from, { day: 'numeric', month: 'short' })})</span>
          </label>
        )}
        {(!useAuto || !auto) && (
          <div className="row">
            <label className="numfield"><span className="small muted">Distance (km)</span><input className="input" inputMode="decimal" value={aKm} onChange={(e) => setAKm(e.target.value)} /></label>
            <label className="numfield"><span className="small muted">Time (mm:ss or h:mm:ss)</span><input className="input" inputMode="numeric" placeholder="29:30" value={aTime} onChange={(e) => setATime(e.target.value)} /></label>
          </div>
        )}
        <span className="muted small">{anchor ? `Predicted ${goalName(goal)}: about ${fmtTime(paces(anchor, goal)!.raceTime)}.` : 'Optional — without it the plan uses effort (talk test) instead of paces.'}</span>
      </div>

      {err && <div className="notice">{err}</div>}
      <button className="btn primary block" disabled={!!err} onClick={save}>{current ? 'Save changes' : 'Create my plan'}</button>
      {onCancel && <button className="btn block" onClick={onCancel}>Cancel</button>}
    </div>
  );
}

function DayPicker({ value, onToggle }: { value: number[]; onToggle: (d: number) => void }) {
  return (
    <div className="seg" style={{ gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
      {DAYS.map((d, i) => (
        <button key={d} className={value.includes(i) ? 'on' : ''} style={{ padding: '10px 0', fontSize: 13 }} aria-pressed={value.includes(i)} onClick={() => onToggle(i)}>{d}</button>
      ))}
    </div>
  );
}
