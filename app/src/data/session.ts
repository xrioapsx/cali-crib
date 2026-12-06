import { ex } from './exercises';
import {
  COOLDOWN,
  FINISHER_FAMILY,
  MOBILITY_DAY,
  SESSION_BLURB,
  SESSION_TITLE,
  WARMUP,
  WORKOUTS,
  familyEx,
  finisherSeconds,
  tierOf,
  type AnyKind,
  type TimedStep,
} from './program';
import type { AppState } from '../state/store';

export type Phase = 'warmup' | 'main' | 'finisher' | 'cooldown';

export type Step =
  | {
      type: 'timed';
      phase: Phase;
      ex: string;
      seconds: number;
      label?: string;
      block?: string; // main: block name
      slot?: number; // main: 1-based slot number
      slots?: number;
      switchAt?: number; // seconds into the interval to switch sides (per-side moves)
    }
  | { type: 'rest'; phase: 'main'; seconds: number; nextEx: string }
  | { type: 'handoff'; phase: 'main' };

export interface BuiltSession {
  kind: AnyKind;
  title: string;
  blurb: string;
  tier: number;
  work: number;
  rest: number;
  steps: Step[];
  estSeconds: number;
  exercises: { ex: string; text: string; block?: string }[]; // summary list for preview
}

const timed = (list: TimedStep[], phase: Phase): Step[] =>
  list.map((t) => {
    const e = ex(t.ex);
    return { type: 'timed', phase, ex: t.ex, seconds: t.seconds, label: t.label, switchAt: e.perSide ? Math.round(t.seconds / 2) : undefined };
  });

const total = (steps: Step[]) => steps.reduce((a, st) => a + (st.type === 'handoff' ? 0 : st.seconds), 0);

export function buildSession(s: AppState, kind: AnyKind): BuiltSession {
  const tier = tierOf(s.level);
  let steps: Step[] = [];
  let exercises: BuiltSession['exercises'] = [];

  if (kind === 'mobility' || kind === 'day7') {
    steps = timed(MOBILITY_DAY, 'main');
    exercises = MOBILITY_DAY.map((t) => ({ ex: t.ex, text: `${t.seconds} s` }));
    kind = 'mobility';
  } else if (kind === 'test') {
    steps = [...timed(WARMUP, 'warmup'), { type: 'handoff', phase: 'main' }];
  } else {
    const blocks = WORKOUTS[kind];
    const slots = blocks.reduce((n, b) => n + b.slots.length, 0);
    const main: Step[] = [];
    let k = 0;
    blocks.forEach((b) => {
      b.slots.forEach((fam) => {
        k++;
        const id = familyEx(fam, tier.n);
        const e = ex(id);
        main.push({ type: 'timed', phase: 'main', ex: id, seconds: tier.work, block: b.name, slot: k, slots, switchAt: e.perSide ? Math.round(tier.work / 2) : undefined });
        main.push({ type: 'rest', phase: 'main', seconds: tier.rest, nextEx: '' });
        exercises.push({ ex: id, text: `${tier.work} s${e.perSide ? ' · switch sides halfway' : ''}`, block: b.name });
      });
    });
    // finisher replaces the last rest's follow-up; the rest before it stays
    const fin = familyEx(FINISHER_FAMILY, tier.n);
    main.push({ type: 'timed', phase: 'finisher', ex: fin, seconds: finisherSeconds(tier.n), label: 'Max reps — burnout!' });
    exercises.push({ ex: fin, text: `${finisherSeconds(tier.n)} s max reps`, block: 'Finisher' });
    for (let i = 0; i < main.length; i++) {
      const st = main[i];
      if (st.type === 'rest') {
        const nx = main[i + 1];
        if (nx && nx.type === 'timed') st.nextEx = nx.ex;
      }
    }
    steps = [...timed(WARMUP, 'warmup'), ...main, ...timed(COOLDOWN, 'cooldown')];
  }

  return {
    kind,
    title: SESSION_TITLE[kind],
    blurb: SESSION_BLURB[kind],
    tier: tier.n,
    work: tier.work,
    rest: tier.rest,
    steps,
    estSeconds: total(steps),
    exercises,
  };
}
