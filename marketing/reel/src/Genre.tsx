// Generic "genre hook → match cut → Universo" reel. One spec per episode (see EPISODES).
// Structure (same as ep. 1, src/Doc.tsx): hook shots with genre-styled subtitles → a motivated
// transition move inside the genre (zoom / spin / flash) → the real universo-edu.com (search,
// compare, scholarships), still narrated in the genre's voice → genre punchline + domain pill → logo.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EASE, Grain, mix, ramp } from './fixtures/Polish';
import { FontFaces, Mark, SERIF, SANS } from './Reel';

const NAVY = '#0B1F3A';
const GOLD = '#e9b949';
const INK = '#f4f1ea';
const MONO = '"DejaVu Sans Mono", "Courier New", monospace';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type SubStyle = 'recipe' | 'tv' | 'board';
type Shot = { src: string; dur: number; push?: [number, number]; origin?: string };
type Line = { text: string; label?: string; at: number; to: number }; // frames, absolute
export type Episode = {
  id: string;
  style: SubStyle;
  tag: [string, string]; // top tag (small caps line, title line)
  shots: Shot[]; // hook shots; last one carries the transition
  transition: { kind: 'zoom' | 'spin'; origin: string; scale: number; flash: string; from: number };
  lines: Line[]; // hook subtitles
  site: { disc: [string, string]; cmp: [string, string]; sch: string; label: string };
  bg: string; // blurred background video for the site half
  payoff: { src: string; line: string; label?: string };
};

const SITE = { disc: 120, cmp: 105, sch: 90, payoff: 90, end: 60 };
export const epTotal = (e: Episode) => e.shots.reduce((a, s) => a + s.dur, 0) + SITE.disc + SITE.cmp + SITE.sch + SITE.payoff + SITE.end;

// ───────── subtitle renderers per genre
const Recipe: React.FC<{ text: string; label?: string; o: number; y: number }> = ({ text, label, o, y }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, top: y, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${mix(24, 0, o)}px) rotate(-1.2deg)` }}>
    <div style={{ background: '#fbf4e4', color: '#2b1d12', borderRadius: 18, padding: '26px 36px 30px', boxShadow: '0 24px 60px rgba(0,0,0,0.45)', maxWidth: 900, border: '2px solid #e8d8b6' }}>
      {label ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: '0.22em', color: '#c0392b', marginBottom: 8 }}>{label}</div> : null}
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 56, lineHeight: 1.14 }}>{text}</div>
    </div>
  </div>
);
const TV: React.FC<{ text: string; label?: string; o: number; y: number }> = ({ text, label, o, y }) => (
  <div style={{ position: 'absolute', left: 0, right: 60, top: y, opacity: o, transform: `translateX(${mix(-80, 0, o)}px)` }}>
    <div style={{ display: 'flex' }}>
      <div style={{ background: '#d62828', color: '#fff', fontFamily: SANS, fontWeight: 900, fontSize: 30, letterSpacing: '0.1em', padding: '10px 22px 10px 60px' }}>{label ?? 'FORECAST'}</div>
    </div>
    <div style={{ background: 'linear-gradient(90deg, #0d3b7a, #155fb8)', color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 54, lineHeight: 1.15, padding: '20px 36px 22px 60px', boxShadow: '0 18px 40px rgba(0,0,0,0.45)' }}>{text}</div>
  </div>
);
const Board: React.FC<{ text: string; label?: string; o: number; y: number }> = ({ text, label, o, y }) => {
  const f = useCurrentFrame();
  const n = Math.floor(clamp01(o) * text.length); // characters flip in
  const shown = text.split('').map((ch, i) => (i < n ? ch : ch === ' ' ? ' ' : String.fromCharCode(65 + ((i * 7 + f) % 26)))).join('');
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: y, background: '#0b0b0c', border: '3px solid #262628', borderRadius: 14, padding: '22px 30px', boxShadow: '0 24px 60px rgba(0,0,0,0.6)', opacity: o > 0 ? 1 : 0 }}>
      {label ? <div style={{ fontFamily: MONO, fontSize: 28, color: '#8a8a8a', letterSpacing: '0.12em', marginBottom: 10 }}>{label}</div> : null}
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 50, lineHeight: 1.2, color: '#ffc21a', textShadow: '0 0 12px rgba(255,194,26,0.35)', letterSpacing: '0.02em' }}>{shown}</div>
    </div>
  );
};
const Sub: React.FC<{ style: SubStyle; text: string; label?: string; from: number; to: number; y: number }> = ({ style, text, label, from, to, y }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const inDur = style === 'board' ? 14 : 7;
  const o = Math.min(from === 0 ? 1 : ramp(f, from, inDur, EASE.out), 1 - ramp(f, to - 4, 4, EASE.out));
  const C = style === 'recipe' ? Recipe : style === 'tv' ? TV : Board;
  return <C text={text} label={label} o={o} y={y} />;
};

const Tag: React.FC<{ e: Episode }> = ({ e }) => {
  const f = useCurrentFrame();
  const o = 1 - ramp(f, 140, 12, EASE.out);
  if (e.style === 'tv') {
    const blink = Math.floor(f / 15) % 2 === 0 ? 1 : 0.35;
    return (
      <div style={{ position: 'absolute', left: 60, top: 140, display: 'flex', gap: 14, alignItems: 'center', opacity: 1 }}>
        <div style={{ background: '#d62828', color: '#fff', fontFamily: SANS, fontWeight: 900, fontSize: 28, padding: '6px 14px', letterSpacing: '0.08em' }}><span style={{ opacity: blink }}>●</span> LIVE</div>
        <div style={{ background: 'rgba(13,59,122,0.9)', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 28, padding: '6px 16px', letterSpacing: '0.06em' }}>{e.tag[1]}</div>
      </div>
    );
  }
  return (
    <div style={{ position: 'absolute', left: 72, top: 150, opacity: o }}>
      <div style={{ fontFamily: e.style === 'board' ? MONO : SANS, fontSize: 26, letterSpacing: '0.3em', fontWeight: 700, color: e.style === 'board' ? '#ffc21a' : 'rgba(255,255,255,0.95)', textShadow: '0 2px 6px rgba(0,0,0,0.7)' }}>{e.tag[0]}</div>
      <div style={{ width: mix(0, 260, ramp(f, 0, 14, EASE.out)), height: 3, background: e.style === 'recipe' ? '#c0392b' : GOLD, margin: '14px 0' }} />
      <div style={{ fontFamily: SERIF, fontSize: 46, fontWeight: 600, color: INK, textShadow: '0 2px 8px rgba(0,0,0,0.7)' }}>{e.tag[1]}</div>
    </div>
  );
};

// ───────── footage
const Footage: React.FC<{ s: Shot; tr?: Episode['transition'] }> = ({ s, tr }) => {
  const f = useCurrentFrame();
  const push = s.push ?? [1.0, 1.07];
  let sc = mix(push[0], push[1], clamp01(f / s.dur));
  let rot = 0;
  if (tr) {
    const p = ramp(f, tr.from, s.dur - tr.from, (t) => t * t * t);
    sc *= mix(1, tr.scale, p);
    if (tr.kind === 'spin') rot = 220 * p;
  }
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <AbsoluteFill style={{ transform: `scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`, transformOrigin: tr?.origin ?? s.origin ?? '50% 45%' }}>
        <OffthreadVideo src={staticFile(s.src)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)' }} />
    </AbsoluteFill>
  );
};

// ───────── Universo half (real captures)
const Bg: React.FC<{ src: string }> = ({ src }) => (
  <AbsoluteFill style={{ overflow: 'hidden', background: '#111' }}>
    <AbsoluteFill style={{ transform: 'scale(1.25)', filter: 'blur(28px) brightness(0.55) saturate(1.1)' }}>
      <OffthreadVideo src={staticFile(src)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(11,31,58,0.35), rgba(11,31,58,0.75))' }} />
  </AbsoluteFill>
);
const PW = 780, PH = 1400, PX = 150, PY = 150;
const Phone: React.FC<{ src: string; scroll: number; enter: number }> = ({ src, scroll, enter }) => {
  const s = PW / 1170;
  return (
    <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, transform: `scale(${mix(2.4, 1, enter).toFixed(4)})`, transformOrigin: '50% 30%', filter: enter < 0.999 ? `blur(${((1 - enter) * 14).toFixed(2)}px)` : undefined }}>
      <div style={{ position: 'absolute', inset: -14, borderRadius: 74, background: 'linear-gradient(160deg,#2a3550,#0d1424 60%,#1d2638)', boxShadow: '0 60px 120px -30px rgba(0,0,0,0.8), 0 0 0 1.5px rgba(255,255,255,0.12) inset' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 60, overflow: 'hidden', background: '#f5f7fb' }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: PW, transform: `translateY(${(-scroll * s).toFixed(2)}px)` }} />
      </div>
    </div>
  );
};
const Discover: React.FC<{ e: Episode }> = ({ e }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg src={e.bg} />
      <Phone src="doc/discover.png" scroll={mix(0, 2650, ramp(f, 46, 60, EASE.inOut))} enter={ramp(f, 0, 16, EASE.out)} />
      <Sub style={e.style} text={e.site.disc[0]} label={e.site.label} from={4} to={46} y={1600} />
      <Sub style={e.style} text={e.site.disc[1]} label={e.site.label} from={46} to={120} y={1600} />
    </AbsoluteFill>
  );
};
const Compare: React.FC<{ e: Episode }> = ({ e }) => {
  const f = useCurrentFrame();
  const k = 0.62, crop = 830, LABEL = 600; const stops = [600, 1330, 2290];
  const st = ramp(f, 26, 14, EASE.inOut) + ramp(f, 58, 14, EASE.inOut);
  const i = Math.min(1, Math.floor(st)); const x = mix(stops[i], stops[i + 1], st - i);
  const enter = ramp(f, 0, 12, EASE.out); const H = crop * k;
  return (
    <AbsoluteFill>
      <Bg src={e.bg} />
      <div style={{ position: 'absolute', left: 40, top: 560, width: 1000, height: H + 30, borderRadius: 36, overflow: 'hidden', background: '#f5f7fb', boxShadow: '0 50px 100px -30px rgba(0,0,0,0.8)', opacity: enter, transform: `translateY(${mix(60, 0, enter)}px)` }}>
        <div style={{ position: 'absolute', left: LABEL * k, top: 15, right: 0, height: H, overflow: 'hidden' }}>
          <Img src={staticFile('doc/cmp_table.png')} style={{ position: 'absolute', left: -x * k, top: 0, width: 3375 * k }} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 15, width: LABEL * k, height: H, overflow: 'hidden', background: '#fff', boxShadow: '8px 0 20px -12px rgba(0,0,0,0.25)' }}>
          <Img src={staticFile('doc/cmp_table.png')} style={{ position: 'absolute', left: 0, top: 0, width: 3375 * k }} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 480, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: '0.24em', color: GOLD, opacity: enter }}>COMPARE · UNIVERSO-EDU.COM</div>
      <Sub style={e.style} text={e.site.cmp[0]} label={e.site.label} from={4} to={44} y={1150} />
      <Sub style={e.style} text={e.site.cmp[1]} label={e.site.label} from={44} to={105} y={1150} />
    </AbsoluteFill>
  );
};
const Schol: React.FC<{ e: Episode }> = ({ e }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg src={e.bg} />
      <Phone src="doc/schol.png" scroll={mix(0, 1500, ramp(f, 10, 70, EASE.inOut))} enter={0.6 + 0.4 * ramp(f, 0, 12, EASE.out)} />
      <Sub style={e.style} text={e.site.sch} label={e.site.label} from={3} to={90} y={1600} />
    </AbsoluteFill>
  );
};
const Payoff: React.FC<{ e: Episode }> = ({ e }) => {
  const f = useCurrentFrame();
  const p = ramp(f, 30, 14, EASE.out);
  return (
    <AbsoluteFill>
      <Footage s={{ src: e.payoff.src, dur: 90, push: [1.05, 1.0] }} />
      <Sub style={e.style} text={e.payoff.line} label={e.payoff.label} from={2} to={90} y={e.style === 'tv' ? 1200 : 1150} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1560, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${mix(30, 0, p)}px)` }}>
        <div style={{ background: INK, color: NAVY, borderRadius: 999, padding: '22px 44px', fontFamily: SANS, fontWeight: 800, fontSize: 46, boxShadow: '0 20px 50px rgba(0,0,0,0.45)' }}>universo-edu.com <span style={{ fontWeight: 500, opacity: 0.65 }}>· free</span></div>
      </div>
    </AbsoluteFill>
  );
};
const End: React.FC = () => {
  const p = ramp(useCurrentFrame(), 0, 16, EASE.out);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}, #06142a)`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: p, transform: `scale(${mix(0.9, 1, p)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        <Mark size={200} color={INK} />
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 120, color: INK }}>Universo</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: GOLD, letterSpacing: '0.04em' }}>universo-edu.com</div>
      </div>
    </AbsoluteFill>
  );
};
const Flash: React.FC<{ at: number; color: string }> = ({ at, color }) => {
  const f = useCurrentFrame();
  const o = f < at ? ramp(f, at - 3, 3, EASE.out) : 1 - ramp(f, at, 7, EASE.out);
  return <AbsoluteFill style={{ background: color, opacity: o * 0.92 }} />;
};

export const GenreReel: React.FC<{ e: Episode }> = ({ e }) => {
  let t = 0;
  const shotSeqs = e.shots.map((s, i) => {
    const from = t; t += s.dur;
    const last = i === e.shots.length - 1;
    return <Sequence key={i} from={from} durationInFrames={s.dur}><Footage s={s} tr={last ? e.transition : undefined} /></Sequence>;
  });
  const cut = t;
  const disc = cut, cmp = disc + SITE.disc, sch = cmp + SITE.cmp, pay = sch + SITE.sch, end = pay + SITE.payoff;
  const subY = e.style === 'tv' ? 1300 : e.style === 'board' ? 1380 : 1330;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <FontFaces />
      {shotSeqs}
      <Sequence from={disc} durationInFrames={SITE.disc}><Discover e={e} /></Sequence>
      <Sequence from={cmp} durationInFrames={SITE.cmp}><Compare e={e} /></Sequence>
      <Sequence from={sch} durationInFrames={SITE.sch}><Schol e={e} /></Sequence>
      <Sequence from={pay} durationInFrames={SITE.payoff}><Payoff e={e} /></Sequence>
      <Sequence from={end} durationInFrames={SITE.end}><End /></Sequence>
      <Sequence from={0} durationInFrames={cut}><Tag e={e} /></Sequence>
      {e.lines.map((l, i) => <Sub key={i} style={e.style} text={l.text} label={l.label} from={l.at} to={l.to} y={subY} />)}
      <Flash at={cut} color={e.transition.flash} />
      <AbsoluteFill style={{ pointerEvents: 'none' }}><Grain opacity={0.05} /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────── episodes (hook copy only exaggerates the STUDENT's situation; site lines are only what the captures show)
const SITE_COPY = (label: string, disc: [string, string], cmp: [string, string], sch: string) => ({ label, disc, cmp, sch });

export const COOKING: Episode = {
  id: 'Cooking', style: 'recipe', tag: ['KITCHEN ABROAD', 'Episode 2'],
  shots: [
    { src: 'g/c0.mp4', dur: 90 }, { src: 'g/c1.mp4', dur: 78 }, { src: 'g/c2.mp4', dur: 78 },
    { src: 'g/c3.mp4', dur: 78 }, { src: 'g/c4.mp4', dur: 75 }, { src: 'g/c5.mp4', dur: 81 },
  ],
  transition: { kind: 'spin', origin: '50% 55%', scale: 3.2, flash: '#fff6e6', from: 45 },
  lines: [
    { text: 'Today’s recipe: a degree in Europe you can actually afford.', at: 0, to: 88 },
    { label: 'INGREDIENTS', text: 'One dream. Thousands of universities. Zero idea where to start.', at: 90, to: 166 },
    { label: 'STEP 1', text: 'Stir in forty open tabs.', at: 168, to: 244 },
    { label: 'STEP 2', text: 'Add advice from five different group chats.', at: 246, to: 322 },
    { label: 'STEP 3', text: 'Let it simmer… until the deadline passes.', at: 324, to: 397 },
    { label: 'CHEF’S SECRET', text: 'Or skip all that and use one tool.', at: 399, to: 478 },
  ],
  site: SITE_COPY('THE SECRET INGREDIENT', ['Universo.', '2,899 European universities. One search.'], ['Fees, side by side.', 'Don’t know a fact? It says “not on file”. No guessing.'], 'Scholarships, each linked to the official page.'),
  bg: 'g/c3.mp4',
  payoff: { src: 'g/c6.mp4', label: 'SERVE', line: 'Before the deadline. Free.' },
};

export const WEATHER: Episode = {
  id: 'Weather', style: 'tv', tag: ['', 'STUDENT WEATHER'],
  shots: [
    { src: 'g/w0.mp4', dur: 90 }, { src: 'g/w1.mp4', dur: 78 }, { src: 'g/w2.mp4', dur: 78 },
    { src: 'g/w3.mp4', dur: 84, push: [1.0, 1.1] },
  ],
  transition: { kind: 'zoom', origin: '30% 25%', scale: 2.2, flash: '#e8ecff', from: 60 },
  lines: [
    { label: 'THIS WEEK', text: 'Forecast for international students: heavy confusion.', at: 0, to: 88 },
    { label: 'WARNING', text: 'Strong winds of conflicting advice from every direction.', at: 90, to: 166 },
    { label: 'TONIGHT', text: 'Scattered surprise fees. Visibility: zero.', at: 168, to: 244 },
    { label: 'ALERT', text: 'Deadline storm expected in January…', at: 246, to: 328 },
  ],
  site: SITE_COPY('UPDATE', ['Visibility improving.', '2,899 European universities. One search.'], ['Fees, side by side.', 'Unknown? It says “not on file”. No guessing.'], 'Scholarships, each linked to the official page.'),
  bg: 'g/w1.mp4',
  payoff: { src: 'g/w4.mp4', label: 'OUTLOOK', line: 'Clear skies ahead.' },
};

export const AIRPORT: Episode = {
  id: 'Airport', style: 'board', tag: ['DEPARTURES', 'Flight UNI 2027'],
  shots: [
    { src: 'g/a0.mp4', dur: 90 }, { src: 'g/a1.mp4', dur: 78 }, { src: 'g/a2.mp4', dur: 78 },
    { src: 'g/a3.mp4', dur: 84, push: [1.0, 1.05] },
  ],
  transition: { kind: 'zoom', origin: '62% 40%', scale: 4.2, flash: '#ffffff', from: 46 },
  lines: [
    { label: 'FLIGHT UNI 2027 · TO: EUROPE', text: 'STATUS: DELAYED', at: 0, to: 88 },
    { label: 'REASON', text: 'PASSENGER STILL CHOOSING A UNIVERSITY', at: 90, to: 166 },
    { label: 'DELAYED SINCE', text: 'MARCH', at: 168, to: 244 },
    { label: 'LAST CALL', text: 'MANY DEADLINES: JAN\u2013FEB', at: 246, to: 328 },
  ],
  site: SITE_COPY('NOW BOARDING', ['UNIVERSO', '2,899 EUROPEAN UNIVERSITIES · ONE SEARCH'], ['FEES · SIDE BY SIDE', 'UNKNOWN? “NOT ON FILE” · NO GUESSING'], 'SCHOLARSHIPS · OFFICIAL LINKS'),
  bg: 'g/a2.mp4',
  payoff: { src: 'g/a4.mp4', label: 'FLIGHT UNI 2027', line: 'STATUS: ON TIME' },
};

export const EPISODES = [COOKING, WEATHER, AIRPORT];
