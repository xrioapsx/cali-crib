import { useEffect, useRef, useState } from 'react';
import { PATTERN_LABEL, ex } from '../data/exercises';
import { legsMain } from '../data/program';
import { rulesFor, type GateGroup, type TestItem } from '../data/tests';
import { Figure } from '../figure/Figure';
import { cue, unlockAudio } from '../lib/audio';
import {
  MIN_DAYS_AT_LEVEL,
  daysAtLevel,
  gateProgress,
  groupPassed,
  itemRetryIn,
  recordAnkle,
  recordAttempt,
  testsUnlocked,
  useAppState,
  type AppState,
} from '../state/store';

export function resolveTestEx(item: TestItem, s: AppState) {
  return item.ex === 'LEGS_MAIN' ? legsMain(s.level, s.branch) : item.ex;
}

export function itemTarget(item: TestItem, s: AppState) {
  const e = ex(resolveTestEx(item, s));
  const side = item.perSide ? ' each side' : '';
  // shrimp path at L6 exit: 3×5 intermediate shrimps
  if (item.id === 'g6_pistol' && s.branch === 'shrimp') return `3×5${side}`;
  switch (item.kind) {
    case 'max': return `${item.target} in a row${side}${item.metronome ? ' · 80 bpm' : ''}`;
    case 'sets': return `${item.sets}×${item.target}${e.mode === 'hold' ? ' s' : ''}${side}`;
    case 'hold': return `${item.target} s${side}`;
    case 'ankle': return `≥${item.target} cm each side`;
  }
}

function ItemRow({ item, s, canAttempt, onOpen }: { item: TestItem; s: AppState; canAttempt: boolean; onOpen: () => void }) {
  const e = ex(resolveTestEx(item, s));
  const passed = !!s.banked[item.id];
  const retry = itemRetryIn(s, item.id);
  const list = s.attempts[item.id]; const last = list?.[list.length - 1];
  return (
    <div className="list-item">
      <button onClick={onOpen} disabled={passed || !canAttempt || retry > 0} aria-label={`Attempt ${e.name}`}>
        <Figure anim={e.anim} size="sm" paused />
        <div className="grow">
          <div style={{ fontWeight: 700 }}>{e.name}</div>
          <div className="muted small">{itemTarget(item, s)}</div>
          {item.sourced && <div className="small accent">Sourced: {item.sourced}</div>}
          {!passed && last && <div className="small" style={{ color: 'var(--warn)' }}>Last try: {last.result}</div>}
        </div>
        {passed ? (
          <span className="chip ok">✓ Passed</span>
        ) : retry > 0 ? (
          <span className="chip warn">Retry in {retry}d</span>
        ) : canAttempt ? (
          <span className="chip accent">Attempt</span>
        ) : (
          <span className="chip">Locked</span>
        )}
      </button>
    </div>
  );
}

function GroupCard({ g, s, canAttempt, onOpen }: { g: GateGroup; s: AppState; canAttempt: boolean; onOpen: (i: TestItem) => void }) {
  const done = groupPassed(s, g);
  return (
    <div className="card">
      <div className="row between">
        <b>{PATTERN_LABEL[g.pattern]}</b>
        {done ? <span className="chip ok">✓ Complete</span> : <span className="chip">{g.items.filter((i) => s.banked[i.id]).length}/{g.items.length}</span>}
      </div>
      <div className="list">
        {g.items.map((i) => <ItemRow key={i.id} item={i} s={s} canAttempt={canAttempt} onOpen={() => onOpen(i)} />)}
      </div>
      {g.alt && !done && (
        <details>
          <summary className="muted small" style={{ cursor: 'pointer' }}>{g.alt.label}</summary>
          <div className="list">
            {g.alt.items.map((i) => <ItemRow key={i.id} item={i} s={s} canAttempt={canAttempt} onOpen={() => onOpen(i)} />)}
          </div>
        </details>
      )}
    </div>
  );
}

export function Tests({ placement, onPlacementDone, onWarmup }: { placement: boolean; onPlacementDone: () => void; onWarmup: () => void }) {
  const s = useAppState();
  const [open, setOpen] = useState<TestItem | null>(null);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const { gate, passed, total } = gateProgress(s);
  const unlocked = placement || testsUnlocked(s);
  const left = MIN_DAYS_AT_LEVEL - daysAtLevel(s);
  const graduated = s.level >= 6 && !!s.advancedBadge;

  if (open)
    return (
      <TestRunner
        item={open}
        placement={placement}
        onClose={(lv) => {
          setOpen(null);
          if (lv) setLevelUp(lv);
        }}
      />
    );

  return (
    <div className="screen">
      {placement && (
        <div className="notice info">
          <b>Placement test.</b> Pass every item for this level to move up and see the next test. Stop whenever you like — you start at the level you're on.
          Warm up first and rest 2–3 minutes between hard attempts.
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn small" onClick={onWarmup}>3-min warm-up</button>
            <button className="btn small primary" onClick={onPlacementDone}>Finish placement</button>
          </div>
        </div>
      )}
      {levelUp && (
        <div className="card hero" role="status">
          <div className="eyebrow accent">Level up!</div>
          <h2 className="h2">{levelUp >= 7 ? 'Advanced badge earned 🏅' : `Welcome to Level ${levelUp}`}</h2>
          <p className="muted small">
            {placement ? 'Keep going with the next test, or finish placement.' : 'Your sessions now use the new exercises. The first week at a new level, keep 3–4 reps in reserve.'}
          </p>
          <button className="btn small ghost" onClick={() => setLevelUp(null)}>OK</button>
        </div>
      )}
      <div>
        <div className="eyebrow">Level test</div>
        <h1 className="title">{gate.title}</h1>
      </div>
      {graduated ? (
        <div className="card hero"><b>🏅 Advanced badge earned</b><p className="muted small">You have completed every gate in the program. Keep training Level 6, and consider a pull-up bar to train pulling properly.</p></div>
      ) : (
        <div className="card">
          <div className="row between"><b>{passed} of {total} patterns passed</b><span className="muted small">Passed items are kept</span></div>
          <div className="progressbar"><div style={{ width: `${(passed / total) * 100}%` }} /></div>
          {!unlocked && (
            <p className="muted small">
              Tests unlock after {MIN_DAYS_AT_LEVEL} days at a level — {left} day{left === 1 ? '' : 's'} to go. Build the strength first; the test just confirms it.
            </p>
          )}
          {unlocked && !placement && <p className="muted small">Best done on Day 7 after a warm-up. A failed item can be retried after 14 days.</p>}
        </div>
      )}
      {gate.groups.map((g) => <GroupCard key={g.pattern} g={g} s={s} canAttempt={unlocked} onOpen={setOpen} />)}
      <p className="muted small">Every gate number is either sourced (marked) or a reasoned target from the research report. You judge your own reps — filming yourself from the side helps.</p>
    </div>
  );
}

// ---------------- Test runner ----------------

function Metronome() {
  const [on, setOn] = useState(false);
  const [phase, setPhase] = useState<'down' | 'up'>('up');
  const [beats, setBeats] = useState(0);
  useEffect(() => {
    if (!on) return;
    unlockAudio();
    // 80 bpm: one beat down, one beat up (Yang et al. 2019 protocol)
    const id = setInterval(() => {
      setPhase((p) => {
        const n = p === 'up' ? 'down' : 'up';
        if (n === 'down') cue.down();
        else cue.up();
        return n;
      });
      setBeats((b) => b + 1);
    }, 750);
    return () => clearInterval(id);
  }, [on]);
  return (
    <div className="card" style={{ alignItems: 'center', textAlign: 'center' }}>
      <div className="eyebrow">Metronome · 80 bpm</div>
      <div className={`metro ${on ? phase : ''}`}>{on ? (phase === 'down' ? 'DOWN' : 'UP') : 'Ready'}</div>
      <p className="muted small">Down on one beat, up on the next. The test ends after 3 missed beats or a form break.</p>
      <div className="row">
        <button className={`btn small ${on ? 'ghost' : 'primary'}`} onClick={() => { setOn(!on); setBeats(0); }}>{on ? 'Stop' : 'Start metronome'}</button>
        {on && <span className="muted small">≈ {Math.floor(beats / 2)} reps of tempo</span>}
      </div>
    </div>
  );
}

function Stopwatch({ onStop }: { onStop: (sec: number) => void }) {
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0);
  const start = useRef(0);
  useEffect(() => {
    if (!running) return;
    start.current = performance.now() - t * 1000;
    const id = setInterval(() => setT((performance.now() - start.current) / 1000), 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return (
    <div className="card" style={{ alignItems: 'center' }}>
      <div className="eyebrow">Stopwatch</div>
      <div className="big-target">{t.toFixed(1)}<span className="unit">s</span></div>
      <div className="row">
        {!running ? (
          <button className="btn primary" onClick={() => { unlockAudio(); setT(0); setRunning(true); cue.go(); }}>Start hold</button>
        ) : (
          <button className="btn primary" onClick={() => { setRunning(false); onStop(Math.floor(t)); cue.done(); }}>Stop</button>
        )}
      </div>
      <p className="muted small">Stop at the first sag or form break you can't fix within ~2 s.</p>
    </div>
  );
}

function Stepper({ value, onChange, step = 1, unit }: { value: number; onChange: React.Dispatch<React.SetStateAction<number>>; step?: number; unit: string }) {
  return (
    <div className="stepper">
      <button className="iconbtn" aria-label="Decrease" onClick={() => onChange((v) => Math.max(0, +(v - step).toFixed(1)))}>−</button>
      <div className="val">{value}<span className="muted" style={{ fontSize: 16 }}> {unit}</span></div>
      <button className="iconbtn" aria-label="Increase" onClick={() => onChange((v) => +(v + step).toFixed(1))}>+</button>
    </div>
  );
}

function TestRunner({ item, placement, onClose }: { item: TestItem; placement: boolean; onClose: (levelUp: number | null) => void }) {
  const s = useAppState();
  const exId = resolveTestEx(item, s);
  const e = ex(exId);
  const rules = item.kind === 'ankle' ? [
    'Face the wall, big toe a measured distance from the wall',
    'Push the knee forward to touch the wall with the heel flat on the floor',
    'Find the furthest distance where the knee still touches — measure toe to wall',
  ] : rulesFor(exId);
  const [checked, setChecked] = useState<boolean[]>(rules.map(() => false));
  const [value, setValue] = useState(0);
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(0);
  const [completed, setCompleted] = useState<boolean | null>(null);
  const isShrimpBadge = item.id === 'g6_pistol' && s.branch === 'shrimp';
  const kind = isShrimpBadge ? 'sets' : item.kind;
  const formOk = checked.every(Boolean);

  const save = () => {
    let passed = false;
    let result = 0;
    if (kind === 'ankle') {
      passed = recordAnkle(left, right);
      result = Math.min(left, right);
    } else if (kind === 'sets') {
      passed = !!completed && formOk;
      result = completed ? (item.sets ?? 1) * (isShrimpBadge ? 5 : item.target) : 0;
    } else {
      result = value;
      passed = value >= item.target && formOk;
    }
    const before = s.level;
    const hadBadge = !!s.advancedBadge;
    const up = recordAttempt(item.id, result, passed, placement ? 'placement' : 'test');
    onClose(up ? (before >= 6 && !hadBadge ? 7 : before + 1) : null);
  };

  const canSave = kind === 'ankle' ? left > 0 && right > 0 : kind === 'sets' ? completed !== null : true;

  return (
    <div className="sheet">
      <div className="sheet-head">
        <button className="iconbtn" aria-label="Back" onClick={() => onClose(null)}>←</button>
        <b className="grow">Level test</b>
      </div>
      <div className="screen full">
        <Figure anim={e.anim} size="md" />
        <div>
          <div className="eyebrow">{PATTERN_LABEL[e.pattern]}</div>
          <h1 className="title">{e.name}</h1>
          <div className="accent" style={{ fontWeight: 800, fontSize: 20, marginTop: 6 }}>Target: {itemTarget(item, s)}</div>
          {item.note && <p className="muted small">{item.note}</p>}
        </div>

        <div className="card">
          <b>What counts as a valid rep</b>
          {rules.map((r, i) => (
            <label key={r} className="check">
              <input type="checkbox" checked={checked[i]} onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))} />
              <span>{r}</span>
            </label>
          ))}
          <p className="muted small">Tick each rule you met. Tip: film yourself from the side with your hips in frame.</p>
        </div>

        {item.metronome && <Metronome />}
        {kind === 'hold' && <Stopwatch onStop={setValue} />}

        {kind === 'max' && (
          <div className="card">
            <b>Reps completed{item.perSide ? ' (weaker side)' : ''}</b>
            <Stepper value={value} onChange={setValue} unit="reps" />
          </div>
        )}
        {kind === 'hold' && (
          <div className="card">
            <b>Seconds held{item.perSide ? ' (weaker side)' : ''}</b>
            <Stepper value={value} onChange={setValue} unit="s" />
          </div>
        )}
        {kind === 'sets' && (
          <div className="card">
            <b>Did you complete {itemTarget(item, s)} with good form?</b>
            <p className="muted small">Rest about 60–90 s between sets.</p>
            <div className="seg">
              <button className={completed === false ? 'on' : ''} onClick={() => setCompleted(false)}>Not yet</button>
              <button className={completed === true ? 'on' : ''} onClick={() => setCompleted(true)}>Yes, all of it</button>
            </div>
          </div>
        )}
        {kind === 'ankle' && (
          <div className="card">
            <b>Toe-to-wall distance (cm)</b>
            <div className="muted small">Left</div>
            <Stepper value={left} onChange={setLeft} step={0.5} unit="cm" />
            <div className="muted small">Right</div>
            <Stepper value={right} onChange={setRight} step={0.5} unit="cm" />
            <p className="muted small">≥10 cm on both sides and less than 1.5 cm difference unlocks the pistol path. Otherwise you'll train shrimp squats while improving ankle mobility.</p>
          </div>
        )}

        {kind !== 'ankle' && !formOk && <p className="small" style={{ color: 'var(--warn)' }}>All form rules must be ticked for a pass.</p>}
        <button className="btn primary block" disabled={!canSave} onClick={save}>Save result</button>
        <p className="muted small">Stop immediately for dizziness, chest pain, unusual breathlessness or sharp pain.</p>
      </div>
    </div>
  );
}

export { TestRunner };
