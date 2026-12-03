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
};

// fix-ups for poses that need a wall flag set on a breathe() result
ANIMS.wall_sit.wall = 'l';
ANIMS.single_leg_wall_sit.wall = 'l';
ANIMS.chest_stretch_wall.wall = 'l';
ANIMS.couch_stretch.wall = 'l';
ANIMS.wall_handstand.wall = 'r';
