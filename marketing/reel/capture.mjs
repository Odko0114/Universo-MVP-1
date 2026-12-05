import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await p.goto('http://localhost:4555/scholarship/erasmus-mundus-joint-master-degrees', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
await p.addStyleTag({ content: 'nav.tabbar, .tabbar, [class*="tab-bar"], [class*="bottom-nav"]{display:none!important}' });
// hide any fixed/sticky element at the bottom of the viewport
await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.position === 'fixed' && el.getBoundingClientRect().top > 600) el.style.display = 'none'; } });
await p.screenshot({ path: 'public/sh-full.png', fullPage: true });
const rects = await p.evaluate(() => {
  const out = {}; const find = (re) => [...document.querySelectorAll('h1,h2,h3,dt,dd,div,span,p,strong')].find((e) => re.test(e.textContent.trim()) && e.children.length < 3);
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height }; };
  out.title = r(document.querySelector('h1'));
  out.verified = r(find(/^Verified/));
  out.deadline = r(find(/^Deadline/i)?.parentElement || find(/^Deadline/i));
  out.accom = r(find(/^Living allowance|^Stipend|^Monthly/i)); out.travel = r(find(/^Travel/));
  out.health = r(find(/^Insurance|^Health insurance/i));
  out.pageH = document.documentElement.scrollHeight;
  return out; });
fs.writeFileSync('src/layout.json', JSON.stringify(rects, null, 1)); console.log(rects);
await b.close();
