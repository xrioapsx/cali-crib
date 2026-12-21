// Share sheet: the day's workout as a PNG sticker with a transparent background, to paste or place on top of
// your own photo or story. Three looks (frosted dark panel, text only, light card), plus an editable caption.
import { useEffect, useState } from 'react';
import { fmtDurWords } from '../state/log';
import { buildPost, shareItems, type Post } from '../state/share';
import { useAppState } from '../state/store';

type StickerStyle = 'panel' | 'text' | 'light';
const STICKER_STYLES: { id: StickerStyle; label: string }[] = [
  { id: 'panel', label: 'Dark panel' },
  { id: 'text', label: 'Text only' },
  { id: 'light', label: 'Light card' },
];

const W = 1080;
const PAD = 64;
const FONT = `'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;

const THEME: Record<StickerStyle, { bg: string | null; border: string | null; text: string; muted: string; accent: string; line: string; shadow: boolean }> = {
  panel: { bg: 'rgba(11,13,16,0.72)', border: 'rgba(255,255,255,0.12)', text: '#ffffff', muted: 'rgba(255,255,255,0.66)', accent: '#c6ff3d', line: 'rgba(255,255,255,0.16)', shadow: false },
  text: { bg: null, border: null, text: '#ffffff', muted: 'rgba(255,255,255,0.88)', accent: '#c6ff3d', line: 'rgba(255,255,255,0.55)', shadow: true },
  light: { bg: 'rgba(255,255,255,0.96)', border: null, text: '#0b0d10', muted: '#5b6472', accent: '#4d7c0f', line: 'rgba(11,13,16,0.12)', shadow: false },
};

function fit(c: CanvasRenderingContext2D, text: string, width: number) {
  if (c.measureText(text).width <= width) return text;
  let t = text;
  while (t.length && c.measureText(`${t}…`).width > width) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

function wrap(c: CanvasRenderingContext2D, text: string, width: number, max = 2): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    const next = line ? `${line} ${w}` : w;
    if (c.measureText(next).width > width && line) {
      out.push(line);
      line = w;
    } else line = next;
  }
  if (line) out.push(line);
  if (out.length > max) return [...out.slice(0, max - 1), fit(c, out.slice(max - 1).join(' '), width)];
  return out;
}

/** Lays the sticker out; with draw = false it only measures. Returns the height used. */
function layout(c: CanvasRenderingContext2D, post: Post, style: StickerStyle, draw: boolean): number {
  const t = THEME[style];
  const X = PAD + 8;
  const R = W - PAD - 8;
  const CW = R - X;
  const font = (px: number, weight = 700) => (c.font = `${weight} ${px}px ${FONT}`);
  const text = (s: string, x: number, y: number, color: string, align: CanvasTextAlign = 'left') => {
    if (!draw) return;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(s, x, y);
    c.textAlign = 'left';
  };
  const spaced = (px: string) => {
    try {
      c.letterSpacing = px;
    } catch {
      /* older browsers */
    }
  };
  const rule = (y: number) => {
    if (!draw) return;
    c.fillStyle = t.line;
    c.fillRect(X, y, CW, 2);
  };

  let y = PAD + 46;
  // brand + date
  font(26, 800);
  spaced('6px');
  text('CALICRIB', X, y, t.accent);
  spaced('0px');
  font(28, 600);
  text(post.dateLabel, R, y, t.muted, 'right');
  y += 72;
  font(60, 900);
  text(post.heading, X, y, t.text);
  y += 50;

  // big numbers
  const stats = [
    { v: fmtDurWords(post.seconds), k: 'TIME' },
    ...(post.kcal !== null ? [{ v: `${post.kcal}`, k: 'KCAL' }] : []),
    { v: `${post.streak}`, k: post.streak === 1 ? 'DAY STREAK' : 'DAY STREAK' },
  ];
  const colW = CW / stats.length;
  y += 64;
  stats.forEach((st, i) => {
    let px = 64;
    do font(px, 900);
    while (c.measureText(st.v).width > colW - 24 && (px -= 2) > 36);
    text(st.v, X + i * colW, y, t.text);
    font(22, 700);
    spaced('4px');
    text(st.k, X + i * colW, y + 40, t.muted);
    spaced('0px');
  });
  y += 82;
  rule(y);
  y += 30;

  // one activity: its numbers, big
  if (post.single && post.lines.length === 1) {
    font(40, 800);
    const lines = wrap(c, post.lines[0].detail, CW, 2);
    lines.forEach((ln) => {
      y += 56;
      text(ln, X, y, t.text);
    });
    y += 44;
    rule(y);
  } else {
  // activities: name left, detail right (or below when both don't fit)
  const max = post.lines.length > 6 ? 5 : 6;
  post.lines.slice(0, max).forEach((l) => {
    font(36, 800);
    const nw = Math.min(c.measureText(l.name).width, CW);
    font(30, 600);
    const dw = c.measureText(l.detail).width;
    if (nw + dw + 32 <= CW) {
      y += 50;
      font(36, 800);
      text(l.name, X, y, t.text);
      font(30, 600);
      text(l.detail, R, y, t.muted, 'right');
      y += 14;
    } else {
      y += 50;
      font(36, 800);
      text(fit(c, l.name, CW), X, y, t.text);
      y += 42;
      font(30, 600);
      text(fit(c, l.detail, CW), X, y, t.muted);
      y += 14;
    }
  });
  if (post.lines.length > max) {
    y += 46;
    font(28, 700);
    text(`+ ${post.lines.length - max} more`, X, y, t.muted);
    y += 10;
  }
  y += 30;
  rule(y);
  }

  // condition + analysis
  y += 76;
  font(48, 900);
  text(`${post.condition.label} ${post.condition.emoji}`, X, y, t.accent);
  y += 12;
  font(31, 600);
  post.insights.forEach((ins) => {
    const lines = wrap(c, ins, CW - 36);
    y += 48;
    text('–', X, y, t.accent);
    lines.forEach((ln, i) => text(ln, X + 36, y + i * 42, t.text));
    y += (lines.length - 1) * 42;
  });
  return y + PAD + 8;
}

async function drawSticker(post: Post, style: StickerStyle): Promise<Blob> {
  const t = THEME[style];
  const probe = document.createElement('canvas').getContext('2d')!;
  const H = Math.ceil(layout(probe, post, style, false));
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d')!;
  // transparent canvas; only the panel styles paint a background
  if (t.bg) {
    c.beginPath();
    c.roundRect(PAD - 40, 8, W - (PAD - 40) * 2, H - 16, 48);
    c.fillStyle = t.bg;
    c.fill();
    if (t.border) {
      c.lineWidth = 2;
      c.strokeStyle = t.border;
      c.stroke();
    }
  }
  if (style === 'light') {
    // lime accent stripe along the left edge, clipped to the card's rounded shape
    c.save();
    c.beginPath();
    c.roundRect(PAD - 40, 8, W - (PAD - 40) * 2, H - 16, 48);
    c.clip();
    c.fillStyle = '#c6ff3d';
    c.fillRect(PAD - 40, 8, 16, H - 16);
    c.restore();
  }
  if (t.shadow) {
    c.shadowColor = 'rgba(0,0,0,0.55)';
    c.shadowBlur = 14;
    c.shadowOffsetY = 2;
  }
  layout(c, post, style, true);
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('Could not draw the image'))), 'image/png'));
}

export function ShareSheet({ day, onClose }: { day: string; onClose: () => void }) {
  const s = useAppState();
  const items = shareItems(s, day);
  const [only, setOnly] = useState<string | null>(null); // null = whole day
  const [post, setPost] = useState(() => buildPost(s, day));
  const [style, setStyle] = useState<StickerStyle>(() => (localStorage.getItem('calicrib.sticker') as StickerStyle) || 'panel');
  const [caption, setCaption] = useState(post.caption);
  const pick = (key: string | null) => {
    const p = buildPost(s, day, key);
    setOnly(key);
    setPost(p);
    setCaption(p.caption);
  };
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    let u: string | null = null;
    localStorage.setItem('calicrib.sticker', style);
    drawSticker(post, style)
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
  }, [post, style]);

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

  const copyImage = async () => {
    if (!blob) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      flash('Image copied — paste it on your photo or story');
    } catch {
      flash('This browser can’t copy images — use Save PNG instead');
    }
  };

  const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
  const canShareText = typeof navigator.share === 'function';
  const canShareFile = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

  const share = async () => {
    if (!file) return;
    const copied = await copy();
    try {
      if (canShareFile) await navigator.share({ files: [file], text: caption });
      else await navigator.share({ text: caption });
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
        {items.length > 1 && (
          <label className="numfield">
            <span className="eyebrow">What to share</span>
            <select className="input" value={only ?? ''} onChange={(e) => pick(e.target.value || null)}>
              <option value="">Whole day ({items.length} activities)</option>
              {items.map((x) => (
                <option key={x.key} value={x.key}>{x.label}</option>
              ))}
            </select>
          </label>
        )}
        <div className="seg" role="tablist" aria-label="Sticker style" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          {STICKER_STYLES.map((x) => (
            <button key={x.id} role="tab" aria-selected={style === x.id} className={style === x.id ? 'on' : ''} onClick={() => setStyle(x.id)}>{x.label}</button>
          ))}
        </div>
        <div className="share-preview">
          {url ? <img src={url} alt="Workout sticker with a transparent background" /> : err ? <p className="muted small">{err}</p> : <p className="muted small">Drawing…</p>}
        </div>
        <button className="btn primary block" disabled={!blob} onClick={copyImage}>Copy image</button>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn grow" disabled={!url} onClick={download}>Save PNG</button>
          <button className="btn grow" disabled={!file || !canShareText} onClick={share}>Share…</button>
        </div>
        {msg && <div className="notice info small" role="status">{msg}</div>}
        <div className="row between">
          <label className="eyebrow" htmlFor="share-caption">Caption (you can edit it)</label>
          <button className="btn small ghost" onClick={async () => flash((await copy()) ? 'Caption copied' : 'Could not copy — select the text below')}>Copy</button>
        </div>
        <textarea id="share-caption" className="input share-caption" value={caption} onChange={(e) => setCaption(e.target.value)} rows={14} />
        <p className="muted small">The PNG has a see-through background, so it sits on top of your own picture. The analysis is worked out on your phone from your own logs; nothing is posted until you share it.</p>
      </div>
    </div>
  );
}
