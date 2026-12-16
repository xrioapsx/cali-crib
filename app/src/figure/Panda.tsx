// The CaliCrib panda: an animated SVG cartoon, from round couch panda (stage 0) to buff champion (stage 5).
// It is a small rig (body, legs, upper arms, forearms) moved by CSS keyframes in index.css (classes pd-*).
import { useEffect, useState } from 'react';

export type PandaMood = 'happy' | 'ok' | 'tired';
export type PandaMove = 'idle' | 'squat' | 'jacks' | 'punch' | 'curl' | 'flex';

export const MOVE_LABEL: Record<PandaMove, string> = {
  idle: 'resting',
  squat: 'squats',
  jacks: 'jumping jacks',
  punch: 'boxing',
  curl: 'bicep curls',
  flex: 'flexing',
};

/** Workouts the panda knows at each stage (tougher ones unlock as it gets stronger). */
export function movesFor(stage: number): PandaMove[] {
  const m: PandaMove[] = ['squat', 'jacks'];
  if (stage >= 2) m.push('punch');
  if (stage >= 3) m.push('curl', 'flex');
  return m;
}

/** Cycles through the panda's workouts every few seconds (rests when tired). */
export function usePandaMove(stage: number, mood: PandaMood, every = 6000): PandaMove {
  const moves = movesFor(stage);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (mood === 'tired') return;
    const id = setInterval(() => setI((x) => x + 1), every);
    return () => clearInterval(id);
  }, [mood, every]);
  return mood === 'tired' ? 'idle' : moves[i % moves.length];
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function Panda({ stage, mood = 'ok', move = 'idle', size = 200, animate = true }: { stage: number; mood?: PandaMood; move?: PandaMove; size?: number; animate?: boolean }) {
  const t = Math.max(0, Math.min(5, stage)) / 5; // 0 = fat, 1 = buff
  const bellyRx = lerp(66, 40, t);
  const bellyRy = lerp(60, 50, t);
  const bellyCy = lerp(160, 150, t);
  const shoulder = lerp(34, 52, t); // half-width of the black shoulder band
  const bicep = lerp(0, 9, Math.max(0, (stage - 1) / 4));
  const legX = lerp(30, 24, t);
  const ink = '#16181c';
  const fur = '#f6f4ee';
  const shade = '#dcd8cc';
  const accent = 'var(--accent, #c6ff3d)';
  const sleepy = mood === 'tired';
  const shown: PandaMove = animate ? move : stage >= 3 ? 'flex' : 'idle';
  // fat pandas' arms rest further out, around the belly
  const shoulderX = Math.max(shoulder - 6, bellyRx - 18);

  const arm = (side: 1 | -1) => (
    <g key={side} transform={`translate(${100 + side * shoulderX} 112) scale(${-side} 1)`} className={side === 1 ? 'pd-R' : 'pd-L'}>
      <g className="pd-upper">
        <ellipse cx="0" cy="17" rx={12 + bicep * 0.35} ry="21" fill={ink} />
        {bicep > 0 && <ellipse cx="2" cy="14" rx={bicep * 0.9} ry={bicep * 1.1} fill={ink} />}
        <g transform="translate(0 34)">
          <g className="pd-fore">
            <ellipse cx="0" cy="13" rx="10.5" ry="16" fill={ink} />
            <circle cx="0" cy="30" r="10.5" fill={ink} />
            {stage >= 4 && <rect x="-11" y="19" width="22" height="7" rx="3" fill={accent} />}
            {stage === 0 && shown === 'idle' && side === -1 && (
              // a donut snack in hand
              <g transform="translate(-4 36)">
                <circle r="12" fill="#f3a6c8" />
                <circle r="4.2" fill={fur} />
                <circle cx="-5" cy="-5" r="1.5" fill="#fff" />
                <circle cx="5" cy="-3" r="1.5" fill="#7fd1ff" />
                <circle cx="1" cy="7" r="1.5" fill="#ffe27a" />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );

  const leg = (side: 1 | -1) => (
    <g key={side} transform={`translate(${100 + side * legX} 206) scale(${side} 1)`}>
      <g className="pd-leg">
        <ellipse cx="0" cy="0" rx="20" ry="15" fill={ink} />
      </g>
    </g>
  );

  return (
    <svg
      viewBox="-10 8 220 228"
      width={size}
      height={size * 1.04}
      className={`panda ${animate ? `pd-anim move-${shown} mood-${mood}` : `move-${shown}`}`}
      role="img"
      aria-label={`Panda ${sleepy ? 'resting' : `doing ${MOVE_LABEL[shown]}`}`}
    >
      {/* backdrop so the black fur reads on the dark theme */}
      <circle cx="100" cy="122" r="108" fill="#e4ecd2" />
      <ellipse className="pd-shadow" cx="100" cy="222" rx={bellyRx + 8} ry="6" fill="rgba(0,0,0,0.18)" />
      <g className="pd-legs">{[leg(-1), leg(1)]}</g>
      <g className="pd-root">
        {/* shoulder band */}
        <ellipse cx="100" cy="118" rx={shoulder} ry={lerp(20, 24, t)} fill={ink} />
        {/* belly / torso */}
        <g className="pd-breathe">
          <ellipse cx="100" cy={bellyCy} rx={bellyRx} ry={bellyRy} fill={fur} stroke={ink} strokeWidth="3" />
          {stage <= 1 && <ellipse cx="100" cy={bellyCy + 12} rx={bellyRx * 0.6} ry={bellyRy * 0.5} fill={shade} opacity="0.55" />}
          {stage >= 3 && (
            <g stroke={shade} strokeWidth="3" fill="none" strokeLinecap="round">
              <path d="M 74 128 Q 88 140 100 136" />
              <path d="M 126 128 Q 112 140 100 136" />
            </g>
          )}
          {stage >= 4 && (
            <g fill={shade}>
              {[0, 1, 2].map((r) => [-1, 1].map((c) => <rect key={`${r}${c}`} x={100 + c * 9 - 7} y={146 + r * 14} width="14" height="11" rx="4" />))}
            </g>
          )}
          {stage === 5 && (
            <g>
              <rect x={100 - bellyRx + 4} y={186} width={(bellyRx - 4) * 2} height="12" rx="5" fill="#d4a017" />
              <ellipse cx="100" cy="192" rx="15" ry="10" fill="#ffd54a" stroke="#b8860b" strokeWidth="2" />
              <circle cx="100" cy="192" r="4" fill="#b8860b" />
            </g>
          )}
        </g>
        {[arm(-1), arm(1)]}
        {/* head */}
        <g className="pd-head">
          <circle cx="66" cy="34" r="15" fill={ink} />
          <circle cx="134" cy="34" r="15" fill={ink} />
          <ellipse cx="100" cy="68" rx={lerp(46, 42, t)} ry="40" fill={fur} stroke={ink} strokeWidth="3" />
          {stage <= 1 && <ellipse cx="100" cy="92" rx="30" ry="10" fill={shade} opacity="0.5" />}
          {stage >= 2 && (
            <g>
              <path d="M 57 52 Q 100 38 143 52 L 143 60 Q 100 46 57 60 Z" fill={accent} />
              <g className="pd-ribbon">
                <path d="M 141 54 l 16 -6 l -4 10 l 8 6 l -18 -2 Z" fill={accent} />
              </g>
            </g>
          )}
          <ellipse cx="82" cy="68" rx="12" ry="15" fill={ink} transform="rotate(25 82 68)" />
          <ellipse cx="118" cy="68" rx="12" ry="15" fill={ink} transform="rotate(-25 118 68)" />
          {sleepy ? (
            <g stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round">
              <path d="M 77 70 Q 83 74 89 70" />
              <path d="M 111 70 Q 117 74 123 70" />
            </g>
          ) : (
            <g className="pd-eyes">
              <circle cx="84" cy="67" r="5.5" fill="#fff" />
              <circle cx="116" cy="67" r="5.5" fill="#fff" />
              <circle cx={stage >= 3 ? 85 : 84} cy="68" r="3" fill={ink} />
              <circle cx={stage >= 3 ? 115 : 116} cy="68" r="3" fill={ink} />
              <circle cx="85.5" cy="65.5" r="1.2" fill="#fff" />
              <circle cx="117.5" cy="65.5" r="1.2" fill="#fff" />
            </g>
          )}
          {stage >= 3 && !sleepy && (
            <g stroke={ink} strokeWidth="3" strokeLinecap="round">
              <path d="M 76 55 L 90 59" />
              <path d="M 124 55 L 110 59" />
            </g>
          )}
          <ellipse cx="100" cy="82" rx="6" ry="4.5" fill={ink} />
          {sleepy ? (
            <path d="M 93 94 Q 100 90 107 94" stroke={ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          ) : mood === 'happy' || shown === 'flex' ? (
            <path d="M 91 89 Q 100 99 109 89" stroke={ink} strokeWidth="2.5" fill="#e86b7a" strokeLinecap="round" />
          ) : (
            <path d="M 93 90 Q 100 96 107 90" stroke={ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          )}
          {(stage <= 1 || mood === 'happy') && (
            <g fill="#f3a6c8" opacity="0.6">
              <ellipse cx="72" cy="86" rx="6" ry="3.5" />
              <ellipse cx="128" cy="86" rx="6" ry="3.5" />
            </g>
          )}
          {animate && !sleepy && shown !== 'idle' && shown !== 'flex' && (
            <g className="pd-sweat">
              <path d="M 140 66 q 4 7 0 10 q -4 -3 0 -10 Z" fill="#7fd1ff" />
            </g>
          )}
        </g>
      </g>
      {sleepy && (
        <g className="pd-zzz" fill="#7d8794" fontWeight="800" fontFamily="system-ui, sans-serif">
          <text x="150" y="44" fontSize="18">z</text>
          <text x="164" y="30" fontSize="13">z</text>
        </g>
      )}
    </svg>
  );
}
