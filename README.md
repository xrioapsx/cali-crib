# CaliCrib

A phone-first web app (installable PWA) for daily floor-and-wall calisthenics, from zero experience to solid fundamentals.

- **Program:** 6 levels, a 7-day rotation (4 hard days, 2 easy days, 1 test/light day), 10–20 minute sessions with built-in warm-up and cool-down.
- **Progression:** you move up a level only by passing a level test (honor system + form checklist, 80 bpm metronome for push-ups, stopwatch for holds). Tests open after 14 days at a level; passed items are kept.
- **Research:** `reports/Home calisthenics beginner progression.md` (sources and notes in `research_notes/`).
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

- `app/src/data/program.ts` — levels, sessions, warm-up/cool-down
- `app/src/data/tests.ts` — level-test gates and valid-rep rules
- `app/src/data/exercises.ts` — exercise library (cues, mistakes, easier/harder)
- `app/src/cloud/` — Firebase sign-in and sync (merge rule in `sync.ts`)
- `app/src/figure/poses.ts` — stick-figure poses for the animated illustrations
