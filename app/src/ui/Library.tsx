import { useState } from 'react';
import { EXERCISE_LIST, PATTERN_LABEL, ex, type Pattern } from '../data/exercises';
import { FAMILIES, TIERS } from '../data/program';
import { Figure } from '../figure/Figure';

const ORDER: Pattern[] = ['push', 'legs', 'back', 'core', 'cardio', 'mobility'];

function levelsUsing(id: string): number[] {
  return TIERS.filter((T) => Object.values(FAMILIES).some((f) => f[T.n - 1] === id)).map((T) => T.n);
}

export function Library({ onOpen }: { onOpen: (id: string) => void }) {
  const [filter, setFilter] = useState<Pattern>('push');
  const items = EXERCISE_LIST.filter((e) => e.pattern === filter);
  return (
    <div className="screen">
      <div>
        <div className="eyebrow">Library</div>
        <h1 className="title">Exercises</h1>
      </div>
      <div className="row wrap" role="tablist">
        {ORDER.map((p) => (
          <button key={p} role="tab" aria-selected={filter === p} className={`chip ${filter === p ? 'accent' : ''}`} style={{ cursor: 'pointer', padding: '8px 12px' }} onClick={() => setFilter(p)}>
            {PATTERN_LABEL[p]}
          </button>
        ))}
      </div>
      {filter === 'back' && (
        <div className="notice small">
          <b>Honest note:</b> with only a floor and wall, no exercise properly trains the lats or biceps. These moves build shoulder-blade control
          and upper-back endurance, which supports posture and balances all the pushing. A pull-up bar is the best optional upgrade.
        </div>
      )}
      <div className="card">
        <div className="list">
          {items.map((e) => {
            const lv = levelsUsing(e.id);
            return (
              <div className="list-item" key={e.id}>
                <button onClick={() => onOpen(e.id)}>
                  <Figure anim={e.anim} size="sm" paused />
                  <div className="grow">
                    <div style={{ fontWeight: 700 }}>{e.name}</div>
                    <div className="muted small">{lv.length ? `Tier ${lv.join(', ')}` : 'Warm-up, stretch or test'}</div>
                  </div>
                  <span className="muted">›</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ExerciseDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const e = ex(id);
  return (
    <div className="sheet">
      <div className="sheet-head">
        <button className="iconbtn" aria-label="Back" onClick={onClose}>←</button>
        <b className="grow">{PATTERN_LABEL[e.pattern]}</b>
      </div>
      <div className="screen full">
        <Figure anim={e.anim} size="lg" />
        <h1 className="title">{e.name}</h1>
        <div className="row wrap">
          <span className="chip">{e.mode === 'hold' ? 'Timed hold' : 'Reps'}{e.perSide ? ' · each side' : ''}</span>
          {levelsUsing(e.id).map((n) => <span key={n} className="chip accent">Tier {n}</span>)}
        </div>
        <div className="card">
          <b>How to do it</b>
          <ul className="cue-list">{e.cues.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
        {e.mistakes.length > 0 && (
          <div className="card">
            <b>Common mistakes</b>
            <ul className="cue-list">{e.mistakes.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        )}
        {(e.easier || e.harder) && (
          <div className="card">
            {e.easier && <div className="row between small"><span className="muted">Easier</span><b>{e.easier}</b></div>}
            {e.harder && <div className="row between small"><span className="muted">Harder</span><b>{e.harder}</b></div>}
          </div>
        )}
        <p className="muted small">Pain (not just effort)? Use the easier variation, shorten the range, or skip it today.</p>
      </div>
    </div>
  );
}
