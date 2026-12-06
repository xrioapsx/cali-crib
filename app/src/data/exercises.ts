// Exercise library for the military calisthenics program (reports/Military calisthenics program.md).
// Moves come from Gritty Soldier, Rowan Row and Fitness BeeZee no-equipment workouts.
// Everything is done in timed intervals: `mode` says whether you count reps or hold a position.
// `perSide` moves switch sides halfway through the interval (the timer beeps).

export type Pattern = 'push' | 'legs' | 'back' | 'core' | 'cardio' | 'mobility';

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
  anim: string; // key into figure/poses.ts
}

export const PATTERN_LABEL: Record<Pattern, string> = {
  push: 'Chest & arms',
  legs: 'Legs',
  back: 'Back',
  core: 'Core',
  cardio: 'Cardio',
  mobility: 'Warm-up & stretch',
};

const PUSH_MISTAKES = ['Hips sagging or piking up', 'Half reps — chest stays high', 'Elbows flared straight out to the sides'];
const PLANK_MISTAKES = ['Hips sagging toward the floor', 'Bum high in the air', 'Holding your breath'];
const LUNGE_MISTAKES = ['Front knee collapsing inward', 'Front heel lifting', 'Leaning far forward'];
const PRONE_MISTAKES = ['Cranking the neck up — keep eyes on the floor', 'Rushing: these work through slow squeezes'];
const LYING_CORE_MISTAKES = ['Lower back arching off the floor', 'Pulling on the neck', 'Holding your breath'];

const list: Exercise[] = [
  // ---------- WARM-UP / MOBILITY / STRETCH ----------
  { id: 'march_arms', name: 'March in place + arm circles', pattern: 'mobility', mode: 'reps', anim: 'march', cues: ['Lift knees to a comfortable height', 'Circle the arms forward, then backward', 'Breathe easy — this is just getting warm'], mistakes: [] },
  { id: 'jumping_jacks', name: 'Jumping jacks', pattern: 'cardio', mode: 'reps', anim: 'jumping_jacks', cues: ['Land softly on the balls of your feet', 'Arms all the way overhead', 'Steady rhythm you can keep going'], mistakes: ['Landing flat and heavy', 'Half arm swings'], easier: 'Step jacks (one foot out at a time)' },
  { id: 'knee_drives', name: 'Standing knee drives', pattern: 'mobility', mode: 'reps', anim: 'knee_drive', cues: ['Drive one knee up to hip height', 'Opposite arm swings forward', 'Alternate sides, stand tall'], mistakes: ['Leaning back as the knee comes up'] },
  { id: 'squat_reach', name: 'Squat to overhead reach', pattern: 'mobility', mode: 'reps', anim: 'squat_sky_reach', cues: ['Sit down into a comfortable squat', 'Stand and reach both arms high', 'Smooth and controlled'], mistakes: ['Heels lifting at the bottom'] },
  { id: 'lunge_reach', name: 'Reverse lunge + overhead reach', pattern: 'mobility', mode: 'reps', anim: 'lunge_reach', cues: ['Step back into a lunge', 'Reach both arms overhead at the bottom', 'Alternate legs'], mistakes: ['Front knee caving in'] },
  { id: 'inchworm', name: 'Inchworm to plank', pattern: 'mobility', mode: 'reps', anim: 'inchworm', cues: ['Fold forward, hands to the floor (bend knees if needed)', 'Walk hands out to a high plank', 'Walk back and stand up'], mistakes: ['Hips sagging in the plank'] },
  { id: 'arm_circles', name: 'Arm circles & swings', pattern: 'mobility', mode: 'reps', anim: 'arm_circles', cues: ['Big slow circles forward, then back', 'Add cross-body swings', 'Shoulders relaxed down'], mistakes: [] },
  { id: 'torso_twists', name: 'Standing torso twists', pattern: 'mobility', mode: 'reps', anim: 'torso_twist', cues: ['Feet planted, arms loose', 'Rotate from the ribs side to side', 'Let the back heel pivot'], mistakes: ['Twisting through the knees'] },
  { id: 'cat_cow', name: 'Cat-cow', pattern: 'mobility', mode: 'reps', anim: 'cat_cow', cues: ['On hands and knees', 'Round the back up, then let it sag gently', 'Move with your breath'], mistakes: [] },
  { id: 'leg_swings', name: 'Leg swings', pattern: 'mobility', mode: 'reps', perSide: true, anim: 'leg_swings', cues: ['Hand on a wall for balance', 'Swing one leg forward and back, growing the range', 'Switch legs halfway'], mistakes: ['Arching the lower back on the back swing'] },
  { id: 'deep_squat_hold', name: 'Deep squat hold', pattern: 'mobility', mode: 'hold', anim: 'deep_squat_hold', cues: ['Sit as low as you can with heels down', 'Elbows gently push knees out', 'Breathe slowly'], mistakes: [] },
  { id: 'childs_pose', name: "Child's pose", pattern: 'mobility', mode: 'hold', anim: 'childs_pose', cues: ['Knees wide, sit back on your heels', 'Arms long in front, forehead down', 'Slow breaths into your back'], mistakes: [] },
  { id: 'cobra_stretch', name: 'Cobra stretch', pattern: 'mobility', mode: 'hold', anim: 'cobra_stretch', cues: ['Lie face down, hands under shoulders', 'Press the chest up, hips stay down', 'Only as high as feels comfortable'], mistakes: ['Shrugging shoulders to ears'] },
  { id: 'spinal_twist', name: 'Lying spinal twist', pattern: 'mobility', mode: 'hold', perSide: true, anim: 'spinal_twist', cues: ['On your back, cross one knee over the body', 'Opposite arm out, shoulder stays down', 'Switch sides halfway'], mistakes: [] },
  { id: 'figure4', name: 'Figure-4 glute stretch', pattern: 'mobility', mode: 'hold', perSide: true, anim: 'figure4_stretch', cues: ['On your back, ankle over the opposite knee', 'Pull the thigh toward your chest', 'Switch sides halfway'], mistakes: [] },
  { id: 'quad_stretch', name: 'Lying quad stretch', pattern: 'mobility', mode: 'hold', perSide: true, anim: 'quad_stretch', cues: ['Lie on your side, hold the top foot behind you', 'Knees together, push the hip forward', 'Switch sides halfway'], mistakes: ['Arching the lower back'] },
  { id: 'hamstring_stretch', name: 'Seated hamstring stretch', pattern: 'mobility', mode: 'hold', anim: 'hamstring_stretch', cues: ['Legs long, sit tall', 'Hinge forward from the hips', 'Gentle — no bouncing'], mistakes: ['Rounding hard through the upper back'] },
  { id: 'breathing', name: 'Slow breathing', pattern: 'mobility', mode: 'hold', anim: 'breathing', cues: ['Lie or sit comfortably', 'In through the nose for 4, out for 6', 'Let the heart rate come down'], mistakes: [] },

  // ---------- PUSH ----------
  { id: 'knee_pushup', name: 'Knee push-up', pattern: 'push', mode: 'reps', anim: 'knee_pushup', cues: ['Knees down, straight line from knees to head', 'Hands under shoulders', 'Chest to a fist from the floor, lock out at the top'], mistakes: PUSH_MISTAKES, harder: 'Push-up' },
  { id: 'pushup', name: 'Push-up', pattern: 'push', mode: 'reps', anim: 'pushup', cues: ['Hands under shoulders, body rigid', 'Elbows about 45° from the body', 'Chest to a fist from the floor, full lockout'], mistakes: PUSH_MISTAKES, easier: 'Knee push-up', harder: 'Hand-release push-up' },
  { id: 'hrpu', name: 'Hand-release push-up', pattern: 'push', mode: 'reps', anim: 'hrpu', cues: ['Lower all the way: chest, hips and thighs touch the floor', 'Lift both hands off the floor (or sweep them out to a T)', 'Hands back, press up as one rigid plank'], mistakes: ['Hips rising before the chest', 'Not fully releasing the hands', 'Worming up in sections'], easier: 'Push-up', harder: 'Tempo push-up' },
  { id: 'tempo_pushup', name: 'Tempo push-up (3 s down)', pattern: 'push', mode: 'reps', anim: 'pushup', cues: ['Lower for a slow 3-count', 'Brief pause near the floor', 'Press up strong'], mistakes: PUSH_MISTAKES, easier: 'Push-up' },
  { id: 'knee_close_pushup', name: 'Knee close-grip push-up', pattern: 'push', mode: 'reps', anim: 'knee_pushup', cues: ['Hands just inside shoulder width', 'Elbows brush your ribs', 'From the knees'], mistakes: PUSH_MISTAKES, harder: 'Close-grip push-up' },
  { id: 'close_pushup', name: 'Close-grip push-up', pattern: 'push', mode: 'reps', anim: 'pushup', cues: ['Hands just inside shoulder width', 'Elbows stay tight to the body', 'Works the triceps'], mistakes: PUSH_MISTAKES, easier: 'Knee close-grip push-up', harder: 'Diamond push-up' },
  { id: 'diamond_pushup', name: 'Diamond push-up', pattern: 'push', mode: 'reps', anim: 'pushup', cues: ['Thumbs and index fingers make a diamond under the chest', 'Elbows track back, not out', 'Chest to your hands'], mistakes: PUSH_MISTAKES, easier: 'Close-grip push-up' },
  { id: 'knee_wide_pushup', name: 'Knee wide push-up', pattern: 'push', mode: 'reps', anim: 'knee_pushup', cues: ['Hands wider than shoulders', 'From the knees', 'Chest between the hands'], mistakes: PUSH_MISTAKES, harder: 'Wide push-up' },
  { id: 'wide_pushup', name: 'Wide push-up', pattern: 'push', mode: 'reps', anim: 'pushup', cues: ['Hands a hand-width wider than shoulders', 'Chest between the hands', 'Full lockout'], mistakes: PUSH_MISTAKES, easier: 'Knee wide push-up', harder: 'Archer push-up' },
  { id: 'staggered_pushup', name: 'Staggered push-up', pattern: 'push', mode: 'reps', anim: 'pushup', cues: ['One hand forward, one hand back', 'Switch hand positions halfway', 'Body stays rigid'], mistakes: PUSH_MISTAKES, perSide: true, harder: 'Archer push-up' },
  { id: 'knee_staggered_pushup', name: 'Knee staggered push-up', pattern: 'push', mode: 'reps', anim: 'knee_pushup', cues: ['One hand forward, one back, knees down', 'Switch hands halfway'], mistakes: PUSH_MISTAKES, perSide: true, harder: 'Staggered push-up' },
  { id: 'archer_pushup', name: 'Archer push-up', pattern: 'push', mode: 'reps', anim: 'archer_pushup', cues: ['Hands very wide', 'Lower toward one hand while the other arm stays straight', 'Alternate sides'], mistakes: ['Bending both arms equally', 'Hips twisting'], easier: 'Wide push-up' },
  { id: 'knee_shoulder_taps', name: 'Knee plank shoulder taps', pattern: 'push', mode: 'reps', anim: 'knee_shoulder_tap', cues: ['High plank from the knees', 'Tap the opposite shoulder, alternate', 'Hips stay still'], mistakes: ['Rocking side to side'], harder: 'Plank shoulder taps' },
  { id: 'shoulder_taps', name: 'Plank shoulder taps', pattern: 'core', mode: 'reps', anim: 'plank_shoulder_tap', cues: ['High plank, feet a little wider than hips', 'Tap the opposite shoulder, alternate', 'Keep hips square to the floor'], mistakes: ['Rocking side to side', 'Hips high'], easier: 'Knee plank shoulder taps', harder: 'Push-up + shoulder tap' },
  { id: 'pushup_tap', name: 'Push-up + shoulder tap', pattern: 'push', mode: 'reps', anim: 'plank_shoulder_tap', cues: ['One push-up, then tap left and right shoulder', 'Repeat', 'Hips stay level on the taps'], mistakes: PUSH_MISTAKES, easier: 'Plank shoulder taps' },
  { id: 'pike_hold', name: 'Pike hold', pattern: 'push', mode: 'hold', anim: 'pike_hold', cues: ['Hips high, body an upside-down V', 'Push the floor away, head between the arms', 'Weight into the hands'], mistakes: ['Rounding the back hard'], harder: 'Pike push-up' },
  { id: 'pike_pushup', name: 'Pike push-up', pattern: 'push', mode: 'reps', anim: 'pike_pushup', cues: ['Hips high, hands shoulder-width', 'Lower the top of your head toward the floor in front of the hands', 'Press back up'], mistakes: ['Elbows flaring wide', 'Hips dropping as you lower'], easier: 'Pike hold', harder: 'Dive bomber' },
  { id: 'dive_bomber', name: 'Dive bomber', pattern: 'push', mode: 'reps', anim: 'dive_bomber', cues: ['Start in a pike', 'Swoop the chest down and forward between the hands', 'Finish with chest up, hips low — then push back to pike'], mistakes: ['Hips touching the floor', 'Rushing the swoop'], easier: 'Pike push-up' },
  { id: 'floor_dip_bent', name: 'Floor triceps dip (bent knees)', pattern: 'push', mode: 'reps', anim: 'floor_dip', cues: ['Sit, hands behind you, fingers toward the hips', 'Lift the hips, knees bent', 'Bend the elbows straight back, then press'], mistakes: ['Elbows flaring out', 'Shoulders shrugging up'], harder: 'Floor triceps dip' },
  { id: 'floor_dip', name: 'Floor triceps dip', pattern: 'push', mode: 'reps', anim: 'floor_dip', cues: ['Reverse-table position, hips lifted', 'Feet further out', 'Elbows bend straight back, press to lockout'], mistakes: ['Elbows flaring out', 'Hips dropping to the floor'], easier: 'Bent-knee version', harder: 'One leg lifted' },
  { id: 'floor_dip_leg', name: 'Floor triceps dip (one leg up)', pattern: 'push', mode: 'reps', anim: 'floor_dip', cues: ['Same as floor dip with one leg lifted', 'Switch legs halfway', 'Keep hips up the whole time'], mistakes: ['Hips dropping'], perSide: true, easier: 'Floor triceps dip' },
  { id: 'triceps_pushup', name: 'Triceps push-up', pattern: 'push', mode: 'reps', anim: 'pushup', cues: ['Hands under the shoulders, fingers forward', 'Elbows glide straight back along the ribs', 'Slow lowering'], mistakes: PUSH_MISTAKES, easier: 'Floor triceps dip' },
  { id: 'knee_negative', name: 'Knee push-up negative', pattern: 'push', mode: 'reps', anim: 'knee_pushup', cues: ['From the knees, lower for 3 seconds', 'Reset at the bottom and come back up any way', 'Repeat'], mistakes: ['Dropping fast near the floor'], harder: 'Push-up negative' },
  { id: 'pushup_negative', name: 'Push-up negative (3 s)', pattern: 'push', mode: 'reps', anim: 'pushup', cues: ['Start at the top of a push-up', 'Lower for a slow 3-count', 'Knees down to come back up if needed'], mistakes: ['Dropping fast at the end', 'Hips touching first'], easier: 'Knee push-up negative', harder: '5-second negative' },
  { id: 'pushup_negative_5', name: 'Push-up negative (5 s)', pattern: 'push', mode: 'reps', anim: 'pushup', cues: ['Lower for a slow 5-count', 'Body rigid the whole way', 'Push back up'], mistakes: ['Dropping fast at the end'], easier: 'Push-up negative (3 s)' },

  // ---------- LEGS ----------
  { id: 'squat', name: 'Bodyweight squat', pattern: 'legs', mode: 'reps', anim: 'squat', cues: ['Feet shoulder-width, toes slightly out', 'Sit hips back and down to at least parallel', 'Heels down, knees over toes, stand tall'], mistakes: ['Heels lifting', 'Knees caving in', 'Half depth'], harder: 'Prisoner squat' },
  { id: 'prisoner_squat', name: 'Prisoner squat', pattern: 'legs', mode: 'reps', anim: 'prisoner_squat', cues: ['Hands behind the head, elbows wide', 'Chest up the whole time', 'Full depth, full stand'], mistakes: ['Elbows collapsing forward', 'Rounding the back'], easier: 'Bodyweight squat', harder: 'Tempo squat' },
  { id: 'tempo_squat', name: 'Tempo squat (3 s down)', pattern: 'legs', mode: 'reps', anim: 'squat', cues: ['Lower for a slow 3-count', 'Pause at the bottom', 'Stand up strong'], mistakes: ['Bouncing out of the bottom'], easier: 'Prisoner squat' },
  { id: 'squat_calf', name: 'Squat + calf raise', pattern: 'legs', mode: 'reps', anim: 'squat_calf_raise', cues: ['Squat to depth', 'Stand and rise onto your toes', 'Lower heels, repeat'], mistakes: ['Wobbling on the toes — slow down'], harder: 'Squat jump' },
  { id: 'squat_jump', name: 'Squat jump', pattern: 'legs', mode: 'reps', anim: 'squat_jump', cues: ['Squat, then jump straight up', 'Swing the arms', 'Land softly, sink straight into the next squat'], mistakes: ['Stiff, loud landings', 'Knees caving on landing'], easier: 'Squat + calf raise' },
  { id: 'reverse_lunge', name: 'Reverse lunge', pattern: 'legs', mode: 'reps', anim: 'reverse_lunge', cues: ['Step one foot back', 'Lower the back knee toward the floor', 'Push through the front heel to stand; alternate'], mistakes: LUNGE_MISTAKES, harder: 'Reverse lunge + knee drive' },
  { id: 'reverse_lunge_knee', name: 'Reverse lunge + knee drive', pattern: 'legs', mode: 'reps', anim: 'reverse_lunge_knee', cues: ['Reverse lunge', 'Stand and drive the back knee up to hip height', 'Switch legs halfway'], mistakes: LUNGE_MISTAKES, perSide: true, easier: 'Reverse lunge', harder: 'Jump lunge' },
  { id: 'jump_lunge', name: 'Jump lunge', pattern: 'legs', mode: 'reps', anim: 'jump_lunge', cues: ['Start in a lunge', 'Jump and switch legs in the air', 'Land soft into the next lunge'], mistakes: ['Back knee slamming the floor', 'Front knee caving in'], easier: 'Reverse lunge + knee drive' },
  { id: 'forward_lunge', name: 'Forward lunge', pattern: 'legs', mode: 'reps', anim: 'split_squat', cues: ['Step forward, both knees bend to about 90°', 'Push back to standing', 'Alternate legs'], mistakes: LUNGE_MISTAKES, harder: 'Walking lunge' },
  { id: 'walking_lunge', name: 'Walking lunge', pattern: 'legs', mode: 'reps', anim: 'split_squat', cues: ['Lunge forward and step through into the next lunge', 'Turn around when you run out of space', 'Torso tall'], mistakes: LUNGE_MISTAKES, easier: 'Forward lunge' },
  { id: 'side_lunge', name: 'Side lunge', pattern: 'legs', mode: 'reps', anim: 'side_lunge', cues: ['Big step to the side', 'Sit back into that hip, other leg straight', 'Push back to center; alternate'], mistakes: ['Bent knee caving in', 'Heel lifting'], harder: 'Cossack squat' },
  { id: 'cossack', name: 'Cossack squat', pattern: 'legs', mode: 'reps', anim: 'cossack', cues: ['Wide stance', 'Shift low over one leg, other leg straight with toes up', 'Stay low as you move side to side'], mistakes: ['Heel of the bent leg lifting', 'Rounding the back'], easier: 'Side lunge' },
  { id: 'sumo_squat', name: 'Sumo squat', pattern: 'legs', mode: 'reps', anim: 'sumo_squat', cues: ['Feet wide, toes turned out', 'Knees push out over the toes', 'Sit straight down, chest tall'], mistakes: ['Knees caving in'], harder: 'Sumo squat pulse' },
  { id: 'sumo_pulse', name: 'Sumo squat pulse', pattern: 'legs', mode: 'reps', anim: 'sumo_squat', cues: ['Sumo squat down', 'Small pulses at the bottom (3), then stand', 'Repeat'], mistakes: ['Knees caving in'], easier: 'Sumo squat', harder: 'Sumo squat jump' },
  { id: 'sumo_jump', name: 'Sumo squat jump', pattern: 'legs', mode: 'reps', anim: 'sumo_jump', cues: ['Sumo squat', 'Jump up, land soft back into the wide squat', 'Knees out on landing'], mistakes: ['Loud, stiff landings'], easier: 'Sumo squat pulse' },
  { id: 'curtsy_lunge', name: 'Curtsy lunge', pattern: 'legs', mode: 'reps', anim: 'curtsy_lunge', cues: ['Step one leg diagonally behind the other', 'Bend both knees, hips square', 'Return and alternate'], mistakes: ['Twisting the hips', 'Front knee caving in'] },
  { id: 'glute_bridge', name: 'Glute bridge', pattern: 'legs', mode: 'reps', anim: 'glute_bridge', cues: ['On your back, knees bent, feet flat', 'Drive through the heels, squeeze the glutes up', 'Shoulders, hips and knees in one line'], mistakes: ['Arching the lower back at the top', 'Pushing through the toes'], harder: 'Single-leg bridge march' },
  { id: 'bridge_march', name: 'Single-leg bridge march', pattern: 'legs', mode: 'reps', anim: 'bridge_march', cues: ['Hold a high bridge', 'Lift one foot, then the other', 'Hips stay level'], mistakes: ['Hips dropping on the marching side'], easier: 'Glute bridge', harder: 'Single-leg glute bridge' },
  { id: 'single_leg_bridge', name: 'Single-leg glute bridge', pattern: 'legs', mode: 'reps', perSide: true, anim: 'single_leg_bridge', cues: ['One foot down, other leg up', 'Drive up through the heel', 'Switch legs halfway'], mistakes: ['Hips twisting'], easier: 'Single-leg bridge march' },
  { id: 'single_leg_bridge_pause', name: 'Single-leg bridge (2 s pause)', pattern: 'legs', mode: 'reps', perSide: true, anim: 'single_leg_bridge', cues: ['Single-leg bridge', 'Hold the top for 2 seconds each rep', 'Switch legs halfway'], mistakes: ['Hips twisting'], easier: 'Single-leg glute bridge' },
  { id: 'calf_raise', name: 'Calf raise', pattern: 'legs', mode: 'reps', anim: 'calf_raise', cues: ['Rise high onto the balls of the feet', 'Pause at the top', 'Lower slowly'], mistakes: ['Bouncing'], harder: 'Single-leg calf raise' },
  { id: 'single_calf_raise', name: 'Single-leg calf raise', pattern: 'legs', mode: 'reps', perSide: true, anim: 'single_calf_raise', cues: ['Fingertips on a wall for balance', 'Rise high on one foot', 'Switch legs halfway'], mistakes: ['Bouncing'], easier: 'Calf raise' },
  { id: 'sprinter_lunge', name: 'Sprinter lunge', pattern: 'legs', mode: 'reps', perSide: true, anim: 'sprinter_lunge', cues: ['Low lunge, fingertips near the floor', 'Drive up and pull the back knee high, arms like a sprinter', 'Switch legs halfway'], mistakes: LUNGE_MISTAKES },
  { id: 'sprinter_lunge_hop', name: 'Sprinter lunge + hop', pattern: 'legs', mode: 'reps', perSide: true, anim: 'sprinter_lunge', cues: ['Sprinter lunge', 'Hop off the front foot as the knee drives', 'Switch legs halfway'], mistakes: LUNGE_MISTAKES, easier: 'Sprinter lunge' },

  // ---------- BACK ----------
  { id: 'reverse_snow_angel', name: 'Reverse snow angels', pattern: 'back', mode: 'reps', anim: 'reverse_snow_angel', cues: ['Face down, chest and arms just off the floor', 'Sweep the arms from your hips to overhead in a wide arc', 'Thumbs up, slow and smooth'], mistakes: PRONE_MISTAKES },
  { id: 'reverse_snow_angel_pause', name: 'Reverse snow angels (2 s pause)', pattern: 'back', mode: 'reps', anim: 'reverse_snow_angel', cues: ['Same arc as snow angels', 'Pause 2 s with arms overhead and at the hips', 'Keep the chest lifted'], mistakes: PRONE_MISTAKES },
  { id: 'slow_swimmers', name: 'Slow swimmers', pattern: 'back', mode: 'reps', anim: 'swimmers', cues: ['Face down, arms overhead', 'Lift opposite arm and leg, slowly', 'Alternate with control'], mistakes: PRONE_MISTAKES, harder: 'Swimmers' },
  { id: 'swimmers', name: 'Swimmers', pattern: 'back', mode: 'reps', anim: 'swimmers', cues: ['Face down, chest and legs lifted', 'Flutter opposite arm and leg quickly', 'Keep breathing'], mistakes: PRONE_MISTAKES, easier: 'Slow swimmers' },
  { id: 'swimmers_hold', name: 'Swimmers (hold at the top)', pattern: 'back', mode: 'reps', anim: 'swimmers', cues: ['Swimmers, but pause 1 s with each lift', 'Chest stays off the floor throughout'], mistakes: PRONE_MISTAKES, easier: 'Swimmers' },
  { id: 'superman_pull', name: 'Superman pull', pattern: 'back', mode: 'reps', anim: 'superman_pull', cues: ['Face down, arms overhead, chest and legs lifted', 'Pull the elbows down to your ribs like a pull-up', 'Squeeze the shoulder blades, reach back out'], mistakes: PRONE_MISTAKES },
  { id: 'superman_pull_hold', name: 'Superman pull (2 s hold)', pattern: 'back', mode: 'reps', anim: 'superman_pull', cues: ['Superman pull', 'Hold elbows-in for 2 seconds each rep', 'Chest stays lifted'], mistakes: PRONE_MISTAKES },
  { id: 'ytw', name: 'Prone Y-T-W raises', pattern: 'back', mode: 'reps', anim: 'prone_y', cues: ['Face down, thumbs up', 'Lift the arms in a Y, then T, then W — that is one rep', 'Small squeeze at the top of each'], mistakes: PRONE_MISTAKES },
  { id: 'cobra_hold', name: 'Prone cobra (3 s holds)', pattern: 'back', mode: 'reps', anim: 'cobra_hold', cues: ['Face down, arms by your sides', 'Lift the chest, turn thumbs out, squeeze the shoulder blades', 'Hold 3 s, lower, repeat'], mistakes: PRONE_MISTAKES },
  { id: 'back_extension', name: 'Back extension', pattern: 'back', mode: 'reps', anim: 'back_extension', cues: ['Face down, fingertips by your ears', 'Lift the chest off the floor', 'Lower with control'], mistakes: PRONE_MISTAKES },
  { id: 'knee_plank_row', name: 'Knee plank row', pattern: 'back', mode: 'reps', anim: 'knee_plank_row', cues: ['High plank from the knees', 'Pull one elbow up past your ribs, squeeze', 'Alternate sides'], mistakes: ['Twisting the hips'], harder: 'Plank row' },
  { id: 'plank_row', name: 'Plank row', pattern: 'back', mode: 'reps', anim: 'plank_row', cues: ['High plank, feet wide', 'Row one elbow up, squeezing the back', 'Alternate; hips square'], mistakes: ['Twisting the hips'], easier: 'Knee plank row', harder: 'Narrow-feet plank row' },
  { id: 'plank_row_narrow', name: 'Plank row (feet narrow)', pattern: 'back', mode: 'reps', anim: 'plank_row', cues: ['Plank row with feet together', 'Harder to stay square — go slow'], mistakes: ['Twisting the hips'], easier: 'Plank row' },
  { id: 'renegade_pushup', name: 'Push-up + renegade row', pattern: 'back', mode: 'reps', anim: 'plank_row', cues: ['One push-up', 'Row left, row right', 'Repeat'], mistakes: ['Twisting the hips', 'Sagging push-ups'], easier: 'Plank row (feet narrow)' },

  // ---------- CORE ----------
  { id: 'knee_plank', name: 'Knee forearm plank', pattern: 'core', mode: 'hold', anim: 'knee_plank', cues: ['Forearms and knees down', 'Straight line knees to head', 'Squeeze glutes, ribs down'], mistakes: PLANK_MISTAKES, harder: 'Forearm plank' },
  { id: 'plank', name: 'Forearm plank', pattern: 'core', mode: 'hold', anim: 'plank', cues: ['Elbows under shoulders, body straight', 'Squeeze glutes, ribs down', 'Breathe normally'], mistakes: PLANK_MISTAKES, easier: 'Knee forearm plank', harder: 'Plank shoulder taps' },
  { id: 'bent_flutters', name: 'Bent-knee flutter kicks', pattern: 'core', mode: 'reps', anim: 'flutter_kicks', cues: ['On your back, hands under hips', 'Knees bent, small alternating kicks', 'Lower back pressed down'], mistakes: LYING_CORE_MISTAKES, harder: 'Flutter kicks' },
  { id: 'flutter_kicks', name: 'Flutter kicks', pattern: 'core', mode: 'reps', anim: 'flutter_kicks', cues: ['On your back, hands under hips', 'Straight legs a few inches up, small fast kicks', 'Lower back pressed down'], mistakes: LYING_CORE_MISTAKES, easier: 'Bent-knee flutter kicks' },
  { id: 'flutter_overhead', name: 'Flutter kicks (arms overhead)', pattern: 'core', mode: 'reps', anim: 'flutter_kicks', cues: ['Flutter kicks with arms extended overhead', 'Shoulders slightly off the floor'], mistakes: LYING_CORE_MISTAKES, easier: 'Flutter kicks' },
  { id: 'bent_leg_raise', name: 'Bent-knee leg raise', pattern: 'core', mode: 'reps', anim: 'bent_leg_raise', cues: ['On your back, knees bent 90°', 'Lift knees over hips, lower until heels nearly touch', 'Lower back stays down'], mistakes: LYING_CORE_MISTAKES, harder: 'Lying leg raise' },
  { id: 'leg_raise', name: 'Lying leg raise', pattern: 'core', mode: 'reps', anim: 'leg_raise', cues: ['Legs straight, hands under hips', 'Raise legs to vertical', 'Lower slowly, stop just off the floor'], mistakes: LYING_CORE_MISTAKES, easier: 'Bent-knee leg raise', harder: 'Leg raise + hip lift' },
  { id: 'leg_raise_lift', name: 'Leg raise + hip lift', pattern: 'core', mode: 'reps', anim: 'leg_raise', cues: ['Leg raise to vertical', 'Push the feet to the ceiling, lifting hips off the floor', 'Lower slowly'], mistakes: LYING_CORE_MISTAKES, easier: 'Lying leg raise' },
  { id: 'bicycle_crunch', name: 'Bicycle crunches', pattern: 'core', mode: 'reps', anim: 'bicycle_crunch', cues: ['Hands lightly by your ears', 'Elbow toward the opposite knee, other leg long', 'Slow and twisting — not fast elbows'], mistakes: LYING_CORE_MISTAKES },
  { id: 'dead_bug', name: 'Dead bug', pattern: 'core', mode: 'reps', anim: 'dead_bug', cues: ['On your back, arms up, knees over hips', 'Lower opposite arm and leg toward the floor', 'Lower back stays pressed down'], mistakes: LYING_CORE_MISTAKES, harder: 'Hollow tuck hold' },
  { id: 'hollow_tuck', name: 'Hollow tuck hold', pattern: 'core', mode: 'hold', anim: 'tuck_hollow', cues: ['Lower back pinned to the floor', 'Shoulders off the floor, knees tucked', 'Breathe'], mistakes: LYING_CORE_MISTAKES, easier: 'Dead bug' },
  { id: 'heel_touches', name: 'Alternating heel touches', pattern: 'core', mode: 'reps', anim: 'heel_touches', cues: ['On your back, knees bent, shoulders lifted', 'Reach side to side to touch each heel', 'Keep the shoulders up'], mistakes: LYING_CORE_MISTAKES },
  { id: 'russian_twist_down', name: 'Russian twist (feet down)', pattern: 'core', mode: 'reps', anim: 'russian_twist', cues: ['Sit, lean back, heels on the floor', 'Rotate hands side to side', 'Chest tall'], mistakes: ['Rounding the back', 'Only moving the arms'], harder: 'Russian twist (feet up)' },
  { id: 'russian_twist', name: 'Russian twist', pattern: 'core', mode: 'reps', anim: 'russian_twist', cues: ['Sit, lean back, feet off the floor', 'Rotate the ribs to tap each side', 'Chest tall'], mistakes: ['Rounding the back', 'Only moving the arms'], easier: 'Russian twist (feet down)' },
  { id: 'mountain_climbers', name: 'Mountain climbers', pattern: 'cardio', mode: 'reps', anim: 'mountain_climber', cues: ['High plank, hands under shoulders', 'Drive knees to the chest, alternating', 'Hips stay low'], mistakes: ['Hips bouncing high', 'Hands drifting forward'] },
  { id: 'bird_dog', name: 'Bird dog', pattern: 'core', mode: 'reps', anim: 'bird_dog', cues: ['On hands and knees', 'Reach opposite arm and leg long, pause', 'Alternate slowly, hips level'], mistakes: ['Arching the back', 'Rushing'] },
  { id: 'bear_plank', name: 'Bear plank hold', pattern: 'core', mode: 'hold', anim: 'bear_plank', cues: ['On hands and toes, knees hovering an inch off the floor', 'Back flat like a table', 'Breathe'], mistakes: ['Hips high', 'Knees touching down'] },
  { id: 'seated_knee_tuck', name: 'Seated knee tucks', pattern: 'core', mode: 'reps', anim: 'seated_knee_tuck', cues: ['Sit, lean back on your hands', 'Extend the legs, then pull knees to the chest', 'Feet stay off the floor'], mistakes: ['Rounding hard through the shoulders'], harder: 'Alternating V-ups' },
  { id: 'alt_v_up', name: 'Alternating V-ups', pattern: 'core', mode: 'reps', anim: 'alt_v_up', cues: ['Lie flat, arms overhead', 'Lift one straight leg and the opposite hand to meet', 'Alternate sides'], mistakes: LYING_CORE_MISTAKES, easier: 'Seated knee tucks', harder: 'V-ups' },
  { id: 'v_up', name: 'V-ups', pattern: 'core', mode: 'reps', anim: 'v_up', cues: ['Lie flat, arms overhead', 'Lift legs and chest together, hands to feet', 'Lower with control'], mistakes: LYING_CORE_MISTAKES, easier: 'Alternating V-ups' },
  { id: 'knee_side_plank', name: 'Knee side plank', pattern: 'core', mode: 'hold', perSide: true, anim: 'knee_side_plank', cues: ['On one forearm and knee', 'Hips lifted in line with shoulders', 'Switch sides halfway'], mistakes: ['Hips sagging'], harder: 'Side plank' },
  { id: 'side_plank', name: 'Side plank', pattern: 'core', mode: 'hold', perSide: true, anim: 'side_plank', cues: ['Forearm under shoulder, feet stacked', 'Hips high, body straight', 'Switch sides halfway'], mistakes: ['Hips sagging', 'Rolling forward'], easier: 'Knee side plank', harder: 'Side plank hip dips' },
  { id: 'side_plank_dip', name: 'Side plank hip dips', pattern: 'core', mode: 'reps', perSide: true, anim: 'side_plank_dip', cues: ['Side plank', 'Dip the hip toward the floor, lift it high', 'Switch sides halfway'], mistakes: ['Rolling forward'], easier: 'Side plank' },
  { id: 'reverse_crunch', name: 'Reverse crunch', pattern: 'core', mode: 'reps', anim: 'reverse_crunch', cues: ['On your back, knees bent 90°', 'Curl the hips off the floor, knees toward chest', 'Lower slowly'], mistakes: ['Swinging the legs for momentum'] },

  // ---------- CARDIO ----------
  { id: 'high_knees', name: 'High knees', pattern: 'cardio', mode: 'reps', anim: 'high_knees', cues: ['Run in place, knees to hip height', 'Pump the arms', 'Stay on the balls of your feet'], mistakes: ['Leaning back', 'Knees barely lifting'] },
  { id: 'step_burpee', name: 'Step-back burpee', pattern: 'cardio', mode: 'reps', anim: 'burpee', cues: ['Hands to the floor, step back to a plank', 'Step the feet in, stand up', 'Steady pace'], mistakes: ['Hips sagging in the plank'], harder: 'Burpee' },
  { id: 'burpee', name: 'Burpee', pattern: 'cardio', mode: 'reps', anim: 'burpee', cues: ['Squat, hands down, jump back to a plank', 'Chest to the floor, jump feet in', 'Jump up with hands overhead'], mistakes: ['Belly-flopping without control', 'Sagging plank'], easier: 'Step-back burpee', harder: 'Burpee + tuck jump' },
  { id: 'burpee_jump', name: 'Burpee + tuck jump', pattern: 'cardio', mode: 'reps', anim: 'burpee', cues: ['Full burpee', 'Finish with a tuck jump, knees high', 'Land soft'], mistakes: ['Stiff landings'], easier: 'Burpee' },
  { id: 'knee_commando', name: 'Knee commandos', pattern: 'cardio', mode: 'reps', anim: 'commando', cues: ['Forearm plank from the knees', 'Press up to hands one arm at a time, then back down', 'Alternate the lead arm'], mistakes: ['Hips swaying'], harder: 'Commandos' },
  { id: 'commando', name: 'Commandos', pattern: 'cardio', mode: 'reps', anim: 'commando', cues: ['Forearm plank', 'Press up to a high plank one arm at a time, then back down', 'Alternate the lead arm, hips steady'], mistakes: ['Hips swaying side to side'], easier: 'Knee commandos' },
  { id: 'plank_jacks', name: 'Plank jacks', pattern: 'cardio', mode: 'reps', anim: 'plank_jack', cues: ['High plank', 'Jump the feet wide and back together', 'Hips stay level'], mistakes: ['Hips bouncing up'] },
  { id: 'skater_steps', name: 'Skater steps', pattern: 'cardio', mode: 'reps', anim: 'skater', cues: ['Big step to the side', 'Cross the back leg behind, touch down lightly', 'Swing the arms'], mistakes: ['Knee caving in'], harder: 'Skater hops' },
  { id: 'skater', name: 'Skater hops', pattern: 'cardio', mode: 'reps', anim: 'skater', cues: ['Leap side to side', 'Land on one leg, other leg sweeps behind', 'Stick each landing'], mistakes: ['Landing stiff-legged'], easier: 'Skater steps' },
];

export const EXERCISE_LIST = list;
const byId = new Map(list.map((e) => [e.id, e]));
export function ex(id: string): Exercise {
  const e = byId.get(id);
  if (!e) throw new Error(`Unknown exercise ${id}`);
  return e;
}
