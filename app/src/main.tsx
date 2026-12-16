import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

import { Figure } from './figure/Figure.tsx';
import { ANIMS } from './figure/poses.ts';

import { LEGACY_KEY, fresh } from './state/store.ts';
import { Player } from './ui/Player.tsx';
import { buildSession } from './data/session.ts';
import { Panda, type PandaMove } from './figure/Panda.tsx';

// Progress handed over by the old GitHub Pages address (it forwards here with #import=<base64 JSON>).
// It is stored as "pre-account" progress, which sign-in merges into the account (keeping the further one).
{
  const m = location.hash.match(/^#import=(.+)$/);
  if (m) {
    try {
      const json = decodeURIComponent(escape(atob(decodeURIComponent(m[1]))));
      const incoming = JSON.parse(json);
      const existing = localStorage.getItem(LEGACY_KEY);
      if (incoming && typeof incoming === 'object' && !existing) localStorage.setItem(LEGACY_KEY, json);
    } catch {
      /* ignore a damaged hand-over */
    }
    history.replaceState(null, '', location.pathname + location.search);
  }
}

// Dev-only illustration gallery: open /?gallery
const gallery = import.meta.env.DEV && new URLSearchParams(location.search).has('gallery');
// Dev-only workout player preview without signing in: open /?player=fullA (any session kind)
// Dev-only panda stages: open /?pandas
const pandas = import.meta.env.DEV && new URLSearchParams(location.search).has('pandas');
const playerKind = import.meta.env.DEV ? new URLSearchParams(location.search).get('player') : null;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {pandas ? (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, padding: 8 }}>
        {([[0, 'idle', 'tired'], [0, 'squat', 'ok'], [1, 'jacks', 'ok'], [2, 'punch', 'ok'], [3, 'curl', 'ok'], [4, 'flex', 'happy'], [5, 'jacks', 'happy'], [5, 'punch', 'ok'], [3, 'idle', 'tired']] as const).map(([st, mv, md], i) => (
          <div key={i} style={{ background: '#14181d', borderRadius: 8, padding: 4, textAlign: 'center', color: '#9aa4b2', fontSize: 12 }}>
            <Panda stage={st} mood={md} move={mv as PandaMove} size={200} />
            stage {st} · {mv} · {md}
          </div>
        ))}
      </div>
    ) : playerKind ? (
      <Player
        session={buildSession({ ...fresh(), onboarded: true, level: Number(new URLSearchParams(location.search).get("tier") ?? 2) }, playerKind as Parameters<typeof buildSession>[1])}
        onExit={() => location.reload()}
        onFinish={() => location.reload()}
      />
    ) : gallery ? (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, padding: 8 }}>
        {Object.keys(ANIMS).slice(+(new URLSearchParams(location.search).get('from') ?? 0), +(new URLSearchParams(location.search).get('from') ?? 0) + 12).flatMap((k) => (['a', 'b'] as const).map((f) => (
          <div key={k + f} style={{ background: '#14181d', borderRadius: 8, padding: 4 }}>
            <Figure anim={k} size="lg" still={f} />
            <div style={{ fontSize: 11, color: '#9aa4b2' }}>{k} {f}</div>
          </div>
        )))}
      </div>
    ) : (
      <App />
    )}
  </StrictMode>,
);
