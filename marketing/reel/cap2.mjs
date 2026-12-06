import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await p.goto('http://localhost:3999/', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const t = el.textContent || ''; const cs = getComputedStyle(el); if ((cs.position === 'fixed' || cs.position === 'sticky') && /cookie/i.test(t) && el.getBoundingClientRect().top > 300) el.style.display = 'none'; } });
await p.waitForTimeout(300);
await p.screenshot({ path: 'public/home.png' });
await b.close();
