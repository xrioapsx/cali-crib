import { useEffect, useRef, useState } from 'react';
import type { BuiltSession, Step } from '../data/session';
import { ex } from '../data/exercises';
import { Figure } from '../figure/Figure';
import { cue, keepAwake, unlockAudio, vibrate } from '../lib/audio';

const FINAL = 5; // last seconds of a timer get the rising final-countdown beeps

function fmt(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function Ring({ value, max, children }: { value: number; max: number; children: React.ReactNode }) {
  const r = 88;
  const c = 2 * Math.PI * r;
  const p = Math.min(1, max ? value / max : 0);
  return (
    <div className="ring">
      <svg viewBox="0 0 200 200" width="200" height="200">
        <circle cx="100" cy="100" r={r} stroke="var(--surface-2)" strokeWidth="12" fill="none" />
        <circle cx="100" cy="100" r={r} stroke="var(--accent)" strokeWidth="12" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} />
      </svg>
      <div className="num">{children}</div>
    </div>
  );
}

/** Ticks every 250 ms while running. Returns elapsed seconds since the step started (pausable). */
function useStepClock(stepIndex: number, paused: boolean) {
  const [elapsed, setElapsed] = useState(0);
  const acc = useRef(0);
  const since = useRef<number | null>(null);
  useEffect(() => {
    acc.current = 0;
    since.current = null;
    setElapsed(0);
  }, [stepIndex]);
  useEffect(() => {
    if (paused) {
      if (since.current !== null) acc.current += (performance.now() - since.current) / 1000;
      since.current = null;
      return;
    }
    since.current = performance.now();
    const id = setInterval(() => {
      if (since.current === null) return;
      setElapsed(acc.current + (performance.now() - since.current) / 1000);
    }, 250);
    return () => clearInterval(id);
  }, [paused, stepIndex]);
  return elapsed;
}

export function Player({ session, onExit, onFinish, onHandoff }: { session: BuiltSession; onExit: () => void; onFinish: (seconds: number) => void; onHandoff?: () => void }) {
  const steps = session.steps;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [extra, setExtra] = useState(0); // extra rest seconds added
  const [finished, setFinished] = useState(false);
  const startedAt = useRef(performance.now());
  const st: Step | undefined = steps[i];
  // Exercise timers (timed moves and holds) wait for the Start button; rests run on their own.
  const needsStart = !!st && st.type === 'timed';
  const [started, setStarted] = useState(false);
  const elapsed = useStepClock(i, paused || finished || (needsStart && !started));
  const beeped = useRef<Set<string>>(new Set());

  useEffect(() => {
    unlockAudio();
    let release = () => {};
    void keepAwake().then((r) => (release = r));
    return () => release();
  }, []);

  useEffect(() => {
    beeped.current = new Set();
    setExtra(0);
    setStarted(false);
  }, [i]);

  const start = () => {
    unlockAudio();
    setPaused(false);
    setStarted(true);
  };

  const [totalSecs, setTotalSecs] = useState(0);
  const next = () => {
    if (i + 1 >= steps.length) {
      setTotalSecs((performance.now() - startedAt.current) / 1000);
      setFinished(true);
      cue.done();
      vibrate([80, 60, 80]);
    } else {
      setI(i + 1);
    }
  };
  const prev = () => i > 0 && setI(i - 1);

  const once = (key: string, fn: () => void) => {
    if (!beeped.current.has(key)) {
      beeped.current.add(key);
      fn();
    }
  };

  // timers: auto-advance timed steps and rests
  useEffect(() => {
    if (!st || finished || paused) return;
    if (st.type === 'timed' || st.type === 'rest') {
      const total = st.seconds + (st.type === 'rest' ? extra : 0);
      const left = total - elapsed;
      if (st.type === 'timed' && st.switchAt && elapsed >= st.switchAt && left > FINAL)
        once('switch', () => { cue.go(); vibrate([60, 40, 60]); });
      if (left <= FINAL && left > 0) once(`c${Math.ceil(left)}`, () => cue.final(Math.ceil(left)));
      if (left <= 0) {
        once('end', () => {
          cue.go();
          vibrate(60);
        });
        next();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed]);

  const progress = (i + (finished ? 1 : 0)) / steps.length;

  if (finished) {
    const secs = totalSecs;
    return (
      <div className="player">
        <div className="player-body" style={{ textAlign: 'center' }}>
          <Figure anim="squat_sky_reach" size="md" />
          <div className="phase">Session complete</div>
          <h1 className="title">Nice work.</h1>
          <p className="muted">{session.title} · {fmt(secs)}</p>
          {session.kind !== 'mobility' && <p className="muted small">If something hurt (not just effort), use the easier variation next time — see the Library.</p>}
        </div>
        <div className="player-bottom">
          <button className="btn primary block" onClick={() => onFinish(secs)}>Save &amp; finish</button>
        </div>
      </div>
    );
  }

  if (!st) return null;

  const top = (
    <div className="player-top">
      <button className="iconbtn" aria-label="Exit workout" onClick={() => (confirm('Leave this workout? Progress in this session will not be saved.') ? onExit() : null)}>✕</button>
      <div className="grow">
        <div className="progressbar"><div style={{ width: `${progress * 100}%` }} /></div>
      </div>
      <button className="iconbtn" aria-label={paused ? 'Resume' : 'Pause'} onClick={() => setPaused((p) => !p)}>{paused ? '▶' : '❚❚'}</button>
    </div>
  );

  if (st.type === 'handoff') {
    return (
      <div className="player">
        {top}
        <div className="player-body" style={{ textAlign: 'center' }}>
          <div className="phase">Warm-up done</div>
          <h1 className="title">Time to test.</h1>
          <p className="muted">Go one item at a time. Rest 2–3 minutes between max-effort attempts.</p>
        </div>
        <div className="player-bottom">
          <button className="btn primary block" onClick={() => onHandoff?.()}>Open tier tests</button>
        </div>
      </div>
    );
  }

  if (st.type === 'rest') {
    const total = st.seconds + extra;
    const nx = st.nextEx ? ex(st.nextEx) : null;
    return (
      <div className="player">
        {top}
        <div className="player-body" style={{ textAlign: 'center' }}>
          <div className="phase">Rest</div>
          <Ring value={elapsed} max={total}><b>{fmt(total - elapsed)}</b></Ring>
          {nx && (
            <div className="card" style={{ textAlign: 'left' }}>
              <div className="eyebrow">Up next</div>
              <div className="row">
                <Figure anim={nx.anim} size="sm" />
                <b>{nx.name}</b>
              </div>
            </div>
          )}
        </div>
        <div className="player-bottom">
          <button className="btn ghost" onClick={() => setExtra((e) => e + 15)}>+15 s</button>
          <button className="btn primary grow" onClick={next}>Skip rest</button>
        </div>
      </div>
    );
  }

  const e = ex(st.ex);
  const phaseLabel =
    st.phase === 'warmup' ? 'Warm-up'
    : st.phase === 'cooldown' ? 'Cool-down'
    : st.phase === 'finisher' ? 'Finisher'
    : st.slot ? `${st.block} · ${st.slot} of ${st.slots}`
    : 'Mobility';
  const left = st.seconds - elapsed;
  const sideNote = st.switchAt
    ? started && elapsed >= st.switchAt ? 'Other side' : 'Switch sides at the beep'
    : null;

  return (
    <div className="player">
      {top}
      <div className="player-body">
        <div className="phase">{phaseLabel}</div>
        <Figure anim={e.anim} size="md" paused={paused} />
        <div className="ex-name">{e.name}</div>
        {st.label && <div className="accent" style={{ fontWeight: 800 }}>{st.label}</div>}
        {sideNote && <div className="chip accent" style={{ alignSelf: 'flex-start' }}>{sideNote}</div>}
        <div className="row between">
          <span className="big-target" style={{ fontSize: 44 }}>{fmt(left)}</span>
          <span className="muted small">{started ? (st.phase === 'main' || st.phase === 'finisher' ? 'steady pace, good form' : 'moves on when time is up') : 'tap Start when ready'}</span>
        </div>
        {started && <div className="progressbar"><div style={{ width: `${Math.min(100, (elapsed / st.seconds) * 100)}%` }} /></div>}
        <ul className="cue-list">{e.cues.slice(0, st.phase === 'main' || st.phase === 'finisher' ? 4 : 3).map((c) => <li key={c}>{c}</li>)}</ul>
        {(st.phase === 'main' || st.phase === 'finisher') && e.easier && <p className="muted small">Too hard? {e.easier}.</p>}
      </div>
      <div className="player-bottom">
        <button className="btn ghost" onClick={prev} disabled={i === 0}>Back</button>
        {started ? (
          <button className="btn primary grow" onClick={next}>Next</button>
        ) : (
          <>
            <button className="btn ghost" onClick={next}>Skip</button>
            <button className="btn primary grow" onClick={start}>Start</button>
          </>
        )}
      </div>
    </div>
  );
}
