// Smoke test in a real browser. Serve public/ on :8765 first, then: node tests/browser.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = 'http://127.0.0.1:8765';
const shots = process.env.SHOTS || '/tmp/shots';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--disable-background-networking', '--no-first-run'] });
const errors = [];

async function open(url, viewport = { width: 1280, height: 900 }, extra = {}) {
  const context = await browser.newContext({ viewport, ...extra });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`${url}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${url}: ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${url}: ${r.status()} ${r.url()}`); });
  await page.goto(BASE + url, { waitUntil: 'networkidle' });
  return page;
}

const pages = fs.readdirSync('public', { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(`public/${d.name}/index.html`)).map((d) => `/${d.name}/`);
pages.unshift('/');
let links = new Set();
for (const url of pages) {
  const page = await open(url);
  for (const href of await page.$$eval('a[href^="/"]', (a) => a.map((x) => x.getAttribute('href')))) links.add(href.split('?')[0]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 1) errors.push(`${url}: page wider than window by ${overflow}px`);
  await page.context().close();
}
for (const href of links) {
  const file = 'public' + (href.endsWith('/') ? href + 'index.html' : href);
  if (!fs.existsSync(file)) errors.push('broken link ' + href);
}
console.log('loaded', pages.length, 'pages, checked', links.size, 'links');

for (const url of ['/', '/klondike/', '/spider-solitaire/', '/freecell/', '/pyramid-solitaire/', '/tripeaks/', '/eight-off/', '/christmas-word-search/', '/sudoku/', '/word-search-maker/']) {
  const name = url.replace(/\//g, '') || 'home';
  for (const [tag, vp, extra] of [['desktop', { width: 1280, height: 900 }, {}], ['phone', { width: 390, height: 844 }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
    const page = await open(url, vp, extra);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) errors.push(`${url} ${tag}: page wider than window by ${overflow}px`);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${shots}/${name}-${tag}.png` });
    await page.context().close();
  }
}
await browser.close();
console.log(errors.length ? errors.slice(0, 40).join('\n') : 'no errors');
