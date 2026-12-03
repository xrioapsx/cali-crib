import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

import { Figure } from './figure/Figure.tsx';
import { ANIMS } from './figure/poses.ts';

// Dev-only illustration gallery: open /?gallery
const gallery = import.meta.env.DEV && new URLSearchParams(location.search).has('gallery');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {gallery ? (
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
