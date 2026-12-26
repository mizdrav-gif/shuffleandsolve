// Draws the icons and the social preview image. Run once after a brand change: node tools/images.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { PATHS } from '../src/js/solitaire/layouts.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = 'src/static';
fs.mkdirSync(out, { recursive: true });

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#155e63"/><rect x="17" y="9" width="30" height="44" rx="5" fill="#fff" transform="rotate(-8 32 31)"/><g transform="translate(20 17) scale(.24)"><path d="${PATHS[0]}" fill="#18212b"/></g><path d="M9 53 55 42" stroke="#f4b400" stroke-width="7" stroke-linecap="round"/></svg>`;
fs.writeFileSync(path.join(out, 'favicon.svg'), icon);

const font = (file) => 'data:font/woff2;base64,' + fs.readFileSync(file).toString('base64');
const card = (rank, s, x, angle) => `<div class="card" style="left:${x}px;transform:rotate(${angle}deg);color:${s % 2 ? '#c4242f' : '#1a1a1a'}"><b>${rank}</b><svg viewBox="0 0 100 100"><path d="${PATHS[s]}" fill="currentColor"/></svg></div>`;
const og = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:B;src:url(${font('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')});font-weight:200 800}
@font-face{font-family:A;src:url(${font('node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2')});font-weight:700}
body{margin:0;width:1200px;height:630px;background:#155e63;color:#fff;overflow:hidden;position:relative}
h1{position:absolute;left:72px;top:118px;margin:0;font:800 80px/1.04 B}
p{position:absolute;left:76px;top:356px;margin:0;font:700 34px/1.4 A;color:#e3f0f0;width:560px}
small{position:absolute;left:76px;bottom:56px;font:800 34px B;color:#f4b400}
.card{position:absolute;top:170px;width:190px;height:270px;border-radius:18px;background:#fff;box-shadow:0 14px 34px rgba(0,0,0,.35);transform-origin:50% 120%}
.card b{position:absolute;left:18px;top:8px;font:700 54px A}
.card svg{position:absolute;left:45px;top:100px;width:100px;height:100px}
</style><h1>Shuffle a deck.<br>Sharpen a pencil.</h1><p>Free solitaire, word search<br>and sudoku to play or print</p><small>shuffleandsolve.com</small>
${card('A', 0, 818, -16)}${card('K', 1, 884, 0)}${card('Q', 2, 950, 16)}`;

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(og);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(out, 'og.png') });
for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-32.png', 32]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${icon}`);
  await page.screenshot({ path: path.join(out, name), omitBackground: true });
}
await browser.close();
execFileSync('python3', ['-c', `from PIL import Image; Image.open('${out}/icon-32.png').save('${out}/favicon.ico', sizes=[(32,32)])`]);
fs.rmSync(path.join(out, 'icon-32.png'));
console.log('images written');
