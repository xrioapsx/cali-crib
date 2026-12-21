// Import screen: pick a Strava or Garmin Connect CSV export, review what was found, then add it to My exercises.
import { useState } from 'react';
import { activity } from '../data/activities';
import { setAge } from '../state/log';
import { MAX_LOG, applyImport, planImport, readExport, type Plan } from '../state/importer';
import { useAppState } from '../state/store';

const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export function ImportSheet({ onClose }: { onClose: () => void }) {
  const s = useAppState();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ageText, setAgeText] = useState(s.age ? String(s.age.years) : '');
  const [done, setDone] = useState<{ added: number; replaced: number; cut: number } | null>(null);

  const pick = async (f: File | undefined) => {
    setErr(null);
    setPlan(null);
    setDone(null);
    if (!f) return;
    if (/\.zip$/i.test(f.name)) {
      setErr('That’s the whole zip. Unzip it first, then pick the activities.csv file inside.');
      return;
    }
    const parsed = readExport(await f.text());
    if (!parsed) {
      setErr('This doesn’t look like a Strava activities.csv or a Garmin Connect activities export.');
      return;
    }
    if (!parsed.rows.length) {
      setErr('No activities could be read from this file.');
      return;
    }
    setPlan(planImport(s, parsed));
  };

  const age = parseInt(ageText, 10);
  const ageOk = age >= 10 && age <= 100;
  const room = Math.max(0, MAX_LOG - s.log.length);

  const go = () => {
    if (!plan) return;
    if (ageOk && (!s.age || s.age.years !== age)) setAge(age);
    setDone(applyImport(plan, ageOk ? age : undefined));
    setPlan(null);
  };

  return (
    <div className="sheet">
      <div className="sheet-head">
        <button className="iconbtn" aria-label="Close" onClick={onClose}>✕</button>
        <div className="grow">
          <div className="eyebrow">My exercises</div>
          <b>Import from Strava or Garmin</b>
        </div>
      </div>
      <div className="screen full">
        <div className="card">
          <b>1 · Get your export file</b>
          <details>
            <summary className="small"><b>Strava</b></summary>
            <ol className="small muted import-steps">
              <li>On strava.com: Settings → My Account → <b>Download or delete your account</b> → Get started → <b>Request your archive</b>.</li>
              <li>Strava emails you a zip (can take a few hours). Download and unzip it.</li>
              <li>Inside is <b>activities.csv</b> — that’s the file to pick below.</li>
            </ol>
          </details>
          <details>
            <summary className="small"><b>Garmin Connect</b></summary>
            <ol className="small muted import-steps">
              <li>On connect.garmin.com (in a browser): <b>Activities → All Activities</b>.</li>
              <li>Scroll down until every activity you want is loaded (only loaded rows are exported).</li>
              <li>Tap <b>Export CSV</b> at the top right. Pick that file below.</li>
            </ol>
            <p className="small muted">If your Garmin account uses miles, switch it to metric first — the file has no units.</p>
          </details>
        </div>

        <label className="btn primary block" style={{ position: 'relative', overflow: 'hidden' }}>
          2 · Choose CSV file
          <input type="file" accept=".csv,text/csv" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>

        {err && <div className="notice small" role="alert">{err}</div>}

        {done && (
          <div className="notice info" role="status">
            <b>Imported {done.added} activit{done.added === 1 ? 'y' : 'ies'}.</b>
            {done.replaced > 0 && <> Replaced {done.replaced} hand-logged entr{done.replaced === 1 ? 'y' : 'ies'}.</>}
            {done.cut > 0 && <> {done.cut} older ones were left out to keep your log under {MAX_LOG} entries.</>}
            <div className="small muted" style={{ marginTop: 6 }}>They’re in Log and Stats now. Only the last 30 days count toward your panda and streak.</div>
          </div>
        )}

        {plan && (
          <div className="card">
            <div className="eyebrow">{plan.source === 'strava' ? 'Strava' : 'Garmin Connect'} file</div>
            <b style={{ fontSize: 20 }}>{plan.rows.length} activities</b>
            <div className="muted small">{fmtDay(plan.from)} – {fmtDay(plan.to)}</div>
            <table className="mini">
              <thead><tr><th>In the file</th><th>Becomes</th><th style={{ textAlign: 'right' }}>#</th></tr></thead>
              <tbody>
                {plan.byType.map((t) => (
                  <tr key={t.type}><td>{t.type}</td><td>{activity(t.act)?.name}</td><td style={{ textAlign: 'right' }}>{t.n}</td></tr>
                ))}
              </tbody>
            </table>
            <ul className="small muted import-steps">
              <li><b>{plan.fresh.length}</b> new{plan.already ? `, ${plan.already} already imported from Strava or Garmin (skipped)` : ''}.</li>
              {plan.replaces > 0 && <li>{plan.replaces} entr{plan.replaces === 1 ? 'y' : 'ies'} you logged by hand will be <b>replaced</b> by the imported one (same activity, same day).</li>}
              {plan.unreadable > 0 && <li>{plan.unreadable} row{plan.unreadable === 1 ? ' was' : 's were'} skipped (no date or time).</li>}
              {plan.fresh.length > room && <li>Only the newest {room} fit (your log is capped at {MAX_LOG} entries).</li>}
              <li>Older than 30 days: shows in Log and Stats, but doesn’t count toward your panda or streak.</li>
            </ul>
            {plan.hasHr && (
              <label className="numfield">
                <span className="small"><b>Your age</b> — sets Easy / Moderate / Hard from heart rate (asked once)</span>
                <input className="input" inputMode="numeric" placeholder="e.g. 32" value={ageText} onChange={(e) => setAgeText(e.target.value.replace(/\D/g, '').slice(0, 3))} />
                <span className="muted small">{ageOk ? `Max heart rate ≈ ${Math.round(208 - 0.7 * age)} bpm.` : 'Leave empty to import everything as Moderate.'}</span>
              </label>
            )}
            <button className="btn primary block" disabled={!plan.fresh.length || !room} onClick={go}>
              {plan.fresh.length ? `Import ${Math.min(plan.fresh.length, room)} activities` : 'Nothing new to import'}
            </button>
          </div>
        )}

        <p className="muted small">The file is read on your phone. Only the activities you import are saved to your account.</p>
      </div>
    </div>
  );
}
