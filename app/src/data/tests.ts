// Level gates from the report ("Level gates" table). Every item must be passed;
// passed items are banked. Gate index g = leaving level g+1 (g=0 → L1→L2, g=5 → L6 exit badge).

import type { Pattern } from './exercises';

export type TestKind =
  | 'max' // consecutive reps in one go (≥ target)
  | 'sets' // complete sets × reps with good form
  | 'hold' // hold ≥ target seconds
  | 'ankle'; // knee-to-wall distance in cm, both sides

export interface TestItem {
  id: string;
  ex: string; // exercise id, or 'LEGS_MAIN' resolved by ankle branch
  kind: TestKind;
  target: number; // reps or seconds or cm
  sets?: number;
  perSide?: boolean;
  metronome?: boolean; // 80 bpm push-up protocol (Yang 2019)
  note?: string;
  sourced?: string; // shows a "sourced" badge
}

export interface GateGroup {
  pattern: Pattern;
  items: TestItem[];
  alt?: { label: string; items: TestItem[] };
}

export interface Gate {
  from: number;
  title: string;
  groups: GateGroup[];
}

const t = (
  id: string,
  ex: string,
  kind: TestKind,
  target: number,
  extra: Partial<TestItem> = {},
): TestItem => ({ id, ex, kind, target, ...extra });

export const GATES: Gate[] = [
  {
    from: 1,
    title: 'Level 1 → 2',
    groups: [
      { pattern: 'push', items: [t('g1_push', 'wall_pushup', 'sets', 15, { sets: 2 })] },
      { pattern: 'legs', items: [t('g1_squat', 'squat', 'max', 15, { note: 'Consecutive squats to parallel' }), t('g1_wallsit', 'wall_sit', 'hold', 45)] },
      { pattern: 'posterior', items: [t('g1_bridge', 'glute_bridge', 'sets', 15, { sets: 2 })] },
      { pattern: 'back', items: [t('g1_w', 'prone_w', 'sets', 10, { sets: 2 })] },
      { pattern: 'core', items: [t('g1_plank', 'plank', 'hold', 20)] },
    ],
  },
  {
    from: 2,
    title: 'Level 2 → 3',
    groups: [
      { pattern: 'push', items: [t('g2_knee', 'knee_pushup', 'max', 15, { metronome: true }), t('g2_neg', 'pushup_negative', 'sets', 3, { sets: 3, note: '3-second lowering each' })] },
      { pattern: 'legs', items: [t('g2_squat', 'squat', 'max', 25), t('g2_split', 'split_squat', 'sets', 8, { sets: 2, perSide: true, note: 'No support' })] },
      { pattern: 'posterior', items: [t('g2_slb', 'single_leg_bridge', 'sets', 8, { sets: 1, perSide: true }), t('g2_arch', 'arch_raise', 'sets', 10, { sets: 2 })] },
      { pattern: 'back', items: [t('g2_t', 'prone_t', 'sets', 10, { sets: 2 }), t('g2_y', 'prone_y', 'sets', 8, { sets: 2 })] },
      { pattern: 'core', items: [t('g2_plank', 'plank', 'hold', 30, { sourced: 'r/bodyweightfitness plank gate' }), t('g2_ksp', 'knee_side_plank', 'hold', 30, { perSide: true })] },
    ],
  },
  {
    from: 3,
    title: 'Level 3 → 4',
    groups: [
      { pattern: 'push', items: [t('g3_push', 'pushup', 'sets', 8, { sets: 3, sourced: 'Recommended Routine 3×8 rule' })] },
      { pattern: 'legs', items: [t('g3_squat', 'squat', 'max', 35), t('g3_split', 'split_squat', 'sets', 12, { sets: 3, perSide: true })] },
      { pattern: 'posterior', items: [t('g3_slb', 'single_leg_bridge', 'sets', 12, { sets: 2, perSide: true }), t('g3_arch', 'arch_hold', 'hold', 30)] },
      { pattern: 'back', items: [t('g3_ytw', 'ytw_cluster', 'sets', 5, { sets: 2, note: '2 full clusters (5 Y + 5 T + 5 W)' }), t('g3_swim', 'swimmers', 'hold', 30)] },
      { pattern: 'core', items: [t('g3_plank', 'plank', 'hold', 40), t('g3_sp', 'side_plank', 'hold', 20, { perSide: true }), t('g3_tuck', 'tuck_hollow', 'hold', 20)] },
    ],
  },
  {
    from: 4,
    title: 'Level 4 → 5',
    groups: [
      {
        pattern: 'push',
        items: [t('g4_push', 'pushup', 'max', 12, { metronome: true }), t('g4_pike', 'pike_pushup', 'sets', 5, { sets: 3 })],
        alt: {
          label: 'Alternative path (accounts for knee-push-up-based norms)',
          items: [t('g4_alt_knee', 'knee_pushup', 'max', 20, { metronome: true }), t('g4_alt_push', 'pushup', 'max', 5), t('g4_alt_pike', 'pike_pushup', 'sets', 5, { sets: 3 })],
        },
      },
      { pattern: 'legs', items: [t('g4_squat', 'squat', 'max', 40), t('g4_pistol', 'wall_pistol_partial', 'sets', 5, { sets: 3, perSide: true, note: 'To parallel' })] },
      {
        pattern: 'posterior',
        items: [
          t('g4_slb', 'single_leg_bridge', 'sets', 10, { sets: 2, perSide: true, note: '3 s hold at top' }),
          t('g4_walk', 'hamstring_walkout', 'sets', 6, { sets: 2 }),
          t('g4_arch', 'arch_hold', 'hold', 45),
        ],
      },
      { pattern: 'back', items: [t('g4_rsa', 'reverse_snow_angel', 'sets', 15, { sets: 2 }), t('g4_widow', 'back_widow', 'sets', 10, { sets: 2 })] },
      { pattern: 'core', items: [t('g4_plank', 'plank', 'hold', 50), t('g4_sp', 'side_plank', 'hold', 30, { perSide: true }), t('g4_olh', 'one_leg_hollow', 'hold', 20)] },
    ],
  },
  {
    from: 5,
    title: 'Level 5 → 6 · Solid fundamentals',
    groups: [
      { pattern: 'push', items: [t('g5_push', 'pushup', 'max', 20, { metronome: true, sourced: 'Convict Conditioning 2×20 standard / CSEP median' }), t('g5_diamond', 'diamond_pushup', 'sets', 5, { sets: 3 })] },
      {
        pattern: 'legs',
        items: [
          t('g5_squat', 'squat', 'max', 50),
          t('g5_pistol', 'LEGS_MAIN', 'sets', 5, { sets: 3, perSide: true }),
          t('g5_ankle', 'knee_to_wall_hold', 'ankle', 10, { note: '≥10 cm each side, sides within 1.5 cm' }),
        ],
      },
      {
        pattern: 'posterior',
        items: [
          t('g5_llb', 'long_lever_sl_bridge', 'sets', 10, { sets: 2, perSide: true }),
          t('g5_rdl', 'single_leg_rdl', 'sets', 8, { sets: 2, perSide: true }),
          t('g5_arch', 'arch_hold', 'hold', 60),
        ],
      },
      { pattern: 'back', items: [t('g5_ytw', 'ytw_cluster', 'sets', 5, { sets: 3, note: '3 clusters, 3 s holds' }), t('g5_widow', 'back_widow', 'sets', 12, { sets: 3 })] },
      {
        pattern: 'core',
        items: [
          t('g5_plank', 'plank', 'hold', 60),
          t('g5_sp', 'side_plank', 'hold', 45, { perSide: true }),
          t('g5_hollow', 'hollow', 'hold', 30, { note: 'One-leg hollow is OK' }),
        ],
      },
    ],
  },
  {
    from: 6,
    title: 'Level 6 · Advanced badge',
    groups: [
      { pattern: 'push', items: [t('g6_diamond', 'diamond_pushup', 'sets', 8, { sets: 3, sourced: 'r/bodyweightfitness gate to advanced push' }), t('g6_push', 'pushup', 'max', 25, { metronome: true })] },
      { pattern: 'legs', items: [t('g6_pistol', 'LEGS_MAIN', 'max', 1, { perSide: true, note: 'Pistol path: 1–3 unassisted per leg. Shrimp path: 3×5 intermediate shrimps.' }), t('g6_slws', 'single_leg_wall_sit', 'hold', 45, { perSide: true })] },
      { pattern: 'posterior', items: [t('g6_llb', 'long_lever_sl_bridge', 'sets', 12, { sets: 3, perSide: true })] },
      { pattern: 'back', items: [t('g6_rock', 'arch_rock', 'sets', 10, { sets: 3 })] },
      { pattern: 'core', items: [t('g6_plank', 'plank', 'hold', 90), t('g6_sp', 'side_plank', 'hold', 60, { perSide: true }), t('g6_hollow', 'hollow', 'hold', 30, { note: 'Full hollow' })] },
    ],
  },
];

export function gateFor(level: number): Gate {
  return GATES[Math.min(level, 6) - 1];
}

export const VALID_REP_RULES: Record<string, string[]> = {
  push: [
    'Body rigid from head to heels (head to knees on knee push-ups) — no sag, no pike',
    'Chest to within a fist (~10 cm) of the floor, or hand-release',
    'Elbows fully locked at the top',
    'Brief pause at the top is OK; resting on the floor is not',
  ],
  squat: [
    'Hip crease reaches at least parallel to the knee',
    'Heels stay down, knees track over toes',
    'Stand fully tall at the top',
    'Continuous: no more than ~2 s standing rest',
  ],
  pistol: [
    'Fingertip contact only on the wall — no pulling',
    'Free foot stays off the floor',
    'Working heel stays flat',
  ],
  plank: [
    'Forearms and toes, neutral spine',
    'Hold ends at the first sag or pike you cannot correct within ~2 s',
    'Stop immediately for any pain or dizziness',
  ],
  side_plank: ['Feet stacked, elbow under shoulder', 'Hips in line with shoulders and ankles'],
  hollow: ['Lower back pinned to the floor', 'Shoulder blades off the floor'],
  arch: ['Arms overhead, chest and thighs off the floor', 'Neck long — eyes on the floor'],
  prone: ['Thumbs up, arms lift with a 2 s hold', 'No cranking of the lower back'],
  bridge: ['Shoulder, hip and knee in one line', 'Hold the top 2 s'],
  generic: ['Smooth, controlled reps through full range', 'Stop for any pain (not just effort)'],
};

export function rulesFor(exId: string): string[] {
  if (/pushup|pike/.test(exId)) return VALID_REP_RULES.push;
  if (/pistol/.test(exId)) return [...VALID_REP_RULES.squat.slice(0, 3), ...VALID_REP_RULES.pistol];
  if (/squat|wall_sit/.test(exId)) return VALID_REP_RULES.squat;
  if (exId === 'plank') return VALID_REP_RULES.plank;
  if (/side_plank/.test(exId)) return VALID_REP_RULES.side_plank;
  if (/hollow/.test(exId)) return VALID_REP_RULES.hollow;
  if (/arch|swimmers/.test(exId)) return VALID_REP_RULES.arch;
  if (/prone|ytw|snow|widow/.test(exId)) return VALID_REP_RULES.prone;
  if (/bridge/.test(exId)) return VALID_REP_RULES.bridge;
  return VALID_REP_RULES.generic;
}
