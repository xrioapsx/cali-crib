import { useEffect, useRef, useState } from 'react';
import { ex } from '../data/exercises';
import { TIERS, tierOf } from '../data/program';
import { TESTS, fmtTime, gateFor, targetText, type TestDef } from '../data/tests';
import { Figure } from '../figure/Figure';
import { cue, unlockAudio, vibrate } from '../lib/audio';
import {
  MIN_DAYS_AT_LEVEL,
  RETRY_DAYS,
  daysAtLevel,
  getState,
  gateProgress,
  itemPassed,
  itemRetryIn,
  recordAttempt,
  testsUnlocked,
  useAppState,
  type AppState,
} from '../state/store';

function lastAttempt(s: AppState, t: TestDef) {
  const list = s.attempts[t.id];
  return list?.[list.length - 1];
}

const resultText = (t: TestDef, v: number) => (t.kind === 'hold' ? fmtTime(v) : `${v} reps`);

function ItemRow({ t, s, canAttempt, onOpen }: { t: TestDef; s: AppState; canAttempt: boolean; onOpen: () => void }) {
  const e = ex(t.ex);
  const passed = itemPassed(s, t.id);
  const retry = itemRetryIn(s, t.id);
  const last = lastAttempt(s, t);
  const target = gateFor(s.level).targets[t.id];
  return (
    <div className="list-item">
      <button onClick={onOpen} disabled={passed || !canAttempt || retry > 0} aria-label={`Attempt ${t.name}`}>
        <Figure anim={e.anim} size="sm" paused />
        <div className="grow">
          <div style={{ fontWeight: 700 }}>{t.name}</div>
          <div className="muted small">Target: {targetText(t, target)}</div>
          {!passed && last && <div className="small" style={{ color: 'var(--warn)' }}>Last try: {resultText(t, last.result)}{last.formOk ? '' : ' (form)'}</div>}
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

export function Tests({ placement, onPlacementDone, onWarmup }: { placement: boolean; onPlacementDone: () => void; onWarmup: () => void }) {
  const s = useAppState();
  const [open, setOpen] = useState<TestDef | null>(null);
  const [moved, setMoved] = useState<{ tier: number; badge: boolean } | null>(null);
  const { gate, passed, total } = gateProgress(s);
  const unlocked = placement || testsUnlocked(s);
  const left = MIN_DAYS_AT_LEVEL - daysAtLevel(s);
  const badge = !!s.advancedBadge;

  if (open)
    return (
      <TestRunner
        t={open}
        placement={placement}
        onClose={(m) => {
          setOpen(null);
          if (m) setMoved(m);
        }}
      />
    );

  return (
    <div className="screen">
      {placement && (
        <div className="notice info">
          <b>Placement test.</b> Do the four tests below. You start in the highest tier whose targets you meet — or finish now and start as a Recruit.
          Warm up first and rest 2–3 minutes between tests.
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn small" onClick={onWarmup}>3-min warm-up</button>
            <button className="btn small primary" onClick={onPlacementDone}>Finish placement</button>
          </div>
        </div>
      )}
      {moved && (
        <div className="card hero" role="status">
          <div className="eyebrow accent">{moved.badge ? 'Badge earned' : 'Promoted!'}</div>
          <h2 className="h2">{moved.badge ? 'Commando badge 🏅' : `Welcome to Tier ${moved.tier} · ${tierOf(moved.tier).name}`}</h2>
          <p className="muted small">
            {moved.badge
              ? 'You passed every Commando target. Keep training to hold the standard.'
              : `Sessions now use ${tierOf(moved.tier).work} s work / ${tierOf(moved.tier).rest} s rest and harder moves.${placement ? ' You can try the next tier’s targets too, or finish placement.' : ''}`}
          </p>
          <button className="btn small ghost" onClick={() => setMoved(null)}>OK</button>
        </div>
      )}
      <div>
        <div className="eyebrow">Tier test · you are Tier {s.level} · {tierOf(s.level).name}</div>
        <h1 className="title">{gate.title}</h1>
      </div>
      {badge ? (
        <div className="card hero"><b>🏅 Commando badge earned</b><p className="muted small">You have passed every test in the program. Keep training at Commando tier.</p></div>
      ) : (
        <div className="card">
          <div className="row between"><b>{passed} of {total} tests passed</b><span className="muted small">Passed tests are kept</span></div>
          <div className="progressbar"><div style={{ width: `${(passed / total) * 100}%` }} /></div>
          {!unlocked && (
            <p className="muted small">
              Tests open after {MIN_DAYS_AT_LEVEL} days in a tier — {left} day{left === 1 ? '' : 's'} to go. Train first; the test confirms it.
            </p>
          )}
          {unlocked && !placement && <p className="muted small">Best done on Day 7 after the warm-up. A failed test can be retried after {RETRY_DAYS} days.</p>}
        </div>
      )}
      {!badge && <div className="list">{TESTS.map((t) => <ItemRow key={t.id} t={t} s={s} canAttempt={unlocked} onOpen={() => setOpen(t)} />)}</div>}
      <details className="card">
        <summary style={{ cursor: 'pointer' }}><b>All tier targets</b></summary>
        <table className="mini">
          <thead><tr><th>Test</th>{TIERS.map((t) => <th key={t.n}>{t.n < 4 ? `→ T${t.n + 1}` : 'Badge'}</th>)}</tr></thead>
          <tbody>
            {TESTS.map((t) => (
              <tr key={t.id}><td>{t.name}</td>{TIERS.map((tr) => <td key={tr.n}>{t.kind === 'hold' ? fmtTime(gateFor(tr.n).targets[t.id]) : gateFor(tr.n).targets[t.id]}</td>)}</tr>
            ))}
          </tbody>
        </table>
        <p className="muted small">For scale: the US Army Fitness Test asks about 15 hand-release push-ups in 2 minutes and a 1:25 plank to pass.</p>
      </details>
    </div>
  );
}

// ---------------- Test runner ----------------

/** Rep tests: counts down the time limit with the final-5 beeps. */
function Countdown({ seconds }: { seconds: number }) {
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0);
  const start = useRef(0);
  const beeped = useRef(new Set<number>());
  useEffect(() => {
    if (!running) return;
    start.current = performance.now();
    beeped.current = new Set();
    const id = setInterval(() => {
      const el = (performance.now() - start.current) / 1000;
      const left = seconds - el;
      if (left <= 5 && left > 0) {
        const k = Math.ceil(left);
        if (!beeped.current.has(k)) { beeped.current.add(k); cue.final(k); }
      }
      if (left <= 0) {
        setT(seconds);
        setRunning(false);
        cue.done();
        vibrate([80, 60, 80]);
        clearInterval(id);
        return;
      }
      setT(el);
    }, 100);
    return () => clearInterval(id);
  }, [running, seconds]);
  const done = !running && t >= seconds;
  return (
    <div className="card" style={{ alignItems: 'center' }}>
      <div className="eyebrow">Timer · {fmtTime(seconds)}</div>
      <div className="big-target">{fmtTime(Math.ceil(seconds - t))}</div>
      <div className="row">
        {running ? (
          <button className="btn ghost" onClick={() => setRunning(false)}>Stop early</button>
        ) : (
          <button className="btn primary" onClick={() => { unlockAudio(); setT(0); setRunning(true); cue.go(); }}>{done || t > 0 ? 'Restart timer' : 'Start timer'}</button>
        )}
      </div>
      <p className="muted small">{done ? 'Time! Enter your valid reps below.' : 'Count only reps that meet every rule.'}</p>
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
      <div className="big-target">{fmtTime(Math.floor(t))}</div>
      <div className="row">
        {!running ? (
          <button className="btn primary" onClick={() => { unlockAudio(); setT(0); setRunning(true); cue.go(); }}>Start hold</button>
        ) : (
          <button className="btn primary" onClick={() => { setRunning(false); onStop(Math.floor(t)); cue.done(); }}>Stop</button>
        )}
      </div>
      <p className="muted small">Stop at the first form break you can't fix right away.</p>
    </div>
  );
}

function Stepper({ value, onChange, step = 1, unit }: { value: number; onChange: React.Dispatch<React.SetStateAction<number>>; step?: number; unit: string }) {
  return (
    <div className="stepper">
      <button className="iconbtn" aria-label="Decrease" onClick={() => onChange((v) => Math.max(0, v - step))}>−</button>
      <div className="val">{value}<span className="muted" style={{ fontSize: 16 }}> {unit}</span></div>
      <button className="iconbtn" aria-label="Increase" onClick={() => onChange((v) => v + step)}>+</button>
    </div>
  );
}

export function TestRunner({ t, placement, onClose }: { t: TestDef; placement: boolean; onClose: (moved: { tier: number; badge: boolean } | null) => void }) {
  const s = useAppState();
  const e = ex(t.ex);
  const [checked, setChecked] = useState<boolean[]>(t.rules.map(() => false));
  const [value, setValue] = useState(0);
  const formOk = checked.every(Boolean);
  const target = gateFor(s.level).targets[t.id];

  const save = () => {
    const hadBadge = !!s.advancedBadge;
    const n = recordAttempt(t.id, value, formOk, placement);
    if (!n) return onClose(null);
    const now = getState();
    onClose({ tier: now.level, badge: !hadBadge && !!now.advancedBadge });
  };

  return (
    <div className="sheet">
      <div className="sheet-head">
        <button className="iconbtn" aria-label="Back" onClick={() => onClose(null)}>←</button>
        <b className="grow">Tier test</b>
      </div>
      <div className="screen full">
        <Figure anim={e.anim} size="md" />
        <div>
          <h1 className="title">{t.name}</h1>
          <div className="accent" style={{ fontWeight: 800, fontSize: 20, marginTop: 6 }}>Target: {targetText(t, target)}</div>
          <p className="muted small">{t.note}</p>
        </div>

        <div className="card">
          <b>Standards</b>
          {t.rules.map((r, i) => (
            <label key={r} className="check">
              <input type="checkbox" checked={checked[i]} onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))} />
              <span>{r}</span>
            </label>
          ))}
          <p className="muted small">Tick each standard you kept. Filming yourself from the side helps.</p>
        </div>

        {t.kind === 'reps' ? <Countdown seconds={t.seconds!} /> : <Stopwatch onStop={setValue} />}

        <div className="card">
          <b>{t.kind === 'reps' ? 'Valid reps' : 'Seconds held'}</b>
          <Stepper value={value} onChange={setValue} unit={t.kind === 'reps' ? 'reps' : 's'} step={1} />
          {t.kind === 'hold' && value > 0 && <div className="muted small">= {fmtTime(value)}</div>}
        </div>

        {!formOk && <p className="small" style={{ color: 'var(--warn)' }}>Every standard must be ticked for a pass.</p>}
        <button className="btn primary block" onClick={save}>Save result</button>
        <p className="muted small">Stop immediately for dizziness, chest pain, unusual breathlessness or sharp pain.</p>
      </div>
    </div>
  );
}
