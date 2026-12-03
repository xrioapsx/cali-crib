import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { watchAuth } from './cloud/firebase';
import { startSync, useSyncStatus } from './cloud/sync';
import { Loading, SignIn } from './ui/SignIn';
import { buildSession, type BuiltSession } from './data/session';
import { GATES } from './data/tests';
import { completeSession, setState, useAppState } from './state/store';
import { Home } from './ui/Home';
import { ExerciseDetail, Library } from './ui/Library';
import { More } from './ui/More';
import { Onboarding } from './ui/Onboarding';
import { Player } from './ui/Player';
import { Progress } from './ui/Progress';
import { TestRunner, Tests } from './ui/Tests';

type Tab = 'home' | 'tests' | 'library' | 'progress' | 'more';

const ICONS: Record<Tab, React.ReactNode> = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />,
  tests: <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3" />,
  library: <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5M8 7h7" />,
  progress: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={3.5} />,
};
const LABELS: Record<Tab, string> = { home: 'Today', tests: 'Tests', library: 'Library', progress: 'Progress', more: 'More' };

export default function App() {
  const s = useAppState();
  const [tab, setTab] = useState<Tab>('home');
  const [session, setSession] = useState<{ b: BuiltSession; counts: boolean } | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const [placement, setPlacement] = useState(false);
  const [ankle, setAnkle] = useState(false);
  const [user, setUser] = useState<User | null | undefined>(undefined); // undefined = still checking
  const sync = useSyncStatus();

  useEffect(
    () =>
      watchAuth((u) => {
        setUser(u);
        setTab('home');
        setSession(null);
        void startSync(u);
      }),
    [],
  );

  if (user === undefined) return <div className="app"><Loading text="Starting up…" /></div>;
  if (!user) return <div className="app"><SignIn /></div>;
  if (sync === 'loading') return <div className="app"><Loading /></div>;

  if (!s.onboarded)
    return (
      <div className="app">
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

  if (ankle) {
    const item = GATES[4].groups.find((g) => g.pattern === 'legs')!.items.find((i) => i.kind === 'ankle')!;
    return <div className="app"><TestRunner item={item} placement onClose={() => setAnkle(false)} /></div>;
  }

  return (
    <div className="app">
      {tab === 'home' && (
        <Home
          onStart={(b) => setSession({ b, counts: true })}
          onOpenExercise={setDetail}
          onAnkle={() => setAnkle(true)}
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
