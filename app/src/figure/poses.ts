// Side-view stick-figure poses. Coordinates are SVG units in a 200×120 scene, floor at y=110.
// Each pose gives hip (h), neck (n), hands (a: [near, far?]) and feet (l: [near, far?]).
// Elbows and knees are solved with 2-bone IK; `eb`/`kb` pick which way they bend:
// 'r' = joint toward larger x, 'l' smaller x, 'u' up (smaller y), 'd' down.

export type Pt = [number, number];
export type Bend = 'r' | 'l' | 'u' | 'd';

export interface Pose {
  h: Pt;
  n: Pt;
  hd?: Pt; // explicit head position (otherwise continues hip→neck line)
  a: [Pt, Pt?];
  l: [Pt, Pt?];
  eb?: Bend | [Bend, Bend];
  kb?: Bend | [Bend, Bend];
}

export interface Anim {
  a: Pose;
  b?: Pose; // if missing, figure holds pose A (gentle breathing)
  wall?: 'l' | 'r';
  dur?: number; // ms for a full A→B→A cycle
}

const shift = (p: Pose, dx: number, dy = 0): Pose => {
  const m = (q?: Pt): Pt | undefined => (q ? [q[0] + dx, q[1] + dy] : undefined);
  return {
    ...p,
    h: m(p.h)!,
    n: m(p.n)!,
    hd: m(p.hd),
    a: [m(p.a[0])!, m(p.a[1])],
    l: [m(p.l[0])!, m(p.l[1])],
  };
};

// ---- base poses ----
const stand: Pose = { h: [100, 66], n: [100, 30], a: [[100, 64]], l: [[100, 110]] };
const standArmsFwd: Pose = { ...stand, a: [[134, 32]] };
const squatBottom: Pose = { h: [82, 92], n: [102, 61], a: [[136, 58]], l: [[100, 110]], kb: 'r' };

const pushTop: Pose = { h: [85, 91], n: [119, 74], a: [[119, 110]], l: [[45, 110]] };
const pushBottom: Pose = { h: [89, 104], n: [126, 98], a: [[122, 110]], l: [[45, 110]], eb: 'l' };
const kneeTop: Pose = { h: [90, 92], n: [119, 74], a: [[119, 110]], l: [[56, 98]], kb: 'd' };
const kneeBottom: Pose = { h: [94, 104], n: [126, 98], a: [[122, 110]], l: [[58, 102]], eb: 'l', kb: 'd' };

const proneFlat: Pose = { h: [84, 106], n: [120, 104], a: [[124, 108]], l: [[40, 108]], eb: 'u' };
const supine: Pose = { h: [76, 106], n: [40, 106], a: [[73, 108]], l: [[108, 110]], kb: 'u', eb: 'd' };
const bridgeUp: Pose = { h: [76, 84], n: [42, 104], a: [[74, 108]], l: [[108, 110]], kb: 'u', eb: 'd' };
const quad: Pose = { h: [80, 76], n: [116, 76], a: [[116, 110]], l: [[52, 108]], kb: 'd' };
const forearmPlank: Pose = { h: [84, 101], n: [126, 93], a: [[144, 110]], l: [[40, 110]], eb: 'd' };

const breathe = (p: Pose): Anim => ({ a: p, b: { ...p, n: [p.n[0], p.n[1] - 1.2] }, dur: 4000 });

export const ANIMS: Record<string, Anim> = {
  // ---- push ----
  wall_pushup: {
    wall: 'r',
    a: { h: [132, 70], n: [146, 40], a: [[180, 42]], l: [[114, 110]], eb: 'd' },
    b: { h: [140, 75], n: [160, 46], a: [[180, 44]], l: [[114, 110]], eb: 'd' },
  },
  knee_pushup: { a: kneeTop, b: kneeBottom },
  pushup: { a: pushTop, b: pushBottom },
  scap_pushup: { a: pushTop, b: { ...pushTop, n: [119, 78], h: [85, 93] } },
  pike_pushup: {
    a: { h: [82, 72], n: [112, 92], a: [[141, 110]], l: [[60, 110]] },
    b: { h: [84, 72], n: [122, 102], a: [[141, 110]], l: [[60, 110]], eb: 'u' },
  },
  wall_handstand: breathe({ h: [171, 42], n: [168, 76], hd: [166, 85], a: [[166, 110]], l: [[176, 0]] }),
  // wall: handstand faces the wall at right
  // ---- upper back ----
  wall_scap_squeeze: {
    wall: 'l',
    a: { h: [34, 66], n: [32, 30], a: [[60, 42]], l: [[40, 110]], eb: 'd' },
    b: { h: [34, 66], n: [32, 30], a: [[50, 40]], l: [[40, 110]], eb: 'd' },
    dur: 3000,
  },
  wall_slide: {
    wall: 'l',
    a: { h: [34, 66], n: [32, 30], a: [[36, 18]], l: [[40, 110]], eb: 'd' },
    b: { h: [34, 66], n: [32, 30], a: [[30, -4]], l: [[40, 110]], eb: 'd' },
  },
  prone_w: {
    a: { ...proneFlat, a: [[126, 108]], eb: 'l' },
    b: { ...proneFlat, n: [120, 101], a: [[128, 95]], eb: 'l' },
  },
  prone_t: {
    a: { ...proneFlat, a: [[124, 108]] },
    b: { ...proneFlat, n: [120, 101], a: [[124, 90]], eb: 'u' },
  },
  prone_y: {
    a: { ...proneFlat, a: [[154, 108]] },
    b: { ...proneFlat, n: [120, 101], a: [[154, 95]] },
  },
  reverse_snow_angel: {
    a: { ...proneFlat, n: [120, 101], a: [[90, 101]], eb: 'u' },
    b: { ...proneFlat, n: [120, 101], a: [[155, 97]], eb: 'u' },
    dur: 3200,
  },
  swimmers: {
    a: { h: [84, 106], n: [120, 101], a: [[155, 96], [92, 100]], l: [[40, 100], [40, 107]] },
    b: { h: [84, 106], n: [120, 101], a: [[92, 100], [155, 96]], l: [[40, 107], [40, 100]] },
    dur: 1400,
  },
  back_widow: {
    a: { ...supine, a: [[52, 92]], eb: 'd' },
    b: { ...supine, n: [44, 96], a: [[54, 80]], eb: 'd' },
    dur: 3000,
  },
  arch_rock: {
    a: { h: [84, 105], n: [120, 97], a: [[154, 90]], l: [[42, 107]] },
    b: { h: [84, 105], n: [120, 104], a: [[154, 101]], l: [[42, 95]] },
    dur: 1600,
  },
  arch_hold: breathe({ h: [84, 106], n: [120, 100], a: [[154, 95]], l: [[40, 101]] }),
  sock_floor_pull: {
    a: { ...proneFlat, a: [[156, 108]] },
    b: { h: [96, 106], n: [132, 104], a: [[136, 108]], l: [[52, 108]], eb: 'u' },
  },
  // ---- legs ----
  squat: { a: standArmsFwd, b: squatBottom },
  squat_sky_reach: { a: squatBottom, b: { ...stand, a: [[104, -6]] }, dur: 3000 },
  wall_assisted_squat: {
    wall: 'r',
    a: shift({ ...stand, a: [[180, 34]] }, 44),
    b: shift({ ...squatBottom, a: [[180, 62]] }, 44),
  },
  deep_squat_hold: breathe({ h: [86, 98], n: [104, 66], a: [[124, 84]], l: [[100, 110]], kb: 'r', eb: 'd' }),
  wall_sit: breathe({ h: [30, 88], n: [30, 52], a: [[52, 84]], l: [[52, 110]], kb: 'u', eb: 'd' }),
  single_leg_wall_sit: breathe({ h: [30, 88], n: [30, 52], a: [[50, 84]], l: [[52, 110], [74, 88]], kb: 'u', eb: 'd' }),
  split_squat: {
    a: { h: [94, 75], n: [94, 39], a: [[100, 74]], l: [[120, 110], [68, 110]], kb: ['r', 'd'] },
    b: { h: [94, 96], n: [94, 60], a: [[100, 95]], l: [[120, 110], [68, 110]], kb: ['u', 'd'] },
  },
  wall_pistol_partial: {
    wall: 'r',
    a: { h: [140, 66], n: [140, 30], a: [[176, 40]], l: [[140, 110], [170, 97]] },
    b: { h: [128, 88], n: [148, 58], a: [[178, 58]], l: [[140, 110], [172, 94]], kb: 'r' },
  },
  wall_pistol: {
    wall: 'r',
    a: { h: [140, 66], n: [140, 30], a: [[176, 40]], l: [[140, 110], [170, 97]] },
    b: { h: [126, 96], n: [148, 66], a: [[178, 66]], l: [[140, 110], [170, 100]], kb: 'r' },
  },
  pistol: {
    a: { h: [100, 66], n: [100, 30], a: [[134, 32]], l: [[100, 110], [128, 100]] },
    b: { h: [86, 96], n: [108, 66], a: [[142, 64]], l: [[100, 110], [130, 100]], kb: 'r' },
  },
  shrimp: {
    a: { h: [100, 66], n: [100, 30], a: [[134, 32]], l: [[100, 110], [78, 86]], kb: ['r', 'd'] },
    b: { h: [90, 92], n: [108, 60], a: [[142, 60]], l: [[104, 110], [62, 104]], kb: ['r', 'd'] },
  },
  // ---- posterior ----
  glute_bridge: { a: supine, b: bridgeUp, dur: 2800 },
  bridge_march: {
    a: bridgeUp,
    b: { ...bridgeUp, l: [[106, 74], [108, 110]], kb: 'u' },
  },
  arch_raise: {
    a: { ...proneFlat, a: [[128, 106]], eb: 'u' },
    b: { ...proneFlat, a: [[128, 106]], l: [[40, 98]], eb: 'u' },
  },
  single_leg_bridge: {
    a: { ...supine, l: [[108, 110], [116, 92]] },
    b: { ...bridgeUp, l: [[108, 110], [118, 72]] },
    dur: 2800,
  },
  long_lever_sl_bridge: {
    a: { ...supine, l: [[120, 110], [124, 96]] },
    b: { h: [78, 88], n: [42, 104], a: [[74, 108]], l: [[120, 110], [124, 78]], kb: 'u', eb: 'd' },
    dur: 2800,
  },
  hamstring_walkout: {
    a: bridgeUp,
    b: { h: [80, 92], n: [42, 104], a: [[74, 108]], l: [[124, 110]], kb: 'u', eb: 'd' },
    dur: 3000,
  },
  sock_leg_curl: {
    a: bridgeUp,
    b: { h: [80, 96], n: [42, 104], a: [[74, 108]], l: [[126, 110]], kb: 'u', eb: 'd' },
    dur: 3000,
  },
  single_leg_rdl: {
    a: { h: [100, 66], n: [100, 30], a: [[100, 64]], l: [[100, 110], [98, 108]] },
    b: { h: [100, 68], n: [136, 64], a: [[138, 98]], l: [[100, 110], [58, 64]], kb: 'r' },
    dur: 3000,
  },
  single_leg_rdl_wall: {
    wall: 'r',
    a: { h: [130, 66], n: [130, 30], a: [[174, 46]], l: [[130, 110], [128, 108]] },
    b: { h: [130, 68], n: [166, 64], a: [[180, 72]], l: [[130, 110], [88, 64]], kb: 'r' },
    dur: 3000,
  },
  // ---- core ----
  dead_bug: {
    a: { h: [80, 106], n: [44, 106], a: [[44, 72]], l: [[102, 84]], kb: 'u' },
    b: { h: [80, 106], n: [44, 106], a: [[12, 102], [44, 72]], l: [[124, 100], [102, 84]], kb: 'u', eb: 'u' },
    dur: 3200,
  },
  plank: breathe(forearmPlank),
  knee_side_plank: breathe({ h: [88, 96], n: [124, 86], a: [[136, 110], [96, 92]], l: [[58, 100]], kb: 'd', eb: 'd' }),
  side_plank: breathe({ h: [82, 98], n: [124, 86], a: [[136, 110], [92, 94]], l: [[40, 110]], eb: 'd' }),
  side_plank_leg_lift: {
    a: { h: [82, 98], n: [124, 86], a: [[136, 110], [92, 94]], l: [[40, 110]], eb: 'd' },
    b: { h: [82, 98], n: [124, 86], a: [[136, 110], [92, 94]], l: [[40, 110], [42, 88]], eb: 'd' },
    dur: 3000,
  },
  tuck_hollow: breathe({ h: [84, 106], n: [52, 98], a: [[84, 92]], l: [[106, 92]], kb: 'u', eb: 'u' }),
  one_leg_hollow: breathe({ h: [84, 106], n: [52, 98], a: [[22, 92]], l: [[126, 97], [100, 88]], kb: 'u' }),
  hollow: breathe({ h: [84, 106], n: [52, 98], a: [[20, 92]], l: [[126, 97]] }),
  hollow_rock: {
    a: { h: [84, 104], n: [52, 104], a: [[20, 100]], l: [[124, 88]] },
    b: { h: [84, 104], n: [53, 92], a: [[22, 82]], l: [[126, 104]] },
    dur: 1400,
  },
  bird_dog: {
    a: quad,
    b: { ...quad, a: [[150, 74], [116, 110]], l: [[36, 76], [52, 108]], kb: ['d', 'd'] },
    dur: 3200,
  },
  // ---- mobility ----
  march: {
    a: { ...stand, a: [[112, 60], [90, 62]], l: [[122, 88], [100, 110]], kb: 'r' },
    b: { ...stand, a: [[90, 62], [112, 60]], l: [[100, 110], [122, 88]], kb: 'r' },
    dur: 1100,
  },
  cat_cow: {
    a: { ...quad, h: [80, 74], n: [116, 78], hd: [122, 90] },
    b: { ...quad, h: [80, 78], n: [116, 72], hd: [125, 66] },
    dur: 3600,
  },
  wrist_rocks: { a: { ...quad, n: [110, 78] }, b: { ...quad, n: [126, 76], h: [88, 76] }, dur: 2400 },
  leg_swings: {
    wall: 'r',
    a: { h: [146, 66], n: [146, 30], a: [[178, 46]], l: [[146, 110], [176, 88]] },
    b: { h: [146, 66], n: [146, 30], a: [[178, 46]], l: [[146, 110], [118, 96]] },
    dur: 1600,
  },
  knee_to_wall: {
    wall: 'r',
    a: { h: [138, 74], n: [140, 38], a: [[178, 52]], l: [[166, 110], [112, 110]], kb: ['r', 'd'] },
    b: { h: [146, 80], n: [150, 44], a: [[178, 56]], l: [[166, 110], [118, 110]], kb: ['r', 'd'] },
    dur: 2400,
  },
  breathing: breathe({ ...supine, l: [[120, 108]], a: [[64, 100]] }),
  chest_stretch_wall: breathe({ h: [66, 66], n: [66, 30], a: [[22, 32]], l: [[66, 110]] }),
  childs_pose: breathe({ h: [62, 98], n: [96, 103], hd: [104, 104], a: [[134, 108]], l: [[60, 108]], kb: 'r' }),
  hip_flexor_stretch: breathe({ h: [96, 80], n: [98, 44], a: [[108, 76]], l: [[124, 110], [64, 108]], kb: ['u', 'd'] }),
  hamstring_stretch: breathe({ h: [80, 106], n: [44, 106], a: [[86, 76]], l: [[92, 62], [124, 108]], eb: 'u' }),
  couch_stretch: breathe({ h: [56, 82], n: [60, 46], a: [[70, 80]], l: [[94, 110], [22, 84]], kb: ['u', 'd'] }),
  pike_stretch: breathe({ h: [60, 104], n: [92, 84], a: [[116, 104]], l: [[106, 108]] }),
  open_books: {
    a: { h: [76, 104], n: [110, 102], a: [[134, 104], [134, 100]], l: [[88, 106]], kb: 'r' },
    b: { h: [76, 104], n: [110, 102], a: [[134, 104], [92, 92]], l: [[88, 106]], kb: 'r', eb: 'u' },
    dur: 3600,
  },
  wall_shoulder_flexion: {
    wall: 'l',
    a: { h: [34, 66], n: [32, 30], a: [[64, 40]], l: [[40, 110]] },
    b: { h: [34, 66], n: [32, 30], a: [[26, -4]], l: [[40, 110]] },
    dur: 3600,
  },
  // ======== added set: warm-up / mobility / stretch ========
  jumping_jacks: {
    a: { h: [100, 66], n: [100, 30], a: [[94, 64], [106, 64]], l: [[96, 110], [104, 110]], eb: ['l', 'r'], kb: ['l', 'r'] },
    b: { h: [100, 62], n: [100, 26], a: [[82, -6], [118, -6]], l: [[80, 104], [120, 104]], eb: ['l', 'r'], kb: ['l', 'r'] },
    dur: 1000,
  },
  // arm targets overshoot the reach on purpose so the arm stays straight through the swing
  arm_circles: { a: { ...stand, a: [[154, 61]], eb: 'u' }, b: { ...stand, a: [[111, -31]], eb: 'u' }, dur: 1600 },
  knee_drive: {
    a: { ...stand, a: [[98, 64], [102, 64]] },
    b: { ...stand, a: [[86, 58], [122, 44]], l: [[122, 88], [100, 110]], kb: 'r', eb: ['l', 'd'] },
    dur: 1400,
  },
  lunge_reach: {
    a: stand,
    b: { h: [90, 90], n: [92, 54], a: [[96, 20]], l: [[114, 110], [54, 108]], kb: ['u', 'd'] },
    dur: 3000,
  },
  inchworm: {
    a: { h: [98, 66], n: [126, 88], a: [[138, 110]], l: [[100, 110]], eb: 'r' },
    b: shift(pushTop, 21),
    dur: 3600,
  },
  torso_twist: {
    a: { h: [100, 66], n: [100, 30], a: [[134, 32], [116, 36]], l: [[92, 110], [108, 110]], eb: ['d', 'd'], kb: ['l', 'r'] },
    b: { h: [100, 66], n: [100, 30], a: [[84, 36], [66, 32]], l: [[92, 110], [108, 110]], eb: ['d', 'd'], kb: ['l', 'r'] },
    dur: 2000,
  },
  cobra_stretch: breathe({ h: [84, 106], n: [110, 80], a: [[116, 110]], l: [[40, 108]], eb: 'l' }),
  spinal_twist: breathe({ h: [76, 106], n: [40, 106], a: [[74, 108], [8, 104]], l: [[98, 104], [120, 108]], kb: 'u', eb: 'u' }),
  figure4_stretch: breathe({ h: [76, 106], n: [42, 104], a: [[72, 94]], l: [[80, 82], [98, 84]], kb: ['r', 'u'], eb: 'u' }),
  quad_stretch: breathe({ h: [100, 66], n: [101, 30], a: [[90, 63], [130, 42]], l: [[90, 64], [100, 110]], kb: 'd', eb: ['l', 'd'] }),
  // ======== push ========
  hrpu: { a: pushTop, b: { h: [86, 106], n: [122, 103], a: [[130, 98]], l: [[42, 109]], eb: 'u', kb: 'u' } },
  archer_pushup: {
    a: { h: [86, 94], n: [120, 78], a: [[118, 110], [146, 102]], l: [[45, 110]], eb: ['l', 'd'], kb: 'u' },
    b: { h: [84, 104], n: [118, 98], a: [[118, 110], [150, 108]], l: [[41, 110]], eb: ['l', 'd'], kb: 'u' },
    dur: 2800,
  },
  plank_shoulder_tap: { a: pushTop, b: { ...pushTop, a: [[114, 82], [119, 110]], eb: ['d', 'd'] }, dur: 1400 },
  knee_shoulder_tap: { a: kneeTop, b: { ...kneeTop, a: [[114, 82], [119, 110]], eb: ['d', 'd'] }, dur: 1400 },
  dive_bomber: {
    a: { h: [76, 72], n: [106, 92], a: [[138, 110]], l: [[51, 110]] },
    b: { h: [94, 100], n: [128, 82], a: [[138, 110]], l: [[51, 110]], eb: 'l', kb: 'd' },
    dur: 3000,
  },
  floor_dip: {
    a: { h: [96, 86], n: [62, 74], a: [[62, 108]], l: [[124, 110]], kb: 'u', eb: 'l' },
    b: { h: [94, 100], n: [64, 88], a: [[62, 108]], l: [[124, 110]], kb: 'u', eb: 'l' },
  },
  pike_hold: breathe({ h: [82, 72], n: [112, 92], a: [[141, 110]], l: [[60, 110]] }),
  // ======== legs ========
  prisoner_squat: {
    a: { ...stand, a: [[94, 22]], eb: 'r' },
    b: { ...squatBottom, a: [[100, 52]], eb: 'r' },
  },
  squat_calf_raise: {
    a: squatBottom,
    b: { h: [100, 60], n: [100, 24], a: [[134, 26]], l: [[100, 110]] },
    dur: 2600,
  },
  squat_jump: {
    a: { ...squatBottom, a: [[74, 84]], eb: 'r' },
    b: { h: [100, 58], n: [100, 22], a: [[104, -14]], l: [[100, 102]] },
    dur: 1400,
  },
  reverse_lunge: {
    a: stand,
    b: { h: [90, 90], n: [92, 54], a: [[94, 86]], l: [[114, 110], [54, 108]], kb: ['u', 'd'] },
  },
  reverse_lunge_knee: {
    a: { h: [90, 90], n: [92, 54], a: [[94, 86]], l: [[114, 110], [54, 108]], kb: ['u', 'd'] },
    b: { h: [112, 66], n: [113, 30], a: [[128, 50], [100, 58]], l: [[114, 110], [134, 88]], kb: 'r', eb: ['d', 'l'] },
    dur: 2600,
  },
  jump_lunge: {
    a: { h: [90, 90], n: [92, 54], a: [[110, 72], [78, 80]], l: [[114, 110], [54, 108]], kb: ['u', 'd'], eb: ['d', 'l'] },
    b: { h: [96, 62], n: [97, 26], a: [[84, 54], [112, 50]], l: [[82, 100], [110, 98]], kb: ['d', 'r'], eb: ['l', 'd'] },
    dur: 1200,
  },
  side_lunge: {
    a: { h: [100, 71], n: [100, 35], a: [[100, 57]], l: [[78, 110], [122, 110]], eb: ['l', 'r'], kb: ['l', 'r'] },
    b: { h: [84, 90], n: [88, 54], a: [[88, 76]], l: [[78, 110], [122, 110]], eb: ['l', 'r'], kb: ['l', 'r'] },
    dur: 2800,
  },
  cossack: {
    a: { h: [100, 72], n: [100, 36], a: [[100, 58]], l: [[76, 110], [124, 110]], eb: ['l', 'r'], kb: ['l', 'r'] },
    b: { h: [80, 98], n: [84, 62], a: [[86, 84]], l: [[76, 110], [122, 106]], eb: ['l', 'r'], kb: ['l', 'r'] },
    dur: 3200,
  },
  sumo_squat: {
    a: { h: [100, 72], n: [100, 36], a: [[100, 56]], l: [[80, 110], [120, 110]], eb: ['l', 'r'], kb: ['l', 'r'] },
    b: { h: [100, 92], n: [100, 56], a: [[100, 76]], l: [[80, 110], [120, 110]], eb: ['l', 'r'], kb: ['l', 'r'] },
  },
  sumo_jump: {
    a: { h: [100, 92], n: [100, 56], a: [[100, 76]], l: [[80, 110], [120, 110]], eb: ['l', 'r'], kb: ['l', 'r'] },
    b: { h: [100, 62], n: [100, 26], a: [[84, 56], [116, 56]], l: [[84, 102], [116, 102]], eb: ['l', 'r'], kb: ['l', 'r'] },
    dur: 1400,
  },
  curtsy_lunge: {
    a: { h: [100, 66], n: [100, 30], a: [[100, 50]], l: [[94, 110], [106, 110]], eb: ['l', 'r'], kb: ['l', 'r'] },
    b: { h: [100, 84], n: [100, 48], a: [[100, 68]], l: [[110, 110], [78, 108]], eb: ['l', 'r'], kb: ['r', 'd'] },
    dur: 2600,
  },
  calf_raise: { a: stand, b: { h: [100, 60], n: [100, 24], a: [[100, 58]], l: [[100, 110]] }, dur: 1800 },
  single_calf_raise: {
    a: { ...stand, a: [[124, 46]], l: [[100, 110], [86, 94]], kb: 'r', eb: 'd' },
    b: { h: [100, 60], n: [100, 24], a: [[124, 40]], l: [[100, 110], [86, 88]], kb: 'r', eb: 'd' },
    dur: 1800,
  },
  sprinter_lunge: {
    a: { h: [92, 92], n: [118, 68], a: [[124, 104], [116, 104]], l: [[118, 110], [58, 108]], kb: ['u', 'd'], eb: 'l' },
    b: { h: [116, 66], n: [118, 30], a: [[134, 48], [104, 58]], l: [[118, 110], [140, 88]], kb: 'r', eb: ['d', 'l'] },
    dur: 2000,
  },
  // ======== back ========
  superman_pull: {
    a: { h: [84, 106], n: [120, 100], a: [[154, 95]], l: [[40, 101]] },
    b: { h: [84, 106], n: [120, 100], a: [[128, 95]], l: [[40, 101]], eb: 'l' },
    dur: 2400,
  },
  cobra_hold: breathe({ h: [84, 106], n: [120, 98], a: [[88, 100]], l: [[40, 108]], eb: 'u' }),
  back_extension: {
    a: { ...proneFlat, a: [[126, 102]], eb: 'u' },
    b: { ...proneFlat, n: [120, 96], a: [[126, 92]], eb: 'u' },
    dur: 2600,
  },
  plank_row: { a: pushTop, b: { ...pushTop, a: [[106, 86], [119, 110]], eb: ['u', 'd'] }, dur: 1800 },
  knee_plank_row: { a: kneeTop, b: { ...kneeTop, a: [[106, 86], [119, 110]], eb: ['u', 'd'] }, dur: 1800 },
  // ======== core ========
  knee_plank: breathe({ h: [90, 94], n: [126, 93], a: [[144, 110]], l: [[56, 96]], eb: 'd', kb: 'd' }),
  flutter_kicks: {
    a: { h: [80, 106], n: [44, 104], a: [[78, 109]], l: [[146, 92], [146, 104]], eb: 'u' },
    b: { h: [80, 106], n: [44, 104], a: [[78, 109]], l: [[146, 104], [146, 92]], eb: 'u' },
    dur: 700,
  },
  // leg targets overshoot the reach so the legs stay straight through the arc
  leg_raise: {
    a: { h: [80, 106], n: [44, 106], a: [[80, 108]], l: [[147, 96]], eb: 'u' },
    b: { h: [80, 106], n: [44, 106], a: [[80, 108]], l: [[82, 38]], eb: 'u' },
    dur: 2800,
  },
  bent_leg_raise: {
    a: { h: [80, 106], n: [44, 106], a: [[80, 108]], l: [[110, 104]], kb: 'u', eb: 'u' },
    b: { h: [80, 106], n: [44, 106], a: [[80, 108]], l: [[102, 84]], kb: 'u', eb: 'u' },
    dur: 2400,
  },
  bicycle_crunch: {
    a: { h: [80, 106], n: [48, 96], a: [[42, 88]], l: [[92, 90], [124, 98]], kb: 'u', eb: 'r' },
    b: { h: [80, 106], n: [48, 96], a: [[42, 88]], l: [[124, 98], [92, 90]], kb: 'u', eb: 'r' },
    dur: 1400,
  },
  heel_touches: {
    a: { h: [80, 106], n: [48, 98], a: [[81, 104], [80, 95]], l: [[104, 110]], kb: 'u', eb: 'u' },
    b: { h: [80, 106], n: [48, 98], a: [[80, 95], [81, 104]], l: [[104, 110]], kb: 'u', eb: 'u' },
    dur: 1400,
  },
  russian_twist: {
    a: { h: [84, 104], n: [68, 72], a: [[94, 98]], l: [[118, 92]], kb: 'u', eb: 'd' },
    b: { h: [84, 104], n: [64, 73], a: [[100, 84]], l: [[118, 92]], kb: 'u', eb: 'd' },
    dur: 1600,
  },
  mountain_climber: {
    a: { ...pushTop, h: [86, 89], l: [[94, 104], [45, 110]], kb: 'r' },
    b: { ...pushTop, h: [86, 89], l: [[45, 110], [94, 104]], kb: 'r' },
    dur: 800,
  },
  bear_plank: breathe({ h: [76, 82], n: [112, 78], a: [[112, 110]], l: [[60, 110]], kb: 'd', eb: 'l' }),
  seated_knee_tuck: {
    a: { h: [84, 104], n: [70, 72], a: [[64, 104]], l: [[126, 100]], kb: 'u', eb: 'l' },
    b: { h: [84, 104], n: [70, 72], a: [[64, 104]], l: [[96, 96]], kb: 'u', eb: 'l' },
    dur: 1800,
  },
  // far-away targets keep the limbs straight as they sweep (they are clamped to full reach)
  v_up: {
    a: { h: [84, 106], n: [48, 106], a: [[-200, 104]], l: [[150, 106]] },
    b: { h: [84, 106], n: [61, 78], a: [[300, 10]], l: [[114, 38]] },
    dur: 2400,
  },
  alt_v_up: {
    a: { h: [84, 106], n: [48, 106], a: [[-200, 104], [-200, 104]], l: [[150, 106], [150, 106]] },
    b: { h: [84, 106], n: [60, 82], a: [[-200, 90], [440, -98]], l: [[110, 30], [150, 106]] },
    dur: 2400,
  },
  side_plank_dip: {
    a: { h: [82, 104], n: [124, 86], a: [[136, 110], [92, 100]], l: [[38, 110]], eb: 'd', kb: 'u' },
    b: { h: [80, 91], n: [124, 84], a: [[136, 110], [90, 88]], l: [[38, 110]], eb: 'd', kb: 'u' },
    dur: 2400,
  },
  reverse_crunch: {
    a: { h: [80, 106], n: [44, 106], a: [[80, 108]], l: [[102, 84]], kb: 'u', eb: 'u' },
    b: { h: [78, 98], n: [44, 106], a: [[80, 108]], l: [[86, 78]], kb: 'u', eb: 'u' },
    dur: 2200,
  },
  // ======== cardio ========
  high_knees: {
    a: { h: [100, 64], n: [101, 28], a: [[86, 56], [122, 42]], l: [[122, 86], [100, 108]], kb: 'r', eb: ['l', 'd'] },
    b: { h: [100, 64], n: [101, 28], a: [[122, 42], [86, 56]], l: [[100, 108], [122, 86]], kb: 'r', eb: ['d', 'l'] },
    dur: 700,
  },
  burpee: { a: { h: [100, 64], n: [100, 28], a: [[104, -6]], l: [[100, 108]] }, b: pushTop, dur: 2400 },
  commando: {
    a: { h: [86, 101], n: [118, 93], a: [[136, 110]], l: [[43, 110]], eb: 'd', kb: 'u' },
    b: pushTop,
    dur: 2000,
  },
  plank_jack: {
    a: pushTop,
    b: { ...pushTop, h: [85, 87], l: [[49, 110], [41, 106]] },
    dur: 1000,
  },
  skater: {
    a: { h: [80, 80], n: [84, 46], a: [[112, 60], [116, 56]], l: [[76, 110], [60, 104]], kb: ['l', 'r'], eb: 'd' },
    b: { h: [120, 80], n: [116, 46], a: [[88, 60], [84, 56]], l: [[140, 104], [124, 110]], kb: ['l', 'r'], eb: 'd' },
    dur: 1600,
  },
};

// fix-ups for poses that need a wall flag set on a breathe() result
ANIMS.wall_sit.wall = 'l';
ANIMS.single_leg_wall_sit.wall = 'l';
ANIMS.chest_stretch_wall.wall = 'l';
ANIMS.couch_stretch.wall = 'l';
ANIMS.wall_handstand.wall = 'r';
