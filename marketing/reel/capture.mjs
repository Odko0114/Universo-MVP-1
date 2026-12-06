// Capture the real Universo page that backs the reel (local server on the growth branch).
import { chromium } from 'playwright';
import fs from 'fs';
const URL = process.env.PAGE || 'http://localhost:3999/study-in/germany';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, colorScheme: 'light' });
await p.goto(URL, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if ((cs.position === 'fixed' || cs.position === 'sticky') && el.getBoundingClientRect().top > 400) el.style.display = 'none'; } });
const rects = await p.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height }; };
  const facts = [...document.querySelectorAll('.seo-answer__facts li')];
  const fact = (re) => r(facts.find((li) => re.test(li.textContent)));
  return {
    title: r(document.querySelector('h1')),
    question: r(document.querySelector('#answer-q')),
    verified: r(document.querySelector('.seo-answer__verdict')),
    lead: r(document.querySelector('.seo-answer__lead')),
    free: fact(/No general tuition/),
    bw: fact(/Baden-Württemberg/),
    tum: fact(/Technical University of Munich/),
    fee: fact(/Semester fee/),
    visa: fact(/student visa/),
    checked: r(document.querySelector('.seo-answer__checked')),
  };
});
const H = Math.ceil(rects.checked.y + rects.checked.h + 400);
rects.pageH = H;
await p.screenshot({ path: 'public/sh-full.png', fullPage: true, clip: { x: 0, y: 0, width: 390, height: H } });
fs.writeFileSync('src/layout.json', JSON.stringify(rects, null, 1)); console.log(rects);
await b.close();
