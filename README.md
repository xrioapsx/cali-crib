# CaliCrib

A phone-first web app (installable PWA) for daily floor-and-wall calisthenics, from zero experience to solid fundamentals.

- **Program:** 6 levels, a 7-day rotation (4 hard days, 2 easy days, 1 test/light day), 10–20 minute sessions with built-in warm-up and cool-down.
- **Progression:** you move up a level only by passing a level test (honor system + form checklist, 80 bpm metronome for push-ups, stopwatch for holds). Tests open after 14 days at a level; passed items are kept.
- **Research:** `reports/Home calisthenics beginner progression.md` (sources and notes in `research_notes/`).
- **Data:** stored only in the browser on each device (no accounts, no backend).

## Run it

```bash
cd app
npm install
npm run dev        # http://localhost:5173  (open /?gallery to see every illustration)
npm run build      # static files in app/dist — host anywhere (Netlify, Vercel, GitHub Pages, …)
```

**Live:** https://xrioapsx.github.io/cali-crib/ — every push to `main` redeploys via GitHub Actions. On a phone, open it and choose "Add to Home Screen".

## Where things live

- `app/src/data/program.ts` — levels, sessions, warm-up/cool-down
- `app/src/data/tests.ts` — level-test gates and valid-rep rules
- `app/src/data/exercises.ts` — exercise library (cues, mistakes, easier/harder)
- `app/src/figure/poses.ts` — stick-figure poses for the animated illustrations
