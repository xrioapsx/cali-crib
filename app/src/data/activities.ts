// "My exercises" — fixed catalogue of exercises, sports and activities, each with how it is measured.
// Calorie estimates use MET values from the Adult Compendium of Physical Activities (2024 update, pacompendium.com):
// kcal = MET × body weight (kg) × hours. Each activity has [easy, moderate, hard] METs picked by the entry's effort.

export type Measure =
  | 'reps' // sets × reps (+ optional kg)
  | 'timeSets' // sets × seconds
  | 'distance' // distance (km, optional) + duration → pace or speed
  | 'swim' // metres + duration + stroke → pace / 100 m
  | 'rounds' // rounds × minutes per round
  | 'match' // duration + optional count (matches, sets, rolls…)
  | 'duration'; // duration only

export type Group = 'bodyweight' | 'holds' | 'gym' | 'cardio' | 'swim' | 'rounds' | 'martial' | 'sports' | 'classes';

export const GROUPS: { id: Group; label: string }[] = [
  { id: 'bodyweight', label: 'Bodyweight' },
  { id: 'holds', label: 'Holds' },
  { id: 'gym', label: 'Gym & weights' },
  { id: 'cardio', label: 'Running, walking & cardio' },
  { id: 'swim', label: 'Swimming' },
  { id: 'rounds', label: 'Boxing & rounds' },
  { id: 'martial', label: 'Martial arts' },
  { id: 'sports', label: 'Racket & team sports' },
  { id: 'classes', label: 'Classes & other' },
];

export type SpeedModel = 'run' | 'walk' | 'cycle';

export interface Activity {
  id: string;
  name: string;
  group: Group;
  measure: Measure;
  met: [number, number, number]; // easy / moderate / hard
  weight?: boolean; // reps: ask for added weight (kg)
  speed?: SpeedModel; // distance: MET follows speed instead of effort
  showSpeed?: boolean; // distance: show km/h instead of min/km
  countLabel?: string; // match: what the optional count means
}

const CAL: [number, number, number] = [2.8, 3.8, 8.0]; // calisthenics light / moderate / vigorous
const CORE: [number, number, number] = [2.8, 3.8, 5.0];
const PLYO: [number, number, number] = [5.0, 8.0, 10.0];
const LIFT: [number, number, number] = [3.5, 5.0, 6.0]; // resistance training light / moderate / vigorous
const MARTIAL: [number, number, number] = [5.3, 7.8, 10.3];

const reps = (id: string, name: string, met = CAL): Activity => ({ id, name, group: 'bodyweight', measure: 'reps', met });
const hold = (id: string, name: string): Activity => ({ id, name, group: 'holds', measure: 'timeSets', met: CORE });
const gym = (id: string, name: string, met = LIFT): Activity => ({ id, name, group: 'gym', measure: 'reps', met, weight: true });
const sport = (id: string, name: string, met: [number, number, number], countLabel = 'Matches played'): Activity => ({ id, name, group: 'sports', measure: 'match', met, countLabel });
const cls = (id: string, name: string, met: [number, number, number]): Activity => ({ id, name, group: 'classes', measure: 'duration', met });

export const ACTIVITIES: Activity[] = [
  // Bodyweight — sets × reps
  reps('pushup', 'Push-up'),
  reps('knee_pushup', 'Knee push-up', CORE),
  reps('diamond_pushup', 'Diamond push-up'),
  reps('pike_pushup', 'Pike push-up'),
  reps('pullup', 'Pull-up'),
  reps('chinup', 'Chin-up'),
  reps('dip', 'Dip'),
  reps('inverted_row', 'Inverted row'),
  reps('situp', 'Sit-up', CORE),
  reps('crunch', 'Crunch', CORE),
  reps('leg_raise', 'Leg raise', CORE),
  reps('squat', 'Squat'),
  reps('jump_squat', 'Jump squat', PLYO),
  reps('lunge', 'Lunge'),
  reps('bulgarian', 'Bulgarian split squat'),
  reps('pistol', 'Pistol squat'),
  reps('glute_bridge', 'Glute bridge', CORE),
  reps('calf_raise', 'Calf raise', CORE),
  reps('burpee', 'Burpee', PLYO),
  reps('mountain_climber', 'Mountain climbers', PLYO),
  reps('jumping_jack', 'Jumping jacks', PLYO),
  reps('russian_twist', 'Russian twist', CORE),
  reps('muscle_up', 'Muscle-up'),

  // Holds — sets × time
  hold('plank', 'Plank'),
  hold('side_plank', 'Side plank'),
  hold('wall_sit', 'Wall sit'),
  hold('hollow_hold', 'Hollow hold'),
  hold('dead_hang', 'Dead hang'),
  hold('l_sit', 'L-sit'),
  hold('superman_hold', 'Superman hold'),

  // Gym & weights — sets × reps (+ kg)
  gym('bench', 'Bench press'),
  gym('ohp', 'Overhead press'),
  gym('deadlift', 'Deadlift'),
  gym('back_squat', 'Back squat'),
  gym('barbell_row', 'Barbell row'),
  gym('lat_pulldown', 'Lat pulldown'),
  gym('curl', 'Bicep curl'),
  gym('triceps_ext', 'Triceps extension'),
  gym('kb_swing', 'Kettlebell swing', [6.0, 8.0, 9.8]),
  gym('db_lunge', 'Dumbbell lunge'),
  gym('leg_press', 'Leg press'),

  // Cardio — distance + time
  { id: 'strength_session', name: 'Strength training session', group: 'gym', measure: 'duration', met: LIFT },
  { id: 'workout', name: 'Other workout', group: 'classes', measure: 'duration', met: [3.5, 5.0, 7.0] },
  { id: 'run', name: 'Running', group: 'cardio', measure: 'distance', met: [8.3, 9.8, 11.8], speed: 'run' },
  { id: 'treadmill', name: 'Treadmill run', group: 'cardio', measure: 'distance', met: [8.3, 9.8, 11.8], speed: 'run' },
  { id: 'trail_run', name: 'Trail running', group: 'cardio', measure: 'distance', met: [9.0, 10.5, 12.5], speed: 'run' },
  { id: 'walk', name: 'Walking', group: 'cardio', measure: 'distance', met: [3.0, 3.5, 5.0], speed: 'walk' },
  { id: 'hike', name: 'Hiking', group: 'cardio', measure: 'distance', met: [5.3, 6.0, 7.8] },
  { id: 'cycle', name: 'Cycling', group: 'cardio', measure: 'distance', met: [5.8, 8.0, 10.0], speed: 'cycle', showSpeed: true },
  { id: 'indoor_cycle', name: 'Indoor cycling', group: 'cardio', measure: 'distance', met: [5.5, 6.8, 8.8], showSpeed: true },
  { id: 'rowing', name: 'Rowing machine', group: 'cardio', measure: 'distance', met: [4.8, 7.0, 8.5] },
  { id: 'elliptical', name: 'Elliptical', group: 'cardio', measure: 'distance', met: [4.5, 5.0, 6.8] },

  // Swimming
  { id: 'pool_swim', name: 'Pool swim', group: 'swim', measure: 'swim', met: [5.8, 7.0, 9.8] },
  { id: 'open_swim', name: 'Open-water swim', group: 'swim', measure: 'swim', met: [6.0, 7.5, 10.0] },

  // Rounds
  { id: 'boxing', name: 'Boxing', group: 'rounds', measure: 'rounds', met: [5.5, 7.8, 12.8] },
  { id: 'muay_thai', name: 'Muay Thai', group: 'rounds', measure: 'rounds', met: [7.3, 10.3, 12.0] },
  { id: 'kickboxing', name: 'Kickboxing', group: 'rounds', measure: 'rounds', met: [7.3, 10.3, 12.0] },
  { id: 'mma', name: 'MMA', group: 'rounds', measure: 'rounds', met: [7.3, 10.3, 12.0] },
  { id: 'jump_rope', name: 'Jump rope', group: 'rounds', measure: 'rounds', met: [8.8, 11.8, 12.3] },
  { id: 'shadow_boxing', name: 'Shadow boxing', group: 'rounds', measure: 'rounds', met: [4.0, 5.5, 7.8] },

  // Martial arts — session time (+ rolls / rounds sparred)
  { id: 'bjj', name: 'BJJ', group: 'martial', measure: 'match', met: MARTIAL, countLabel: 'Rolls sparred' },
  { id: 'judo', name: 'Judo', group: 'martial', measure: 'match', met: MARTIAL, countLabel: 'Randori rounds' },
  { id: 'wrestling', name: 'Wrestling', group: 'martial', measure: 'match', met: [5.3, 6.0, 8.0], countLabel: 'Live rounds' },
  { id: 'karate', name: 'Karate', group: 'martial', measure: 'match', met: MARTIAL, countLabel: 'Sparring rounds' },
  { id: 'taekwondo', name: 'Taekwondo', group: 'martial', measure: 'match', met: MARTIAL, countLabel: 'Sparring rounds' },

  // Racket & team sports — match time (+ matches / sets)
  sport('padel', 'Padel', [4.5, 6.0, 7.3], 'Sets played'),
  sport('tennis', 'Tennis', [5.0, 7.3, 8.0], 'Sets played'),
  sport('badminton', 'Badminton', [4.5, 5.5, 7.0], 'Games played'),
  sport('squash', 'Squash', [7.3, 9.0, 12.0], 'Games played'),
  sport('table_tennis', 'Table tennis', [3.0, 4.0, 5.0], 'Games played'),
  sport('pickleball', 'Pickleball', [3.5, 4.5, 6.0], 'Games played'),
  sport('football', 'Football', [7.0, 8.0, 10.0]),
  sport('futsal', 'Futsal', [7.0, 8.0, 10.0]),
  sport('basketball', 'Basketball', [4.5, 6.5, 8.0]),
  sport('volleyball', 'Volleyball', [3.0, 4.0, 6.0]),

  // Classes & other — duration
  cls('yoga', 'Yoga', [2.3, 2.5, 4.0]),
  cls('pilates', 'Pilates', [2.8, 3.0, 4.0]),
  cls('hiit', 'HIIT class', [6.0, 8.0, 10.0]),
  cls('dance', 'Zumba / dance', [5.0, 6.5, 7.8]),
  cls('stretching', 'Stretching', [2.3, 2.3, 2.8]),
  cls('climbing', 'Climbing / bouldering', [5.0, 5.8, 7.5]),
  cls('skateboarding', 'Skateboarding', [4.0, 5.0, 6.0]),
  cls('surfing', 'Surfing', [3.0, 3.5, 5.0]),
  cls('golf', 'Golf', [3.5, 4.8, 5.3]),
];

const BY_ID = new Map(ACTIVITIES.map((a) => [a.id, a]));
export const activity = (id: string) => BY_ID.get(id);

export const STROKES = ['Freestyle', 'Breaststroke', 'Backstroke', 'Butterfly', 'Mixed'] as const;
export type Stroke = (typeof STROKES)[number];
// METs by stroke [easy, moderate, hard]
export const STROKE_MET: Record<Stroke, [number, number, number]> = {
  Freestyle: [5.8, 7.0, 9.8],
  Breaststroke: [5.3, 7.0, 10.3],
  Backstroke: [4.8, 6.5, 9.5],
  Butterfly: [9.8, 13.8, 13.8],
  Mixed: [5.8, 7.0, 9.8],
};

// Speed → MET tables (km/h), Compendium running / walking / cycling entries; linear in between.
const SPEED_MET: Record<SpeedModel, [number, number][]> = {
  run: [[6.4, 6.0], [8.0, 8.3], [9.7, 9.8], [10.8, 10.5], [11.3, 11.0], [12.1, 11.8], [13.8, 12.3], [14.5, 12.8], [16.1, 14.5], [17.7, 16.0], [19.3, 19.0]],
  walk: [[3.2, 2.8], [4.0, 3.0], [4.8, 3.5], [5.6, 4.3], [6.4, 5.0], [7.2, 7.0], [8.0, 8.3]],
  cycle: [[10, 3.5], [16, 5.8], [19, 6.8], [22, 8.0], [25, 10.0], [30, 12.0], [33, 15.8]],
};

export function metForSpeed(model: SpeedModel, kmh: number): number {
  const t = SPEED_MET[model];
  if (kmh <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    if (kmh <= t[i][0]) {
      const [x0, y0] = t[i - 1];
      const [x1, y1] = t[i];
      return y0 + ((kmh - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return t[t.length - 1][1];
}
