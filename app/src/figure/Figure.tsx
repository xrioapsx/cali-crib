import { useEffect, useRef, useState } from 'react';
import { ANIMS, type Bend, type Pose, type Pt } from './poses';

const UA = 17; // upper arm
const FA = 17; // forearm
const TH = 22; // thigh
const SH = 22; // shin
const HEAD_R = 7;
const FLOOR = 110;
const WALL_L = 20;
const WALL_R = 180;

function lerp(a: Pt, b: Pt, t: number): Pt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** Two-bone IK: returns [joint, end]. */
function ik(root: Pt, target: Pt, l1: number, l2: number, bend: Bend): [Pt, Pt] {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  let d = Math.hypot(dx, dy) || 0.001;
  const ux = dx / d;
  const uy = dy / d;
  const max = l1 + l2 - 0.01;
  if (d >= max) {
    return [
      [root[0] + ux * l1, root[1] + uy * l1],
      [root[0] + ux * max, root[1] + uy * max],
    ];
  }
  d = Math.max(d, Math.abs(l1 - l2) + 0.01);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const bx = root[0] + ux * a;
  const by = root[1] + uy * a;
  const j1: Pt = [bx - uy * h, by + ux * h];
  const j2: Pt = [bx + uy * h, by - ux * h];
  let pick: Pt;
  switch (bend) {
    case 'r': pick = j1[0] >= j2[0] ? j1 : j2; break;
    case 'l': pick = j1[0] <= j2[0] ? j1 : j2; break;
    case 'u': pick = j1[1] <= j2[1] ? j1 : j2; break;
    default: pick = j1[1] >= j2[1] ? j1 : j2;
  }
  return [pick, target];
}

const bendOf = (b: Bend | [Bend, Bend] | undefined, i: 0 | 1, def: Bend): Bend =>
  b === undefined ? def : Array.isArray(b) ? b[i] : b;

interface Solved {
  hip: Pt;
  neck: Pt;
  head: Pt;
  arms: [Pt, Pt][]; // [elbow, hand] near, far
  legs: [Pt, Pt][];
}

function solve(p: Pose): Solved {
  const tx = p.n[0] - p.h[0];
  const ty = p.n[1] - p.h[1];
  const tl = Math.hypot(tx, ty) || 1;
  const head: Pt = p.hd ?? [p.n[0] + (tx / tl) * 9, p.n[1] + (ty / tl) * 9];
  const hands = [p.a[0], p.a[1] ?? p.a[0]];
  const feet = [p.l[0], p.l[1] ?? p.l[0]];
  return {
    hip: p.h,
    neck: p.n,
    head,
    arms: hands.map((t, i) => ik(p.n, t, UA, FA, bendOf(p.eb, i as 0 | 1, 'd'))),
    legs: feet.map((t, i) => ik(p.h, t, TH, SH, bendOf(p.kb, i as 0 | 1, 'r'))),
  };
}

function mix(a: Pose, b: Pose, t: number): Pose {
  const m = (x: Pt | undefined, y: Pt | undefined, fb: Pt): Pt => lerp(x ?? fb, y ?? fb, t);
  const pick = <T,>(x: T, y: T | undefined) => (t < 0.5 || y === undefined ? x : y);
  return {
    h: lerp(a.h, b.h, t),
    n: lerp(a.n, b.n, t),
    hd: a.hd || b.hd ? m(a.hd, b.hd, lerp(a.n, b.n, t)) : undefined,
    a: [lerp(a.a[0], b.a[0], t), m(a.a[1] ?? a.a[0], b.a[1] ?? b.a[0], a.a[0])],
    l: [lerp(a.l[0], b.l[0], t), m(a.l[1] ?? a.l[0], b.l[1] ?? b.l[0], a.l[0])],
    eb: pick(a.eb, b.eb),
    kb: pick(a.kb, b.kb),
  };
}

const line = (a: Pt, b: Pt) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setR(mq.matches);
    const on = () => setR(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return r;
}

export function Figure({ anim, size = 'md', paused = false, still }: { anim: string; size?: 'sm' | 'md' | 'lg'; paused?: boolean; still?: 'a' | 'b' }) {
  const def = ANIMS[anim];
  const [t, setT] = useState(0);
  const raf = useRef(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!def?.b || paused || reduced) {
      setT(def?.b ? 1 : 0);
      return;
    }
    const dur = def.dur ?? 2400;
    const start = performance.now();
    const tick = (now: number) => {
      const phase = ((now - start) % dur) / dur;
      setT((1 - Math.cos(phase * Math.PI * 2)) / 2);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [anim, def, paused, reduced]);

  if (!def) return null;
  const tt = still === 'a' ? 0 : still === 'b' ? 1 : t;
  const pose = def.b ? mix(def.a, def.b, tt) : def.a;
  const s = solve(pose);

  return (
    <svg className={`figure figure-${size}`} viewBox="0 -14 200 134" role="img" aria-label="Exercise illustration">
      {def.wall === 'r' && <rect x={WALL_R} y={-14} width={20} height={124} className="fig-wall" />}
      {def.wall === 'l' && <rect x={0} y={-14} width={WALL_L} height={124} className="fig-wall" />}
      <line x1={0} y1={FLOOR} x2={200} y2={FLOOR} className="fig-floor" />
      <g className="fig-far">
        <path d={line(s.hip, s.legs[1][0]) + line(s.legs[1][0], s.legs[1][1])} />
        <path d={line(s.neck, s.arms[1][0]) + line(s.arms[1][0], s.arms[1][1])} />
      </g>
      <g className="fig-near">
        <path d={line(s.hip, s.neck)} />
        <path d={line(s.hip, s.legs[0][0]) + line(s.legs[0][0], s.legs[0][1])} />
        <path d={line(s.neck, s.arms[0][0]) + line(s.arms[0][0], s.arms[0][1])} />
        <circle cx={s.head[0]} cy={s.head[1]} r={HEAD_R} className="fig-head" />
      </g>
    </svg>
  );
}
