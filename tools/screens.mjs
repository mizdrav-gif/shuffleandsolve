// Takes the labelled opening-layout pictures of every solitaire game and draws the social
// preview image of each game and printable page. Run after `npm run build`, then build again:
//   node tools/screens.mjs
// Output: src/static/img/*-layout.webp, src/static/og/*.jpg and src/data/media.json.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { SOLITAIRE } from '../src/data/solitaire.mjs';
import { THEMES } from '../src/data/themes.mjs';
import { PATHS } from '../src/js/solitaire/layouts.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const ORIGIN = 'http://shuffle.local';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon' };
fs.mkdirSync('src/static/img', { recursive: true });
fs.mkdirSync('src/static/og', { recursive: true });

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });

async function sitePage(viewport) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  await context.route(`${ORIGIN}/**`, (route) => {
    let file = path.join('public', decodeURIComponent(new URL(route.request().url()).pathname));
    if (file.endsWith('/')) file += 'index.html';
    if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  return context.newPage();
}

const toWebp = (png, webp) => execFileSync('python3', ['-I', '-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], quality=86, method=6)', png, webp]);

const media = { layouts: {} };
for (const g of SOLITAIRE) {
  const page = await sitePage({ width: 980, height: 1200 });
  await page.goto(`${ORIGIN}/${g.slug}/?game=1`);
  await page.waitForSelector('.table .card');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.evaluate((id) => {
    const table = document.querySelector('.table');
    const origin = table.getBoundingClientRect();
    const rect = (el) => {
      const r = el.getBoundingClientRect();
      return { l: r.left - origin.left, t: r.top - origin.top, r: r.right - origin.left, b: r.bottom - origin.top };
    };
    const union = (list) => list.reduce((a, b) => ({ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) }));
    const slots = [...table.querySelectorAll('.slot')];
    const cards = [...table.querySelectorAll('.card:not([hidden])')].map(rect);
    const at = (prefix) => slots.filter((s) => s.dataset.pile[0] === prefix).map(rect);
    // Cards sitting on a slot belong to that pile's box.
    const withCards = (boxes) => (boxes.length ? union([...boxes, ...cards.filter((c) => boxes.some((s) => Math.abs(c.l - s.l) < 30 && c.t >= s.t - 2 && c.t < s.b))]) : null);
    const groups = [];
    const cellName = id === 'seahaven' ? 'Cells' : 'Free cells';
    const spider = id.startsWith('spider');
    for (const [prefix, label] of [['s', 'Stock'], ['w', 'Waste'], ['c', cellName], ['f', spider ? 'Finished runs' : id === 'pyramid' ? 'Removed pairs' : 'Foundations']]) {
      const boxes = at(prefix);
      if (boxes.length) groups.push({ label, box: prefix === 's' || prefix === 'w' ? withCards(boxes) : union(boxes), below: false });
    }
    const tableau = at('t');
    if (tableau.length) {
      const top = Math.min(...tableau.map((s) => s.t));
      const inColumns = cards.filter((c) => c.t >= top - 2 && tableau.some((s) => Math.abs(c.l - s.l) < 4));
      const stockTop = Math.min(Infinity, ...at('s').concat(at('w')).map((s) => s.t).filter((t) => t > top));
      groups.push({ label: 'Tableau', box: union([...tableau, ...inColumns.filter((c) => c.t < stockTop - 4)]), below: true });
    } else {
      const bottom = Math.min(...at('s').concat(at('w')).map((s) => s.t));
      const peaks = cards.filter((c) => c.t < bottom - 4);
      groups.push({ label: id === 'pyramid' ? 'Pyramid' : 'Three peaks', box: union(peaks), below: false });
    }
    const lowest = Math.max(...groups.map((g) => g.box.b + (g.below ? 44 : 20)));
    table.style.height = Math.max(table.clientHeight, lowest + 8) + 'px';
    for (const { label, box, below } of groups) {
      const frame = document.createElement('div');
      frame.style.cssText = `position:absolute;left:${box.l - 4}px;top:${box.t - 4}px;width:${box.r - box.l + 8}px;height:${box.b - box.t + 8}px;border:2px dashed #f4b400;border-radius:12px;z-index:900;box-sizing:border-box`;
      const pill = document.createElement('div');
      pill.textContent = label;
      const y = below ? box.b + 24 : box.b + 4;
      pill.style.cssText = `position:absolute;left:${(box.l + box.r) / 2}px;top:${y}px;transform:translate(-50%,-50%);background:#f4b400;color:#18212b;font:700 17px 'Atkinson Hyperlegible',Verdana,sans-serif;padding:3px 12px;border-radius:999px;white-space:nowrap;z-index:901`;
      table.append(frame, pill);
    }
  }, await page.getAttribute('.game', 'data-game'));
  const png = `/tmp/layout-${g.id}.png`;
  await page.locator('.table').screenshot({ path: png });
  const size = await page.locator('.table').boundingBox();
  toWebp(png, `src/static/img/${g.slug}-layout.webp`);
  media.layouts[g.id] = { w: Math.round(size.width), h: Math.round(size.height) };
  await page.context().close();
}
fs.writeFileSync('src/data/media.json', JSON.stringify(media, null, 2) + '\n');

// Social previews, 1200 by 630: the page's own name with its picture beside it.
const font = (file) => 'data:font/woff2;base64,' + fs.readFileSync(file).toString('base64');
const style = `<style>
@font-face{font-family:B;src:url(${font('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')});font-weight:200 800}
@font-face{font-family:A;src:url(${font('node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2')});font-weight:700}
body{margin:0;width:1200px;height:630px;background:#155e63;color:#fff;overflow:hidden;position:relative}
h1{position:absolute;left:64px;top:120px;width:520px;margin:0;font:800 68px/1.08 B;text-wrap:balance}
p{position:absolute;left:66px;top:404px;width:500px;margin:0;font:700 30px/1.35 A;color:#e3f0f0}
small{position:absolute;left:66px;bottom:52px;font:800 32px B;color:#f4b400}
img{position:absolute;box-shadow:0 18px 40px rgba(0,0,0,.35);background:#fff}
.paper{left:700px;top:56px;width:440px;transform:rotate(4deg);border-radius:6px}
.table{left:620px;top:80px;max-width:520px;max-height:470px;border-radius:14px}
</style>`;
const og = await (await browser.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
const dataUrl = (file) => 'data:image/webp;base64,' + fs.readFileSync(file).toString('base64');
async function draw(name, heading, sub, picture, kind) {
  await og.setContent(`<!doctype html><meta charset="utf-8">${style}<h1>${heading.replace(/&/g, '&amp;')}</h1><p>${sub}</p><small>shuffleandsolve.com</small><img class="${kind}" src="${dataUrl(picture)}" alt="">`);
  await og.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  await og.screenshot({ path: `src/static/og/${name}.jpg`, type: 'jpeg', quality: 80 });
}
for (const g of SOLITAIRE) await draw(g.slug, g.name, 'Free online. No download, no sign-up.', `src/static/img/${g.slug}-layout.webp`, 'table');
for (const t of THEMES) await draw(t.slug, t.name, 'Free printable PDF with answers, or play online.', `public/img/${t.slug}-printable.webp`, 'paper');
for (const [name, heading, sub, pdf] of [
  ['sudoku', 'Sudoku', 'Easy to expert. Play online or print.', 'sudoku-medium-4-per-page'],
  ['easy-sudoku', 'Easy Sudoku', 'Play online or print large.', 'sudoku-easy-large-print'],
  ['hard-sudoku', 'Hard Sudoku', 'Play online or print.', 'sudoku-hard-4-per-page'],
  ['printable-sudoku', 'Printable Sudoku', 'Free PDFs with answers, easy to expert.', 'sudoku-easy-4-per-page'],
  ['printable-sudoku-for-kids', 'Sudoku for Kids', 'Printable 4x4 and 6x6 puzzles.', 'sudoku-for-kids-4x4'],
  ['printable-word-search', 'Printable Word Search', 'Free PDFs with answer keys.', 'word-search-for-adults'],
  ['word-search', 'Word Search', 'Play online or print, by theme.', 'animal-word-search'],
]) await draw(name, heading, sub, `public/img/${pdf}-printable.webp`, 'paper');

await browser.close();
console.log('layouts and social previews written');
