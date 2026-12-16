// The CaliCrib panda: an original animated SVG mascot (thick navy outline, slate fur, big head).
// Stage 0 is a lazy panda sitting and munching pizza; stage 5 is a buff champion with abs.
// It is a small rig (root, legs, upper arms, forearms) moved by CSS keyframes in index.css (classes pd-*).
// Each body part is drawn twice — a thick outline pass, then the fill — so overlapping shapes merge into one silhouette.
import { useEffect, useId, useState, type ReactNode } from 'react';

export type PandaMood = 'happy' | 'ok' | 'tired';
export type PandaMove = 'eat' | 'idle' | 'squat' | 'jacks' | 'punch' | 'curl' | 'flex';

export const MOVE_LABEL: Record<PandaMove, string> = {
  eat: 'eating pizza',
  idle: 'resting',
  squat: 'squats',
  jacks: 'jumping jacks',
  punch: 'boxing',
  curl: 'dumbbell curls',
  flex: 'flexing',
};

/** Workouts the panda knows at each stage (tougher ones unlock as it gets stronger). */
export function movesFor(stage: number): PandaMove[] {
  if (stage <= 0) return ['eat'];
  const m: PandaMove[] = ['squat', 'jacks'];
  if (stage >= 2) m.push('punch');
  if (stage >= 3) m.push('curl', 'flex');
  return m;
}

/** Cycles through the panda's workouts every few seconds. A tired panda goes back to snacking. */
export function usePandaMove(stage: number, mood: PandaMood, every = 6000): PandaMove {
  const moves = movesFor(stage);
  const lazy = mood === 'tired' || moves[0] === 'eat';
  const [i, setI] = useState(0);
  useEffect(() => {
    if (lazy) return;
    const id = setInterval(() => setI((x) => x + 1), every);
    return () => clearInterval(id);
  }, [lazy, every]);
  return lazy ? 'eat' : moves[i % moves.length];
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const OUT = '#1d2340'; // outline
const FUR = '#3d4466'; // "black" fur
const FUR_HI = '#59618f'; // fur highlight
const CREAM = '#fbf8ef';
const CREAM_SH = '#dfe1f0'; // cream shading
const SHORTS = '#e8475f';
const ACCENT = 'var(--accent, #c6ff3d)';
const W = 4.5; // outline width

/** Draw shapes as one outlined silhouette: outline pass underneath, fill pass on top. */
function Blob({ children, fill = FUR }: { children: ReactNode; fill?: string }) {
  return (
    <>
      <g fill={OUT} stroke={OUT} strokeWidth={W * 2} strokeLinejoin="round">{children}</g>
      <g fill={fill}>{children}</g>
    </>
  );
}

function Pizza() {
  return (
    <g transform="translate(6 30) rotate(-25)">
      <path d="M -4 -16 L 30 -6 L 2 26 Z" fill="#ffd23f" stroke={OUT} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M -6 -18 L 32 -7" stroke="#e0a458" strokeWidth="7" strokeLinecap="round" />
      <path d="M -6 -18 L 32 -7" stroke={OUT} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.5" />
      <circle cx="8" cy="-3" r="3.6" fill="#e8475f" />
      <circle cx="18" cy="-1" r="2.8" fill="#e8475f" />
      <circle cx="7" cy="10" r="3" fill="#e8475f" />
      <circle cx="14" cy="5" r="1.4" fill="#6aa84f" />
    </g>
  );
}

function Dumbbell() {
  return (
    <g transform="translate(0 34)">
      <rect x="-20" y="-3" width="40" height="6" rx="3" fill="#8a93b8" stroke={OUT} strokeWidth="2.5" />
      <rect x="-26" y="-11" width="10" height="22" rx="3" fill="#6c86b8" stroke={OUT} strokeWidth="3" />
      <rect x="16" y="-11" width="10" height="22" rx="3" fill="#6c86b8" stroke={OUT} strokeWidth="3" />
    </g>
  );
}

export function Panda({ stage, mood = 'ok', move = 'idle', size = 200, animate = true }: { stage: number; mood?: PandaMood; move?: PandaMove; size?: number; animate?: boolean }) {
  const clip = `pdh${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const st = Math.max(0, Math.min(5, stage));
  const t = st / 5; // 0 = round, 1 = buff
  const shown: PandaMove = animate ? move : st === 0 || mood === 'tired' ? 'eat' : st >= 3 ? 'flex' : 'idle';
  const sitting = shown === 'eat';
  const strong = st >= 3;
  const fierce = st >= 3 && !sitting;

  // torso dimensions (half widths)
  const sw = lerp(46, 64, t); // shoulders
  const ww = lerp(60, 34, t); // waist / belly
  const hw = lerp(50, 34, t); // hips
  const neckY = 110;
  const shY = 126;
  const waistY = 168;
  const hipY = 206;
  const a = lerp(12, 20, t); // arm thickness
  const bicep = st >= 2 ? lerp(0, 1, (st - 1) / 4) : 0;
  const legX = lerp(26, 20, t);

  const torso = `M ${120 - sw * 0.6} ${neckY}
    C ${120 - sw} ${neckY + 2} ${120 - sw - 4} ${shY} ${120 - sw} ${shY + 10}
    C ${120 - sw + 2} ${shY + 30} ${120 - ww - 2} ${waistY - 18} ${120 - ww} ${waistY}
    C ${120 - ww + 1} ${waistY + 20} ${120 - hw - 2} ${hipY - 8} ${120 - hw} ${hipY}
    L ${120 + hw} ${hipY}
    C ${120 + hw + 2} ${hipY - 8} ${120 + ww - 1} ${waistY + 20} ${120 + ww} ${waistY}
    C ${120 + ww + 2} ${waistY - 18} ${120 + sw - 2} ${shY + 30} ${120 + sw} ${shY + 10}
    C ${120 + sw + 4} ${shY} ${120 + sw} ${neckY + 2} ${120 + sw * 0.6} ${neckY} Z`;

  // pecs + abs panel for the strong stages
  const pw = sw * 0.62;
  const chest = `M 120 ${shY + 4}
    C ${120 - pw * 0.6} ${shY - 2} ${120 - pw - 4} ${shY + 2} ${120 - pw - 2} ${shY + 18}
    C ${120 - pw} ${shY + 30} ${120 - ww + 6} ${shY + 34} ${120 - ww + 8} ${waistY}
    C ${120 - ww + 10} ${hipY - 20} ${120 - hw + 10} ${hipY - 6} ${120 - hw + 12} ${hipY}
    L ${120 + hw - 12} ${hipY}
    C ${120 + hw - 10} ${hipY - 6} ${120 + ww - 10} ${hipY - 20} ${120 + ww - 8} ${waistY}
    C ${120 + ww - 6} ${shY + 34} ${120 + pw} ${shY + 30} ${120 + pw + 2} ${shY + 18}
    C ${120 + pw + 4} ${shY + 2} ${120 + pw * 0.6} ${shY - 2} 120 ${shY + 4} Z`;

  const arm = (side: 1 | -1) => (
    <g key={side} transform={`translate(${120 + side * (sw - 7)} ${shY + 2}) scale(${-side} 1)`} className={side === 1 ? 'pd-R' : 'pd-L'}>
      <g className="pd-upper">
        <Blob>
          <circle cx="0" cy="2" r={a + 3} />
          <ellipse cx="0" cy="20" rx={a} ry="22" />
          {bicep > 0 && <ellipse cx={a * 0.3} cy="17" rx={a * (0.7 + bicep * 0.35)} ry={a * (0.8 + bicep * 0.4)} />}
        </Blob>
        {strong && <ellipse cx={-a * 0.45} cy="12" rx={a * 0.3} ry="10" fill={FUR_HI} opacity="0.8" />}
        <g transform="translate(0 38)">
          <g className="pd-fore">
            <Blob>
              <ellipse cx="0" cy="13" rx={a * 0.85} ry="18" />
              <circle cx="0" cy="31" r={a * 0.85 + 2} />
            </Blob>
            <path d={`M ${-a * 0.5} ${33} q ${a * 0.25} 3 ${a * 0.5} 0 M 0 ${34} q ${a * 0.25} 3 ${a * 0.5} 0`} stroke={OUT} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
            {st >= 4 && <rect x={-a * 0.95} y="20" width={a * 1.9} height="7" rx="3" fill={ACCENT} stroke={OUT} strokeWidth="2.5" />}
            {shown === 'eat' && side === -1 && <Pizza />}
            {shown === 'curl' && <Dumbbell />}
          </g>
        </g>
      </g>
    </g>
  );

  const leg = (side: 1 | -1) => (
    <g key={side} transform={`translate(${120 + side * legX} ${hipY - 6}) scale(${side} 1)`}>
      <g className="pd-leg">
        <Blob>
          <rect x={-lerp(16, 12, t)} y="0" width={lerp(32, 24, t)} height="34" rx="10" />
          <ellipse cx="2" cy="36" rx="18" ry="10" />
        </Blob>
      </g>
    </g>
  );

  const head = (
    <g className="pd-head">
      <Blob>
        <circle cx="70" cy="34" r="21" />
        <circle cx="170" cy="34" r="21" />
      </Blob>
      <circle cx="72" cy="36" r="10" fill={FUR_HI} />
      <circle cx="168" cy="36" r="10" fill={FUR_HI} />
      <clipPath id={clip}>
        <ellipse cx="120" cy="74" rx="60" ry="50" />
      </clipPath>
      <ellipse cx="120" cy="74" rx="60" ry="50" fill={OUT} stroke={OUT} strokeWidth={W * 2} />
      <ellipse cx="120" cy="74" rx="60" ry="50" fill={CREAM} />
      <ellipse cx="120" cy="118" rx="62" ry="30" fill={CREAM_SH} clipPath={`url(#${clip})`} />
      {st >= 2 && !sitting && (
        <g>
          <path d="M 63 54 Q 120 30 177 54 L 176 66 Q 120 42 64 66 Z" fill={ACCENT} stroke={OUT} strokeWidth="3" strokeLinejoin="round" />
          <g className="pd-ribbon">
            <path d="M 172 58 l 20 -8 l -5 12 l 10 8 l -22 -3 Z" fill={ACCENT} stroke={OUT} strokeWidth="3" strokeLinejoin="round" />
          </g>
        </g>
      )}
      {/* eye patches: droopy when lazy, angled when fierce */}
      {fierce ? (
        <>
          <path d="M 76 70 Q 80 56 106 66 Q 110 84 96 92 Q 78 92 76 70 Z" fill={FUR} />
          <path d="M 164 70 Q 160 56 134 66 Q 130 84 144 92 Q 162 92 164 70 Z" fill={FUR} />
        </>
      ) : (
        <>
          <ellipse cx="94" cy="80" rx="18" ry="13" fill={FUR} transform="rotate(-24 94 80)" />
          <ellipse cx="146" cy="80" rx="18" ry="13" fill={FUR} transform="rotate(24 146 80)" />
        </>
      )}
      {sitting ? (
        // content, half-closed eyes while munching
        <g stroke={CREAM} strokeWidth="3.2" fill="none" strokeLinecap="round">
          <path d={mood === 'tired' ? 'M 86 81 h 15' : 'M 86 82 q 7.5 -6 15 0'} />
          <path d={mood === 'tired' ? 'M 139 81 h 15' : 'M 139 82 q 7.5 -6 15 0'} />
        </g>
      ) : (
        <g className="pd-eyes">
          <circle cx="96" cy="78" r="6.5" fill="#fff" />
          <circle cx="144" cy="78" r="6.5" fill="#fff" />
          <circle cx={fierce ? 97.5 : 96} cy="79" r="4" fill={OUT} />
          <circle cx={fierce ? 142.5 : 144} cy="79" r="4" fill={OUT} />
          <circle cx="98" cy="76.5" r="1.5" fill="#fff" />
          <circle cx="146" cy="76.5" r="1.5" fill="#fff" />
        </g>
      )}
      {fierce && (
        <g stroke={OUT} strokeWidth="4" strokeLinecap="round">
          <path d="M 84 64 L 106 70" />
          <path d="M 156 64 L 134 70" />
        </g>
      )}
      {/* nose + mouth */}
      <path d="M 110 93 Q 120 88 130 93 Q 127 103 120 104 Q 113 103 110 93 Z" fill={OUT} />
      <ellipse cx="116" cy="93" rx="3" ry="1.6" fill="#fff" opacity="0.6" />
      {sitting ? (
        <g className="pd-chew">
          <path d="M 112 108 q 4 5 8 0 q 4 5 8 0" stroke={OUT} strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="133" cy="110" r="2.2" fill="#ffd23f" />
          <circle cx="137" cy="104" r="1.6" fill="#ffd23f" />
          <circle cx="129" cy="116" r="1.5" fill="#e0a458" />
        </g>
      ) : mood === 'happy' || shown === 'flex' ? (
        <path d="M 110 107 Q 120 120 130 107 Z" fill="#e86b7a" stroke={OUT} strokeWidth="3" strokeLinejoin="round" />
      ) : fierce ? (
        <path d="M 112 110 Q 121 113 129 107" stroke={OUT} strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M 112 107 q 4 5 8 0 q 4 5 8 0" stroke={OUT} strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {st <= 2 && (
        <g fill="#f3a6c8" opacity="0.7">
          <ellipse cx="80" cy="100" rx="8" ry="4.5" />
          <ellipse cx="160" cy="100" rx="8" ry="4.5" />
        </g>
      )}
      {animate && !sitting && shown !== 'idle' && shown !== 'flex' && (
        <g className="pd-sweat">
          <path d="M 176 76 q 5 9 0 13 q -5 -4 0 -13 Z" fill="#7fd1ff" stroke={OUT} strokeWidth="2" />
        </g>
      )}
    </g>
  );

  const body = (
    <g className="pd-breathe">
      <Blob>
        <path d={torso} />
      </Blob>
      {strong && !sitting ? (
        <g>
          <path d={chest} fill={CREAM} stroke={OUT} strokeWidth="3.5" strokeLinejoin="round" />
          {/* pec lines */}
          <path d={`M ${120 - pw + 2} ${shY + 22} Q ${120 - pw * 0.4} ${shY + 34} 120 ${shY + 26} Q ${120 + pw * 0.4} ${shY + 34} ${120 + pw - 2} ${shY + 22}`} stroke={OUT} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d={`M 120 ${shY + 8} V ${shY + 26}`} stroke={OUT} strokeWidth="2.5" strokeLinecap="round" />
          {/* abs */}
          <g fill={CREAM_SH}>
            {Array.from({ length: st >= 5 ? 4 : st >= 4 ? 3 : 2 }, (_, r) =>
              [-1, 1].map((c) => <rect key={`${r}${c}`} x={120 + (c < 0 ? -15 : 2)} y={shY + 34 + r * 13} width="13" height="10.5" rx="4" />),
            )}
          </g>
          {st >= 5 && <path d={`M ${120 - ww + 10} ${waistY + 10} L 112 ${hipY - 4} M ${120 + ww - 10} ${waistY + 10} L 128 ${hipY - 4}`} stroke={CREAM_SH} strokeWidth="3" strokeLinecap="round" />}
        </g>
      ) : (
        <g>
          {/* round belly */}
          <ellipse cx="120" cy={lerp(176, 172, t)} rx={ww - 8} ry={lerp(38, 32, t)} fill={OUT} />
          <ellipse cx="120" cy={lerp(176, 172, t)} rx={ww - 12} ry={lerp(34, 28, t)} fill={CREAM} />
          <ellipse cx="120" cy={lerp(190, 184, t)} rx={(ww - 12) * 0.75} ry={lerp(16, 12, t)} fill={CREAM_SH} />
          <path d={`M 116 ${lerp(184, 178, t)} q 4 4 8 0`} stroke={OUT} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />
        </g>
      )}
      {st >= 2 && !sitting && (
        <g>
          <path
            d={`M ${120 - hw - 3} ${hipY - 16} L ${120 + hw + 3} ${hipY - 16} L ${120 + hw + 8} ${hipY + 20} L 125 ${hipY + 20} L 120 ${hipY + 6} L 115 ${hipY + 20} L ${120 - hw - 8} ${hipY + 20} Z`}
            fill={SHORTS}
            stroke={OUT}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d={`M ${120 - hw - 2} ${hipY - 10} L ${120 + hw + 2} ${hipY - 10}`} stroke="#ff8fa0" strokeWidth="3" />
          <path d={`M 117 ${hipY - 10} l -4 12 M 123 ${hipY - 10} l 4 12`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {st === 5 && !sitting && (
        <g>
          <rect x={120 - hw - 4} y={hipY - 26} width={(hw + 4) * 2} height="13" rx="5" fill="#e0a92e" stroke={OUT} strokeWidth="3.5" />
          <ellipse cx="120" cy={hipY - 19.5} rx="17" ry="11" fill="#ffd54a" stroke={OUT} strokeWidth="3.5" />
          <path d={`M 120 ${hipY - 26} l 3 5 l 5 1 l -4 4 l 1 5 l -5 -3 l -5 3 l 1 -5 l -4 -4 l 5 -1 Z`} fill="#fff3c0" />
        </g>
      )}
    </g>
  );

  // sitting legs: big feet pointing at the viewer, paw pads showing
  const sitLegs = (
    <g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${120 + side * (ww - 6)} 214)`}>
          <Blob>
            <ellipse cx="0" cy="0" rx="28" ry="22" />
          </Blob>
          <ellipse cx={side * 2} cy="3" rx="13" ry="14" fill={CREAM_SH} />
          <circle cx={side * 2 - 9} cy="-12" r="3.6" fill={CREAM_SH} />
          <circle cx={side * 2} cy="-15" r="3.6" fill={CREAM_SH} />
          <circle cx={side * 2 + 9} cy="-12" r="3.6" fill={CREAM_SH} />
        </g>
      ))}
    </g>
  );

  return (
    <svg
      viewBox="0 0 240 262"
      width={size}
      height={size * (262 / 240)}
      className={`panda pose-${sitting ? 'sit' : 'stand'} ${animate ? `pd-anim move-${shown} mood-${mood}` : `move-${shown}`}`}
      role="img"
      aria-label={`Panda ${MOVE_LABEL[shown]}`}
    >
      <circle cx="120" cy="136" r="118" fill="#e4ecd2" />
      {st === 5 && !sitting && (
        <g fill="#fff" opacity="0.9">
          <path d="M 30 70 l 3 8 l 8 3 l -8 3 l -3 8 l -3 -8 l -8 -3 l 8 -3 Z" />
          <path d="M 206 96 l 2.5 6 l 6 2.5 l -6 2.5 l -2.5 6 l -2.5 -6 l -6 -2.5 l 6 -2.5 Z" />
        </g>
      )}
      <ellipse className="pd-shadow" cx="120" cy="248" rx={sitting ? ww + 34 : hw + 26} ry="8" fill="rgba(29,35,64,0.22)" />
      {!sitting && <g className="pd-legs">{[leg(-1), leg(1)]}</g>}
      <g transform={sitting ? 'translate(0 16)' : undefined}>
        <g className="pd-root">
          {body}
          {sitting && sitLegs}
          {[arm(-1), arm(1)]}
          {head}
        </g>
      </g>
    </svg>
  );
}
