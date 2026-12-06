import { useEffect, useMemo, useRef, useState } from 'react';
import type { BuiltSession, Step } from '../data/session';
import { ex } from '../data/exercises';
import { Figure } from '../figure/Figure';
import { cue, keepAwake, unlockAudio, vibrate } from '../lib/audio';

const READY = 5; // get-into-position countdown before holds (after Start is tapped)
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
  const needsStart = !!st && (st.type === 'timed' || (st.type === 'work' && st.mode === 'hold'));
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

  // timers: auto-advance timed steps and rests; beep for holds
  useEffect(() => {
    if (!st || finished || paused) return;
    if (st.type === 'timed' || st.type === 'rest') {
      const total = st.seconds + (st.type === 'rest' ? extra : 0);
      const left = total - elapsed;
      if (left <= FINAL && left > 0) once(`c${Math.ceil(left)}`, () => cue.final(Math.ceil(left)));
      if (left <= 0) {
        once('end', () => {
          cue.go();
          vibrate(60);
        });
        next();
      }
    }
    if (st.type === 'work' && st.mode === 'hold') {
      const held = elapsed - READY;
      if (held < 0 && held > -3.05) once(`r${Math.ceil(-held)}`, cue.tick);
      if (held >= 0) once('start', cue.go);
      if (held >= st.min && st.max - st.min > FINAL) once('min', () => { cue.go(); vibrate(60); });
      const left = st.max - held;
      if (held >= 0 && left <= FINAL && left > 0) once(`c${Math.ceil(left)}`, () => cue.final(Math.ceil(left)));
      if (held >= st.max) {
        once('max', () => { cue.done(); vibrate([60, 40, 60]); });
        next();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed]);

  const progress = (i + (finished ? 1 : 0)) / steps.length;
  const mainSteps = useMemo(() => steps.filter((s) => s.type === 'work').length, [steps]);
  const workIndex = useMemo(() => steps.slice(0, i + 1).filter((s) => s.type === 'work').length, [steps, i]);

  if (finished) {
    const secs = totalSecs;
    return (
      <div className="player">
        <div className="player-body" style={{ textAlign: 'center' }}>
          <Figure anim="squat_sky_reach" size="md" />
          <div className="phase">Session complete</div>
          <h1 className="title">Nice work.</h1>
          <p className="muted">{session.title} · {fmt(secs)}</p>
          {session.kind !== 'easyMobility' && <p className="muted small">If something hurt (not just effort), use the easier variation next time — see the Library.</p>}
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
          <button className="btn primary block" onClick={() => onHandoff?.()}>Open level tests</button>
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
  const phaseLabel = st.phase === 'warmup' ? 'Warm-up' : st.phase === 'cooldown' ? 'Cool-down' : st.type === 'work' ? `Exercise ${workIndex} of ${mainSteps}` : 'Mobility';

  if (st.type === 'timed') {
    return (
      <div className="player">
        {top}
        <div className="player-body">
          <div className="phase">{phaseLabel}</div>
          <Figure anim={e.anim} size="md" paused={paused} />
          <div className="ex-name">{e.name}</div>
          {st.label && <div className="accent" style={{ fontWeight: 800 }}>{st.label}</div>}
          <ul className="cue-list">{e.cues.slice(0, 3).map((c) => <li key={c}>{c}</li>)}</ul>
          <div className="row between">
            <span className="big-target" style={{ fontSize: 44 }}>{fmt(st.seconds - elapsed)}</span>
            <span className="muted small">{started ? 'moves on when time is up' : 'tap Start when ready'}</span>
          </div>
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

  // work step
  const range = st.min === st.max ? `${st.min}` : `${st.min}–${st.max}`;
  const sideText = st.side ? ` · ${st.side} side` : st.perSide ? ' · each side' : '';
  return (
    <div className="player">
      {top}
      <div className="player-body">
        <div className="row between">
          <div className="phase">{phaseLabel}</div>
          <span className="chip">Set {st.set} of {st.sets}{sideText}</span>
        </div>
        <Figure anim={e.anim} size="md" paused={paused} />
        <div className="ex-name">{e.name}</div>
        {st.mode === 'reps' ? (
          <div className="big-target">{range}<span className="unit">reps{st.perSide ? ' / side' : ''}</span></div>
        ) : (
          <div className="row between">
            <div className="big-target">{!started ? fmt(0) : elapsed < READY ? <span className="muted">Ready… {Math.ceil(READY - elapsed)}</span> : fmt(elapsed - READY)}</div>
            <div className="muted" style={{ textAlign: 'right' }}>target<br /><b className="accent">{range} s</b></div>
          </div>
        )}
        {st.mode === 'hold' && <div className="progressbar"><div style={{ width: `${Math.min(100, (Math.max(0, elapsed - READY) / st.max) * 100)}%` }} /></div>}
        {st.note && <div className="chip accent" style={{ alignSelf: 'flex-start' }}>{st.note}</div>}
        {e.optional && <div className="muted small">{e.optional} Skip it if that doesn't suit your floor.</div>}
        <ul className="cue-list">{e.cues.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="muted small">
          {st.mode === 'hold'
            ? 'Tap Start, then you get 5 seconds to get into position. End the hold early if your form breaks. Breathe normally.'
            : session.onRamp === 1
              ? 'Week 1: easy effort — stop about 4 reps before you would fail.'
              : 'Stop about 2–3 reps before you would fail. Form first.'}
        </p>
      </div>
      <div className="player-bottom">
        <button className="btn ghost" onClick={prev} disabled={i === 0}>Back</button>
        {st.mode === 'hold' && !started ? (
          <>
            <button className="btn ghost" onClick={next}>Skip</button>
            <button className="btn primary grow" onClick={start}>Start</button>
          </>
        ) : (
          <button className="btn primary grow" onClick={next}>{st.mode === 'hold' ? 'Stop & next' : 'Done'}</button>
        )}
      </div>
    </div>
  );
}
