// Share sheet: a story-size (1080×1920) image card drawn on a canvas, plus an editable caption.
// "Share" opens the phone's share sheet (Instagram, WhatsApp, X…); the caption is copied too, since many apps drop shared text.
import { useEffect, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Panda } from '../figure/Panda';
import { STAGES } from '../state/panda';
import { fmtDurWords } from '../state/log';
import { buildPost, pointsOn, type Post } from '../state/share';
import { useAppState } from '../state/store';

const W = 1080;
const H = 1920;
const BG = '#0b0d10';
const SURFACE = '#14181d';
const LINE = '#2a313a';
const TEXT = '#f2f4f7';
const MUTED = '#9aa4b2';
const ACCENT = '#c6ff3d';
const FONT = `'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;

/** The static panda as an image. The rig's resting poses live in CSS, so the matching rules are copied into the SVG. */
async function pandaImage(stage: number, mood: Post['panda']['mood'], size: number): Promise<HTMLImageElement> {
  let css = '';
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const r of Array.from(sheet.cssRules)) if (r instanceof CSSStyleRule && /\.panda|\.pd-/.test(r.selectorText) && !/pd-anim/.test(r.selectorText)) css += r.cssText.replace(/transition:[^;]+;/, '') + '\n';
    } catch {
      /* cross-origin sheet */
    }
  }
  const svg = renderToStaticMarkup(<Panda stage={stage} mood={mood} animate={false} size={size} />)
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace(/var\(--accent, (#[0-9a-f]+)\)/gi, '$1')
    .replace(/(<svg[^>]*>)/, `$1<style>${css}</style>`);
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await img.decode();
  return img;
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.lineWidth = 3;
    c.strokeStyle = stroke;
    c.stroke();
  }
}

/** Wrap text to a width; returns the lines (at most `max`, last one ellipsised). */
function wrap(c: CanvasRenderingContext2D, text: string, width: number, max = 3): string[] {
  const words = text.split(' ');
  const out: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (c.measureText(next).width > width && line) {
      out.push(line);
      line = w;
    } else line = next;
  }
  if (line) out.push(line);
  if (out.length > max) {
    const cut = out.slice(0, max);
    let last = cut[max - 1];
    while (c.measureText(`${last}…`).width > width && last.length) last = last.slice(0, -1);
    cut[max - 1] = `${last.trimEnd()}…`;
    return cut;
  }
  return out;
}

function fit(c: CanvasRenderingContext2D, text: string, width: number) {
  if (c.measureText(text).width <= width) return text;
  let t = text;
  while (t.length && c.measureText(`${t}…`).width > width) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

async function drawCard(post: Post, points: number): Promise<Blob> {
  // Content is laid out on a tall scratch canvas, then scaled to fit the middle of the story,
  // clear of the strips Instagram/WhatsApp cover with the profile bar (top) and reply box (bottom).
  const scratch = document.createElement('canvas');
  scratch.width = W;
  scratch.height = 3200;
  const c = scratch.getContext('2d')!;
  const font = (px: number, weight = 700) => `${weight} ${px}px ${FONT}`;

  const X = 72;
  const CW = W - X * 2;
  c.textBaseline = 'alphabetic';

  // header
  c.fillStyle = ACCENT;
  c.font = font(34, 900);
  c.letterSpacing = '8px';
  c.fillText('CALICRIB', X, 120);
  c.letterSpacing = '0px';
  c.fillStyle = MUTED;
  c.font = font(34, 600);
  c.textAlign = 'right';
  c.fillText(post.dateLabel, W - X, 120);
  c.textAlign = 'left';
  c.fillStyle = TEXT;
  c.font = font(84, 900);
  c.fillText(post.heading, X, 222);

  // panda + who it is
  const img = await pandaImage(post.panda.stage, post.panda.mood, 400);
  const pw = 400;
  const ph = (pw * 262) / 240;
  c.drawImage(img, X - 10, 270, pw, ph);
  const tx = X + pw + 20;
  const tw = W - X - tx;
  c.fillStyle = MUTED;
  c.font = font(30, 700);
  c.letterSpacing = '4px';
  c.fillText('MY PANDA', tx, 380);
  c.letterSpacing = '0px';
  c.fillStyle = TEXT;
  c.font = font(64, 900);
  c.fillText(fit(c, post.pandaName, tw), tx, 452);
  c.fillStyle = ACCENT;
  c.font = font(40, 800);
  c.fillText(fit(c, `${STAGES[post.panda.stage].name} · Lv ${post.panda.level}`, tw), tx, 510);
  if (points > 0) {
    c.fillStyle = TEXT;
    c.font = font(34, 600);
    c.fillText(fit(c, `+${points} strength`, tw), tx, 566);
  }
  // progress bar to the next stage
  const prog = post.panda.nextAt === null ? 1 : (post.panda.points - post.panda.stageAt) / (post.panda.nextAt - post.panda.stageAt);
  roundRect(c, tx, 600, tw, 20, 10, LINE);
  roundRect(c, tx, 600, Math.max(20, tw * Math.min(1, Math.max(0, prog))), 20, 10, ACCENT);
  c.fillStyle = MUTED;
  c.font = font(28, 600);
  c.fillText(fit(c, post.panda.nextAt === null ? 'Top stage reached' : `${post.panda.nextAt - post.panda.points} pts to ${STAGES[post.panda.stage + 1].name}`, tw), tx, 664);

  // stat tiles
  let y = 740;
  const tiles = [
    { k: 'TIME', v: fmtDurWords(post.seconds) },
    { k: 'CALORIES', v: post.kcal !== null ? `≈ ${post.kcal}` : '—' },
    { k: 'STREAK', v: `${post.streak} day${post.streak === 1 ? '' : 's'}` },
  ];
  const gap = 24;
  const tW = (CW - gap * 2) / 3;
  tiles.forEach((t, i) => {
    const x = X + i * (tW + gap);
    roundRect(c, x, y, tW, 160, 28, SURFACE, LINE);
    c.fillStyle = MUTED;
    c.font = font(26, 700);
    c.letterSpacing = '3px';
    c.fillText(t.k, x + 28, y + 56);
    c.letterSpacing = '0px';
    c.fillStyle = TEXT;
    let px = 52;
    do c.font = font(px, 900);
    while (c.measureText(t.v).width > tW - 56 && (px -= 2) > 34);
    c.fillText(fit(c, t.v, tW - 56), x + 28, y + 126);
  });
  y += 160 + 36;

  // what was done
  const maxLines = Math.min(post.lines.length, post.lines.length > 6 ? 5 : 6);
  const rowH = 96;
  const listH = 70 + maxLines * rowH + (post.lines.length > maxLines ? 56 : 0) + 20;
  roundRect(c, X, y, CW, listH, 32, SURFACE, LINE);
  c.fillStyle = MUTED;
  c.font = font(26, 700);
  c.letterSpacing = '3px';
  c.fillText('WHAT I DID', X + 36, y + 58);
  c.letterSpacing = '0px';
  let ly = y + 70;
  post.lines.slice(0, maxLines).forEach((l) => {
    c.fillStyle = ACCENT;
    c.beginPath();
    c.arc(X + 46, ly + 36, 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = TEXT;
    c.font = font(38, 800);
    c.fillText(fit(c, l.name, CW - 110), X + 72, ly + 48);
    c.fillStyle = MUTED;
    c.font = font(30, 600);
    c.fillText(fit(c, l.detail, CW - 110), X + 72, ly + 86);
    ly += rowH;
  });
  if (post.lines.length > maxLines) {
    c.fillStyle = MUTED;
    c.font = font(30, 700);
    c.fillText(`+ ${post.lines.length - maxLines} more`, X + 72, ly + 36);
  }
  y += listH + 36;

  // condition
  c.font = font(34, 600);
  const bullets = post.insights.map((t) => wrap(c, t, CW - 110, 2));
  const condH = 172 + bullets.reduce((n, b) => n + b.length * 46 + 18, 0) + 10;
  roundRect(c, X, y, CW, condH, 32, 'rgba(198,255,61,0.08)', 'rgba(198,255,61,0.45)');
  c.fillStyle = MUTED;
  c.font = font(26, 700);
  c.letterSpacing = '3px';
  c.fillText('MY CONDITION', X + 36, y + 58);
  c.letterSpacing = '0px';
  c.fillStyle = ACCENT;
  c.font = font(58, 900);
  c.fillText(`${post.condition.label} ${post.condition.emoji}`, X + 36, y + 132);
  let by = y + 172;
  c.font = font(34, 600);
  bullets.forEach((b) => {
    c.fillStyle = ACCENT;
    c.fillText('–', X + 40, by + 34);
    c.fillStyle = TEXT;
    b.forEach((ln, i) => c.fillText(ln, X + 76, by + 34 + i * 46));
    by += b.length * 46 + 18;
  });

  // footer
  const footY = y + condH + 76;
  c.fillStyle = MUTED;
  c.font = font(30, 600);
  c.textAlign = 'center';
  c.fillText('Tracked with CaliCrib · cali-crib.web.app', W / 2, footY);
  c.textAlign = 'left';

  // final story: background + glow, content scaled into the safe area
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const f = cv.getContext('2d')!;
  f.fillStyle = BG;
  f.fillRect(0, 0, W, H);
  const glow = f.createRadialGradient(W - 120, 420, 40, W - 120, 420, 820);
  glow.addColorStop(0, 'rgba(198,255,61,0.22)');
  glow.addColorStop(1, 'rgba(198,255,61,0)');
  f.fillStyle = glow;
  f.fillRect(0, 0, W, H);
  const top = 60; // first content pixel on the scratch canvas
  const ch = footY + 24 - top;
  const SAFE_TOP = 230;
  const SAFE_H = H - SAFE_TOP - 260;
  const k = Math.min(1, SAFE_H / ch);
  const dw = W * k;
  const dh = ch * k;
  f.drawImage(scratch, 0, top, W, ch, (W - dw) / 2, SAFE_TOP + (SAFE_H - dh) / 2, dw, dh);

  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('Could not draw the image'))), 'image/png'));
}

export function ShareSheet({ day, onClose }: { day: string; onClose: () => void }) {
  const s = useAppState();
  const [post] = useState(() => buildPost(s, day));
  const [caption, setCaption] = useState(post.caption);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    let u: string | null = null;
    drawCard(post, pointsOn(s, day))
      .then((b) => {
        if (!live) return;
        u = URL.createObjectURL(b);
        setBlob(b);
        setUrl(u);
      })
      .catch((e) => live && setErr(String(e?.message ?? e)));
    return () => {
      live = false;
      if (u) URL.revokeObjectURL(u);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post]);

  const flash = (t: string) => {
    setMsg(t);
    setTimeout(() => setMsg(null), 2600);
  };
  const fileName = `calicrib-${day}.png`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      return true;
    } catch {
      // older browsers / no clipboard permission: copy from the caption box
      const box = document.getElementById('share-caption') as HTMLTextAreaElement | null;
      if (!box) return false;
      box.select();
      const ok = document.execCommand('copy');
      box.setSelectionRange(0, 0);
      return ok;
    }
  };

  const download = () => {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
  };

  const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
  const canShareText = typeof navigator.share === 'function';
  const canShareFile = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

  const share = async () => {
    if (!file) return;
    const copied = await copy();
    try {
      if (canShareFile) await navigator.share({ files: [file], text: caption });
      else if (canShareText) await navigator.share({ text: caption });
      else {
        download();
        flash(copied ? 'Image saved and caption copied' : 'Image saved');
        return;
      }
      if (copied) flash('Caption copied too — paste it if the app drops it');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') flash('Sharing failed — use Save image + Copy caption');
    }
  };

  return (
    <div className="sheet">
      <div className="sheet-head">
        <button className="iconbtn" aria-label="Close" onClick={onClose}>✕</button>
        <div className="grow">
          <div className="eyebrow">Share</div>
          <b>{post.heading} · {post.dateLabel}</b>
        </div>
      </div>
      <div className="screen full">
        <div className="share-preview">
          {url ? <img src={url} alt="Shareable workout card" /> : err ? <p className="muted small">{err}</p> : <p className="muted small">Drawing your card…</p>}
        </div>
        <button className="btn primary block" disabled={!file} onClick={share}>
          {canShareFile ? 'Share image + caption' : canShareText ? 'Share caption' : 'Save image + copy caption'}
        </button>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn grow" disabled={!url} onClick={download}>Save image</button>
          <button className="btn grow" onClick={async () => flash((await copy()) ? 'Caption copied' : 'Could not copy — select the text below')}>Copy caption</button>
        </div>
        {msg && <div className="notice info small" role="status">{msg}</div>}
        <label className="eyebrow" htmlFor="share-caption">Caption (you can edit it)</label>
        <textarea id="share-caption" className="input share-caption" value={caption} onChange={(e) => setCaption(e.target.value)} rows={14} />
        <p className="muted small">The analysis is worked out on your phone from your own logs. Nothing is posted until you choose an app to share to.</p>
      </div>
    </div>
  );
}
