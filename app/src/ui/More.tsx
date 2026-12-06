import type { User } from 'firebase/auth';
import { signOut } from '../cloud/firebase';
import { syncError, useSyncStatus } from '../cloud/sync';
import { TIERS } from '../data/program';
import { MIN_DAYS_AT_LEVEL, RETRY_DAYS } from '../state/store';
import { resetAll, setState, useAppState } from '../state/store';

const SYNC_TEXT: Record<string, string> = {
  idle: 'Not syncing',
  loading: 'Loading…',
  saving: 'Saving…',
  synced: '✓ Saved to your account',
  offline: 'Offline — will sync when you reconnect',
  error: 'Sync problem — will retry',
};

const SOURCES: [string, string][] = [
  ['Gritty Soldier — YouTube channel', 'https://www.youtube.com/@grittysoldier'],
  ['Gritty Soldier — 20 Min Full Body Military Calisthenics', 'https://www.youtube.com/watch?v=96hYuizB9Qg'],
  ['Gritty Soldier — 15 Min Full-Body', 'https://www.youtube.com/watch?v=BvhCofdLHYQ'],
  ['Gritty Soldier — 15-Min Back', 'https://www.youtube.com/watch?v=ES9E5W1kTjs'],
  ['Gritty Soldier — 15 Min Chest', 'https://www.youtube.com/watch?v=i9r_QCGOd30'],
  ['Gritty Soldier — 15 Min Legs', 'https://www.youtube.com/watch?v=rNZVdS5Yx5A'],
  ['Gritty Soldier — 15-Min Core', 'https://www.youtube.com/watch?v=ljBMrSxRF-E'],
  ['Gritty Soldier — 15 Min Cardio', 'https://www.youtube.com/watch?v=ydzDAkXLn48'],
  ['Gritty Soldier — Hand-release push-ups (AFT)', 'https://www.youtube.com/watch?v=Mjcnu7LCKVM'],
  ['Rowan Row — YouTube channel', 'https://www.youtube.com/@rowanrow'],
  ['Rowan Row — 15 Min Military Calisthenics', 'https://www.youtube.com/watch?v=aokTqV6tMmg'],
  ['Rowan Row — 10 Min Dynamic Warm Up', 'https://www.youtube.com/watch?v=5lmfWSeT2WE'],
  ['Rowan Row — Post Workout Stretching', 'https://www.youtube.com/watch?v=Ij6FIDUtAR0'],
  ['Fitness BeeZee — YouTube channel', 'https://www.youtube.com/@fitnessbeezee'],
  ['Fitness BeeZee — 20 Min Military Workout', 'https://www.youtube.com/watch?v=yOimWX4cFqg'],
  ['Fitness BeeZee — 30 Min Military Workout', 'https://www.youtube.com/watch?v=o4C4E8Y0ENk'],
  ['Fitness BeeZee — 20 Min Beginners', 'https://www.youtube.com/watch?v=pSF3GdVqEyg'],
  ['US Army Fitness Test (AFT)', 'https://www.army.mil/aft/'],
  ['PAR-Q+ screening', 'https://eparmedx.com/'],
];

export function More({ user }: { user: User }) {
  const s = useAppState();
  const sync = useSyncStatus();
  return (
    <div className="screen">
      <div>
        <div className="eyebrow">More</div>
        <h1 className="title">About &amp; settings</h1>
      </div>

      <div className="card">
        <b>Account</b>
        <div className="row">
          {user.photoURL && <img src={user.photoURL} alt="" width={40} height={40} style={{ borderRadius: 12 }} referrerPolicy="no-referrer" />}
          <div className="grow">
            <div style={{ fontWeight: 700 }}>{user.displayName ?? 'Signed in'}</div>
            <div className="muted small">{user.email}</div>
          </div>
        </div>
        <div className={`small ${sync === 'synced' ? 'accent' : 'muted'}`} title={sync === 'error' ? syncError() : undefined}>{SYNC_TEXT[sync]}</div>
        <button className="btn ghost small" onClick={() => confirm('Sign out? Your progress stays saved in your account.') && void signOut()}>Sign out</button>
      </div>

      <div className="card">
        <b>Settings</b>
        <label className="check">
          <input type="checkbox" checked={s.sound} onChange={() => setState((x) => ({ ...x, sound: !x.sound }))} />
          <span>Timer sounds</span>
        </label>
      </div>

      <div className="card">
        <b>How the program works</b>
        <ul className="cue-list">
          <li>Military-style interval training, rebuilt from Gritty Soldier, Rowan Row and Fitness BeeZee workouts.</li>
          <li>Every session (≈ 19 min): 3-min warm-up → 12 exercises in 3 blocks → burpee finisher → 3-min stretch.</li>
          <li>Each exercise slot is 1 minute. Higher tiers work longer, rest less, and use harder versions.</li>
          <li>A 7-day rotation: full body, legs, push, cardio, back, full body, then a stretch or test day.</li>
          <li>Tests open after {MIN_DAYS_AT_LEVEL} days in a tier. Pass all four to move up; passed tests are kept, failed ones can be retried after {RETRY_DAYS} days.</li>
          <li>Too hard? Do the easier version shown under the exercise, or slow down — just keep moving.</li>
        </ul>
        <table className="mini">
          <tbody>
            {TIERS.map((T) => (
              <tr key={T.n}><th>T{T.n}</th><td><b>{T.name}</b><br /><span className="muted">{T.summary}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="notice small">
        <b>About pulling:</b> with only a floor and wall, nothing properly trains your lats or biceps. The upper-back exercises build shoulder-blade
        control and posture, but don't replace rows or pull-ups. A pull-up bar is the best upgrade if you ever want one — it's optional.
      </div>

      <div className="card">
        <b>Safety</b>
        <ul className="cue-list">
          <li>Stop for chest pain, dizziness, unusual shortness of breath, or sharp joint pain.</li>
          <li>Breathe continuously; avoid breath-holding — especially with high blood pressure, heart disease, pregnancy or glaucoma.</li>
          <li>Wrist pain: push-ups on fists. Shoulder pain: shorter range, no pike work. Knee pain: shallower squats, step instead of jump.</li>
          <li>Jumping moves: land softly on the balls of your feet on a non-slip floor.</li>
          <li>Soreness that gets worse after 72 h, joint swelling, or dark urine after extreme soreness: stop and seek care.</li>
        </ul>
        {s.screening?.anyYes && <p className="small" style={{ color: 'var(--warn)' }}>Your health check had a "Yes" — please get medical advice if you haven't yet.</p>}
      </div>

      <div className="card src">
        <b>Workout sources</b>
        <p className="muted small">Workouts are adapted from these channels; test targets are anchored to the US Army Fitness Test. Full write-up: reports/Military calisthenics program.md</p>
        <ul className="cue-list">
          {SOURCES.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}
        </ul>
      </div>

      <button className="btn danger block" onClick={() => confirm('Start over from scratch? This deletes all progress in your account on every device and cannot be undone.') && resetAll()}>Reset all progress</button>
      <p className="muted small" style={{ textAlign: 'center' }}>Progress is saved to your Google account in Firebase and cached on this device.</p>
    </div>
  );
}
