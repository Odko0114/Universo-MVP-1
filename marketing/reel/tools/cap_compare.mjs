import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await p.goto('http://localhost:4555/compare?ids=uni-freiburg,polimi,ut-tartu', { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
const info = await p.evaluate(() => { const t = document.querySelector('table'); let c = t; while (c && c.scrollWidth <= c.clientWidth + 2) c = c.parentElement; if (c) { c.style.overflow = 'visible'; } return { tw: t.scrollWidth, tag: c && c.className }; });
console.log(info);
const t = await p.$('table'); await t.screenshot({ path: 'public/doc/cmp_table.png' });
await b.close();
