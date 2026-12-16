import { useEffect, useState } from 'react';
import { MOVE_LABEL, Panda, movesFor, usePandaMove } from '../figure/Panda';
import {
  DAILY_CAP,
  DECAY,
  EFFORT_MULT,
  FREE_REST_DAYS,
  POINTS_PER_LEVEL,
  STAGES,
  TEST_BONUS,
  computePanda,
  markStageSeen,
  renamePanda,
  type PandaInfo,
} from '../state/panda';
import { useAppState } from '../state/store';

export const moveText = (m: keyof typeof MOVE_LABEL) => (m === 'eat' ? 'Eating pizza' : `Doing ${MOVE_LABEL[m]}`);

export function moodText(name: string, p: PandaInfo) {
  if (p.daysInactive < 0) return `${name} is ready to train with you. Log any workout to make ${name} stronger.`;
  if (p.daysInactive === 0) return `${name} trained with you today (+${p.today} strength).`;
  if (!p.decaying) return `${name} is resting. ${FREE_REST_DAYS + 1 - p.daysInactive} more rest day${FREE_REST_DAYS + 1 - p.daysInactive === 1 ? '' : 's'} before strength starts to drop.`;
  return `${name} hasn’t trained for ${p.daysInactive} days, is back on the pizza and losing strength. Log a workout to get ${name} moving!`;
}

/** Small panda card for the start screen. */
export function PandaCard({ onOpen }: { onOpen: () => void }) {
  const s = useAppState();
  const p = computePanda(s);
  const move = usePandaMove(p.stage, p.mood);
  const name = s.panda.name;
  const span = p.nextAt === null ? 1 : p.nextAt - p.stageAt;
  const into = p.nextAt === null ? 1 : (p.points - p.stageAt) / span;
  const leveledUp = p.stage > s.panda.seenStage;
  useEffect(() => {
    if (p.stage < s.panda.seenStage) markStageSeen(p.stage); // dropped a stage: celebrate again when it is regained
  }, [p.stage, s.panda.seenStage]);
  return (
    <>
      {leveledUp && (
        <div className="card hero" role="status">
          <div className="eyebrow accent">Stage up!</div>
          <b>{name} is now a {STAGES[p.stage].name}! 🎉</b>
          <p className="muted small">{STAGES[p.stage].blurb}</p>
          <button className="btn small primary" onClick={() => markStageSeen(p.stage)}>Nice!</button>
        </div>
      )}
      <button className="card tap panda-card" onClick={onOpen} aria-label={`Open ${name}'s page`}>
        <Panda stage={p.stage} mood={p.mood} move={move} size={118} />
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="eyebrow">Level {p.level} · {STAGES[p.stage].name}</div>
          <b style={{ fontSize: 20 }}>{name}</b>
          <p className="muted small" style={{ margin: '2px 0 8px' }}>{p.mood === 'tired' ? 'Lazy — back on the snacks' : moveText(move)}</p>
          <div className="progressbar"><div style={{ width: `${Math.max(2, into * 100)}%` }} /></div>
          <div className="muted small" style={{ marginTop: 4 }}>{p.nextAt === null ? `${p.points} strength · max stage` : `${p.points} / ${p.nextAt} strength`}</div>
        </div>
      </button>
    </>
  );
}

export function PandaPage({ onClose }: { onClose: () => void }) {
  const s = useAppState();
  const p = computePanda(s);
  const move = usePandaMove(p.stage, p.mood, 5000);
  const name = s.panda.name;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const maxWeek = Math.max(DAILY_CAP / 2, ...p.week.map((d) => d.points));
  const next = p.nextAt === null ? null : STAGES[p.stage + 1];

  return (
    <div className="sheet">
      <div className="sheet-head">
        <button className="iconbtn" aria-label="Back" onClick={onClose}>←</button>
        <b className="grow">Your panda</b>
      </div>
      <div className="screen full">
        <Panda stage={p.stage} mood={p.mood} move={move} size={260} />
        <div style={{ textAlign: 'center' }}>
          {editing ? (
            <div className="row" style={{ justifyContent: 'center' }}>
              <input className="input" style={{ maxWidth: 200 }} value={draft} maxLength={20} onChange={(e) => setDraft(e.target.value)} autoFocus />
              <button className="btn small primary" onClick={() => { renamePanda(draft); setEditing(false); }}>Save</button>
            </div>
          ) : (
            <h1 className="title">
              {name}{' '}
              <button className="chip" style={{ cursor: 'pointer', verticalAlign: 'middle' }} onClick={() => { setDraft(name); setEditing(true); }} aria-label="Rename panda">✎ Rename</button>
            </h1>
          )}
          <div className="accent" style={{ fontWeight: 800, marginTop: 4 }}>Level {p.level} · {STAGES[p.stage].name}</div>
          <p className="muted small">{p.mood === 'tired' ? 'Back on the snacks…' : moveText(move)} · {p.stage === 0 ? 'no workouts yet' : `knows ${movesFor(p.stage).map((m) => MOVE_LABEL[m]).join(', ')}`}</p>
        </div>

        <div className={`notice ${p.mood === 'tired' ? '' : 'info'} small`}>{moodText(name, p)}</div>

        <div className="card">
          <div className="row between"><b>Strength</b><span className="muted small">{p.points} pts</span></div>
          <div className="progressbar"><div style={{ width: `${p.nextAt === null ? 100 : Math.max(2, ((p.points - p.stageAt) / (p.nextAt - p.stageAt)) * 100)}%` }} /></div>
          <p className="muted small">
            {next ? `${p.nextAt! - p.points} more to become a ${next.name}: ${next.blurb}` : `${name} is a Champion. Keep training to hold the belt!`}
            {p.lost > 0 && ` Lost ${p.lost} to rest days this week.`}
          </p>
        </div>

        <div className="card">
          <b>Last 7 days</b>
          <div className="bars">
            {p.week.map((d) => (
              <div key={d.day} className="bar">
                <div className="bar-fill" style={{ height: `${(d.points / maxWeek) * 100}%` }} title={`${d.points} pts`} />
                <span className="muted">{new Date(`${d.day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
                <span className="small">{d.points || ''}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <b>Stages</b>
          <div className="list">
            {STAGES.map((x, i) => (
              <div className="list-item small" key={x.name} style={{ opacity: i <= p.stage ? 1 : 0.55 }}>
                <Panda stage={i} size={48} animate={false} />
                <span className="grow"><b>{x.name}</b><br /><span className="muted">{x.blurb}</span></span>
                <span className={i <= p.stage ? 'accent' : 'muted'}>{i <= p.stage ? '✓' : `${x.at}`}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <b>How {name} gets stronger</b>
          <ul className="cue-list">
            <li>Every active minute you record earns strength: ×{EFFORT_MULT[0]} Easy, ×{EFFORT_MULT[1]} Moderate, ×{EFFORT_MULT[2]} Hard.</li>
            <li>Program sessions count as Moderate. Each passed tier test adds +{TEST_BONUS}.</li>
            <li>At most {DAILY_CAP} strength per day, so steady training beats one huge day.</li>
            <li>{FREE_REST_DAYS} rest days in a row are free. After that, {name} loses {DECAY * 100}% of their strength each day without exercise — and can drop a stage.</li>
            <li>A new level every {POINTS_PER_LEVEL} strength.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
