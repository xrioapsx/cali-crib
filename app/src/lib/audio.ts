import { getState } from '../state/store';

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new C();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Call from a user gesture (e.g. Start button) so iOS allows audio later. */
export function unlockAudio() {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  g.gain.value = 0.0001;
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.01);
}

export function beep(freq = 880, ms = 120, vol = 0.25, force = false) {
  if (!force && !getState().sound) return;
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  const t = c.currentTime;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + ms / 1000 + 0.02);
}

export const cue = {
  tick: () => beep(660, 70, 0.15),
  /** Final countdown, n = 5 … 1 seconds left: each beep higher and louder, so you can hear the end coming. */
  final: (n: number) => {
    const k = 5 - Math.max(1, Math.min(5, n)); // 0 at 5 s left … 4 at 1 s left
    beep(620 + k * 110, 150, 0.22 + k * 0.05);
    vibrate(k === 4 ? 120 : 40);
  },
  go: () => beep(990, 220, 0.3),
  done: () => {
    beep(784, 140, 0.3);
    setTimeout(() => beep(1046, 220, 0.3), 160);
  },
  down: () => beep(520, 60, 0.35, true),
  up: () => beep(880, 60, 0.35, true),
};

export function vibrate(ms: number | number[]) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ignore */
  }
}

/** Keep the screen on during a workout where supported. */
export async function keepAwake(): Promise<() => void> {
  try {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    const lock = await nav.wakeLock?.request('screen');
    return () => void lock?.release();
  } catch {
    return () => {};
  }
}
