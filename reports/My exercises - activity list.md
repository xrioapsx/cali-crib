# CaliCrib — "My exercises" log (draft for approval)

Every activity has one **measurement type**. Every entry also gets an optional **effort** (Easy / Moderate / Hard) and an optional **note**.
Measurement choices follow what popular trackers record: Strava/Garmin use distance + time + pace for foot/ride/swim sports; swim apps compute pace per 100 m; Garmin's racket and combat profiles record time played; strength logs use sets × reps.

## Measurement types

| Type | You enter | App shows |
|---|---|---|
| **Sets × reps** | sets and reps per set (e.g. 4 × 12); optional extra weight (kg) | "4 × 12 = 48 reps" (+ "@ 10 kg") |
| **Sets × time** | sets and seconds per set (e.g. 3 × 45 s) | "3 × 0:45 = 2:15" |
| **Distance + time** | distance (km) and duration | pace in min/km (run, walk, hike) or speed in km/h (cycling) |
| **Swim** | distance (m), duration, stroke | pace per 100 m |
| **Rounds** | rounds × minutes per round (e.g. 6 × 3 min) | total time |
| **Match / session time** | duration; optional matches or sets played | total time |
| **Duration** | duration only | total time |

## Activity list (fixed)

**Bodyweight — sets × reps:** push-up, knee push-up, diamond push-up, pike push-up, pull-up, chin-up, dip, inverted row, sit-up, crunch, leg raise, squat, jump squat, lunge, Bulgarian split squat, pistol squat, glute bridge, calf raise, burpee, mountain climbers, jumping jacks, Russian twist, muscle-up
**Bodyweight holds — sets × time:** plank, side plank, wall sit, hollow hold, dead hang, L-sit, superman hold
**Gym / weights — sets × reps (+ kg):** bench press, overhead press, deadlift, back squat, barbell row, lat pulldown, bicep curl, triceps extension, kettlebell swing, dumbbell lunge, leg press
**Cardio — distance + time:** running, treadmill run, walking, hiking, trail running, cycling, indoor cycling, rowing machine, elliptical
**Swimming — swim:** pool swim, open-water swim (strokes: freestyle, breaststroke, backstroke, butterfly, mixed)
**Rounds:** boxing, Muay Thai, kickboxing, MMA, jump rope, shadow boxing
**Martial arts — session time (+ rolls/rounds sparred):** BJJ, judo, wrestling, karate, taekwondo
**Racket & team sports — match time (+ matches/sets):** padel, tennis, badminton, squash, table tennis, pickleball, football, futsal, basketball, volleyball
**Classes & other — duration:** yoga, Pilates, HIIT class, Zumba/dance, stretching, climbing/bouldering, skateboarding, surfing, golf, other workout

**Added 2026-12-21 for imports (duration):** strength training session (Gym & weights), other workout (Classes & other) — catch-alls for Strava/Garmin types with no match.

## How it works

- Opening the app shows two cards: **CaliCrib program** (everything that exists now) and **My exercises**.
- My exercises: today's list by default; a calendar picks any other day. Add, edit or delete entries.
- A day with a program session **or** any logged entry keeps the streak. Progress shows totals (e.g. km run, push-ups done, hours of padel).

## Import from Strava or Garmin (added 2026-12-21)

- Files: Strava bulk export `activities.csv`, or Garmin Connect web → Activities → All Activities → Export CSV. Read on the device; nothing is uploaded except the imported entries.
- Effort from average heart rate as % of max HR (208 − 0.7 × age, age asked once): < 64% Easy, 64–76% Moderate, ≥ 77% Hard (ACSM bands). No heart rate → Moderate.
- An imported activity replaces a hand-logged entry of the same activity on the same day. Re-importing never duplicates; a workout already imported from the other service (same day + activity, time within 10%) is skipped.
- Imported activities older than 30 days before the import show in Log and Stats but don't count toward the panda or the streak.
- Log capped at 3,000 entries (Firestore 1 MiB document limit); newest imported first.
