import { ex } from './exercises';
import {
  COOLDOWN_LOWER,
  COOLDOWN_UPPER,
  EASY_BACK_COOLDOWN,
  LEVELS,
  MOBILITY_DAY,
  REST_SECONDS,
  SESSION_BLURB,
  SESSION_TITLE,
  WARMUP_EASY,
  WARMUP_LOWER,
  WARMUP_UPPER,
  legsMain,
  type Circuit,
  type Rx,
  type SessionKind,
  type TimedStep,
} from './program';
import { onRampSets, type AppState } from '../state/store';

export type Phase = 'warmup' | 'main' | 'cooldown';

export type Step =
  | { type: 'timed'; phase: Phase; ex: string; seconds: number; label?: string }
  | {
      type: 'work';
      phase: 'main';
      ex: string;
      mode: 'reps' | 'hold';
      min: number;
      max: number;
      perSide: boolean;
      side?: 'left' | 'right';
      set: number;
      sets: number;
      note?: string;
    }
  | { type: 'rest'; phase: 'main'; seconds: number; nextEx: string }
  | { type: 'handoff'; phase: 'main' };

export interface BuiltSession {
  kind: SessionKind | 'light' | 'test';
  title: string;
  blurb: string;
  steps: Step[];
  estSeconds: number;
  onRamp: number | null;
  exercises: { ex: string; text: string }[]; // summary list for preview
}

const resolve = (id: string, s: AppState) => (id === 'LEGS_MAIN' ? legsMain(s.level, s.branch) : id);

function rxText(rx: Rx, mode: 'reps' | 'hold', perSide: boolean) {
  const range = rx.min === rx.max ? `${rx.min}` : `${rx.min}–${rx.max}`;
  const unit = mode === 'hold' ? ' s' : '';
  return `${rx.sets}×${range}${unit}${perSide ? ' each side' : ''}`;
}

function circuitSteps(circuits: Circuit[], s: AppState, cap: number | null, rest = REST_SECONDS): { steps: Step[]; summary: { ex: string; text: string }[] } {
  const steps: Step[] = [];
  const summary: { ex: string; text: string }[] = [];
  circuits.forEach((c) => {
    const stations = c.map((rx) => {
      const id = resolve(rx.ex, s);
      const e = ex(id);
      const sets = cap ? Math.min(rx.sets, cap) : rx.sets;
      // week 1: stay at the bottom of the range (≈4 reps in reserve)
      const max = cap === 1 ? rx.min : rx.max;
      const adj = { ...rx, ex: id, sets, max };
      summary.push({ ex: id, text: rxText(adj, e.mode, !!e.perSide) + (e.optional ? ' · optional' : '') });
      return adj;
    });
    const rounds = Math.max(...stations.map((x) => x.sets));
    for (let r = 1; r <= rounds; r++) {
      stations.forEach((rx) => {
        if (rx.sets < r) return;
        const e = ex(rx.ex);
        const base = { type: 'work' as const, phase: 'main' as const, ex: rx.ex, mode: e.mode, min: rx.min, max: rx.max, set: r, sets: rx.sets, note: rx.note };
        if (e.mode === 'hold' && e.perSide) {
          steps.push({ ...base, perSide: true, side: 'left' });
          steps.push({ ...base, perSide: true, side: 'right' });
        } else {
          steps.push({ ...base, perSide: !!e.perSide });
        }
        steps.push({ type: 'rest', phase: 'main', seconds: rest, nextEx: '' });
      });
    }
  });
  // fill "next exercise" on rests and drop a trailing rest
  if (steps.length && steps[steps.length - 1].type === 'rest') steps.pop();
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    if (st.type === 'rest') {
      const nxt = steps.slice(i + 1).find((x) => x.type === 'work');
      if (nxt && nxt.type === 'work') st.nextEx = nxt.ex;
    }
  }
  return { steps, summary };
}

const timed = (list: TimedStep[], phase: Phase): Step[] =>
  list.map((t) => ({ type: 'timed', phase, ex: t.ex, seconds: t.seconds, label: t.label }));

function estimate(steps: Step[]) {
  return steps.reduce((sum, st) => {
    if (st.type === 'timed' || st.type === 'rest') return sum + st.seconds;
    if (st.type === 'work') {
      const avg = (st.min + st.max) / 2;
      if (st.mode === 'hold') return sum + avg + 5;
      return sum + avg * 2.5 * (st.perSide ? 2 : 1) + 5;
    }
    return sum;
  }, 0);
}

export function buildSession(s: AppState, kind: SessionKind | 'light' | 'test'): BuiltSession {
  const L = LEVELS[s.level - 1];
  const cap = onRampSets(s);
  let steps: Step[] = [];
  let summary: { ex: string; text: string }[] = [];

  const hard = (circuits: Circuit[], warm: TimedStep[], cool: TimedStep[]) => {
    const main = circuitSteps(circuits, s, cap);
    steps = [...timed(warm, 'warmup'), ...main.steps, ...timed(cool, 'cooldown')];
    summary = main.summary;
  };

  const technique = (id: string, sets: number): Rx => {
    // technique sets: about half the bottom of today's range, far from failure
    const ref = [...L.upperA, ...L.upperB, ...L.lowerA, ...L.lowerB].flat().find((rx) => resolve(rx.ex, s) === id);
    const base = ref ? ref.min : 8;
    const n = Math.max(3, Math.round(base / 2));
    return { ex: id, sets, min: n, max: n, note: 'Technique: smooth and easy' };
  };

  switch (kind) {
    case 'upperA':
      hard(L.upperA, WARMUP_UPPER, COOLDOWN_UPPER);
      break;
    case 'upperB':
      hard(L.upperB, WARMUP_UPPER, COOLDOWN_UPPER);
      break;
    case 'lowerA':
      hard(L.lowerA, WARMUP_LOWER, COOLDOWN_LOWER);
      break;
    case 'lowerB':
      hard(L.lowerB, WARMUP_LOWER, COOLDOWN_LOWER);
      break;
    case 'easyBack': {
      const back: Circuit = [
        { ex: 'wall_slide', sets: 2, min: 8, max: 8 },
        { ex: 'bird_dog', sets: 2, min: 6, max: 6 },
        s.level >= 3 ? { ex: 'arch_hold', sets: 2, min: 15, max: 20 } : { ex: 'arch_raise', sets: 2, min: 8, max: 8 },
      ];
      const tech: Circuit = [technique(L.primary.push, 2), technique(L.primary.legs, 2)];
      const main = circuitSteps([back, tech], s, null, 25);
      steps = [...timed(WARMUP_EASY, 'warmup'), ...main.steps, ...timed(EASY_BACK_COOLDOWN, 'cooldown')];
      summary = main.summary;
      break;
    }
    case 'easyMobility':
      steps = [...timed(WARMUP_EASY, 'warmup'), ...timed(MOBILITY_DAY, 'main')];
      summary = MOBILITY_DAY.filter((t, i, a) => a.findIndex((x) => x.ex === t.ex) === i).map((t) => ({ ex: t.ex, text: `${t.seconds} s` }));
      break;
    case 'light': {
      const sets = cap === 1 ? 1 : 2;
      const p = L.primary;
      const light = (id: string): Rx => {
        const e = ex(id);
        const ref = [...L.upperA, ...L.upperB, ...L.lowerA, ...L.lowerB].flat().find((rx) => resolve(rx.ex, s) === id);
        const base = ref ? ref.min : e.mode === 'hold' ? 20 : 8;
        const n = Math.max(e.mode === 'hold' ? 10 : 3, Math.round(base * 0.6));
        return { ex: id, sets, min: n, max: n };
      };
      const main = circuitSteps([[light(p.push), light(p.back), light(p.core)], [light(p.legs), light(p.posterior)]], s, null, 30);
      steps = [...timed(WARMUP_UPPER.slice(0, 3), 'warmup'), ...timed(WARMUP_LOWER.slice(2, 4), 'warmup'), ...main.steps, ...timed(COOLDOWN_UPPER, 'cooldown')];
      summary = main.summary;
      break;
    }
    case 'test':
      steps = [...timed(WARMUP_UPPER.slice(0, 5), 'warmup'), ...timed(WARMUP_LOWER.slice(2, 6), 'warmup'), { type: 'handoff', phase: 'main' }];
      summary = [];
      break;
    case 'day7':
      return buildSession(s, 'light');
  }

  return {
    kind,
    title: SESSION_TITLE[kind],
    blurb: SESSION_BLURB[kind],
    steps,
    estSeconds: estimate(steps),
    onRamp: kind === 'easyMobility' || kind === 'test' ? null : cap,
    exercises: summary,
  };
}
