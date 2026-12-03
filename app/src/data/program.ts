// The six-level program from reports/Home calisthenics beginner progression.md.
// Rx = prescription. min/max are reps (mode 'reps') or seconds (mode 'hold').

export interface Rx {
  ex: string;
  sets: number;
  min: number;
  max: number;
  note?: string;
}

export type Circuit = Rx[];

export type SessionKind =
  | 'upperA'
  | 'lowerA'
  | 'easyBack'
  | 'upperB'
  | 'lowerB'
  | 'easyMobility'
  | 'day7';

export const ROTATION: SessionKind[] = [
  'upperA',
  'lowerA',
  'easyBack',
  'upperB',
  'lowerB',
  'easyMobility',
  'day7',
];

export const SESSION_TITLE: Record<SessionKind | 'light' | 'test', string> = {
  upperA: 'Upper A',
  upperB: 'Upper B',
  lowerA: 'Lower A',
  lowerB: 'Lower B',
  easyBack: 'Easy: Back & Mobility',
  easyMobility: 'Easy: Mobility & Recovery',
  day7: 'Test or Light',
  light: 'Light full-body',
  test: 'Test day',
};

export const SESSION_BLURB: Record<SessionKind | 'light' | 'test', string> = {
  upperA: 'Push + upper back + plank. Hard day: stop 2–3 reps before failure.',
  upperB: 'Push variation + upper back + hollow/dead bug. Hard day.',
  lowerA: 'Squat pattern + hip extension + side plank. Hard day.',
  lowerB: 'Single-leg work + hamstrings + side plank. Hard day.',
  easyBack: 'Light back work, technique practice and mobility. Easy — leave lots in the tank.',
  easyMobility: 'Longer stretches, deep squat, wrists and breathing. Recovery day.',
  day7: 'Level-test attempts if eligible, otherwise a light full-body session.',
  light: '1–2 easy sets of each pattern. Keep 4+ reps in reserve.',
  test: 'Attempt your level-test items. Full effort, perfect form.',
};

export interface Level {
  n: number;
  name: string;
  summary: string;
  upperA: Circuit[];
  upperB: Circuit[];
  lowerA: Circuit[];
  lowerB: Circuit[];
  // main push / squat / back / bridge / core used for easy & light days
  primary: { push: string; legs: string; back: string; posterior: string; core: string };
}

const r = (ex: string, sets: number, min: number, max: number, note?: string): Rx => ({ ex, sets, min, max, note });

export const LEVELS: Level[] = [
  {
    n: 1,
    name: 'Wall & floor foundation',
    summary: 'Learn the basic shapes: wall push-ups, assisted squats, bridges and planks.',
    upperA: [[r('wall_pushup', 3, 8, 15, 'Walk feet back as it gets easy'), r('wall_scap_squeeze', 2, 8, 8), r('plank', 2, 15, 20, 'From knees if needed')]],
    upperB: [[r('wall_pushup', 3, 8, 15, '3-second lowering'), r('prone_w', 2, 8, 12), r('dead_bug', 2, 6, 6)]],
    lowerA: [[r('wall_assisted_squat', 3, 8, 15), r('glute_bridge', 3, 12, 15), r('dead_bug', 2, 6, 6)]],
    lowerB: [[r('wall_sit', 2, 20, 30), r('glute_bridge', 3, 12, 15), r('plank', 2, 15, 20, 'From knees if needed')]],
    primary: { push: 'wall_pushup', legs: 'wall_assisted_squat', back: 'prone_w', posterior: 'glute_bridge', core: 'plank' },
  },
  {
    n: 2,
    name: 'Knees and negatives',
    summary: 'Knee push-ups, slow full push-up negatives, free squats and split squats.',
    upperA: [[r('knee_pushup', 3, 6, 12), r('prone_t', 2, 8, 12), r('plank', 3, 20, 30)]],
    upperB: [
      [r('pushup_negative', 2, 3, 3), r('reverse_snow_angel', 2, 10, 10), r('dead_bug', 2, 8, 8)],
      [r('knee_pushup', 2, 6, 12), r('prone_y', 2, 8, 12)],
    ],
    lowerA: [[r('squat', 3, 12, 20), r('bridge_march', 2, 8, 8), r('knee_side_plank', 2, 20, 30)]],
    lowerB: [[r('split_squat_wall', 2, 6, 10), r('arch_raise', 2, 10, 10), r('knee_side_plank', 2, 20, 30)]],
    primary: { push: 'knee_pushup', legs: 'squat', back: 'prone_t', posterior: 'glute_bridge', core: 'plank' },
  },
  {
    n: 3,
    name: 'First full push-ups',
    summary: 'Full push-ups, unsupported split squats, single-leg bridges and hollow holds.',
    upperA: [
      [r('pushup', 3, 3, 8), r('ytw_cluster', 3, 5, 5, '5 Y + 5 T + 5 W = 1 set'), r('plank', 3, 30, 40)],
      [r('knee_pushup', 1, 8, 12, 'Back-off set')],
    ],
    upperB: [[r('pushup_negative', 3, 3, 5), r('swimmers', 3, 20, 20), r('tuck_hollow', 2, 20, 20)]],
    lowerA: [[r('tempo_squat', 2, 15, 25), r('single_leg_bridge', 3, 8, 12), r('side_plank', 2, 20, 30)]],
    lowerB: [[r('split_squat', 3, 8, 12), r('arch_hold', 2, 20, 30), r('side_plank', 2, 20, 30)]],
    primary: { push: 'pushup', legs: 'squat', back: 'prone_y', posterior: 'single_leg_bridge', core: 'plank' },
  },
  {
    n: 4,
    name: 'Volume and the single leg',
    summary: 'More push-ups, pike push-ups, and your first single-leg squats against the wall.',
    upperA: [[r('pushup', 3, 8, 15), r('back_widow', 3, 8, 12, '2 s squeeze'), r('plank', 3, 40, 50)], [r('reverse_snow_angel', 2, 12, 15)]],
    upperB: [[r('pike_pushup', 3, 5, 8), r('prone_y', 2, 10, 10, '3 s hold at top'), r('one_leg_hollow', 2, 20, 30)], [r('arch_hold', 2, 30, 45)]],
    lowerA: [[r('wall_pistol_partial', 3, 5, 8), r('single_leg_bridge', 2, 10, 10, '3–5 s hold at top'), r('side_plank', 2, 30, 40)], [r('hamstring_walkout', 2, 6, 6)]],
    lowerB: [[r('tempo_split_squat', 2, 10, 10), r('single_leg_rdl_wall', 2, 8, 8), r('side_plank', 2, 30, 40)]],
    primary: { push: 'pushup', legs: 'squat', back: 'back_widow', posterior: 'single_leg_bridge', core: 'plank' },
  },
  {
    n: 5,
    name: 'Solid fundamentals',
    summary: 'Diamond and pike push-ups, full-depth assisted pistols, 60-second holds.',
    upperA: [[r('pushup', 3, 10, 20, 'Last set: stop 2 reps short'), r('back_widow', 3, 10, 12, '3 s squeeze'), r('plank', 2, 60, 60)], [r('ytw_cluster', 3, 5, 5, '3–5 s hold each rep')]],
    upperB: [[r('diamond_pushup', 3, 5, 8), r('arch_rock', 2, 10, 10), r('hollow', 3, 20, 30)], [r('pike_pushup', 3, 6, 10), r('sock_floor_pull', 2, 8, 8)]],
    lowerA: [[r('LEGS_MAIN', 3, 3, 6), r('long_lever_sl_bridge', 3, 8, 12), r('side_plank_leg_lift', 2, 40, 60)], [r('squat', 1, 25, 35, 'Endurance set')]],
    lowerB: [[r('LEGS_MAIN', 3, 3, 6), r('single_leg_rdl', 2, 8, 8), r('arch_hold', 2, 45, 60)], [r('sock_leg_curl', 2, 6, 8)]],
    primary: { push: 'pushup', legs: 'squat', back: 'back_widow', posterior: 'long_lever_sl_bridge', core: 'plank' },
  },
  {
    n: 6,
    name: 'Beyond fundamentals',
    summary: 'Diamond push-ups, unassisted pistols (or shrimps), hollow rocks, optional handstand.',
    upperA: [[r('diamond_pushup', 3, 6, 10), r('back_widow', 3, 12, 12, '3 s squeeze'), r('plank', 2, 60, 90)], [r('wall_handstand', 3, 15, 30)]],
    upperB: [[r('pike_pushup', 3, 6, 10, '3 s lowering'), r('arch_rock', 3, 10, 15), r('hollow_rock', 3, 10, 15)], [r('long_lever_y_hold', 2, 20, 30)]],
    lowerA: [[r('LEGS_MAIN', 3, 3, 5), r('long_lever_sl_bridge', 3, 12, 12), r('side_plank', 2, 60, 60)]],
    lowerB: [[r('single_leg_wall_sit', 2, 30, 45), r('single_leg_rdl', 3, 8, 8, '2 s pause at bottom'), r('side_plank', 2, 60, 60)], [r('sock_sl_curl_ecc', 2, 5, 5)]],
    primary: { push: 'diamond_pushup', legs: 'squat', back: 'back_widow', posterior: 'long_lever_sl_bridge', core: 'plank' },
  },
];

/** The ankle check decides the single-leg path from Level 5. */
export function legsMain(level: number, branch: 'pistol' | 'shrimp'): string {
  if (level >= 6) return branch === 'pistol' ? 'pistol' : 'shrimp_intermediate';
  return branch === 'pistol' ? 'wall_pistol_full' : 'shrimp_beginner';
}

// ---------- Warm-up and cool-down (timed steps) ----------

export interface TimedStep {
  ex: string;
  seconds: number;
  label?: string; // e.g. "×6" or "fingers forward then back"
}

export const WARMUP_UPPER: TimedStep[] = [
  { ex: 'march', seconds: 45 },
  { ex: 'cat_cow', seconds: 20, label: '×6' },
  { ex: 'wrist_rocks', seconds: 20, label: '×8 fingers forward, ×8 fingers back' },
  { ex: 'wall_slide', seconds: 20, label: '×6' },
  { ex: 'scap_pushup', seconds: 20, label: '×8 (wall or floor)' },
  { ex: 'dead_bug', seconds: 25, label: 'slow, alternate sides' },
];

export const WARMUP_LOWER: TimedStep[] = [
  { ex: 'march', seconds: 45 },
  { ex: 'cat_cow', seconds: 20, label: '×6' },
  { ex: 'leg_swings', seconds: 20, label: '×6 each leg' },
  { ex: 'ankle_rocks', seconds: 20, label: '×8 each leg' },
  { ex: 'glute_bridge', seconds: 20, label: '×8' },
  { ex: 'squat_sky_reach', seconds: 25, label: '×5–10' },
];

export const WARMUP_EASY: TimedStep[] = [
  { ex: 'march', seconds: 40 },
  { ex: 'cat_cow', seconds: 25, label: '×6' },
  { ex: 'wrist_rocks', seconds: 25, label: '×8 each direction' },
  { ex: 'ankle_rocks', seconds: 30, label: '×8 each leg' },
];

export const COOLDOWN_UPPER: TimedStep[] = [
  { ex: 'breathing', seconds: 30 },
  { ex: 'chest_stretch_wall', seconds: 30, label: 'left side' },
  { ex: 'chest_stretch_wall', seconds: 30, label: 'right side' },
  { ex: 'childs_pose', seconds: 30 },
];

export const COOLDOWN_LOWER: TimedStep[] = [
  { ex: 'breathing', seconds: 30 },
  { ex: 'hip_flexor_stretch', seconds: 30, label: 'left side' },
  { ex: 'hip_flexor_stretch', seconds: 30, label: 'right side' },
  { ex: 'hamstring_stretch', seconds: 30, label: '15 s each leg' },
];

export const MOBILITY_DAY: TimedStep[] = [
  { ex: 'couch_stretch', seconds: 40, label: 'left side' },
  { ex: 'couch_stretch', seconds: 40, label: 'right side' },
  { ex: 'pike_stretch', seconds: 45 },
  { ex: 'open_books', seconds: 40, label: '×8 each side' },
  { ex: 'wall_shoulder_flexion', seconds: 30 },
  { ex: 'knee_to_wall_hold', seconds: 30, label: 'left side' },
  { ex: 'knee_to_wall_hold', seconds: 30, label: 'right side' },
  { ex: 'deep_squat_hold', seconds: 45 },
  { ex: 'wrist_rocks', seconds: 30 },
  { ex: 'couch_stretch', seconds: 40, label: 'left side, round 2' },
  { ex: 'couch_stretch', seconds: 40, label: 'right side, round 2' },
  { ex: 'pike_stretch', seconds: 45, label: 'round 2' },
  { ex: 'deep_squat_hold', seconds: 45, label: 'round 2' },
  { ex: 'breathing', seconds: 60 },
];

export const EASY_BACK_COOLDOWN: TimedStep[] = [
  { ex: 'cat_cow', seconds: 30, label: 'slow' },
  { ex: 'deep_squat_hold', seconds: 30, label: 'hands on wall if needed' },
  { ex: 'deep_squat_hold', seconds: 30, label: 'round 2' },
  { ex: 'breathing', seconds: 30 },
];

export const REST_SECONDS = 40; // 30–60 s between circuit stations (report); each exercise still gets 2+ min before its next set
