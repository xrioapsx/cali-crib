import { SESSION_TITLE } from '../data/program';
import { GATES } from '../data/tests';
import { ex } from '../data/exercises';
import { resolveTestEx } from './Tests';
import { streak, useAppState } from '../state/store';

const d = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export function Progress() {
  const s = useAppState();
  const totalMin = Math.round(s.history.reduce((a, h) => a + h.seconds, 0) / 60);
  const allItems = GATES.flatMap((g) => g.groups.flatMap((gr) => [...gr.items, ...(gr.alt?.items ?? [])]));
  const tests = allItems
    .flatMap((i) => (s.attempts[i.id] ?? []).map((a) => ({ i, a })))
    .sort((x, y) => y.a.at.localeCompare(x.a.at));

  return (
    <div className="screen">
      <div>
        <div className="eyebrow">Progress</div>
        <h1 className="title">Your journey</h1>
      </div>
      <div className="row" style={{ gap: 10 }}>
        <div className="card grow"><div className="eyebrow">Level</div><div className="big-target" style={{ fontSize: 40 }}>{s.level}</div></div>
        <div className="card grow"><div className="eyebrow">Sessions</div><div className="big-target" style={{ fontSize: 40 }}>{s.history.length}</div></div>
        <div className="card grow"><div className="eyebrow">Streak</div><div className="big-target" style={{ fontSize: 40 }}>{streak(s)}</div></div>
      </div>
      <p className="muted small">{totalMin} minutes trained in total. Habits take a median of about 66 days to become automatic — keep showing up.</p>

      {s.advancedBadge && <div className="card hero"><b>🏅 Advanced badge</b><span className="muted small">Earned {d(s.advancedBadge)}</span></div>}

      <div className="card">
        <b>Levels</b>
        <div className="list">
          {s.levelHistory.length === 0 && <p className="muted small">No level changes yet.</p>}
          {[...s.levelHistory].reverse().map((l, i) => (
            <div className="list-item small" key={i}>
              <span className="badge-level" style={{ width: 32, height: 32, fontSize: 15, borderRadius: 10 }}>{l.level}</span>
              <span className="grow">Level {l.level} {l.via === 'placement' ? '(placement)' : l.via === 'test' ? '(test passed)' : '(start)'}</span>
              <span className="muted">{d(l.at)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <b>Test attempts</b>
        <div className="list">
          {tests.length === 0 && <p className="muted small">No tests yet.</p>}
          {tests.slice(0, 30).map(({ i, a }, k) => (
            <div className="list-item small" key={k}>
              <span className="grow">{ex(resolveTestEx(i, s)).name}</span>
              <span className={a.passed ? 'accent' : 'muted'}>{a.passed ? '✓ ' : ''}{a.result}</span>
              <span className="muted">{d(a.at)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <b>Recent sessions</b>
        <div className="list">
          {s.history.length === 0 && <p className="muted small">Your completed sessions will appear here.</p>}
          {[...s.history].reverse().slice(0, 30).map((h, k) => (
            <div className="list-item small" key={k}>
              <span className="grow">{SESSION_TITLE[h.kind]}</span>
              <span className="muted">L{h.level} · {Math.max(1, Math.round(h.seconds / 60))} min</span>
              <span className="muted">{d(h.at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
