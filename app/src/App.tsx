import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { watchAuth } from './cloud/firebase';
import { startSync, useSyncStatus } from './cloud/sync';
import { Loading, SignIn } from './ui/SignIn';
import { buildSession, type BuiltSession } from './data/session';
import { completeSession, setState, useAppState } from './state/store';
import { Home } from './ui/Home';
import { Hub, type Mode } from './ui/Hub';
import { PandaPage } from './ui/PandaPage';
import { LogDay, LogStats } from './ui/Log';
import { RunPlan } from './ui/RunPlan';
import { ExerciseDetail, Library } from './ui/Library';
import { More } from './ui/More';
import { Onboarding } from './ui/Onboarding';
import { Player } from './ui/Player';
import { Progress } from './ui/Progress';
import { Tests } from './ui/Tests';

type Tab = 'home' | 'tests' | 'library' | 'progress' | 'more';

const ICONS: Record<Tab, React.ReactNode> = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />,
  tests: <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3" />,
  library: <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5M8 7h7" />,
  progress: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={3.5} />,
};
const LABELS: Record<Tab, string> = { home: 'Today', tests: 'Tests', library: 'Library', progress: 'Progress', more: 'More' };

// Dev-only: /?devapp runs the app without signing in (progress kept in memory only).
const DEV_NO_AUTH = import.meta.env.DEV && new URLSearchParams(location.search).has('devapp');

export default function App() {
  const s = useAppState();
  const [mode, setMode] = useState<Mode | null>(null); // null = start screen with the two main menus
  const [pandaOpen, setPandaOpen] = useState(false);
  const [logTab, setLogTab] = useState<'day' | 'stats'>('day');
  const [tab, setTab] = useState<Tab>('home');
  const [session, setSession] = useState<{ b: BuiltSession; counts: boolean } | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const [placement, setPlacement] = useState(false);
  const [user, setUser] = useState<User | null | undefined>(DEV_NO_AUTH ? ({ displayName: 'Dev', email: 'dev only', photoURL: null } as User) : undefined); // undefined = still checking
  const sync = useSyncStatus();

  useEffect(
    () =>
      DEV_NO_AUTH ? undefined : watchAuth((u) => {
        setUser(u);
        setMode(null);
        setTab('home');
        setSession(null);
        void startSync(u);
      }),
    [],
  );

  if (user === undefined) return <div className="app"><Loading text="Starting up…" /></div>;
  if (!user) return <div className="app"><SignIn /></div>;
  if (sync === 'loading' && !DEV_NO_AUTH) return <div className="app"><Loading /></div>;

  const modebar = (title: string) => (
    <div className="modebar">
      <button onClick={() => { setMode(null); setDetail(null); }} aria-label="Back to main menu">‹ Menu</button>
      <span className="muted small">{title}</span>
    </div>
  );

  if (!mode && pandaOpen) return <div className="app"><PandaPage onClose={() => setPandaOpen(false)} /></div>;
  if (!mode) return <div className="app"><Hub onPick={(m) => { setMode(m); setTab('home'); setLogTab('day'); }} onPanda={() => setPandaOpen(true)} /></div>;

  if (mode === 'run')
    return (
      <div className="app">
        {modebar('Run plan')}
        <RunPlan onLog={() => { setMode('log'); setLogTab('day'); }} onProgram={() => { setMode('program'); setTab('home'); }} />
      </div>
    );

  if (mode === 'log')
    return (
      <div className="app">
        {modebar('My exercises')}
        {logTab === 'day' ? <LogDay /> : <LogStats />}
        <nav className="tabs" aria-label="My exercises">
          <div className="tabs-inner" style={{ gridTemplateColumns: '1fr 1fr' }}>
            {(['day', 'stats'] as const).map((t) => (
              <button key={t} className={`tab ${logTab === t ? 'on' : ''}`} aria-current={logTab === t ? 'page' : undefined} onClick={() => setLogTab(t)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  {t === 'day' ? <path d="M9 5h11M9 12h11M9 19h11M4 5h.01M4 12h.01M4 19h.01" /> : ICONS.progress}
                </svg>
                {t === 'day' ? 'Log' : 'Stats'}
              </button>
            ))}
          </div>
        </nav>
      </div>
    );

  if (!s.onboarded)
    return (
      <div className="app">
        {modebar('Calisthenics program')}
        <Onboarding onPlacement={() => { setPlacement(true); setTab('tests'); }} />
      </div>
    );

  if (session)
    return (
      <Player
        session={session.b}
        onExit={() => setSession(null)}
        onHandoff={() => {
          if (session.counts) completeSession(session.b.kind, 0);
          setSession(null);
          setTab('tests');
        }}
        onFinish={(sec) => {
          if (session.counts) completeSession(session.b.kind, sec);
          setSession(null);
        }}
      />
    );

  if (detail) return <div className="app"><ExerciseDetail id={detail} onClose={() => setDetail(null)} /></div>;

  return (
    <div className="app">
      {modebar('Calisthenics program')}
      {tab === 'home' && (
        <Home
          onStart={(b) => setSession({ b, counts: true })}
          onOpenExercise={setDetail}
          onTests={() => setTab('tests')}
        />
      )}
      {tab === 'tests' && (
        <Tests
          placement={placement}
          onWarmup={() => setSession({ b: buildSession(s, 'test'), counts: false })}
          onPlacementDone={() => {
            setPlacement(false);
            setState((x) => ({ ...x, placementDone: true }));
            setTab('home');
          }}
        />
      )}
      {tab === 'library' && <Library onOpen={setDetail} />}
      {tab === 'progress' && <Progress />}
      {tab === 'more' && <More user={user} />}
      <nav className="tabs" aria-label="Main">
        <div className="tabs-inner">
          {(Object.keys(LABELS) as Tab[]).map((t) => (
            <button key={t} className={`tab ${tab === t ? 'on' : ''}`} aria-current={tab === t ? 'page' : undefined} onClick={() => setTab(t)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{ICONS[t]}</svg>
              {LABELS[t]}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
