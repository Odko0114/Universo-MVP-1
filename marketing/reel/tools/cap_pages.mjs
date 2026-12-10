import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const shots = { discover: '/discover', compare: '/compare?ids=uni-freiburg,polimi,ut-tartu', schol: '/scholarships' };
for (const [k, path] of Object.entries(shots)) {
  await p.goto('http://localhost:4555' + path, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
  await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.position === 'fixed' && el.getBoundingClientRect().top > 500) el.style.display = 'none'; } for (const el of document.querySelectorAll('[class*=cookie],[id*=cookie]')) el.style.display='none'; });
  await p.screenshot({ path: `public/doc/${k}.png`, fullPage: true });
}
await b.close();
