import type { User } from 'firebase/auth';
import { signOut } from '../cloud/firebase';
import { syncError, useSyncStatus } from '../cloud/sync';
import { LEVELS } from '../data/program';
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
  ['ACSM 2026 resistance training position stand', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823'],
  ['Training frequency & strength (Grgic 2018)', 'https://pubmed.ncbi.nlm.nih.gov/29470825'],
  ['Weekly set volume & strength (Ralston 2017)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5684266'],
  ['Repeated-bout effect (Nosaka)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6195649'],
  ['r/bodyweightfitness Recommended Routine (2019 copy)', 'https://gist.github.com/fi0/d13d851347c8e29e1a3e0ec7042fe149'],
  ['Antranik bodyweight routine', 'https://antranik.org/bodyweight-training/'],
  ['Push-up kinetics by variation (Ebben)', 'https://ojs.ub.uni-konstanz.de/cpa/article/view/4457'],
  ['Push-up capacity & CVD, 80 bpm protocol (Yang 2019)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6484614'],
  ['Plank norms (Strand 2014)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4096102'],
  ['Static stretching & strength (Chaabene 2019)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6895680'],
  ['Cool-down evidence (Van Hooren & Peake 2018)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5999142'],
  ['Habit formation (Lally / UCL)', 'https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit'],
  ['Scapular stabilisation meta-analysis (Zhong 2024)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10940535'],
  ['Prone raise trapezius EMG (Ekstrom 2003)', 'https://pubmed.ncbi.nlm.nih.gov/12774999/'],
  ['Weight-bearing lunge test', 'https://www.physio-pedia.com/Weight-bearing_Lunge_Test'],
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
        <div className="row between small">
          <span>Single-leg path</span>
          <div className="seg" style={{ width: 200 }}>
            <button className={s.branch === 'pistol' ? 'on' : ''} onClick={() => setState((x) => ({ ...x, branch: 'pistol' }))}>Pistol</button>
            <button className={s.branch === 'shrimp' ? 'on' : ''} onClick={() => setState((x) => ({ ...x, branch: 'shrimp' }))}>Shrimp</button>
          </div>
        </div>
        {s.ankle && <p className="muted small">Ankle check: left {s.ankle.left} cm, right {s.ankle.right} cm.</p>}
      </div>

      <div className="card">
        <b>How the program works</b>
        <ul className="cue-list">
          <li>Each muscle pattern is trained hard twice a week, 72 hours apart (ACSM 2026: ≥2×/week, ≥2 sets, stop 2–3 reps short of failure).</li>
          <li>Easy days keep the habit daily without piling up soreness.</li>
          <li>Within a level, climb the rep range — add a rep per set when you can.</li>
          <li>Level tests open after {14} days at a level. Passed items are kept; failed items can be retried after 14 days.</li>
          <li>Deload: if reps drop two sessions in a row or soreness lasts &gt;72 h, halve your sets for a week.</li>
        </ul>
        <table className="mini">
          <tbody>
            {LEVELS.map((L) => (
              <tr key={L.n}><th>L{L.n}</th><td><b>{L.name}</b><br /><span className="muted">{L.summary}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="notice small">
        <b>About pulling:</b> with only a floor and wall, nothing properly trains your lats or biceps. The upper-back exercises build shoulder-blade
        control and posture, but don't replace rows or pull-ups. A doorway pull-up bar is the single best upgrade if you ever want one — it's optional.
      </div>

      <div className="card">
        <b>Safety</b>
        <ul className="cue-list">
          <li>Stop for chest pain, dizziness, unusual shortness of breath, or sharp joint pain.</li>
          <li>Breathe continuously; avoid breath-holding — especially with high blood pressure, heart disease, pregnancy or glaucoma.</li>
          <li>Wrist pain: push-ups on fists or forearm variations. Shoulder pain: shorter range, no pike work. Knee pain: shallower squats, more bridges.</li>
          <li>Soreness that gets worse after 72 h, joint swelling, or dark urine after extreme soreness: stop and seek care.</li>
        </ul>
        {s.screening?.anyYes && <p className="small" style={{ color: 'var(--warn)' }}>Your health check had a "Yes" — please get medical advice if you haven't yet.</p>}
      </div>

      <div className="card src">
        <b>Research sources</b>
        <p className="muted small">Gate numbers are a mix of sourced standards and reasoned targets. Full report: reports/Home calisthenics beginner progression.md</p>
        <ul className="cue-list">
          {SOURCES.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}
        </ul>
      </div>

      <button className="btn danger block" onClick={() => confirm('Start over from scratch? This deletes all progress in your account on every device and cannot be undone.') && resetAll()}>Reset all progress</button>
      <p className="muted small" style={{ textAlign: 'center' }}>Progress is saved to your Google account in Firebase and cached on this device.</p>
    </div>
  );
}
