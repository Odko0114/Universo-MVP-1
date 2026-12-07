// Capture the real Universo page that backs the reel (local server on the growth branch).
// PAGE = page URL. CUT = where the captured page ends: an h3 heading text (scholarship pages)
// or "guide" (country pages: ends after the sourced answer). Writes public/sh-full.png and
// src/layout.json with every rect a scene can zoom into (pick one with V.zoom.rect in spec.ts).
import { chromium } from 'playwright';
import fs from 'fs';
const URL = process.env.PAGE || 'http://localhost:3999/scholarship/swedish-institute-scholarships';
const CUT = process.env.CUT || 'How to apply';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, colorScheme: 'light' });
await p.goto(URL, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if ((cs.position === 'fixed' || cs.position === 'sticky') && el.getBoundingClientRect().top > 400) el.style.display = 'none'; } });
const rects = await p.evaluate((CUT) => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height }; };
  const rowOf = (re) => { const t = [...document.querySelectorAll('.fund-row__text')].find((e) => re.test(e.textContent)); return t ? r(t.parentElement) : null; };
  const dd = (label) => { const dt = [...document.querySelectorAll('.sch-dl dt')].find((e) => e.textContent.trim() === label); return dt ? r(dt.nextElementSibling) : null; };
  const card = (txt) => r([...document.querySelectorAll('h3')].find((e) => e.textContent.trim() === txt)?.parentElement);
  const facts = [...document.querySelectorAll('.seo-answer__facts li')];
  const out = {
    title: r(document.querySelector('h1')),
    question: r(document.querySelector('#answer-q') || document.querySelector('h1')),
    verified: r(document.querySelector('.sch-hd__badge') || document.querySelector('.seo-answer__verdict')),
    lead: r(document.querySelector('.seo-answer__lead') || document.querySelector('.sch-hd__tag')),
    tuition: rowOf(/tuition/i), stipend: rowOf(/month|stipend|allowance/i),
    nationality: dd('Nationality'), age: dd('Age'), academic: dd('Academic'), note: dd('Also note'),
    funds: card('What it funds'), steps: card('How to apply'), deadline: card('Deadline'), important: card('Important things to know'),
  };
  facts.forEach((li, i) => { out['fact' + i] = r(li); });
  const end = CUT === 'guide' ? r(document.querySelector('.seo-answer__checked')) : card(CUT);
  out.end = end;
  return out;
}, CUT);
const H = Math.ceil(rects.end.y + rects.end.h + (CUT === 'guide' ? 400 : 200));
rects.pageH = H;
await p.screenshot({ path: 'public/sh-full.png', fullPage: true, clip: { x: 0, y: 0, width: 390, height: H } });
fs.writeFileSync('src/layout.json', JSON.stringify(rects, null, 1)); console.log(rects);
await b.close();
