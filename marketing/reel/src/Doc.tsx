// Universo "NATURE DOCUMENTARY" reel — 1080×1920, 30fps.
// Format: a well-known genre people watch to the end (wildlife documentary with
// deadpan narrator subtitles) → zoom into the subject's eye → match cut into the
// real Universo site, still narrated in the documentary voice → payoff + CTA.
// All footage is free Pexels footage (see public/doc/CREDITS.txt). All site shots are
// real captures of universo-edu.com (main), nothing mocked up.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EASE, Grain, mix, ramp } from './fixtures/Polish';
import { SPEC } from './spec';
import { FontFaces, Mark, SERIF, SANS } from './Reel';

const NAVY = '#0B1F3A';
const GOLD = '#e9b949';
const INK = '#f4f1ea';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ───────── timeline (frames)
export const T = {
  s0: [0, 90], s1: [90, 165], s2: [165, 240], s3: [240, 330], s4: [330, 405], s5: [405, 486],
  disc: [486, 606], cmp: [606, 711], sch: [711, 801], s6: [801, 891], end: [891, 951],
} as const;
export const DOC_TOTAL = 951;

// ───────── documentary pieces
const Footage: React.FC<{ src: string; dur: number; push?: [number, number]; origin?: string; zoomEnd?: { from: number; to: number; scale: number } }> = ({ src, dur, push = [1.0, 1.07], origin = '50% 45%', zoomEnd }) => {
  const f = useCurrentFrame();
  let s = mix(push[0], push[1], clamp01(f / dur));
  if (zoomEnd) s *= mix(1, zoomEnd.scale, ramp(f, zoomEnd.from, zoomEnd.to - zoomEnd.from, (t) => t * t * t));
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <AbsoluteFill style={{ transform: `scale(${s.toFixed(4)})`, transformOrigin: origin }}>
        <OffthreadVideo src={staticFile(src)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)' }} />
    </AbsoluteFill>
  );
};

// Documentary subtitle: appears fast (like real subtitles), serif italic, soft shadow.
const Sub: React.FC<{ text: string; from: number; to: number; y?: number; size?: number }> = ({ text, from, to, y = 1430, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = Math.min(ramp(f, from, 5, EASE.out), 1 - ramp(f, to - 4, 4, EASE.out));
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: size, lineHeight: 1.18, color: INK, opacity: o, textShadow: '0 2px 4px rgba(0,0,0,0.85), 0 0 30px rgba(0,0,0,0.6)' }}>
      {text}
    </div>
  );
};

// Opening documentary lower-third ("episode" tag) — on screen from frame 0.
const EpisodeTag: React.FC = () => {
  const f = useCurrentFrame();
  const o = 1 - ramp(f, 150, 12, EASE.out);
  const w = mix(0, 260, ramp(f, 0, 14, EASE.out));
  return (
    <div style={{ position: 'absolute', left: 72, top: 150, opacity: o }}>
      <div style={{ fontFamily: SANS, fontSize: 26, letterSpacing: '0.32em', fontWeight: 600, color: 'rgba(244,241,234,0.92)', textShadow: '0 2px 6px rgba(0,0,0,0.7)' }}>EPISODE 1</div>
      <div style={{ width: w, height: 2, background: GOLD, margin: '14px 0' }} />
      <div style={{ fontFamily: SERIF, fontSize: 44, fontWeight: 500, color: INK, textShadow: '0 2px 8px rgba(0,0,0,0.7)' }}>Application Season</div>
    </div>
  );
};

// ───────── Universo half: the same documentary world, blurred behind the real site
const DocBg: React.FC = () => (
  <AbsoluteFill style={{ overflow: 'hidden', background: '#1b140c' }}>
    <AbsoluteFill style={{ transform: 'scale(1.25)', filter: 'blur(28px) brightness(0.55) saturate(1.1)' }}>
      <OffthreadVideo src={staticFile('doc/s5.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(11,31,58,0.35), rgba(11,31,58,0.75))' }} />
  </AbsoluteFill>
);

const PW = 780, PH = 1400, PX = 150, PY = 150;
const Phone: React.FC<{ src: string; imgW: number; scroll: number; enter: number }> = ({ src, imgW, scroll, enter }) => {
  const s = PW / imgW;
  const sc = mix(2.4, 1, enter);
  return (
    <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, transform: `scale(${sc.toFixed(4)})`, transformOrigin: '50% 30%', filter: enter < 0.999 ? `blur(${((1 - enter) * 14).toFixed(2)}px)` : undefined }}>
      <div style={{ position: 'absolute', inset: -14, borderRadius: 74, background: 'linear-gradient(160deg,#2a3550,#0d1424 60%,#1d2638)', boxShadow: '0 60px 120px -30px rgba(0,0,0,0.8), 0 0 0 1.5px rgba(255,255,255,0.12) inset' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 60, overflow: 'hidden', background: '#f5f7fb' }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: PW, transform: `translateY(${(-scroll * s).toFixed(2)}px)` }} />
      </div>
    </div>
  );
};

const Discover: React.FC = () => {
  const f = useCurrentFrame();
  const enter = ramp(f, 0, 16, EASE.out);
  const scroll = mix(0, 2650, ramp(f, 46, 60, EASE.inOut));
  return (
    <AbsoluteFill>
      <DocBg />
      <Phone src="doc/discover.png" imgW={1170} scroll={scroll} enter={enter} />
      <Sub text="…found Universo." from={4} to={46} y={1640} size={70} />
      <Sub text="2,899 European universities. One search." from={46} to={120} y={1640} size={58} />
    </AbsoluteFill>
  );
};

// Real compare table (universo-edu.com/compare): label column stays put, camera
// steps across the three universities (hold on each so the fee can be read).
const Compare: React.FC = () => {
  const f = useCurrentFrame();
  const k = 0.62, crop = 830, LABEL = 600; // table px → screen px; label column width in table px
  const stops = [600, 1330, 2290]; // left edge (table px) of Freiburg / Milano / Tartu columns
  const st = ramp(f, 26, 14, EASE.inOut) + ramp(f, 58, 14, EASE.inOut);
  const i = Math.min(1, Math.floor(st)); const x = mix(stops[i], stops[i + 1], st - i);
  const enter = ramp(f, 0, 12, EASE.out);
  const H = crop * k;
  return (
    <AbsoluteFill>
      <DocBg />
      <div style={{ position: 'absolute', left: 40, top: 640, width: 1000, height: H + 30, borderRadius: 36, overflow: 'hidden', background: '#f5f7fb', boxShadow: '0 50px 100px -30px rgba(0,0,0,0.8)', opacity: enter, transform: `translateY(${mix(60, 0, enter)}px)` }}>
        <div style={{ position: 'absolute', left: LABEL * k, top: 15, right: 0, height: H, overflow: 'hidden' }}>
          <Img src={staticFile('doc/cmp_table.png')} style={{ position: 'absolute', left: -x * k, top: 0, width: 3375 * k }} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 15, width: LABEL * k, height: H, overflow: 'hidden', background: '#fff', boxShadow: '8px 0 20px -12px rgba(0,0,0,0.25)' }}>
          <Img src={staticFile('doc/cmp_table.png')} style={{ position: 'absolute', left: 0, top: 0, width: 3375 * k }} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 560, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: '0.24em', color: GOLD, opacity: enter }}>COMPARE · UNIVERSO-EDU.COM</div>
      <Sub text="Fees, side by side." from={4} to={44} y={1230} size={66} />
      <Sub text={'Don\u2019t know a fact? It says \u201cnot on file\u201d. No guessing.'} from={44} to={105} y={1230} size={58} />
    </AbsoluteFill>
  );
};

const Schol: React.FC = () => {
  const f = useCurrentFrame();
  const enter = ramp(f, 0, 12, EASE.out);
  const scroll = mix(0, 1500, ramp(f, 10, 70, EASE.inOut));
  return (
    <AbsoluteFill>
      <DocBg />
      <Phone src="doc/schol.png" imgW={1170} scroll={scroll} enter={0.6 + 0.4 * enter} />
      <Sub text="Real scholarships. Each one linked to the official page." from={3} to={90} y={1630} size={56} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, 30, 14, EASE.out);
  return (
    <AbsoluteFill>
      <Footage src="doc/s6.mp4" dur={90} push={[1.04, 1.0]} />
      <Sub text="The international student. Finally calm." from={2} to={90} y={1250} size={66} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1480, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${mix(30, 0, p)}px)` }}>
        <div style={{ background: INK, color: NAVY, borderRadius: 999, padding: '22px 44px', fontFamily: SANS, fontWeight: 800, fontSize: 46, boxShadow: '0 20px 50px rgba(0,0,0,0.45)' }}>universo-edu.com <span style={{ fontWeight: 500, opacity: 0.65 }}>· free</span></div>
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, 16, EASE.out);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}, #06142a)`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: p, transform: `scale(${mix(0.9, 1, p)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        <Mark size={200} color={INK} />
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 120, color: INK, letterSpacing: '-0.01em' }}>Universo</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: GOLD, letterSpacing: '0.04em' }}>universo-edu.com</div>
      </div>
    </AbsoluteFill>
  );
};

// White flash on the cut (3 frames up, 6 down)
const Flash: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = f < at ? ramp(f, at - 3, 3, EASE.out) : 1 - ramp(f, at, 7, EASE.out);
  return <AbsoluteFill style={{ background: '#fff', opacity: o * 0.9, pointerEvents: 'none' }} />;
};

const len = (r: readonly [number, number]) => r[1] - r[0];

export const Doc: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FontFaces />
    <Sequence from={T.s0[0]} durationInFrames={len(T.s0)}><Footage src="doc/s0.mp4" dur={90} push={[1.12, 1.0]} origin="40% 30%" /></Sequence>
    <Sequence from={T.s1[0]} durationInFrames={len(T.s1)}><Footage src="doc/s1.mp4" dur={75} /></Sequence>
    <Sequence from={T.s2[0]} durationInFrames={len(T.s2)}><Footage src="doc/s2.mp4" dur={75} /></Sequence>
    <Sequence from={T.s3[0]} durationInFrames={len(T.s3)}><Footage src="doc/s3.mp4" dur={90} push={[1.0, 1.1]} /></Sequence>
    <Sequence from={T.s4[0]} durationInFrames={len(T.s4)}><Footage src="doc/s4.mp4" dur={75} /></Sequence>
    <Sequence from={T.s5[0]} durationInFrames={len(T.s5)}><Footage src="doc/s5.mp4" dur={81} push={[1.0, 1.04]} origin="55% 26%" zoomEnd={{ from: 44, to: 81, scale: 4.5 }} /></Sequence>
    <Sequence from={T.disc[0]} durationInFrames={len(T.disc)}><Discover /></Sequence>
    <Sequence from={T.cmp[0]} durationInFrames={len(T.cmp)}><Compare /></Sequence>
    <Sequence from={T.sch[0]} durationInFrames={len(T.sch)}><Schol /></Sequence>
    <Sequence from={T.s6[0]} durationInFrames={len(T.s6)}><Payoff /></Sequence>
    <Sequence from={T.end[0]} durationInFrames={len(T.end)}><End /></Sequence>

    {/* narrator subtitles over the documentary half */}
    <EpisodeTag />
    <Sub text="This is the international student." from={0} to={88} />
    <Sub text="Every December, it scans the horizon for one thing:" from={90} to={164} />
    <Sub text="a university it can actually afford." from={165} to={239} />
    <Sub text="After weeks of open tabs, it begins to overheat." from={240} to={329} />
    <Sub text="It asks the group chat." from={330} to={366} />
    <Sub text="The group chat has no idea." from={366} to={404} />
    <Sub text="But this one…" from={405} to={440} />
    <Sub text="noticed something." from={440} to={478} />
    <Flash at={486} />
    <AbsoluteFill style={{ pointerEvents: 'none' }}><Grain opacity={0.06} /></AbsoluteFill>
  </AbsoluteFill>
);

