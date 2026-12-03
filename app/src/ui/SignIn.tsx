import { useEffect, useState } from 'react';
import { redirectResult, signInWithGoogle } from '../cloud/firebase';
import { firebaseConfigured } from '../cloud/firebase-config';
import { Figure } from '../figure/Figure';

const MESSAGES: Record<string, string> = {
  'auth/popup-closed-by-user': 'Sign-in was closed before it finished. Try again.',
  'auth/unauthorized-domain': 'This web address is not allowed in Firebase yet (Authentication → Settings → Authorized domains).',
  'auth/network-request-failed': 'No internet connection. Connect and try again.',
  'auth/operation-not-allowed': 'Google sign-in is not turned on in Firebase yet (Authentication → Sign-in method).',
};

export function SignIn() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    void redirectResult.then((code) => {
      if (code) setErr(MESSAGES[code] ?? `Sign-in failed (${code}). Try again.`);
    });
  }, []);

  const go = async () => {
    setErr('');
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      setErr(MESSAGES[code] ?? `Sign-in failed${code ? ` (${code})` : ''}. Try again.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="screen full">
      <div style={{ marginTop: 24 }}>
        <Figure anim="pushup" size="lg" />
      </div>
      <div className="eyebrow">CaliCrib · home calisthenics</div>
      <h1 className="title">From zero to solid fundamentals. Floor and wall only.</h1>
      <p className="muted">
        Sign in with Google so your level, tests and streak are saved to your account — switch phones or clear your browser and pick up exactly where you left off.
      </p>
      <div className="grow" />
      {!firebaseConfigured && <div className="notice">Cloud saving isn't set up yet (missing Firebase config).</div>}
      {err && <div className="notice" role="alert">{err}</div>}
      <button className="btn primary block" onClick={go} disabled={busy || !firebaseConfigured}>
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        {busy ? 'Signing in…' : 'Continue with Google'}
      </button>
      <p className="muted small" style={{ textAlign: 'center' }}>We only store your training progress and email. Nothing is shared.</p>
    </div>
  );
}

export function Loading({ text = 'Loading your progress…' }: { text?: string }) {
  return (
    <div className="screen full" style={{ justifyContent: 'center', textAlign: 'center' }}>
      <Figure anim="march" size="md" />
      <p className="muted">{text}</p>
    </div>
  );
}
