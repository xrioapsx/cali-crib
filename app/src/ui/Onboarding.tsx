import { useState } from 'react';
import { setState } from '../state/store';
import { Figure } from '../figure/Figure';

// Paraphrased from the PAR-Q+ general health questions (eparmedx.com).
const PARQ = [
  'Has a doctor ever said you have a heart condition or high blood pressure?',
  'Do you feel pain in your chest at rest, during daily activities, or when you exercise?',
  'Do you lose balance because of dizziness, or have you lost consciousness in the last 12 months? (Answer No if the dizziness was only from over-breathing during hard exercise.)',
  'Have you been diagnosed with another chronic medical condition (other than heart disease or high blood pressure)?',
  'Are you currently taking prescribed medication for a chronic medical condition?',
  'Do you have (or had in the last 12 months) a bone, joint or muscle problem that could get worse with more activity? (Answer No if an old problem no longer limits you.)',
  'Has a doctor ever said you should only do medically supervised physical activity?',
];

export function Onboarding({ onPlacement }: { onPlacement: () => void }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(boolean | null)[]>(PARQ.map(() => null));
  const [name, setName] = useState('');
  const anyYes = answers.some((a) => a === true);
  const allAnswered = answers.every((a) => a !== null);

  const finish = (placement: boolean) => {
    const now = new Date().toISOString();
    setState((s) => ({
      ...s,
      onboarded: true,
      name: name.trim(),
      screening: { at: now, anyYes },
      level: 1,
      levelStartedAt: now,
      programStartedAt: now,
      levelHistory: [{ level: 1, at: now, via: 'start' }],
    }));
    if (placement) onPlacement();
  };

  if (step === 0)
    return (
      <div className="screen full">
        <div style={{ marginTop: 24 }}>
          <Figure anim="pushup" size="lg" />
        </div>
        <div className="eyebrow">CaliCrib · home calisthenics</div>
        <h1 className="title">From zero to solid fundamentals. Floor and wall only.</h1>
        <p className="muted">
          A research-based program: short daily sessions of 10–20 minutes, six levels, and you only move up by passing a level test.
          Four hard days a week, plus easy mobility days so the habit stays daily without wearing you out.
        </p>
        <div className="grow" />
        <button className="btn primary block" onClick={() => setStep(1)}>Get started</button>
      </div>
    );

  if (step === 1)
    return (
      <div className="screen full">
        <div className="eyebrow">Step 1 of 3 · Health check</div>
        <h1 className="title">Quick safety questions</h1>
        <p className="muted small">Based on the PAR-Q+ screening used by fitness professionals. Your answers stay on this device.</p>
        {PARQ.map((q, i) => (
          <div className="q" key={i}>
            <div className="small">{q}</div>
            <div className="seg">
              <button className={answers[i] === false ? 'on' : ''} onClick={() => setAnswers((a) => a.map((v, j) => (j === i ? false : v)))}>No</button>
              <button className={answers[i] === true ? 'on' : ''} onClick={() => setAnswers((a) => a.map((v, j) => (j === i ? true : v)))}>Yes</button>
            </div>
          </div>
        ))}
        {anyYes && (
          <div className="notice">
            You answered <b>Yes</b> to at least one question. Please talk to a doctor or qualified exercise professional before starting,
            and complete the full PAR-Q+ at eparmedx.com. You can still use the app — start gently and stop if anything feels wrong.
          </div>
        )}
        <button className="btn primary block" disabled={!allAnswered} onClick={() => setStep(2)}>Continue</button>
      </div>
    );

  if (step === 2)
    return (
      <div className="screen full">
        <div className="eyebrow">Step 2 of 3</div>
        <h1 className="title">What should we call you?</h1>
        <input className="input" placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
        <div className="notice info small">
          <b>Stop any exercise</b> if you feel chest pain, dizziness, unusual shortness of breath, or sharp joint pain (not just effort).
          Breathe continuously — don't hold your breath.
        </div>
        <div className="grow" />
        <button className="btn primary block" onClick={() => setStep(3)}>Continue</button>
      </div>
    );

  return (
    <div className="screen full">
      <div className="eyebrow">Step 3 of 3 · Starting level</div>
      <h1 className="title">Where do you start?</h1>
      <button className="card tap" onClick={() => finish(true)}>
        <div className="row between"><b>Take the placement test</b><span className="chip accent">Recommended</span></div>
        <p className="muted small">
          Try the Level 1 test. Pass every part and you move on to the Level 2 test, and so on. You start at the highest level you fully pass.
          Takes 15–40 minutes depending on how far you get.
        </p>
      </button>
      <button className="card tap" onClick={() => finish(false)}>
        <b>Start at Level 1</b>
        <p className="muted small">Begin with wall push-ups, assisted squats and bridges. Best if you are brand new or returning after a long break.</p>
      </button>
      <p className="muted small">Either way, your first week is one easy set per exercise. A small first dose protects you from heavy soreness later.</p>
    </div>
  );
}
