// Capture the real Universo page that backs the reel (local server on the growth branch).
import { chromium } from 'playwright';
import fs from 'fs';
const URL = process.env.PAGE || 'http://localhost:3999/scholarship/swedish-institute-scholarships';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, colorScheme: 'light' });
await p.goto(URL, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if ((cs.position === 'fixed' || cs.position === 'sticky') && el.getBoundingClientRect().top > 400) el.style.display = 'none'; } });
const rects = await p.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height }; };
  const rowOf = (re) => { const t = [...document.querySelectorAll('.fund-row__text')].find((e) => re.test(e.textContent)); return t ? r(t.parentElement) : null; };
  const dd = (label) => { const dt = [...document.querySelectorAll('.sch-dl dt')].find((e) => e.textContent.trim() === label); return dt ? r(dt.nextElementSibling) : null; };
  const h3 = (txt) => [...document.querySelectorAll('h3')].find((e) => e.textContent.trim() === txt);
  return {
    title: r(document.querySelector('h1')),
    question: r(document.querySelector('h1')),
    verified: r(document.querySelector('.sch-hd__badge')),
    tuition: rowOf(/Full tuition/),
    stipend: rowOf(/SEK 12,000/),
    nationality: dd('Nationality'),
    steps: r(h3('How to apply')?.parentElement),
    checked: r(h3('How to apply')?.parentElement),
  };
});
const H = Math.ceil(rects.checked.y + rects.checked.h + 200);
rects.pageH = H;
await p.screenshot({ path: 'public/sh-full.png', fullPage: true, clip: { x: 0, y: 0, width: 390, height: H } });
fs.writeFileSync('src/layout.json', JSON.stringify(rects, null, 1)); console.log(rects);
await b.close();
