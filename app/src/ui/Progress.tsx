import { SESSION_TITLE, tierOf } from '../data/program';
import { TESTS, fmtTime } from '../data/tests';
import { dayKey, streak, useAppState } from '../state/store';
import { fmtDurWords, liveLog, totals } from '../state/log';

const d = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export function Progress() {
  const s = useAppState();
  const totalMin = Math.round(s.history.reduce((a, h) => a + h.seconds, 0) / 60);
  const tests = TESTS
    .flatMap((t) => (s.attempts[t.id] ?? []).map((a) => ({ t, a })))
    .sort((x, y) => y.a.at.localeCompare(x.a.at));

  return (
    <div className="screen">
      <div>
        <div className="eyebrow">Progress</div>
        <h1 className="title">Your journey</h1>
      </div>
      <div className="row" style={{ gap: 10 }}>
        <div className="card grow"><div className="eyebrow">Tier</div><div className="big-target" style={{ fontSize: 40 }}>{s.level}</div><div className="muted small">{tierOf(s.level).name}</div></div>
        <div className="card grow"><div className="eyebrow">Sessions</div><div className="big-target" style={{ fontSize: 40 }}>{s.history.length}</div></div>
        <div className="card grow"><div className="eyebrow">Streak</div><div className="big-target" style={{ fontSize: 40 }}>{streak(s)}</div></div>
      </div>
      <p className="muted small">{totalMin} minutes trained in total. Your streak counts program sessions and My exercises entries. Habits take a median of about 66 days to become automatic — keep showing up.</p>

      {(() => {
        const t = totals(liveLog(s).filter((e) => e.day >= dayKey(new Date(Date.now() - 6 * 86400000))), s.body?.kg);
        return (
          <div className="card">
            <div className="row between"><b>My exercises · last 7 days</b><span className="muted small">{t.entries} entries</span></div>
            <p className="muted small">
              {t.entries ? `${t.days} active day${t.days === 1 ? '' : 's'} · ${fmtDurWords(t.seconds)}${s.body ? ` · ≈ ${t.kcal} kcal` : ''}` : 'Nothing logged in the last 7 days. Log your own workouts and sports from the main menu.'}
            </p>
          </div>
        );
      })()}

      {s.advancedBadge && <div className="card hero"><b>🏅 Commando badge</b><span className="muted small">Earned {d(s.advancedBadge)}</span></div>}

      <div className="card">
        <b>Tiers</b>
        <div className="list">
          {s.levelHistory.length === 0 && <p className="muted small">No tier changes yet.</p>}
          {[...s.levelHistory].reverse().map((l, i) => (
            <div className="list-item small" key={i}>
              <span className="badge-level" style={{ width: 32, height: 32, fontSize: 15, borderRadius: 10 }}>{l.level}</span>
              <span className="grow">Tier {l.level} · {tierOf(l.level).name} {l.via === 'placement' ? '(placement)' : l.via === 'test' ? '(test passed)' : '(start)'}</span>
              <span className="muted">{d(l.at)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <b>Test attempts</b>
        <div className="list">
          {tests.length === 0 && <p className="muted small">No tests yet.</p>}
          {tests.slice(0, 30).map(({ t, a }, k) => (
            <div className="list-item small" key={k}>
              <span className="grow">{t.name} <span className="muted">(T{a.tier})</span></span>
              <span className={a.passed ? 'accent' : 'muted'}>{a.passed ? '✓ ' : ''}{t.kind === 'hold' ? fmtTime(a.result) : a.result}</span>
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
              <span className="muted">T{h.level} · {Math.max(1, Math.round(h.seconds / 60))} min</span>
              <span className="muted">{d(h.at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
