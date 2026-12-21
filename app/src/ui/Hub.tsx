import { tierOf } from '../data/program';
import { Figure } from '../figure/Figure';
import { PandaCard } from './PandaPage';
import { entriesOn } from '../state/log';
import { activePlan, buildPlan, goalName } from '../state/runplan';
import { dayKey, doneToday, streak, useAppState } from '../state/store';

export type Mode = 'program' | 'log' | 'run';

export function Hub({ onPick, onPanda }: { onPick: (m: Mode) => void; onPanda: () => void }) {
  const s = useAppState();
  const st = streak(s);
  const todayCount = entriesOn(s, dayKey(new Date())).length;
  const plan = activePlan(s);
  const todayRun = plan ? buildPlan(plan).flatMap((w) => w.sessions).find((x) => x.day === dayKey(new Date()) && x.type !== 'cali') : undefined;
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return (
    <div className="screen full">
      <div className="row between">
        <div>
          <div className="eyebrow">{hello}{s.name ? `, ${s.name}` : ''}</div>
          <h1 className="title">CaliCrib</h1>
        </div>
        <span className="chip accent" title="Days with a program session or any logged exercise (one missed day is forgiven)">🔥 {st} day{st === 1 ? '' : 's'}</span>
      </div>

      <PandaCard onOpen={onPanda} />

      <button className="card tap hero hub-card" onClick={() => onPick('program')}>
        <Figure anim="pushup" size="sm" />
        <div className="eyebrow accent">1 · Program</div>
        <h2 className="title">Calisthenics program</h2>
        <p className="muted small">
          {s.onboarded
            ? `Tier ${s.level} · ${tierOf(s.level).name}. ${doneToday(s) ? 'Today’s session done ✓' : 'Today’s guided session is ready.'}`
            : 'Guided 19-minute military calisthenics sessions with four tiers and tests.'}
        </p>
      </button>

      <button className="card tap hub-card" onClick={() => onPick('log')}>
        <Figure anim="jumping_jacks" size="sm" />
        <div className="eyebrow accent">2 · Log</div>
        <h2 className="title">My exercises</h2>
        <p className="muted small">
          {todayCount ? `${todayCount} logged today. ` : ''}Log your own workouts and sports — push-ups, running, padel, swimming, boxing and more.
        </p>
      </button>

      <button className="card tap hub-card" onClick={() => onPick('run')}>
        <Figure anim="high_knees" size="sm" />
        <div className="eyebrow accent">3 · Run</div>
        <h2 className="title">Run plan</h2>
        <p className="muted small">
          {plan
            ? `${goalName(plan.goalKm)} on ${new Date(`${plan.raceDate}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}. Today: ${todayRun ? todayRun.title : 'rest day'}.`
            : 'A week-by-week plan to your next 5K, 10K, half or marathon, built from your logged runs.'}
        </p>
      </button>
    </div>
  );
}
