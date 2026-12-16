# CaliCrib

A phone-first web app (installable PWA) for daily military-style calisthenics at home, with no equipment.

- **Two main menus:** a start screen with (1) the guided calisthenics program and (2) *My exercises*, a daily log for ~85 fixed exercises and sports, each with its own measurement (sets × reps, distance + time → pace, rounds × minutes, time played…), a calendar for past days, stats and MET-based calorie estimates. List: `reports/My exercises - activity list.md`.
- **Panda:** an animated cartoon panda (default name Bao, renamable) on the start screen grows from a round Couch Potato to a buff Champion in 6 stages. Strength = active minutes × effort (×1/1.5/2) from both menus, +20 per passed tier test, max 150/day; after 2 free rest days it loses 2%/day. Logic: `app/src/state/panda.ts`; drawing and moves: `app/src/figure/Panda.tsx` + `pd-*` CSS.
- **Program:** rebuilt from Gritty Soldier, Rowan Row and Fitness BeeZee workouts. 4 tiers (Recruit 30/30, Trooper 40/20, Ranger 45/15, Commando 50/10 s work/rest), a 7-day rotation (full body, legs & core, push & core, cardio, back & core, full body, stretch/test day), ≈19-minute sessions: warm-up → 12 one-minute slots → burpee finisher → stretch.
- **Progression:** you move up a tier only by passing four military-style tests (hand-release push-ups in 2 min, plank hold, air squats in 1 min, superman hold), anchored to the US Army Fitness Test. Honor system + form checklist. Tests open after 14 days in a tier; passed tests are kept; failed ones can be retried after 7 days.
- **Program write-up:** `reports/Military calisthenics program.md`. (The earlier research-based program is in `reports/Home calisthenics beginner progression.md`.)
- **Data:** sign in with Google; progress is saved to Firebase (Firestore, `users/{uid}`) and kept offline on each device. If two devices disagree, the further-along progress wins and session logs are merged. `firestore.rules` lets each user read and write only their own document.

## Run it

```bash
cd app
npm install
npm run dev        # http://localhost:5173  (open /?gallery to see every illustration)
npm run build      # static files in app/dist
npm run deploy     # build + publish to Firebase Hosting and Firestore rules (needs `npx firebase login` once)
```

**Live:** https://cali-crib.web.app (Firebase Hosting; deploy with `npm run deploy` in `app/`). On a phone, open it and choose "Add to Home Screen".

The old address https://xrioapsx.github.io/cali-crib/ now serves only `pages-redirect/`, which forwards to the new one and carries over progress saved on the old address.

## Where things live

- `app/src/data/program.ts` — tiers, exercise families, weekly workouts, warm-up/cool-down
- `app/src/data/tests.ts` — tier-test targets and standards
- `app/src/data/exercises.ts` — exercise library (cues, mistakes, easier/harder)
- `app/src/cloud/` — Firebase sign-in and sync (merge rule in `sync.ts`)
- `app/src/figure/poses.ts` — stick-figure poses for the animated illustrations
