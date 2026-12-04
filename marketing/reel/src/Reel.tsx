// Universo "IS IT REAL?" reel — 1080×1920, 30fps.
// Visual language grows from the product: navy #0B1F3A, gold #e9b949, teal verified pill,
// Newsreader serif headlines + Public Sans body, real captures of universo-edu.com.
// Motion grammar from video-shotcraft cards: blur-slide (words), marker-underline-title,
// scan-bracket-sweep (checking the source), score-slam (verdict), DigitRoll, PageCam-style push.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE, Grain, bezier, mix, ramp } from './fixtures/Polish';
import { springAt } from './fixtures/Look';
import { DigitRoll } from './lib/DigitRoll';
import { SPEC } from './spec';

export const NAVY = '#0B1F3A';
const NAVY2 = '#06142a';
const GOLD = '#e9b949';
const TEAL = '#36c2a8';
const CORAL = '#f08a7a';
const INK = '#f4f1ea';
const SOFT = 'rgba(244,241,234,0.68)';
export const SERIF = 'Newsreader, Georgia, serif';
export const SANS = '"Public Sans", system-ui, sans-serif';
const a = (hex: string, o: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${o})`;
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const FontFaces: React.FC = () => (
  <style>{`
@font-face{font-family:Newsreader;src:url(${staticFile('newsreader-latin.woff2')}) format('woff2');font-weight:200 800;font-style:normal}
@font-face{font-family:Newsreader;src:url(${staticFile('newsreader-latin.woff2')}) format('woff2');font-weight:200 800;font-style:italic}
@font-face{font-family:"Public Sans";src:url(${staticFile('publicsans-latin.woff2')}) format('woff2');font-weight:100 900}
`}</style>
);

// ───────────────────────── shared pieces
const Bg: React.FC<{ t: number }> = ({ t }) => {
  const gx = 72 + 6 * Math.sin(t / 70);
  const gy = 18 + 4 * Math.cos(t / 90);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY} 0%, ${NAVY2} 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 42% at ${gx}% ${gy}%, rgba(90,130,210,0.30), rgba(90,130,210,0) 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 30% at 20% 96%, ${a(GOLD, 0.10)}, ${a(GOLD, 0)} 70%)` }} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

export const Mark: React.FC<{ size: number; color?: string }> = ({ size, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    {SPEC.markPaths.map((d, i) => <path key={i} d={d} fill={color} />)}
  </svg>
);

// blur-slide: y + blur + opacity bound to one progress, one ease (card rule: never split)
const Words: React.FC<{ text: string; start: number; each?: number; dur?: number; dy?: number; blur?: number; style?: React.CSSProperties; wordStyle?: (i: number) => React.CSSProperties | undefined }>
  = ({ text, start, each = 4, dur = 22, dy = 64, blur = 18, style, wordStyle }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: '0.24em', ...style }}>
      {text.split(' ').map((w, i) => {
        const p = ramp(f, start + i * each, dur, EASE.out);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${((1 - p) * dy).toFixed(2)}px)`, filter: p > 0.999 ? undefined : `blur(${((1 - p) * blur).toFixed(2)}px)`, ...wordStyle?.(i) }}>{w}</span>
        );
      })}
    </div>
  );
};

// marker-underline: variable-width dry-brush stroke revealed left→right in 10f
const mulberry32 = (s: number) => () => { let t = (s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const strokePath = (len: number, seed: number) => {
  const r = mulberry32(seed); const N = 40; const top: string[] = []; const bot: string[] = [];
  const wob = Array.from({ length: N + 1 }, () => r() - 0.5);
  for (let i = 0; i <= N; i++) {
    const t = i / N; const x = t * len;
    const mid = 19 - t * 9 + Math.sin(t * Math.PI * 1.6 + 0.4) * 2.6 + wob[i] * 1.6;
    const w = Math.max(2.2, 14 + Math.sin(t * Math.PI) * 6 - Math.max(0, t - 0.86) * 46 - Math.max(0, 0.06 - t) * 70 + wob[i] * 3);
    top.push(`${x.toFixed(1)},${(mid - w / 2).toFixed(1)}`); bot.push(`${x.toFixed(1)},${(mid + w / 2).toFixed(1)}`);
  }
  return `M${top.join('L')}L${bot.reverse().join('L')}Z`;
};
const Marker: React.FC<{ width: number; at: number; color?: string; seed?: number; thick?: number }> = ({ width, at, color = GOLD, seed = 77, thick = 1.6 }) => {
  const f = useCurrentFrame();
  const d = clamp01((f - at) / 10); const e = 1 - Math.pow(1 - d, 2.2);
  const id = `mk${seed}`;
  const path = React.useMemo(() => strokePath(252, seed), [seed]);
  return (
    <svg width={width} height={44 * thick} viewBox="0 0 252 44" preserveAspectRatio="none" style={{ position: 'absolute', left: -10, bottom: -14 * thick, overflow: 'visible' }}>
      <defs>
        <clipPath id={`c${id}`}><rect x={0} y={-20} width={e * 258} height={80} /></clipPath>
        <filter id={`f${id}`} x="-5%" y="-40%" width="110%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09 0.5" numOctaves={2} seed={7} result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale={1.8} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      {d > 0 && <g clipPath={`url(#c${id})`}><path d={path} fill={color} filter={`url(#f${id})`} /></g>}
    </svg>
  );
};

const SeriesTag: React.FC = () => (
  <div style={{ position: 'absolute', top: 236, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 26px', borderRadius: 40, border: `2px solid ${a(GOLD, 0.7)}`, color: GOLD, font: `700 30px ${SANS}`, letterSpacing: '0.14em' }}>
      <Mark size={34} color={GOLD} /> {SPEC.series}
    </div>
  </div>
);

// ───────────────────────── phone with a real page + PageCam-style push
const PH = 1000; const PW = Math.round(PH * 390 / 844); const PX = (1080 - PW) / 2; const PY = 432;
type Cam = { y: number; z: number; x?: number }; // y = css px of page shown at screen centre, z = zoom
type Rect = { x: number; y: number; w: number; h: number };
type Box = { r: Rect; p: number; pad?: number; dim?: boolean };
const Phone: React.FC<{ src: string; pageH: number; cam: Cam; enter?: number; boxes?: Box[]; children?: React.ReactNode }> = ({ src, pageH, cam, enter = 1, boxes = [], children }) => {
  const s = PW / 390; // css px → screen px
  const z = cam.z;
  // camera never shows outside the page (PageCam rule: no blank margins)
  const halfW = 195 / z; const halfH = (PH / s / 2) / z;
  const cx = Math.max(halfW, Math.min(390 - halfW, cam.x ?? 195));
  const cy = Math.max(halfH, Math.min(pageH - halfH, cam.y));
  const tx = PW / 2 - cx * s * z; const ty = PH / 2 - cy * s * z;
  const k = s * z;
  return (
    <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, transform: `scale(${mix(0.86, 1, enter)})`, opacity: clamp01(enter * 3), transformOrigin: '50% 50%' }}>
      <div style={{ position: 'absolute', inset: -14, borderRadius: 74, background: 'linear-gradient(160deg,#2a3550,#0d1424 60%,#1d2638)', boxShadow: `0 60px 120px -30px rgba(0,0,0,0.75), 0 0 0 1.5px rgba(255,255,255,0.10) inset` }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 60, overflow: 'hidden', background: '#f5f7fb' }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: PW * z, height: pageH * s * z, transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px)` }} />
        {boxes.map((b, i) => { const pad = b.pad ?? 8; return (
          <div key={i} style={{ position: 'absolute', left: tx + (b.r.x - pad) * k, top: ty + (b.r.y - pad) * k, width: (b.r.w + pad * 2) * k, height: (b.r.h + pad * 2) * k, borderRadius: 10 * k, border: `5px solid ${GOLD}`, opacity: b.p, transform: `scale(${mix(1.08, 1, b.p)})`, boxShadow: b.dim ? `0 0 0 3000px rgba(6,20,42,${0.38 * b.p})` : undefined }} />
        ); })}
        {children}
      </div>
    </div>
  );
};

// scan-bracket-sweep over the phone screen: brackets drop with overshoot, band sweeps, page stays still
const Scan: React.FC<{ start: number; passes: number; dur: number }> = ({ start, passes, dur }) => {
  const f = useCurrentFrame();
  const corners = [{ l: -26, t: -26, d: 'M2 70V2h68', dx: 1, dy: 1 }, { l: PW - 46, t: -26, d: 'M2 2h68v68', dx: -1, dy: 1 }, { l: PW - 46, t: PH - 46, d: 'M70 2v68H2', dx: -1, dy: -1 }, { l: -26, t: PH - 46, d: 'M70 70H2V2', dx: 1, dy: -1 }];
  const raw = clamp01((f - start - 6) / (dur - 6)) * passes; const pi = Math.min(passes - 1, Math.floor(raw));
  const local = clamp01((raw - pi) / 0.88); const dir = pi % 2 === 0 ? 1 : -1;
  const prog = 0.5 - Math.cos(Math.PI * local) / 2; const y = dir > 0 ? prog * PH : PH - prog * PH;
  const sp = Math.sin(Math.PI * local); const tail = 220 * Math.pow(sp, 0.75);
  const op = clamp01((f - start - 4) / 4) * (1 - clamp01((f - start - dur) / 4));
  return (
    <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 60, overflow: 'hidden', opacity: op }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: y }}>
          <div style={{ position: 'absolute', left: 0, right: 0, height: tail, top: dir > 0 ? -tail : 0, mixBlendMode: 'multiply', background: `linear-gradient(${dir > 0 ? 180 : 0}deg, ${a(GOLD, 0)} 0%, ${a(GOLD, 0.10)} 55%, ${a(GOLD, 0.35)} 100%)` }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: -12, height: 24, background: `linear-gradient(180deg, ${a(GOLD, 0)}, ${a(GOLD, 0.45)}, ${a(GOLD, 0)})` }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: -2, height: 4, background: `linear-gradient(90deg, ${a(GOLD, 0.5)}, #fff3c4 50%, ${a(GOLD, 0.5)})`, boxShadow: `0 0 14px ${a(GOLD, 0.9)}` }} />
        </div>
      </div>
      {corners.map((c, i) => {
        const t0 = start + i * 2; const o = clamp01((f - t0) / 3); const p = EASE.overshoot(clamp01((f - t0) / 6)); const off = (1 - p) * 22;
        return (
          <svg key={i} width={72} height={72} viewBox="0 0 72 72" style={{ position: 'absolute', left: c.l, top: c.t, overflow: 'visible', opacity: o, transform: `translate(${-off * c.dx}px,${-off * c.dy}px)` }}>
            <path d={c.d} fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      })}
    </div>
  );
};

// score-slam: hover → 6f ease-in drop → impact (ring + sparks + shake + flash) → spring settle
const EASE_IN = bezier(0.55, 0.085, 0.68, 0.53);
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SPARKS = Array.from({ length: 16 }, (_, i) => ({ ang: (i / 16) * Math.PI * 2 + (rnd(i + 61) - 0.5) * 0.4, dist: 260 + rnd(i + 71) * 260, len: 40 + rnd(i + 81) * 50 }));
export const slamShake = (f: number, impact: number) => {
  if (f < impact || f >= impact + 5) return [0, 0];
  const t = f - impact; const amp = 18 * Math.exp(-t * 0.85);
  return [amp * 0.4 * (rnd(f * 7 + 1) * 2 - 1), amp * (t === 0 ? 1 : rnd(f * 13 + 2) * 2 - 1)];
};
const Slam: React.FC<{ at: number; word: string; sub: string; cy: number }> = ({ at, word, sub, cy }) => {
  const f = useCurrentFrame(); const IMP = at + 15; const s0 = at + 9;
  if (f < at) return null;
  const hover = ramp(f, at, 9, EASE.smooth); const drop = ramp(f, s0, 6, EASE_IN);
  const settle = springAt(f, IMP, { damping: 14, stiffness: 260 });
  const scale = f < IMP ? mix(mix(2.75, 2.6, hover), 0.965, drop) : mix(0.965, 1, settle);
  const rot = f < IMP ? mix(-14, -6, drop) : -6;
  const blur = Math.max(0, Math.min(1, (scale - 1) / 1.75)) * 10;
  const ringT = ramp(f, IMP, 16, EASE.snappy); const ringL = ramp(f, IMP, 16, EASE.linear); const ringD = mix(160, 1400, ringT);
  const ringOp = ringL < 0.6 ? mix(1, 0.65, ringL / 0.6) : mix(0.65, 0, (ringL - 0.6) / 0.4);
  const spT = ramp(f, IMP, 10, bezier(0.1, 0.9, 0.2, 1)); const spL = ramp(f, IMP, 10, EASE.linear);
  const subP = ramp(f, IMP + 8, 14, EASE.snappy);
  return (
    <>
      {f >= IMP && f < IMP + 16 && (
        <div style={{ position: 'absolute', left: 540 - ringD / 2, top: cy - ringD / 2, width: ringD, height: ringD, borderRadius: '50%', opacity: ringOp, border: `${mix(10, 2, ringT)}px solid rgba(255,250,235,0.95)`, boxShadow: `0 0 60px 10px ${a(TEAL, 0.35)}` }} />
      )}
      {f >= IMP && f < IMP + 10 && SPARKS.map((s, i) => {
        const r = 140 + s.dist * spT; const len = s.len * (1 - spL) + 6;
        return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(s.ang) * r - len / 2, top: cy + Math.sin(s.ang) * r - 2, width: len, height: 5, borderRadius: 3, background: 'linear-gradient(90deg, rgba(255,255,255,0), #fffaf0)', transform: `rotate(${(s.ang * 180) / Math.PI}deg)`, opacity: 1 - spL, boxShadow: `0 0 10px ${a(TEAL, 0.8)}` }} />;
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: cy - 170, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `rotate(${rot}deg) scale(${scale})`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined, opacity: ramp(f, at, 5, EASE.out), padding: '22px 64px 30px', borderRadius: 36, border: `12px solid ${TEAL}`, background: 'rgba(8,24,44,0.92)', boxShadow: '0 40px 90px -20px rgba(0,0,0,0.8)', textAlign: 'center' }}>
          <div style={{ font: `900 210px ${SANS}`, letterSpacing: '-0.03em', color: TEAL, lineHeight: 1 }}>{word}</div>
          <div style={{ overflow: 'hidden', height: 64 }}>
            <div style={{ font: `600 italic 54px ${SERIF}`, color: INK, transform: `translateY(${mix(70, 0, subP)}px)` }}>{sub}</div>
          </div>
        </div>
      </div>
    </>
  );
};

// karaoke caption: 3-word chunks, active word gold, timing ∝ characters
const Captions: React.FC<{ say: string; dur: number }> = ({ say, dur }) => {
  const f = useCurrentFrame();
  const words = say.split(' '); const w8 = words.map((w) => w.length + 2); const tot = w8.reduce((x, y) => x + y, 0);
  let acc = 0; const times = w8.map((w) => { const s = (acc / tot) * dur; acc += w; return s; });
  let cur = times.findIndex((t, i) => f >= t && (i === words.length - 1 || f < times[i + 1])); if (cur < 0) cur = 0;
  const c0 = Math.floor(cur / 3) * 3; const chunk = words.slice(c0, c0 + 3);
  const pop = ramp(f, times[c0], 5, EASE.snappy);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1448, display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'flex', gap: '0.28em', font: `800 62px ${SANS}`, letterSpacing: '-0.01em', textShadow: '0 4px 18px rgba(0,0,0,0.65)', transform: `scale(${mix(0.92, 1, pop)})`, opacity: mix(0.4, 1, pop) }}>
        {chunk.map((w, i) => <span key={i} style={{ color: c0 + i === cur ? GOLD : '#ffffff' }}>{w}</span>)}
      </div>
    </div>
  );
};

const Footer: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', font: `500 26px ${SANS}`, color: 'rgba(244,241,234,0.45)', letterSpacing: '0.02em' }}>
    Checked against {SPEC.source} · {SPEC.checked}
  </div>
);
const Headline: React.FC<{ text: string; start?: number; color?: string; size?: number; top?: number }> = ({ text, start = 0, color = INK, size = 76, top = 318 }) => (
  <Words text={text} start={start} each={3} dur={18} dy={36} blur={10} style={{ position: 'absolute', left: 60, right: 60, top, font: `500 ${size}px ${SERIF}`, letterSpacing: '-0.02em', color, lineHeight: 1.05 }} />
);

// ───────────────────────── scenes
const S_Claim: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame(); const push = 1 + 0.03 * ramp(f, 0, d, EASE.smooth);
  const big: React.CSSProperties = { font: `500 150px ${SERIF}`, letterSpacing: '-0.035em', color: INK, lineHeight: 1 };
  return (
    <AbsoluteFill style={{ transform: `scale(${push})` }}>
      <SeriesTag />
      <div style={{ position: 'absolute', top: 470, left: 0, right: 0, font: `500 40px ${SANS}`, color: SOFT, textAlign: 'center', opacity: ramp(f, 0, 10, EASE.out) }}>You've seen this online:</div>
      <Words text="Study in Europe" start={2} each={3} style={{ ...big, position: 'absolute', left: 40, right: 40, top: 560 }} />
      <Words text="for free" start={10} each={3} style={{ ...big, position: 'absolute', left: 40, right: 40, top: 720 }} />
      <Words text="& get paid?" start={18} each={3} style={{ ...big, position: 'absolute', left: 40, right: 40, top: 880, fontStyle: 'italic', color: GOLD }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1130, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', font: `800 92px ${SANS}`, color: INK, letterSpacing: '-0.02em', opacity: ramp(f, 40, 14, EASE.out), transform: `translateY(${mix(30, 0, ramp(f, 40, 18, EASE.out))}px)` }}>
          Is it real?
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: -18, height: 0 }}><Marker width={480} at={58} /></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

import LAYOUT from './layout.json';
const PAGE_H = LAYOUT.pageH;
const DEADLINE = { x: 196, y: 452, w: 154, h: 70 };
const S_Verdict: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame(); const enter = ramp(f, 0, 14, EASE.snappy);
  const [sx, sy] = slamShake(f, 30 + 15);
  return (
    <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
      <Words text="Checking the official source…" start={0} each={2} dur={14} dy={20} blur={8} style={{ position: 'absolute', left: 60, right: 60, top: 300, font: `600 40px ${SANS}`, color: SOFT, letterSpacing: '0.01em' }} />
      <Phone src="sh-full.png" pageH={PAGE_H} cam={{ y: 422, z: 1 }} enter={enter} />
      <Scan start={4} passes={2} dur={36} />
      <Slam at={30} word={SPEC.verdict} sub={SPEC.verdictSub} cy={900} />
    </AbsoluteFill>
  );
};

const S_Title: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame(); const p = ramp(f, 0, d - 4, EASE.smooth);
  return (
    <AbsoluteFill>
      <Headline text="It's called" size={64} top={300} color={SOFT} />
      <Phone src="sh-full.png" pageH={PAGE_H} cam={{ y: mix(422, 170, p), z: mix(1, 1.7, p), x: mix(195, 120, p) }}
        boxes={[{ r: { ...LAYOUT.title, w: 196 }, p: ramp(f, 16, 12, EASE.snappy), pad: 6 }, { r: LAYOUT.verified, p: ramp(f, 26, 12, EASE.snappy), pad: 4 }]} />
    </AbsoluteFill>
  );
};

const BigNumber: React.FC<{ d: number; children: React.ReactNode; label: string; small: string }> = ({ d, children, label, small }) => {
  const f = useCurrentFrame(); const push = 1 + 0.04 * ramp(f, 0, d, EASE.smooth);
  const zin = ramp(f, 0, 12, EASE.snappy);
  return (
    <AbsoluteFill style={{ transform: `scale(${push})` }}>
      <SeriesTag />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', transform: `scale(${mix(1.4, 1, zin)})`, filter: zin > 0.99 ? undefined : `blur(${(1 - zin) * 16}px)`, opacity: zin }}>
        {children}
      </div>
      <Words text={label} start={6} each={3} dur={18} dy={30} blur={10} style={{ position: 'absolute', left: 60, right: 60, top: 920, font: `600 84px ${SANS}`, color: INK, letterSpacing: '-0.02em' }} />
      <Words text={small} start={12} each={1} dur={16} dy={18} blur={6} style={{ position: 'absolute', left: 90, right: 90, top: 1050, font: `500 44px ${SANS}`, color: SOFT, lineHeight: 1.25 }} />
    </AbsoluteFill>
  );
};
const numStyle: React.CSSProperties = { font: `500 330px ${SERIF}`, letterSpacing: '-0.05em', color: GOLD, lineHeight: 1 };

const S_Zero: React.FC<{ d: number }> = ({ d }) => (
  <BigNumber d={d} label="tuition" small="Bachelor's · Master's · PhD"><div style={numStyle}>€0</div></BigNumber>
);
const S_Stipend: React.FC<{ d: number }> = ({ d }) => (
  <BigNumber d={d} label="every month" small="HUF 43,700 · modest, not enough to live on alone">
    <div style={{ ...numStyle, display: 'flex', alignItems: 'baseline' }}>
      <span>~€</span><DigitRoll value="110" delay={4} fontSize={330} color={GOLD} />
    </div>
  </BigNumber>
);

const S_Dorm: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  // scroll-brake: fast travel down the real page, exponential brake onto Accommodation
  const p = ramp(f, 0, 26, bezier(0.2, 0.7, 0.1, 1));
  const r = { x: LAYOUT.accom.x, y: LAYOUT.accom.y, w: LAYOUT.accom.w, h: LAYOUT.health.y + LAYOUT.health.h - LAYOUT.accom.y };
  return (
    <AbsoluteFill>
      <Headline text="Free dorm or rent help" />
      <Phone src="sh-full.png" pageH={PAGE_H} cam={{ y: mix(422, r.y + r.h / 2, p), z: mix(1, 1.15, p) }} boxes={[{ r, p: ramp(f, 24, 12, EASE.snappy), pad: 10, dim: true }]} />
    </AbsoluteFill>
  );
};

const S_Catch: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame(); const push = 1 + 0.025 * ramp(f, 0, d, EASE.smooth);
  return (
    <AbsoluteFill style={{ transform: `scale(${push})` }}>
      <SeriesTag />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Words text="The catch" start={0} each={4} style={{ font: `500 italic 170px ${SERIF}`, color: INK, letterSpacing: '-0.035em', lineHeight: 1 }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: -10 }}><Marker width={700} at={16} color={CORAL} seed={31} /></div>
        </div>
      </div>
      {SPEC.catch.map((it, i) => {
        const at = 28 + i * Math.round((d - 40) / 3); const p = ramp(f, at, 16, EASE.out);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, right: 80, top: 760 + i * 190, display: 'flex', alignItems: 'center', gap: 34, opacity: p, transform: `translateX(${mix(-40, 0, p)}px)`, filter: p > 0.99 ? undefined : `blur(${(1 - p) * 10}px)` }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, flex: 'none', border: `5px solid ${CORAL}`, color: CORAL, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 44px ${SANS}` }}>{i + 1}</div>
            <div style={{ font: `650 60px ${SANS}`, color: INK, letterSpacing: '-0.015em', lineHeight: 1.1 }}>{it}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const S_Dates: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame(); const half = Math.round(d * 0.48);
  const p = ramp(f, 0, 20, EASE.swift);
  const swap = ramp(f, half, 14, EASE.snappy);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, height: 120, overflow: 'hidden' }}>
        <div style={{ transform: `translateY(${-swap * 120}px)` }}>
          <div style={{ height: 120, display: 'flex', justifyContent: 'center', alignItems: 'center', font: `500 76px ${SERIF}`, color: INK }}>Last round closed <span style={{ color: GOLD, marginLeft: 18 }}>15 Jan</span></div>
          <div style={{ height: 120, display: 'flex', justifyContent: 'center', alignItems: 'center', font: `500 76px ${SERIF}`, color: INK }}>2027/28: <span style={{ color: GOLD, marginLeft: 18, fontStyle: 'italic' }}>opening soon</span></div>
        </div>
      </div>
      <Phone src="sh-full.png" pageH={PAGE_H} cam={{ y: mix(422, DEADLINE.y + DEADLINE.h / 2, p), z: mix(1, 1.9, p), x: mix(195, DEADLINE.x + DEADLINE.w / 2 - 20, p) }}
        boxes={[{ r: DEADLINE, p: ramp(f, 16, 10, EASE.snappy), pad: 6, dim: true }]} />
    </AbsoluteFill>
  );
};

const S_Cta: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame(); const enter = ramp(f, 0, 14, EASE.snappy);
  const pill = ramp(f, 40, 16, EASE.overshoot); const lock = ramp(f, 70, 18, EASE.out);
  return (
    <AbsoluteFill>
      <Headline text="Send this to a friend" size={84} top={262} />
      <Words text="who wants to study abroad" start={8} each={2} dur={16} dy={20} blur={8} style={{ position: 'absolute', left: 60, right: 60, top: 362, font: `500 italic 50px ${SERIF}`, color: GOLD }} />
      <div style={{ opacity: 1 - lock * 0.0 }}>
        <Phone src="home.png" pageH={844} cam={{ y: mix(422, 300, ramp(f, 0, d, EASE.smooth)), z: mix(1, 1.12, ramp(f, 0, d, EASE.smooth)) }} enter={enter} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${mix(0.6, 1, pill)})`, opacity: clamp01(pill * 2), padding: '26px 56px', borderRadius: 60, background: GOLD, color: NAVY, font: `800 74px ${SANS}`, letterSpacing: '-0.02em', boxShadow: `0 24px 60px -16px ${a(GOLD, 0.6)}`, display: 'flex', alignItems: 'center', gap: 20 }}>
          <Mark size={70} color={NAVY} />universo-edu.com
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<{ d: number }>> = { claim: S_Claim, verdict: S_Verdict, title: S_Title, zero: S_Zero, stipend: S_Stipend, dorm: S_Dorm, catch: S_Catch, dates: S_Dates, cta: S_Cta };

export const sceneFrames = (fps: number) => SPEC.scenes.map((s, i) => Math.round((s.voice + 0.35) * fps) + (i === SPEC.scenes.length - 1 ? 36 : 0));

export const Reel: React.FC = () => {
  const { fps } = useVideoConfig(); const f = useCurrentFrame();
  const durs = sceneFrames(fps); const total = durs.reduce((x, y) => x + y, 0);
  let from = 0;
  return (
    <AbsoluteFill style={{ background: NAVY, fontFamily: SANS }}>
      <FontFaces />
      <Bg t={f} />
      {SPEC.scenes.map((s, i) => {
        const d = durs[i]; const S = SCENES[s.kind]; const at = from; from += d;
        return (
          <Sequence key={i} from={at} durationInFrames={d}>
            <S d={d} />
            <Captions say={s.say} dur={Math.round(s.voice * fps)} />
            <Audio src={staticFile(`v${i}.wav`)} />
          </Sequence>
        );
      })}
      <Footer />
      <div style={{ position: 'absolute', left: 0, top: 0, height: 10, width: `${(f / total) * 100}%`, background: GOLD }} />
      <Audio src={staticFile('sfx.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};
