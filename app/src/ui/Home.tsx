import { ex } from '../data/exercises';
import { ROTATION, SESSION_LETTER, SESSION_TITLE, tierOf } from '../data/program';
import { buildSession, type BuiltSession } from '../data/session';
import { TESTS } from '../data/tests';
import { Figure } from '../figure/Figure';
import {
  MIN_DAYS_AT_LEVEL,
  daysAtLevel,
  doneToday,
  gatePassed,
  gateProgress,
  itemPassed,
  itemRetryIn,
  nextKind,
  rotationDay,
  streak,
  testsUnlocked,
  useAppState,
  type AppState,
} from '../state/store';

export function todaysSession(s: AppState): BuiltSession {
  const k = nextKind(s);
  if (k !== 'day7') return buildSession(s, k);
  const attemptable =
    testsUnlocked(s) &&
    !s.advancedBadge &&
    !gatePassed(s) &&
    TESTS.some((t) => !itemPassed(s, t.id) && itemRetryIn(s, t.id) === 0);
  return buildSession(s, attemptable ? 'test' : 'mobility');
}

const fmtMin = (sec: number) => `${Math.round(sec / 60)} min`;

export function Home({ onStart, onOpenExercise, onTests }: { onStart: (b: BuiltSession) => void; onOpenExercise: (id: string) => void; onTests: () => void }) {
  const s = useAppState();
  const T = tierOf(s.level);
  const session = todaysSession(s);
  const day = rotationDay(s);
  const st = streak(s);
  const { passed, total } = gateProgress(s);
  const dl = daysAtLevel(s);
  const already = doneToday(s);
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const weekDone = s.sessionsCompleted % 7;

  return (
    <div className="screen">
      <div className="row between">
        <div>
          <div className="eyebrow">{hello}{s.name ? `, ${s.name}` : ''}</div>
          <h1 className="title">Today</h1>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <span className="chip accent" title="Training-day streak (one missed day is forgiven)">🔥 {st} day{st === 1 ? '' : 's'}</span>
        </div>
      </div>

      <div className="card hero">
        <div className="row between">
          <span className="chip accent">Day {day} of 7</span>
          <span className="muted small">≈ {fmtMin(session.estSeconds)}</span>
        </div>
        <div>
          <h2 className="title" style={{ fontSize: 26 }}>{session.title}</h2>
          <p className="muted small" style={{ marginTop: 6 }}>{session.blurb}</p>
        </div>
        {session.kind !== 'mobility' && session.kind !== 'test' && (
          <div className="notice info small">
            Tier {T.n} · {T.name}: {session.work} s work / {session.rest} s rest, 12 exercises in 3 blocks, then a burpee finisher.
          </div>
        )}
        {session.exercises.length > 0 && (
          <div className="list">
            {session.exercises.map((x, i) => {
              const e = ex(x.ex);
              return (
                <div className="list-item" key={x.ex + i}>
                  <button onClick={() => onOpenExercise(x.ex)}>
                    <Figure anim={e.anim} size="sm" paused />
                    <div className="grow">
                      <div style={{ fontWeight: 700 }}>{e.name}</div>
                      <div className="muted small">{x.block ? `${x.block} · ` : ''}{x.text}</div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}
        {session.kind === 'test' && <p className="small">Warm up, then attempt your open tier tests.</p>}
        {already && <p className="muted small">You've already trained today ✓ — this is tomorrow's session. Rest is part of the plan, but you can start it now if you want.</p>}
        <button className="btn primary block" onClick={() => onStart(session)}>{already ? 'Start anyway' : 'Start session'}</button>
        <p className="muted small">Includes warm-up and cool-down.</p>
      </div>

      <div className="card">
        <div className="row between"><b>This week</b><span className="muted small">{weekDone}/7 done</span></div>
        <div className="week">
          {ROTATION.map((k, i) => (
            <div key={k} className={`d ${i < weekDone ? 'done' : ''} ${i === weekDone ? 'now' : ''} ${k === 'day7' ? 'easy' : ''}`} title={SESSION_TITLE[k]}>
              {i < weekDone ? '✓' : SESSION_LETTER[k]}
            </div>
          ))}
        </div>
        <p className="muted small">F = full body · L = legs & core · P = push & core · C = cardio · B = back & core · S = stretch or test day. Missed a day? Just continue — the rotation waits for you.</p>
      </div>

      <button className="card tap" onClick={onTests}>
        <div className="row">
          <div className="badge-level">{s.level}</div>
          <div className="grow">
            <div className="eyebrow">Tier {s.level} of 4</div>
            <b>{T.name}{s.advancedBadge ? ' 🏅' : ''}</b>
            <p className="muted small">{T.summary}</p>
          </div>
        </div>
        <div className="row between small"><span>Tier test: {passed}/{total} passed</span><span className="muted">{testsUnlocked(s) ? 'Tests open' : `Opens in ${MIN_DAYS_AT_LEVEL - dl}d`}</span></div>
        <div className="progressbar"><div style={{ width: `${(passed / total) * 100}%` }} /></div>
      </button>

    </div>
  );
}
