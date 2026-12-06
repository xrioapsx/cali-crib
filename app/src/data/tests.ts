// Military-style tier tests, anchored to the US Army Fitness Test (AFT, effective June 2025):
// the AFT asks ~15 hand-release push-ups in 2 min to pass (~60 for top score) and a plank of ~1:25 (3:35 top score).
// All four items must be passed to move up; passed items are kept.

export type TestId = 'hrpu' | 'plank' | 'squats' | 'superman';

export interface TestDef {
  id: TestId;
  ex: string; // exercise id (for the illustration)
  name: string;
  kind: 'reps' | 'hold'; // reps: max reps inside `seconds`; hold: max time
  seconds?: number; // time limit for rep tests
  rules: string[];
  note: string;
}

export const TESTS: TestDef[] = [
  {
    id: 'hrpu',
    ex: 'hrpu',
    name: 'Hand-release push-ups',
    kind: 'reps',
    seconds: 120,
    note: 'Max reps in 2 minutes, AFT style. You may rest only in the up (plank) position.',
    rules: [
      'Chest, hips and thighs touch the floor at the bottom',
      'Both hands lift off the floor (or sweep out to a T) every rep',
      'Body rises as one rigid plank to full elbow lockout',
      'Rest only in the up position — knees never touch down',
    ],
  },
  {
    id: 'plank',
    ex: 'plank',
    name: 'Forearm plank',
    kind: 'hold',
    note: 'Max hold, AFT style. The hold ends at the first sag or pike you can’t fix right away.',
    rules: [
      'Elbows under shoulders, forearms on the floor',
      'Straight line from head to heels — no sag, no pike',
      'Knees stay off the floor the whole time',
    ],
  },
  {
    id: 'squats',
    ex: 'squat',
    name: 'Air squats',
    kind: 'reps',
    seconds: 60,
    note: 'Max reps in 1 minute.',
    rules: [
      'Hip crease reaches at least knee height',
      'Heels stay down, knees track over toes',
      'Stand fully tall at the top of every rep',
    ],
  },
  {
    id: 'superman',
    ex: 'superman_pull',
    name: 'Superman hold',
    kind: 'hold',
    note: 'Max hold with arms overhead, chest and legs off the floor.',
    rules: [
      'Face down, arms straight overhead',
      'Chest, arms and thighs stay off the floor',
      'Eyes on the floor, neck long',
    ],
  },
];

export const testDef = (id: TestId) => TESTS.find((t) => t.id === id)!;

export interface Gate {
  from: number; // tier you are in
  title: string;
  targets: Record<TestId, number>; // reps or seconds
}

export const GATES: Gate[] = [
  { from: 1, title: 'Recruit → Trooper', targets: { hrpu: 10, plank: 60, squats: 30, superman: 30 } },
  { from: 2, title: 'Trooper → Ranger', targets: { hrpu: 20, plank: 90, squats: 40, superman: 45 } },
  { from: 3, title: 'Ranger → Commando', targets: { hrpu: 35, plank: 150, squats: 50, superman: 60 } },
  { from: 4, title: 'Commando badge', targets: { hrpu: 50, plank: 210, squats: 60, superman: 90 } },
];

export const gateFor = (tier: number) => GATES[Math.min(Math.max(tier, 1), GATES.length) - 1];

export const fmtTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;

export function targetText(t: TestDef, target: number) {
  if (t.kind === 'hold') return `${fmtTime(target)} hold`;
  return `${target} reps in ${t.seconds! >= 60 ? `${t.seconds! / 60} min` : `${t.seconds} s`}`;
}
