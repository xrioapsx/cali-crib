// Military calisthenics program — see reports/Military calisthenics program.md.
// Built from Gritty Soldier, Rowan Row and Fitness BeeZee no-equipment workouts.

export interface Tier {
  n: number;
  name: string;
  work: number; // seconds of work per 60-second slot
  rest: number;
  summary: string;
}

export const TIERS: Tier[] = [
  { n: 1, name: 'Recruit', work: 30, rest: 30, summary: '30 s work / 30 s rest. Knee push-ups, bent-knee core work, step-back burpees.' },
  { n: 2, name: 'Trooper', work: 40, rest: 20, summary: '40 s work / 20 s rest — the channels’ standard. Full push-ups, squat jumps, flutter kicks.' },
  { n: 3, name: 'Ranger', work: 45, rest: 15, summary: '45 s work / 15 s rest. Hand-release push-ups, prisoner squats, knee-drive lunges, dive bombers.' },
  { n: 4, name: 'Commando', work: 50, rest: 10, summary: '50 s work / 10 s rest. Tempo and archer push-ups, jump lunges, V-ups.' },
];
export const MAX_TIER = TIERS.length;
export const tierOf = (n: number) => TIERS[Math.min(Math.max(n, 1), MAX_TIER) - 1];

/** Movement families: the exercise used at Tier 1 / 2 / 3 / 4. */
export const FAMILIES: Record<string, [string, string, string, string]> = {
  // push
  pushup: ['knee_pushup', 'pushup', 'hrpu', 'tempo_pushup'],
  close: ['knee_close_pushup', 'close_pushup', 'diamond_pushup', 'diamond_pushup'],
  wide: ['knee_wide_pushup', 'wide_pushup', 'wide_pushup', 'archer_pushup'],
  staggered: ['knee_staggered_pushup', 'staggered_pushup', 'staggered_pushup', 'archer_pushup'],
  tap: ['knee_shoulder_taps', 'shoulder_taps', 'pushup_tap', 'pushup_tap'],
  pike: ['pike_hold', 'pike_pushup', 'dive_bomber', 'dive_bomber'],
  dip: ['floor_dip_bent', 'floor_dip', 'floor_dip_leg', 'triceps_pushup'],
  negative: ['knee_negative', 'pushup_negative', 'pushup_negative_5', 'hrpu'],
  // legs
  squat: ['squat', 'squat', 'prisoner_squat', 'tempo_squat'],
  jumpsquat: ['squat_calf', 'squat_jump', 'squat_jump', 'squat_jump'],
  revlunge: ['reverse_lunge', 'reverse_lunge', 'reverse_lunge_knee', 'jump_lunge'],
  fwdlunge: ['forward_lunge', 'forward_lunge', 'walking_lunge', 'jump_lunge'],
  sidelunge: ['side_lunge', 'side_lunge', 'cossack', 'cossack'],
  sumo: ['sumo_squat', 'sumo_squat', 'sumo_pulse', 'sumo_jump'],
  curtsy: ['curtsy_lunge', 'curtsy_lunge', 'curtsy_lunge', 'curtsy_lunge'],
  bridge: ['glute_bridge', 'bridge_march', 'single_leg_bridge', 'single_leg_bridge_pause'],
  calf: ['calf_raise', 'calf_raise', 'single_calf_raise', 'single_calf_raise'],
  sprinter: ['sprinter_lunge', 'sprinter_lunge', 'sprinter_lunge', 'sprinter_lunge_hop'],
  // back
  snow: ['reverse_snow_angel', 'reverse_snow_angel', 'reverse_snow_angel_pause', 'reverse_snow_angel_pause'],
  swim: ['slow_swimmers', 'swimmers', 'swimmers', 'swimmers_hold'],
  superman: ['superman_pull', 'superman_pull', 'superman_pull_hold', 'superman_pull_hold'],
  ytw: ['ytw', 'ytw', 'ytw', 'ytw'],
  cobra: ['cobra_hold', 'cobra_hold', 'cobra_hold', 'cobra_hold'],
  backext: ['back_extension', 'back_extension', 'back_extension', 'back_extension'],
  row: ['knee_plank_row', 'plank_row', 'plank_row_narrow', 'renegade_pushup'],
  // core
  plank: ['knee_plank', 'plank', 'plank', 'shoulder_taps'],
  flutter: ['bent_flutters', 'flutter_kicks', 'flutter_kicks', 'flutter_overhead'],
  legraise: ['bent_leg_raise', 'leg_raise', 'leg_raise', 'leg_raise_lift'],
  bicycle: ['bicycle_crunch', 'bicycle_crunch', 'bicycle_crunch', 'bicycle_crunch'],
  deadbug: ['dead_bug', 'dead_bug', 'dead_bug', 'hollow_tuck'],
  heel: ['heel_touches', 'heel_touches', 'heel_touches', 'heel_touches'],
  twist: ['russian_twist_down', 'russian_twist', 'russian_twist', 'russian_twist'],
  climber: ['mountain_climbers', 'mountain_climbers', 'mountain_climbers', 'mountain_climbers'],
  birddog: ['bird_dog', 'bird_dog', 'bird_dog', 'bird_dog'],
  bear: ['bear_plank', 'bear_plank', 'bear_plank', 'bear_plank'],
  vup: ['seated_knee_tuck', 'seated_knee_tuck', 'alt_v_up', 'v_up'],
  sideplank: ['knee_side_plank', 'side_plank', 'side_plank', 'side_plank_dip'],
  revcrunch: ['reverse_crunch', 'reverse_crunch', 'reverse_crunch', 'reverse_crunch'],
  // cardio
  jacks: ['jumping_jacks', 'jumping_jacks', 'jumping_jacks', 'jumping_jacks'],
  highknees: ['high_knees', 'high_knees', 'high_knees', 'high_knees'],
  burpee: ['step_burpee', 'burpee', 'burpee', 'burpee_jump'],
  commando: ['knee_commando', 'commando', 'commando', 'commando'],
  plankjack: ['plank_jacks', 'plank_jacks', 'plank_jacks', 'plank_jacks'],
  skater: ['skater_steps', 'skater', 'skater', 'skater'],
  inchworm: ['inchworm', 'inchworm', 'inchworm', 'inchworm'],
};

export const familyEx = (family: string, tier: number) => FAMILIES[family][Math.min(Math.max(tier, 1), MAX_TIER) - 1];

export type SessionKind = 'fullA' | 'legsCore' | 'pushCore' | 'cardio' | 'backCore' | 'fullB' | 'day7';
export type AnyKind = SessionKind | 'mobility' | 'test';

export const ROTATION: SessionKind[] = ['fullA', 'legsCore', 'pushCore', 'cardio', 'backCore', 'fullB', 'day7'];

export const SESSION_TITLE: Record<AnyKind, string> = {
  fullA: 'Full Body A',
  legsCore: 'Legs & Core',
  pushCore: 'Push & Core',
  cardio: 'Cardio Conditioning',
  backCore: 'Back & Core',
  fullB: 'Full Body B',
  day7: 'Stretch or Test',
  mobility: 'Stretch & Mobility',
  test: 'Test day',
};

export const SESSION_LETTER: Record<SessionKind, string> = { fullA: 'F', legsCore: 'L', pushCore: 'P', cardio: 'C', backCore: 'B', fullB: 'F', day7: 'S' };

export const SESSION_BLURB: Record<AnyKind, string> = {
  fullA: 'Chest & triceps, legs, back & core, then a burpee burnout. Gritty Soldier style.',
  legsCore: 'Squats, lunges and bridges, then a core block.',
  pushCore: 'Push-up variations, shoulders & triceps, then core.',
  cardio: 'Three conditioning rounds to build your engine — keep moving the whole slot.',
  backCore: 'Floor back work for posture and shoulder health, then core.',
  fullB: 'Strength, conditioning, then core & endurance — Rowan Row’s three-round format.',
  day7: 'Level test if it’s open, otherwise an easy stretch and mobility day.',
  mobility: 'Dynamic mobility flow and a full-body stretch. Easy day — recover for next week.',
  test: 'Warm up, then take your tier test items. Full effort, strict form.',
};

export interface Block {
  name: string;
  slots: string[]; // family ids, 4 per block
}

export const WORKOUTS: Record<Exclude<SessionKind, 'day7'>, Block[]> = {
  fullA: [
    { name: 'Chest & triceps', slots: ['pushup', 'close', 'tap', 'negative'] },
    { name: 'Legs', slots: ['squat', 'revlunge', 'jumpsquat', 'bridge'] },
    { name: 'Back & core', slots: ['snow', 'superman', 'flutter', 'plank'] },
  ],
  legsCore: [
    { name: 'Legs I', slots: ['squat', 'revlunge', 'sidelunge', 'bridge'] },
    { name: 'Legs II', slots: ['sumo', 'fwdlunge', 'jumpsquat', 'calf'] },
    { name: 'Core', slots: ['flutter', 'legraise', 'sideplank', 'plank'] },
  ],
  pushCore: [
    { name: 'Chest', slots: ['pushup', 'wide', 'staggered', 'negative'] },
    { name: 'Shoulders & triceps', slots: ['pike', 'dip', 'close', 'tap'] },
    { name: 'Core', slots: ['deadbug', 'bicycle', 'twist', 'plank'] },
  ],
  cardio: [
    { name: 'Build', slots: ['jacks', 'highknees', 'climber', 'skater'] },
    { name: 'Peak', slots: ['burpee', 'jumpsquat', 'plankjack', 'sprinter'] },
    { name: 'Finish', slots: ['commando', 'heel', 'inchworm', 'bear'] },
  ],
  backCore: [
    { name: 'Back I', slots: ['superman', 'swim', 'ytw', 'row'] },
    { name: 'Back II', slots: ['snow', 'cobra', 'backext', 'bridge'] },
    { name: 'Core', slots: ['birddog', 'revcrunch', 'vup', 'sideplank'] },
  ],
  fullB: [
    { name: 'Round 1 · Strength', slots: ['pushup', 'squat', 'row', 'sidelunge'] },
    { name: 'Round 2 · Conditioning', slots: ['burpee', 'climber', 'curtsy', 'commando'] },
    { name: 'Round 3 · Core & endurance', slots: ['vup', 'twist', 'bear', 'sprinter'] },
  ],
};

// ---------- Warm-up, finisher, cool-down, mobility day ----------

export interface TimedStep {
  ex: string;
  seconds: number;
  label?: string;
}

/** 3 min, 30 s each, no rest (Gritty Soldier / Rowan Row warm-ups). */
export const WARMUP: TimedStep[] = [
  { ex: 'march_arms', seconds: 30 },
  { ex: 'jumping_jacks', seconds: 30 },
  { ex: 'knee_drives', seconds: 30 },
  { ex: 'squat_reach', seconds: 30 },
  { ex: 'lunge_reach', seconds: 30, label: 'alternate legs' },
  { ex: 'inchworm', seconds: 30 },
];

/** 3 min, 30 s each (Rowan Row post-workout stretch). */
export const COOLDOWN: TimedStep[] = [
  { ex: 'childs_pose', seconds: 30 },
  { ex: 'cobra_stretch', seconds: 30 },
  { ex: 'spinal_twist', seconds: 30, label: 'switch sides halfway' },
  { ex: 'figure4', seconds: 30, label: 'switch sides halfway' },
  { ex: 'quad_stretch', seconds: 30, label: 'switch sides halfway' },
  { ex: 'hamstring_stretch', seconds: 30 },
];

/** Day 7 when no test is due: Rowan Row's dynamic warm-up flow + full stretch, ≈ 13 min. */
export const MOBILITY_DAY: TimedStep[] = [
  { ex: 'march_arms', seconds: 45 },
  { ex: 'arm_circles', seconds: 45 },
  { ex: 'torso_twists', seconds: 45 },
  { ex: 'cat_cow', seconds: 45 },
  { ex: 'leg_swings', seconds: 60, label: 'switch legs halfway' },
  { ex: 'squat_reach', seconds: 45 },
  { ex: 'inchworm', seconds: 45 },
  { ex: 'deep_squat_hold', seconds: 45 },
  { ex: 'childs_pose', seconds: 45 },
  { ex: 'cobra_stretch', seconds: 45 },
  { ex: 'spinal_twist', seconds: 60, label: 'switch sides halfway' },
  { ex: 'figure4', seconds: 60, label: 'switch sides halfway' },
  { ex: 'quad_stretch', seconds: 60, label: 'switch sides halfway' },
  { ex: 'hamstring_stretch', seconds: 45 },
  { ex: 'breathing', seconds: 60 },
];

/** Finisher: max-rep burpee burnout (Gritty Soldier). Tier 1 gets 30 s. */
export const FINISHER_FAMILY = 'burpee';
export const finisherSeconds = (tier: number) => (tier <= 1 ? 30 : 60);
