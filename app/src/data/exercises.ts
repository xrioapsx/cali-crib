// Exercise library. Every exercise uses only the floor and a wall.
// Items marked `optional` need socks on a smooth floor (user decision: allowed, but optional).

export type Pattern =
  | 'push'
  | 'back'
  | 'legs'
  | 'posterior'
  | 'core'
  | 'mobility';

export interface Exercise {
  id: string;
  name: string;
  pattern: Pattern;
  mode: 'reps' | 'hold';
  perSide?: boolean;
  cues: string[];
  mistakes: string[];
  easier?: string;
  harder?: string;
  optional?: string;
  anim: string; // key into figures
}

export const PATTERN_LABEL: Record<Pattern, string> = {
  push: 'Push',
  back: 'Upper back',
  legs: 'Legs',
  posterior: 'Posterior chain',
  core: 'Core',
  mobility: 'Mobility',
};

const SOCKS = 'Optional: needs socks on a smooth, hard floor.';

const list: Exercise[] = [
  // ---------- PUSH ----------
  {
    id: 'wall_pushup', name: 'Wall push-up', pattern: 'push', mode: 'reps', anim: 'wall_pushup',
    cues: ['Hands on the wall at shoulder height, a little wider than shoulders', 'Body straight from head to heels', 'Lower until your nose nearly touches the wall, then press away', 'Walk your feet further back as it gets easy'],
    mistakes: ['Hips sagging or sticking out', 'Elbows flaring straight out to the sides', 'Only bending the arms halfway'],
    harder: 'Knee push-up',
  },
  {
    id: 'knee_pushup', name: 'Knee push-up', pattern: 'push', mode: 'reps', anim: 'knee_pushup',
    cues: ['Knees on the floor, hips extended — straight line from knees to head', 'Hands under shoulders', 'Chest down to about a fist from the floor', 'Lock elbows at the top'],
    mistakes: ['Hips bent / bum in the air', 'Head dropping toward the floor', 'Half reps'],
    easier: 'Wall push-up', harder: 'Full push-up',
  },
  {
    id: 'pushup_negative', name: 'Push-up negative (3 s down)', pattern: 'push', mode: 'reps', anim: 'pushup',
    cues: ['Start at the top of a full push-up', 'Lower slowly for a 3-second count', 'Keep the body rigid all the way down', 'Drop knees to come back up'],
    mistakes: ['Dropping fast at the end', 'Hips touching the floor first'],
    easier: 'Knee push-up', harder: 'Full push-up',
  },
  {
    id: 'pushup', name: 'Push-up', pattern: 'push', mode: 'reps', anim: 'pushup',
    cues: ['Hands under shoulders, body rigid head to heels', 'Chest to within a fist of the floor', 'Elbows about 45° from the body', 'Full lockout with shoulder blades pushed apart at the top'],
    mistakes: ['Sagging hips or piking', 'Partial range', 'Resting on the floor between reps'],
    easier: 'Knee push-up', harder: 'Diamond push-up',
  },
  {
    id: 'scap_pushup', name: 'Scapular push-up', pattern: 'push', mode: 'reps', anim: 'scap_pushup',
    cues: ['Arms stay straight', 'Let the chest sink between the shoulder blades, then push the floor away', 'Small, controlled movement'],
    mistakes: ['Bending the elbows', 'Shrugging toward the ears'],
  },
  {
    id: 'pike_pushup', name: 'Pike push-up', pattern: 'push', mode: 'reps', anim: 'pike_pushup',
    cues: ['Hips high, body in an upside-down V', 'Lower the top of your head toward a point in front of your hands', 'Elbows track back, not out', 'Press back to straight arms'],
    mistakes: ['Hips dropping into a push-up', 'Elbows flaring wide'],
    easier: 'Push-up', harder: 'Wall handstand hold',
  },
  {
    id: 'diamond_pushup', name: 'Diamond push-up', pattern: 'push', mode: 'reps', anim: 'pushup',
    cues: ['Thumbs and index fingers form a diamond under your chest', 'Elbows stay close to the body', 'Same rigid body line as a push-up'],
    mistakes: ['Elbows flaring', 'Shortening the range'],
    easier: 'Push-up',
  },
  {
    id: 'wall_handstand', name: 'Wall handstand hold (chest to wall)', pattern: 'push', mode: 'hold', anim: 'wall_handstand',
    optional: 'Optional. Pass the wall shoulder-flexion check first.',
    cues: ['Walk feet up the wall while hands walk in', 'Push tall through the shoulders', 'Squeeze glutes, ribs down', 'Walk down with control'],
    mistakes: ['Banana back', 'Bent elbows', 'Holding the breath'],
    easier: 'Pike push-up',
  },

  // ---------- UPPER BACK (floor substitutes for pulling) ----------
  {
    id: 'wall_scap_squeeze', name: 'Wall scapular squeeze (5 s hold)', pattern: 'back', mode: 'reps', anim: 'wall_scap_squeeze',
    cues: ['Stand with your back to the wall, elbows bent at 90°', 'Press elbows and shoulder blades back toward the wall', 'Hold 5 seconds each rep'],
    mistakes: ['Arching the lower back off the wall', 'Shrugging the shoulders'],
  },
  {
    id: 'prone_w', name: 'Prone W raise', pattern: 'back', mode: 'reps', anim: 'prone_w',
    cues: ['Lie face down, elbows bent, arms in a W', 'Thumbs up, lift arms off the floor', 'Squeeze shoulder blades down and together', 'Hold 2 s at the top'],
    mistakes: ['Cranking up the lower back', 'Lifting the head high'],
    harder: 'Prone T raise',
  },
  {
    id: 'prone_t', name: 'Prone T raise', pattern: 'back', mode: 'reps', anim: 'prone_t',
    cues: ['Face down, arms straight out to the sides', 'Thumbs up, lift arms', 'Squeeze shoulder blades together, hold 2 s'],
    mistakes: ['Swinging', 'Lifting the chest by arching the lower back'],
    easier: 'Prone W raise', harder: 'Prone Y raise',
  },
  {
    id: 'prone_y', name: 'Prone Y raise', pattern: 'back', mode: 'reps', anim: 'prone_y',
    cues: ['Face down, arms overhead in a Y', 'Thumbs up, lift arms', 'Think "shoulder blades into back pockets"', 'Hold 2 s at the top'],
    mistakes: ['Shrugging', 'Lifting with the lower back'],
    easier: 'Prone T raise',
  },
  {
    id: 'ytw_cluster', name: 'Y-T-W cluster', pattern: 'back', mode: 'reps', anim: 'prone_y',
    cues: ['5 Y raises, then 5 T raises, then 5 W raises without resting = 1 cluster', 'Thumbs up throughout', 'Hold each rep at the top'],
    mistakes: ['Rushing the holds', 'Arching the lower back'],
  },
  {
    id: 'reverse_snow_angel', name: 'Reverse snow angel', pattern: 'back', mode: 'reps', anim: 'reverse_snow_angel',
    cues: ['Face down, arms by your hips, hovering', 'Sweep arms wide to overhead, then back', 'Keep hands off the floor the whole time'],
    mistakes: ['Letting the arms touch down', 'Arching the lower back'],
  },
  {
    id: 'swimmers', name: 'Prone swimmers', pattern: 'back', mode: 'hold', anim: 'swimmers',
    cues: ['Face down, chest and legs slightly lifted', 'Alternate opposite arm and leg in small flutters', 'Breathe steadily'],
    mistakes: ['Big jerky movements', 'Holding your breath'],
  },
  {
    id: 'back_widow', name: 'Back widow', pattern: 'back', mode: 'reps', anim: 'back_widow',
    cues: ['Lie on your back, knees bent, elbows bent at your sides', 'Drive elbows into the floor to lift your upper back', 'Squeeze shoulder blades together at the top (2–3 s)'],
    mistakes: ['Pushing with the hands', 'Lifting the hips instead'],
  },
  {
    id: 'arch_rock', name: 'Arch rock', pattern: 'back', mode: 'reps', anim: 'arch_rock',
    cues: ['Hold a superman arch: arms overhead, chest and thighs off the floor', 'Rock forward and back as one rigid shape'],
    mistakes: ['Losing the shape between rocks', 'Bending the knees'],
    easier: 'Arch (superman) hold',
  },
  {
    id: 'long_lever_y_hold', name: 'Long-lever Y hold', pattern: 'back', mode: 'hold', anim: 'arch_hold',
    cues: ['Face down, arms in a long Y overhead', 'Lift arms and chest slightly, hold', 'Shoulder blades down, neck long'],
    mistakes: ['Shrugging', 'Looking up'],
  },
  {
    id: 'sock_floor_pull', name: 'Sock floor pull', pattern: 'back', mode: 'reps', anim: 'sock_floor_pull', optional: SOCKS,
    cues: ['Lie face down, socks on, arms overhead', 'Press hands/forearms into the floor and pull your body forward', 'Slide back and repeat'],
    mistakes: ['Lifting the head', 'Using the feet to push'],
  },
  {
    id: 'wall_slide', name: 'Wall slide', pattern: 'back', mode: 'reps', anim: 'wall_slide',
    cues: ['Back and arms against the wall in a W', 'Slide arms up to a Y while keeping contact', 'Ribs down'],
    mistakes: ['Lower back arching off the wall'],
  },

  // ---------- LEGS ----------
  {
    id: 'wall_assisted_squat', name: 'Wall-assisted squat', pattern: 'legs', mode: 'reps', anim: 'wall_assisted_squat',
    cues: ['Face the wall, fingertips lightly touching it for balance', 'Sit back and down to at least parallel', 'Heels flat, knees over toes', 'Stand fully tall'],
    mistakes: ['Pulling on the wall', 'Knees caving in', 'Heels lifting'],
    harder: 'Bodyweight squat',
  },
  {
    id: 'wall_sit', name: 'Wall sit', pattern: 'legs', mode: 'hold', anim: 'wall_sit',
    cues: ['Back flat on the wall, thighs parallel to the floor', 'Knees above ankles', 'Hands off your thighs'],
    mistakes: ['Sitting too high', 'Pushing on the knees with the hands'],
  },
  {
    id: 'squat', name: 'Bodyweight squat', pattern: 'legs', mode: 'reps', anim: 'squat',
    cues: ['Feet shoulder-width, toes slightly out', 'Hip crease to at least parallel', 'Heels down, knees track over toes', 'Stand fully tall each rep'],
    mistakes: ['Shallow reps', 'Knees caving in', 'Heels lifting'],
    easier: 'Wall-assisted squat', harder: 'Split squat',
  },
  {
    id: 'tempo_squat', name: 'Squat with 3 s lowering', pattern: 'legs', mode: 'reps', anim: 'squat',
    cues: ['Lower for a slow 3-count', 'Reach full depth, then stand at normal speed'],
    mistakes: ['Speeding up near the bottom'],
  },
  {
    id: 'split_squat_wall', name: 'Split squat (hand on wall)', pattern: 'legs', mode: 'reps', perSide: true, anim: 'split_squat',
    cues: ['Long stance, back heel up', 'Lower straight down until the back knee nearly touches', 'Front heel stays down', 'Light hand on the wall for balance'],
    mistakes: ['Leaning far forward', 'Front knee caving in'],
    harder: 'Split squat (no support)',
  },
  {
    id: 'split_squat', name: 'Split squat', pattern: 'legs', mode: 'reps', perSide: true, anim: 'split_squat',
    cues: ['Long stance, back heel up', 'Lower until the back knee nearly touches the floor', 'Torso tall, front heel down'],
    mistakes: ['Short stance', 'Bouncing the knee off the floor'],
    easier: 'Split squat (hand on wall)',
  },
  {
    id: 'tempo_split_squat', name: 'Split squat with 3 s lowering', pattern: 'legs', mode: 'reps', perSide: true, anim: 'split_squat',
    cues: ['3-count down, normal speed up', 'Back knee nearly touches each rep'],
    mistakes: ['Rushing the lowering'],
  },
  {
    id: 'wall_pistol_partial', name: 'Wall-assisted partial pistol', pattern: 'legs', mode: 'reps', perSide: true, anim: 'wall_pistol_partial',
    cues: ['Face the wall, fingertips only for balance', 'Stand on one leg, other leg forward', 'Squat to a depth you control (aim: parallel)', 'Working heel stays flat'],
    mistakes: ['Pulling on the wall', 'Knee caving in', 'Free foot touching down'],
    harder: 'Wall-assisted full pistol',
  },
  {
    id: 'wall_pistol_full', name: 'Wall-assisted full pistol', pattern: 'legs', mode: 'reps', perSide: true, anim: 'wall_pistol',
    cues: ['Fingertips on the wall, no pulling', 'Lower all the way down, free leg forward and off the floor', 'Heel flat, stand up tall'],
    mistakes: ['Collapsing at the bottom', 'Heel lifting'],
    easier: 'Wall-assisted partial pistol', harder: 'Pistol squat',
  },
  {
    id: 'pistol', name: 'Pistol squat (negatives → full)', pattern: 'legs', mode: 'reps', perSide: true, anim: 'pistol',
    cues: ['Arms forward for balance', 'Lower slowly on one leg to full depth', 'If you cannot stand up yet, put the other foot down and stand (negative)'],
    mistakes: ['Losing balance backwards', 'Heel lifting'],
    easier: 'Wall-assisted full pistol',
  },
  {
    id: 'shrimp_beginner', name: 'Beginner shrimp squat', pattern: 'legs', mode: 'reps', perSide: true, anim: 'shrimp',
    cues: ['Stand on one leg, bend the other knee behind you', 'Lower until the back knee touches the floor — toes of the back foot may touch too', 'Arms forward for balance'],
    mistakes: ['Slamming the knee down', 'Leaning way forward'],
    harder: 'Intermediate shrimp squat',
  },
  {
    id: 'shrimp_intermediate', name: 'Intermediate shrimp squat', pattern: 'legs', mode: 'reps', perSide: true, anim: 'shrimp',
    cues: ['Same as beginner, but only the back knee touches — back foot stays up'],
    mistakes: ['Back toes touching down'],
    easier: 'Beginner shrimp squat',
  },
  {
    id: 'single_leg_wall_sit', name: 'Single-leg wall sit', pattern: 'legs', mode: 'hold', perSide: true, anim: 'single_leg_wall_sit',
    cues: ['Wall sit with thighs parallel', 'Extend one leg straight out and hold'],
    mistakes: ['Hips sliding up the wall'],
  },

  // ---------- POSTERIOR CHAIN ----------
  {
    id: 'glute_bridge', name: 'Glute bridge (2 s hold)', pattern: 'posterior', mode: 'reps', anim: 'glute_bridge',
    cues: ['On your back, knees bent, feet flat', 'Drive through heels to lift hips', 'Shoulders, hips and knees in a line; hold 2 s'],
    mistakes: ['Arching the lower back instead of using glutes', 'Pushing through the toes'],
    harder: 'Single-leg glute bridge',
  },
  {
    id: 'bridge_march', name: 'Bridge march', pattern: 'posterior', mode: 'reps', perSide: true, anim: 'bridge_march',
    cues: ['Hold the top of a bridge', 'Lift one knee toward you, then the other', 'Hips stay level'],
    mistakes: ['Hips dropping or twisting'],
  },
  {
    id: 'arch_raise', name: 'Prone leg raise (arch raise)', pattern: 'posterior', mode: 'reps', anim: 'arch_raise',
    cues: ['Lie face down, forehead on hands', 'Squeeze glutes and lift both legs slightly', 'Lower with control'],
    mistakes: ['Bending the knees', 'Lifting too high and pinching the lower back'],
    harder: 'Arch (superman) hold',
  },
  {
    id: 'single_leg_bridge', name: 'Single-leg glute bridge', pattern: 'posterior', mode: 'reps', perSide: true, anim: 'single_leg_bridge',
    cues: ['One foot flat, other leg straight', 'Lift hips until body is in a line', 'Hips level, pause at the top'],
    mistakes: ['Hip on the free-leg side dropping'],
    easier: 'Glute bridge', harder: 'Long-lever single-leg bridge',
  },
  {
    id: 'arch_hold', name: 'Arch (superman) hold', pattern: 'posterior', mode: 'hold', anim: 'arch_hold',
    cues: ['Face down, arms overhead', 'Lift arms, chest and thighs slightly off the floor', 'Squeeze glutes, neck long, eyes on the floor'],
    mistakes: ['Looking up and cranking the neck', 'Bending the knees'],
  },
  {
    id: 'hamstring_walkout', name: 'Hamstring walkout', pattern: 'posterior', mode: 'reps', anim: 'hamstring_walkout',
    cues: ['From the top of a bridge, walk heels out in small steps', 'Go as far as you can keep the hips up', 'Walk back in'],
    mistakes: ['Hips dropping to the floor'],
  },
  {
    id: 'single_leg_rdl_wall', name: 'Single-leg RDL (hand on wall)', pattern: 'posterior', mode: 'reps', perSide: true, anim: 'single_leg_rdl_wall',
    cues: ['Stand on one leg, soft knee', 'Hinge at the hip, free leg reaching back', 'Flat back; stand by squeezing the glute', 'One hand on the wall for balance'],
    mistakes: ['Rounding the back', 'Hips rotating open'],
    harder: 'Single-leg RDL',
  },
  {
    id: 'single_leg_rdl', name: 'Single-leg RDL', pattern: 'posterior', mode: 'reps', perSide: true, anim: 'single_leg_rdl',
    cues: ['No support: hinge with a flat back until torso is near horizontal', 'Hips square to the floor', 'Stand by driving the hip forward'],
    mistakes: ['Rounding the back', 'Twisting the hips'],
    easier: 'Single-leg RDL (hand on wall)',
  },
  {
    id: 'long_lever_sl_bridge', name: 'Long-lever single-leg bridge', pattern: 'posterior', mode: 'reps', perSide: true, anim: 'long_lever_sl_bridge',
    cues: ['Single-leg bridge with the working foot further away', 'Lift hips until the body is straight', 'Feel it in hamstrings and glutes'],
    mistakes: ['Hamstring cramping — bring the foot in a little', 'Hips dropping on the free-leg side'],
    easier: 'Single-leg glute bridge',
  },
  {
    id: 'sock_leg_curl', name: 'Sliding leg curl (socks)', pattern: 'posterior', mode: 'reps', anim: 'sock_leg_curl', optional: SOCKS,
    cues: ['Bridge up with socks on a smooth floor', 'Slide heels out until legs are nearly straight, hips up', 'Curl heels back in'],
    mistakes: ['Hips dropping during the slide'],
  },
  {
    id: 'sock_sl_curl_ecc', name: 'Single-leg sliding curl, slide-out only', pattern: 'posterior', mode: 'reps', perSide: true, anim: 'sock_leg_curl', optional: SOCKS,
    cues: ['Bridge on one leg with sock on a smooth floor', 'Slowly slide the heel out (3–5 s)', 'Lower hips, reset with both feet'],
    mistakes: ['Fast slide-out'],
  },

  // ---------- CORE ----------
  {
    id: 'dead_bug', name: 'Dead bug', pattern: 'core', mode: 'reps', perSide: true, anim: 'dead_bug',
    cues: ['On your back, arms up, knees over hips', 'Press lower back into the floor', 'Slowly extend opposite arm and leg, return, switch'],
    mistakes: ['Lower back lifting off the floor', 'Moving fast'],
  },
  {
    id: 'plank', name: 'Forearm plank', pattern: 'core', mode: 'hold', anim: 'plank',
    cues: ['Elbows under shoulders, body straight head to heels', 'Squeeze glutes, ribs down', 'Breathe normally', 'Beginner: drop to knees if needed'],
    mistakes: ['Hips sagging', 'Hips piked high', 'Holding the breath'],
    easier: 'Knee plank',
  },
  {
    id: 'knee_side_plank', name: 'Knee side plank', pattern: 'core', mode: 'hold', perSide: true, anim: 'knee_side_plank',
    cues: ['Elbow under shoulder, knees bent behind you', 'Lift hips so knees, hips and shoulders line up'],
    mistakes: ['Hips sagging', 'Rolling forward'],
    harder: 'Side plank',
  },
  {
    id: 'side_plank', name: 'Side plank', pattern: 'core', mode: 'hold', perSide: true, anim: 'side_plank',
    cues: ['Feet stacked, elbow under shoulder', 'Hips lifted in line with shoulders and ankles'],
    mistakes: ['Hips sagging', 'Shoulder shrugging'],
    easier: 'Knee side plank',
  },
  {
    id: 'side_plank_leg_lift', name: 'Side plank with top-leg lift', pattern: 'core', mode: 'hold', perSide: true, anim: 'side_plank_leg_lift',
    cues: ['Hold a side plank and lift the top leg', 'Keep the hips high'],
    mistakes: ['Hips dropping when the leg lifts'],
    easier: 'Side plank',
  },
  {
    id: 'tuck_hollow', name: 'Tuck hollow hold', pattern: 'core', mode: 'hold', anim: 'tuck_hollow',
    cues: ['On your back, knees tucked toward chest', 'Lift shoulder blades off the floor', 'Lower back pressed flat'],
    mistakes: ['Lower back lifting', 'Neck strain — look at your knees'],
    harder: 'One-leg hollow hold',
  },
  {
    id: 'one_leg_hollow', name: 'One-leg hollow hold', pattern: 'core', mode: 'hold', anim: 'one_leg_hollow',
    cues: ['Tuck hollow, then extend one leg long and low', 'Lower back stays pinned'],
    mistakes: ['Back arching as the leg extends'],
    easier: 'Tuck hollow hold', harder: 'Hollow hold',
  },
  {
    id: 'hollow', name: 'Hollow hold', pattern: 'core', mode: 'hold', anim: 'hollow',
    cues: ['Arms overhead, legs long, both just off the floor', 'Lower back pinned, shoulder blades off', 'Bend knees slightly if the back lifts'],
    mistakes: ['Lower back arching', 'Holding the breath'],
    easier: 'One-leg hollow hold', harder: 'Hollow rocks',
  },
  {
    id: 'hollow_rock', name: 'Hollow rock', pattern: 'core', mode: 'reps', anim: 'hollow_rock',
    cues: ['Hold the hollow shape and rock head-to-toe', 'The shape must not change'],
    mistakes: ['Bending at the hips to create the rock'],
    easier: 'Hollow hold',
  },
  {
    id: 'bird_dog', name: 'Bird dog', pattern: 'core', mode: 'reps', perSide: true, anim: 'bird_dog',
    cues: ['On hands and knees', 'Reach opposite arm and leg long', 'Hips stay level, pause 2 s'],
    mistakes: ['Twisting the hips', 'Arching the back'],
  },

  // ---------- MOBILITY / WARM-UP / COOL-DOWN ----------
  { id: 'march', name: 'March in place', pattern: 'mobility', mode: 'hold', anim: 'march', cues: ['Lift knees, swing arms, breathe'], mistakes: [] },
  { id: 'cat_cow', name: 'Cat-cow', pattern: 'mobility', mode: 'reps', anim: 'cat_cow', cues: ['On hands and knees', 'Round the back up, then let the chest sink and look forward', 'Move slowly with the breath'], mistakes: ['Moving only the neck'] },
  { id: 'wrist_rocks', name: 'Wrist rocks', pattern: 'mobility', mode: 'reps', anim: 'wrist_rocks', cues: ['On hands and knees, fingers forward: rock gently forward and back', 'Then turn fingers back toward knees and repeat'], mistakes: ['Forcing into pain'] },
  { id: 'leg_swings', name: 'Leg swings (hand on wall)', pattern: 'mobility', mode: 'reps', perSide: true, anim: 'leg_swings', cues: ['Hand on the wall, swing one leg forward and back', 'Relaxed, growing range'], mistakes: ['Arching the back to swing higher'] },
  { id: 'ankle_rocks', name: 'Knee-to-wall ankle rocks', pattern: 'mobility', mode: 'reps', perSide: true, anim: 'knee_to_wall', cues: ['Face the wall in a short lunge', 'Drive the front knee toward the wall, heel stays down'], mistakes: ['Heel lifting'] },
  { id: 'squat_sky_reach', name: 'Squat sky reach', pattern: 'mobility', mode: 'reps', anim: 'squat_sky_reach', cues: ['Sit into a deep squat', 'Stand and reach both arms to the sky'], mistakes: [] },
  { id: 'deep_squat_hold', name: 'Deep squat hold', pattern: 'mobility', mode: 'hold', anim: 'deep_squat_hold', cues: ['Sit as deep as you can, heels down', 'Hands on the wall in front if needed', 'Chest up, relax'], mistakes: ['Heels lifting'] },
  { id: 'breathing', name: 'Slow breathing', pattern: 'mobility', mode: 'hold', anim: 'breathing', cues: ['Lie on your back', 'Breathe in through the nose for 4, out for 6'], mistakes: [] },
  { id: 'chest_stretch_wall', name: 'Wall chest stretch', pattern: 'mobility', mode: 'hold', perSide: true, anim: 'chest_stretch_wall', cues: ['Palm on the wall behind you at shoulder height', 'Turn gently away until you feel the chest stretch'], mistakes: ['Forcing the shoulder'] },
  { id: 'childs_pose', name: "Child's pose", pattern: 'mobility', mode: 'hold', anim: 'childs_pose', cues: ['Sit back on your heels, arms reaching forward', 'Breathe into your back'], mistakes: [] },
  { id: 'hip_flexor_stretch', name: 'Half-kneeling hip-flexor stretch', pattern: 'mobility', mode: 'hold', perSide: true, anim: 'hip_flexor_stretch', cues: ['One knee down, other foot forward', 'Squeeze the back-leg glute and shift forward slightly'], mistakes: ['Arching the lower back'] },
  { id: 'hamstring_stretch', name: 'Lying hamstring stretch', pattern: 'mobility', mode: 'hold', perSide: true, anim: 'hamstring_stretch', cues: ['On your back, lift one straight leg', 'Hold behind the thigh, relax'], mistakes: ['Bending the knee a lot'] },
  { id: 'couch_stretch', name: 'Couch stretch (against wall)', pattern: 'mobility', mode: 'hold', perSide: true, anim: 'couch_stretch', cues: ['Back knee near the wall, shin up the wall', 'Front foot forward, torso upright', 'Squeeze the back glute'], mistakes: ['Arching the lower back'] },
  { id: 'pike_stretch', name: 'Seated pike stretch', pattern: 'mobility', mode: 'hold', anim: 'pike_stretch', cues: ['Sit with legs straight', 'Fold forward from the hips, long back'], mistakes: ['Rounding hard from the upper back'] },
  { id: 'open_books', name: 'Open books', pattern: 'mobility', mode: 'reps', perSide: true, anim: 'open_books', cues: ['Lie on your side, knees bent', 'Open the top arm across to the other side, follow it with your eyes'], mistakes: ['Knees separating'] },
  { id: 'wall_shoulder_flexion', name: 'Wall shoulder flexion', pattern: 'mobility', mode: 'hold', anim: 'wall_shoulder_flexion', cues: ['Back flat against the wall', 'Raise straight arms overhead toward the wall', 'Lower back stays flat'], mistakes: ['Arching the back to reach'] },
  { id: 'knee_to_wall_hold', name: 'Knee-to-wall ankle hold', pattern: 'mobility', mode: 'hold', perSide: true, anim: 'knee_to_wall', cues: ['Short lunge facing the wall', 'Knee forward to the wall, heel down, hold'], mistakes: ['Heel lifting'] },
];

export const EXERCISES: Record<string, Exercise> = Object.fromEntries(list.map((e) => [e.id, e]));
export const EXERCISE_LIST = list;

export function ex(id: string): Exercise {
  const e = EXERCISES[id];
  if (!e) throw new Error(`Unknown exercise ${id}`);
  return e;
}
