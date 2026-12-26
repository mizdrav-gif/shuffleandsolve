// Builds the whole site into public/. Run: npm run build
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { SOLITAIRE } from './src/data/solitaire.mjs';
import { GUIDES } from './src/data/solitaire-guides.mjs';
import { THEMES } from './src/data/themes.mjs';
import { NOTES, CAPITALS } from './src/data/theme-notes.mjs';
import * as PAGES from './src/data/pages.mjs';
import { PINS, BOARDS, PIN_VERIFY } from './src/data/pins.mjs';
import { Game, GEOMETRY, VARIANTS, range } from './src/js/solitaire/rules.js';
import { LAYOUT, PATHS } from './src/js/solitaire/layouts.js';
import { reserve } from './src/js/solitaire/reserve.js';
import { generate as makeSearch, seeded, sample, clean } from './src/js/wordsearch/generator.js';
import { generate as makeSudoku } from './src/js/sudoku/generator.js';

const SITE = 'https://shuffleandsolve.com';
const NAME = 'Shuffle & Solve';
const OUT = 'public';
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 8).toUpperCase();
const title = (t) => (t.includes(NAME) || t.length + NAME.length + 3 > 60 ? t : `${t} | ${NAME}`);
const seedOf = (s) => parseInt(hash(s).slice(0, 7), 16);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(`${OUT}/assets`, { recursive: true });
fs.cpSync('src/static', OUT, { recursive: true });

function write(file, body) {
  const target = path.join(OUT, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, body);
}

// ------------------------------------------------------------------ assets
const js = await esbuild.build({
  entryPoints: { solitaire: 'src/js/solitaire/ui.js', wordsearch: 'src/js/wordsearch/ui.js', sudoku: 'src/js/sudoku/ui.js', maker: 'src/js/maker.js' },
  bundle: true, minify: true, format: 'esm', splitting: true, target: ['es2020'],
  outdir: `${OUT}/assets`, entryNames: '[name]-[hash]', chunkNames: 'chunk-[hash]', metafile: true, charset: 'utf8', legalComments: 'none',
});
const css = await esbuild.build({
  entryPoints: { site: 'src/styles/site.css' }, bundle: true, minify: true, target: ['safari14'],
  outdir: `${OUT}/assets`, entryNames: '[name]-[hash]', assetNames: '[name]-[hash]', loader: { '.woff2': 'file' }, metafile: true,
});
const output = (meta, entry) => '/' + path.relative(OUT, Object.entries(meta.outputs).find(([, o]) => o.entryPoint === entry)[0]).replace(/\\/g, '/');
const SCRIPT = {
  solitaire: output(js.metafile, 'src/js/solitaire/ui.js'),
  wordsearch: output(js.metafile, 'src/js/wordsearch/ui.js'),
  sudoku: output(js.metafile, 'src/js/sudoku/ui.js'),
  maker: output(js.metafile, 'src/js/maker.js'),
};
const STYLE = output(css.metafile, 'src/styles/site.css');
const FONTS = Object.keys(css.metafile.outputs).filter((f) => /(400-normal|wght-normal).*\.woff2$/.test(f)).map((f) => '/' + path.relative(OUT, f));

// ------------------------------------------------------------------ sudoku bank
const bankPlan = { 9: { easy: 200, medium: 200, hard: 150, expert: 100 }, 6: { easy: 80, medium: 80 }, 4: { easy: 60, medium: 60 } };
const bank = {};
for (const [size, levels] of Object.entries(bankPlan)) {
  bank[size] = {};
  for (const [level, count] of Object.entries(levels)) {
    const rand = seeded(seedOf(size + level));
    const set = new Set();
    for (let i = 0; set.size < count && i < count * 4; i++) set.add(makeSudoku(+size, level, rand).puzzle.join(''));
    bank[size][level] = [...set];
  }
}
const bankText = JSON.stringify(bank);
const BANK = `/assets/sudoku-bank-${hash(bankText)}.json`;
write(BANK, bankText);

// ------------------------------------------------------------------ shared parts
const suit = (s) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${PATHS[s]}"/></svg>`;
const LOGO = `<svg viewBox="0 0 30 34" aria-hidden="true"><rect x="4" y="3" width="21" height="28" rx="4" transform="rotate(-9 15 17)" fill="#fff" stroke="#18212b" stroke-width="2.2"/><g transform="translate(8.2 8) scale(.13)"><path d="${PATHS[0]}" fill="#18212b"/></g><path d="M3 30 27 23" stroke="#f4b400" stroke-width="4" stroke-linecap="round"/></svg>`;

const NAV = [['solitaire', '/solitaire/', 'Solitaire'], ['wordsearch', '/word-search/', 'Word search'], ['sudoku', '/sudoku/', 'Sudoku'], ['print', '/printable-word-search/', 'Printables']];

const footerColumns = [
  ['Solitaire', [['/klondike/', 'Klondike solitaire'], ['/spider-solitaire/', 'Spider solitaire'], ['/freecell/', 'FreeCell'], ['/tripeaks/', 'TriPeaks'], ['/pyramid-solitaire/', 'Pyramid'], ['/solitaire/', 'All solitaire games']]],
  ['Puzzles', [['/word-search/', 'Word search'], ['/sudoku/', 'Sudoku'], ['/easy-sudoku/', 'Easy sudoku'], ['/hard-sudoku/', 'Hard sudoku'], ['/word-search-maker/', 'Word search maker']]],
  ['Printables', [['/printable-word-search/', 'Printable word search'], ['/large-print-word-search/', 'Large print word search'], ['/word-search-for-seniors/', 'Word search for seniors'], ['/printable-sudoku/', 'Printable sudoku'], ['/printable-sudoku-for-kids/', 'Sudoku for kids']]],
  ['Seasonal', [['/new-year-word-search/', 'New Year'], ['/winter-word-search/', 'Winter'], ['/valentines-word-search/', "Valentine's Day"], ['/christmas-word-search/', 'Christmas'], ['/thanksgiving-word-search/', 'Thanksgiving']]],
];

const URLS = [];
const IMAGES = new Map(); // page URL -> pictures on it, for the image sitemap
const MEDIA = JSON.parse(fs.readFileSync('src/data/media.json', 'utf8'));
// A page's lastmod only moves when its content does.
const LASTMOD_FILE = 'src/data/lastmod.json';
const lastmod = fs.existsSync(LASTMOD_FILE) ? JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')) : {};

function page({ url, pageTitle, description, body, scripts = [], crumbs = [], section, app, wide = false, noindex = false }) {
  const canonical = SITE + url;
  const schema = [];
  if (crumbs.length) {
    schema.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...crumbs].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });
  }
  const own = `og/${url.replace(/\//g, '')}.jpg`;
  const social = SITE + (url !== '/' && fs.existsSync(`src/static/${own}`) ? `/${own}` : '/og.png');
  if (app) schema.push({ image: social,  '@context': 'https://schema.org', '@type': 'WebApplication', name: app, url: canonical, applicationCategory: 'GameApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } });
  if (url === '/') schema.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, url: SITE + '/' });
  const trail = crumbs.length
    ? `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${crumbs.map(([n, u], i) => (i === crumbs.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${u}">${esc(n)}</a></li>`)).join('')}</ol></nav>`
    : '';
  const html = `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title(pageTitle))}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">\n<meta name="robots" content="max-image-preview:large">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(NAME)}">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${social}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#155e63">
${url === '/' ? `<meta name="p:domain_verify" content="${PIN_VERIFY}">\n` : ''}<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${FONTS.map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${STYLE}">
${schema.map((s) => `<script type="application/ld+json">${json(s)}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="wrap"><a class="logo" href="/">${LOGO}<span>Shuffle &amp; Solve</span></a><nav class="nav" aria-label="Main">${NAV.map(([key, href, label]) => `<a href="${href}"${key === section ? ' aria-current="true"' : ''}>${label}</a>`).join('')}</nav></div></header>
${trail}
<main id="main"${wide ? '' : ' class="wrap"'}>
${body}
</main>
<footer class="site-foot"><div class="wrap"><div class="foot-cols">${footerColumns.map(([h, links]) => `<div><h2>${h}</h2><ul>${links.map(([u, l]) => `<li><a href="${u}">${esc(l)}</a></li>`).join('')}</ul></div>`).join('')}</div>
<p class="foot-note">Shuffle &amp; Solve. Free games and printable puzzles. <a href="/about/">About</a>. <a href="/privacy/">Privacy</a>.</p></div></footer>
${scripts.map((s) => `<script type="module" src="${s}"></script>`).join('\n')}
</body>
</html>
`;
  write(url === '/404.html' ? '404.html' : path.join(url.slice(1), 'index.html'), html);
  if (!noindex) {
    URLS.push(url);
    IMAGES.set(url, [...body.matchAll(/<img src="(\/img\/(?!thumb\/)[^"]+)"/g)].map((m) => m[1]));
    const sum = hash(body);
    if (lastmod[url]?.[0] !== sum) lastmod[url] = [sum, today];
  }
}

// [text](/path/) in the page copy becomes a link to our own page.
const rich = (text) => esc(text).replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
const paragraphs = (list) => list.map((p) => `<p>${rich(p)}</p>`).join('');
const table = (head, rows, cls) => `<div class="table-wrap"><table class="${cls}">${head ? `<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
const faqBlock = (faq) => (faq?.length ? `<h2>Questions</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${rich(a)}</p>`).join('')}` : '');
const extraSections = (p) => `${(p.sections || []).map(([h, ps]) => `<h2>${esc(h)}</h2>${paragraphs(ps)}`).join('')}${faqBlock(p.faq)}`;
const noscript = '<noscript><p>This game needs JavaScript. Turn it on in your browser settings to play.</p></noscript>';

// ------------------------------------------------------------------ solitaire
function diagram(id) {
  const game = new Game(id, 7);
  const L = LAYOUT[id];
  const w = 8;
  const h = 11;
  const gap = 2;
  const x = (c) => c * (w + gap);
  let out = '';
  let bottom = h;
  const card = (px, py, kind) => {
    bottom = Math.max(bottom, py + h);
    const look = kind === 'slot' ? 'fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".7"' : `fill="${kind === 'down' ? '#18212b' : '#fff'}" stroke="#0f4a4e" stroke-width=".6"`;
    out += `<rect x="${+px.toFixed(1)}" y="${+py.toFixed(1)}" width="${w}" height="${h}" rx="1.3" ${look}/>`;
  };
  (L.top || []).forEach((row, ri) => {
    for (const [name, col] of Object.entries(row)) {
      const pile = game.piles[name];
      card(x(col), ri * (h + gap), !pile.length || name[0] === 'f' ? 'slot' : pile[pile.length - 1].up ? 'up' : 'down');
    }
  });
  const top = (L.top || []).length * (h + gap) + ((L.top || []).length ? 2 : 0);
  if (GEOMETRY[game.v.type]) {
    GEOMETRY[game.v.type].forEach((g, i) => card(x(g.x), g.y * h * L.step, game.piles['p' + i][0].up ? 'up' : 'down'));
  } else {
    for (let i = 0; i < game.v.tableau; i++) {
      let py = top;
      game.piles['t' + i].forEach((c, k, pile) => {
        if (k) py += pile[k - 1].up ? 2.6 : 1.5;
        card(x(i), py, c.up ? 'up' : 'down');
      });
    }
  }
  if (L.bottom) {
    const y = bottom + 4;
    for (const [name, col] of Object.entries(L.bottom)) card(x(col), y, name === 's' ? 'down' : name === 'w' ? 'up' : 'slot');
  }
  const width = L.cols * (w + gap) - gap;
  return `<svg class="tile-map" viewBox="-1 -1 ${width + 2} ${+(bottom + 2).toFixed(1)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${out}</svg>`;
}

const solitaireById = Object.fromEntries(SOLITAIRE.map((g) => [g.id, g]));
const tile = (g) => `<li><a class="tile" href="/${g.slug}/"><span class="tile-corner${g.suit % 2 ? ' red' : ''}" aria-hidden="true">${g.rank}${suit(g.suit)}</span>${diagram(g.id)}<span class="tile-name">${esc(g.name)}</span><span class="tile-note">${esc(g.blurb)}</span></a></li>`;
const tiles = (ids) => `<ul class="tiles">${ids.map((id) => tile(solitaireById[id])).join('')}</ul>`;

// Phones show the full screen button as an icon (arrows out, or in while full screen).
const FULL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="i-open" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path class="i-close" d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>';
// Sizes of the opening deal, for the inline script that holds the table's height.
const RESERVE = esbuild.transformSync(`${reserve}`, { minify: true }).code.trim().replace(/;$/, '');
function reserveScript(id) {
  const L = LAYOUT[id];
  const game = new Game(id, 1);
  const p = { id, cols: L.cols, tall: L.tall };
  if (L.step) {
    p.step = L.step;
    p.peak = Math.max(...GEOMETRY[game.v.type].map((g) => g.y));
  } else {
    p.rows = (L.top || []).length;
    if (L.bottom) p.bottom = 1;
    const piles = range(game.v.tableau).map((i) => {
      const pile = game.piles['t' + i];
      const ups = pile.slice(0, -1).filter((c) => c.up).length;
      return [ups, Math.max(0, pile.length - 1 - ups)];
    });
    p.piles = [...new Map(piles.map((x) => [String(x), x])).values()];
  }
  return `<script>(${RESERVE})(document.currentScript.previousElementSibling,${json(p)})</script>`;
}

function solitaireGame(g) {
  const score = g.id === 'golf' || g.id === 'tripeaks' ? '<span>Score <b data-stat="score">0</b></span>' : '';
  const stock = LAYOUT[g.id].bottom?.s !== undefined || (LAYOUT[g.id].top || []).some((r) => r.s !== undefined);
  return `<section class="game solitaire" data-game="${g.id}" aria-label="${esc(g.name)}">
<div class="game-bar"><button type="button" class="btn-primary" data-act="new">New game</button><button type="button" data-act="undo" disabled>Undo</button><button type="button" data-act="hint">Hint</button><button type="button" data-act="restart">Restart</button><button type="button" class="btn-primary" data-act="finish" hidden>Finish</button><button type="button" class="btn-full" data-act="full" title="Full screen">${FULL_ICON}<span class="full-label">Full screen</span></button>
<div class="game-stats"><span>Time <b data-stat="time">0:00</b></span><span>Moves <b data-stat="moves">0</b></span>${score}<button type="button" class="linkish" data-act="number" title="Choose a deal number">Deal <b data-stat="deal">1</b></button></div></div>
<form class="deal-form" hidden><input type="number" min="1" max="1000000" inputmode="numeric" aria-label="Deal number" placeholder="Deal number"><button type="submit">Deal</button></form>
<div class="table"></div>${reserveScript(g.id)}
<p class="game-msg" aria-live="polite"></p>
<p class="game-record"></p>
<p class="keys">Keys: H for a hint, U to undo${stock ? ', D to deal from the stock' : ''}.</p>
</section>
${noscript}`;
}

const LAYOUT_ALT = {
  klondike: 'stock and waste at the top left, four foundations at the top right and seven tableau columns with the last card face up',
  spider: 'the stock at the top left, eight places for finished runs and ten tableau columns with the last card face up',
  freecell: 'four free cells and four foundations across the top and eight tableau columns with every card face up',
  eightoff: 'four foundations, eight free cells with four of them filled and eight tableau columns of six cards',
  seahaven: 'four cells with two of them filled, four foundations and ten tableau columns of five cards',
  yukon: 'four foundations across the top and seven tableau columns with face-down cards under five face-up cards',
  scorpion: 'a three-card stock, four foundations and seven columns of seven cards, some face down',
  forty: 'the stock and waste, eight foundations and ten columns of four face-up cards',
  golf: 'seven columns of five face-up cards with the stock and waste pile below them',
  tripeaks: 'three overlapping peaks of cards with a face-up bottom row of ten, and the stock and waste below',
  pyramid: 'a seven-row pyramid of face-up cards with the stock, waste and removed pairs below',
};
LAYOUT_ALT.klondike3 = LAYOUT_ALT.klondike;
LAYOUT_ALT.spider1 = LAYOUT_ALT.spider2 = LAYOUT_ALT.spider4 = LAYOUT_ALT.spider;
LAYOUT_ALT.bakers = LAYOUT_ALT.freecell;
LAYOUT_ALT.russian = LAYOUT_ALT.alaska = LAYOUT_ALT.yukon;
function layoutFigure(g) {
  const size = MEDIA.layouts[g.id];
  return `<figure class="shot"><img src="/img/${g.slug}-layout.webp" width="${size.w}" height="${size.h}" loading="lazy" decoding="async" alt="${esc(`${g.name} layout: ${LAYOUT_ALT[g.id]}`)}"><figcaption>The opening layout of ${esc(g.name)}, deal 1. <a href="/${g.slug}/?game=1">Play this deal</a>.</figcaption></figure>`;
}

// FreeCell's "how many cards can I move" answer: (open cells + 1) doubled per empty column.
function moveTable() {
  const rows = [4, 3, 2, 1, 0].map((free) => [String(free), ...[0, 1, 2].map((cols) => String((free + 1) * 2 ** cols))]);
  return `<h2>How many cards you can move at once</h2>
<p>The game moves a run for you when it could be done one card at a time. Open free cells add one card each, and every empty column doubles the total. An empty column you are moving into does not count.</p>
${table(['Open free cells', 'No empty column', '1 empty column', '2 empty columns'], rows, 'moves')}`;
}

for (const g of SOLITAIRE) {
  page({
    url: `/${g.slug}/`,
    pageTitle: g.title,
    description: g.description,
    section: 'solitaire',
    crumbs: [['Solitaire', '/solitaire/'], [g.name, `/${g.slug}/`]],
    app: g.name,
    scripts: [SCRIPT.solitaire],
    body: `<h1>${esc(g.name)}</h1>
<p class="lede">${esc(g.intro)}</p>
${solitaireGame(g)}
<div class="prose">
<h2>${esc(g.name)} at a glance</h2>
${table(null, [...GUIDES[g.id].glance, ['Difficulty', GUIDES[g.id].difficulty]].map(([k, v]) => [esc(k), esc(v)]), 'glance')}
<h2>How to play ${esc(g.name)}</h2>${layoutFigure(g)}${paragraphs(g.how)}
<h2>${esc(GUIDES[g.id].strategy[0])}</h2>${paragraphs(GUIDES[g.id].strategy[1])}
${GUIDES[g.id].moves ? moveTable() : ''}${GUIDES[g.id].background ? `<h2>${esc(GUIDES[g.id].background[0])}</h2>${paragraphs(GUIDES[g.id].background[1])}` : ''}
${faqBlock([...g.faq, ...(GUIDES[g.id].faq || [])])}
</div>
<h2>Try next</h2>${tiles(g.related)}`,
  });
}

{
  const P = PAGES.SOLITAIRE_HUB;
  page({
    url: '/solitaire/',
    pageTitle: P.title,
    description: P.description,
    section: 'solitaire',
    crumbs: [['Solitaire', '/solitaire/']],
    app: 'Klondike Solitaire',
    scripts: [SCRIPT.solitaire],
    body: `<h1>${P.h1}</h1>
<p class="lede">${esc(P.intro)}</p>
${solitaireGame(solitaireById.klondike)}
<h2>All solitaire games</h2>${tiles(SOLITAIRE.map((g) => g.id))}
<div class="prose">
<h2>Compare all ${SOLITAIRE.length} games</h2>
${table(['Game', 'Decks', 'Difficulty', 'In short'], SOLITAIRE.map((g) => [`<a href="/${g.slug}/">${esc(g.name)}</a>`, String(VARIANTS[g.id].decks), GUIDES[g.id].difficulty, esc(g.blurb)]), 'compare')}
<h2>Which solitaire should you try?</h2>${P.choose.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}
${faqBlock(P.faq)}
</div>`,
  });
}

// ------------------------------------------------------------------ word search
const themeBySlug = Object.fromEntries(THEMES.map((t) => [t.slug, t]));
const chips = (list, current) => `<ul class="chips">${list.map((t) => `<li><a href="/${t.slug}/"${t.slug === current ? ' aria-current="page"' : ''}>${esc(t.short)}</a></li>`).join('')}</ul>`;

function searchBoard({ level, controls = true, extra = '' }) {
  const options = ['easy', 'medium', 'hard'].map((l) => `<option value="${l}"${l === level ? ' selected' : ''}>${l[0].toUpperCase() + l.slice(1)}</option>`).join('');
  return `<div class="game-bar"><button type="button" class="btn-primary" data-act="new">New puzzle</button>${controls ? `<label>Level <select data-act="level">${options}</select></label>` : ''}<button type="button" data-act="reveal">Show answers</button><button type="button" data-act="print">Print</button>${extra}
<div class="game-stats"><span>Time <b data-stat="time">0:00</b></span><span>Found <b data-stat="found">0</b></span></div></div>
<div class="ws-wrap"><div class="ws-grid" tabindex="0" role="application" aria-label="Word search grid"></div><ul class="ws-list"></ul></div>
<p class="game-msg" aria-live="polite"></p>`;
}

function searchGame(data, extra) {
  return `<section class="game ws" data-game="wordsearch" aria-label="${esc(data.title)} puzzle">
<script type="application/json" class="ws-data">${json(data)}</script>
${searchBoard({ level: data.level, extra })}
</section>
${noscript}`;
}

// Three fixed puzzles per theme for the PDF.
const print = { wordsearch: [], sudoku: [] };
for (const t of THEMES) {
  const rand = seeded(seedOf(t.slug));
  const puzzles = [0, 1, 2].map(() => {
    const p = makeSearch({ words: sample(t.words, t.count, rand), size: t.size, level: t.level, rand });
    return { size: p.size, level: p.level, grid: p.grid.map((r) => r.join('')), placed: p.placed.map((w) => ({ text: w.text, r: w.r, c: w.c, dr: w.dr, dc: w.dc, n: w.letters.length })) };
  });
  print.wordsearch.push({ file: `${t.slug}.pdf`, title: t.name, large: !!t.large, puzzles });
}

// Page 1 of a PDF as a picture (drawn by tools/previews.py), linking to the PDF.
const sheetPreview = (name, pdf, alt, caption) => `<figure class="preview"><a href="/pdf/${pdf}" download><img src="/img/${name}-printable.webp" width="850" height="1100" loading="lazy" decoding="async" alt="${esc(alt)}"></a><figcaption>${caption}</figcaption></figure>`;
const thumb = (name) => `<img class="thumb" src="/img/thumb/${name}.webp" width="54" height="70" loading="lazy" decoding="async" alt="">`;

const term = (w) => (w === 'jack o lantern' ? 'Jack-o’-lantern' : w[0].toUpperCase() + w.slice(1));
function themeNotes(t) {
  const n = NOTES[t.slug];
  let out = `<h2>Ways to use it</h2><p>${rich(n.use)}</p>`;
  if (n.tips) out += `<h2>Printing tips</h2><ul>${n.tips.map((tip) => `<li>${esc(tip)}</li>`).join('')}</ul>`;
  if (n.words) out += `<h2>${esc(n.heading || 'Words worth knowing')}</h2><dl class="defs">${n.words.map(([w, d]) => `<dt>${esc(term(w))}</dt><dd>${esc(d)}</dd>`).join('')}</dl>`;
  if (n.capitals) out += `<h2>All 50 state capitals</h2><ul class="capitals">${CAPITALS.map(([s, c]) => `<li><b>${s}</b> ${c}</li>`).join('')}</ul>`;
  return out;
}

const groupNames = { holiday: 'Holidays', season: 'Seasons', grade: 'By grade', audience: 'For adults, seniors and kids', topic: 'Topics' };

for (const t of THEMES) {
  // Start after this theme and wrap around, so every page in a group gets its share of links.
  const group = THEMES.filter((o) => o.group === t.group);
  const at = group.indexOf(t);
  const related = [...group.slice(at + 1), ...group.slice(0, at)].slice(0, 12);
  for (const slug of ['large-print-word-search', 'word-search-for-adults', 'word-search-for-kids', 'new-year-word-search', 'winter-word-search']) {
    if (slug !== t.slug && !related.some((o) => o.slug === slug)) related.push(themeBySlug[slug]);
  }
  const pdf = `/pdf/${t.slug}.pdf`;
  page({
    url: `/${t.slug}/`,
    pageTitle: `${t.name}: Free Printable and Online`,
    description: t.description,
    section: 'wordsearch',
    crumbs: [['Word search', '/word-search/'], [t.name, `/${t.slug}/`]],
    app: t.name,
    scripts: [SCRIPT.wordsearch],
    body: `<h1>${esc(t.name)}</h1>
<p class="lede">${esc(t.intro)}</p>
${searchGame({ title: t.name, words: t.words, count: t.count, size: t.size, level: t.level }, `<a class="btn" href="${pdf}" download>Download PDF</a>`)}
<div class="prose">
<h2>Printable PDF with answers</h2>
${sheetPreview(t.slug, `${t.slug}.pdf`, `${t.name} printable: page 1 of the PDF with a ${t.size} by ${t.size} letter grid and ${t.count} words to find`, `Page 1 of the ${esc(t.name)} PDF.`)}
<p>The PDF has three different puzzles and an answer key on US Letter paper. Print prints the puzzle on your screen instead.</p>
<div class="downloads"><a class="btn btn-primary" href="${pdf}" download>Download ${esc(t.name)} PDF</a></div>
<h2>About this puzzle</h2><p>${esc(t.about)}</p>
${themeNotes(t)}
<h2>Words used in these puzzles</h2>
</div>
<ul class="words-all">${t.words.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
<h2>More word searches</h2>${chips(related, t.slug)}`,
  });
}

{
  const P = PAGES.WORDSEARCH_HUB;
  page({
    url: '/word-search/',
    pageTitle: P.title,
    description: P.description,
    section: 'wordsearch',
    crumbs: [['Word search', '/word-search/']],
    app: 'Word Search',
    scripts: [SCRIPT.wordsearch],
    body: `<h1>${P.h1}</h1>
<p class="lede">${esc(P.intro)}</p>
${searchGame({ title: 'Word Search', words: P.words, count: 16, size: 13, level: 'medium' }, '')}
<div class="prose"><h2>How to play</h2>${paragraphs(P.how)}${extraSections(P)}</div>
${Object.entries(groupNames).map(([key, label]) => `<h2>${label}</h2>${chips(THEMES.filter((t) => t.group === key))}`).join('')}
<div class="prose"><h2>Make your own</h2><p>Use the <a href="/word-search-maker/">word search maker</a> to turn your own word list into a printable puzzle.</p></div>`,
  });
}

{
  const P = PAGES.MAKER;
  page({
    url: '/word-search-maker/',
    pageTitle: P.title,
    description: P.description,
    section: 'wordsearch',
    crumbs: [['Word search', '/word-search/'], [P.h1, '/word-search-maker/']],
    app: P.h1,
    scripts: [SCRIPT.maker],
    body: `<h1>${P.h1}</h1>
<p class="lede">${esc(P.intro)}</p>
<section class="maker">
<form class="form">
<label>Title<input name="title" maxlength="60" placeholder="Spelling words, week 12"></label>
<label>Words<textarea name="words" placeholder="One word or phrase per line" spellcheck="true"></textarea></label>
<div class="row"><label>Grid size<select name="size"><option value="0">Fit my words</option><option value="10">10 x 10</option><option value="12">12 x 12</option><option value="15">15 x 15</option><option value="18">18 x 18</option><option value="20">20 x 20</option></select></label>
<label>Level<select name="level"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select></label></div>
<button type="submit" class="btn btn-primary">Make puzzle</button>
<p class="maker-note game-msg" aria-live="polite"></p>
</form>
<div class="maker-output" hidden>
<h2></h2>
<section class="game ws">${searchBoard({ level: 'medium', controls: false })}</section>
</div>
</section>
${noscript}
<div class="prose"><h2>How the maker works</h2>${paragraphs(P.how)}
<h2>Ideas for your list</h2><ul>${P.ideas.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>${faqBlock(P.faq)}</div>`,
  });
}

{
  const P = PAGES.PRINTABLE_WS;
  const rows = (list) => `<ul class="rows">${list.map((t) => `<li>${thumb(t.slug)}<span class="what"><a href="/${t.slug}/">${esc(t.name)}</a><span>${esc(t.intro)}</span></span><a class="btn" href="/pdf/${t.slug}.pdf" download>PDF</a><a class="btn" href="/${t.slug}/">Play online</a></li>`).join('')}</ul>`;
  page({
    url: '/printable-word-search/',
    pageTitle: P.title,
    description: P.description,
    section: 'print',
    crumbs: [['Printable word search', '/printable-word-search/']],
    body: `<h1>${P.h1}</h1>
<p class="lede">${esc(P.intro)}</p>
<p>Want your own words? Use the <a href="/word-search-maker/">word search maker</a>.</p>
${['holiday', 'season', 'grade', 'audience', 'topic'].map((key) => `<h2>${groupNames[key]}</h2>${rows(THEMES.filter((t) => t.group === key))}`).join('')}
<div class="prose">${extraSections(P)}</div>`,
  });
}

// ------------------------------------------------------------------ sudoku
const LEVEL_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' };

function sudokuGame(size, level) {
  const levels = size === 9 ? ['easy', 'medium', 'hard', 'expert'] : ['easy', 'medium'];
  return `<section class="game su" data-game="sudoku" data-size="${size}" data-level="${level}" data-bank="${BANK}" aria-label="Sudoku">
<div class="game-bar"><button type="button" class="btn-primary" data-act="new">New puzzle</button><label>Level <select data-act="level">${levels.map((l) => `<option value="${l}"${l === level ? ' selected' : ''}>${LEVEL_LABEL[l]}</option>`).join('')}</select></label><button type="button" data-act="check">Check</button><button type="button" data-act="print">Print</button>
<div class="game-stats"><span>Time <b data-stat="time">0:00</b></span></div></div>
<div class="su-wrap"><div class="su-grid" role="group" aria-label="Sudoku grid"></div>
<div class="su-pad"><div class="su-digits"></div><div class="su-tools"><button type="button" data-act="notes" aria-pressed="false">Notes</button><button type="button" data-act="erase">Erase</button><button type="button" data-act="undo">Undo</button><button type="button" data-act="hint">Hint</button></div></div></div>
<p class="game-msg" aria-live="polite"></p>
</section>
${noscript}`;
}

function printer(sizes) {
  const size = sizes.length > 1
    ? `<label>Grid<select name="size"><option value="4">4 x 4</option><option value="6" selected>6 x 6</option></select></label>`
    : `<input type="hidden" name="size" value="${sizes[0]}">`;
  const levels = sizes.length > 1 ? ['easy', 'medium'] : ['easy', 'medium', 'hard', 'expert'];
  return `<section class="su-printer" data-bank="${BANK}">
<form class="form">
<div class="row">${size}<label>Level<select name="level">${levels.map((l) => `<option value="${l}">${LEVEL_LABEL[l]}</option>`).join('')}</select></label>
<label>Puzzles per page<select name="per"><option value="1">1 (large print)</option><option value="2">2</option><option value="4" selected>4</option><option value="6">6</option></select></label>
<label>Pages<select name="pages">${[1, 2, 3, 4, 5, 6].map((n) => `<option>${n}</option>`).join('')}</select></label></div>
<label class="check"><input type="checkbox" name="answers" checked> Include answer pages</label>
<button type="submit" class="btn btn-primary">Print sheets</button>
<p class="game-msg" aria-live="polite"></p>
</form>
</section>`;
}

// Ready-made sudoku PDFs.
const sudokuSheets = [];
const addSheet = (file, label, n, level, perPage, pages) => {
  const rand = seeded(seedOf(file));
  const list = sample(bank[n][level], perPage * pages, rand);
  const item = { file, label, n, level, perPage, puzzles: list };
  print.sudoku.push(item);
  sudokuSheets.push(item);
};
for (const level of ['easy', 'medium', 'hard', 'expert']) {
  addSheet(`sudoku-${level}-large-print.pdf`, `${LEVEL_LABEL[level]}, large print (1 per page)`, 9, level, 1, 6);
  addSheet(`sudoku-${level}-4-per-page.pdf`, `${LEVEL_LABEL[level]}, 4 per page`, 9, level, 4, 4);
}
addSheet('sudoku-for-kids-4x4.pdf', 'Sudoku for kids, 4 x 4', 4, 'easy', 4, 3);
addSheet('sudoku-for-kids-6x6.pdf', 'Sudoku for kids, 6 x 6', 6, 'easy', 4, 3);

const sheetRows = (filter) => `<ul class="rows">${sudokuSheets.filter(filter).map((s) => `<li>${thumb(s.file.replace('.pdf', ''))}<span class="what"><b>${esc(s.label)}</b><span>${s.puzzles.length} puzzles with answers</span></span><a class="btn" href="/pdf/${s.file}" download>Download PDF</a></li>`).join('')}</ul>`;

for (const key of ['sudoku', 'easy', 'hard']) {
  const P = PAGES.SUDOKU[key];
  page({
    url: `/${P.slug}/`,
    pageTitle: P.title,
    description: P.description,
    section: 'sudoku',
    crumbs: key === 'sudoku' ? [['Sudoku', '/sudoku/']] : [['Sudoku', '/sudoku/'], [P.h1, `/${P.slug}/`]],
    app: P.h1,
    scripts: [SCRIPT.sudoku],
    body: `<h1>${P.h1}</h1>
<p class="lede">${esc(P.intro)}</p>
${sudokuGame(9, P.level)}
<div class="prose">${extraSections(P)}</div>
<h2>Printable ${key === 'sudoku' ? 'sudoku' : P.level + ' sudoku'}</h2>
${sheetRows((s) => s.n === 9 && (key === 'sudoku' ? s.perPage === 4 : s.level === P.level))}
<p><a href="/printable-sudoku/">Make your own sheet</a> with 1, 2, 4 or 6 puzzles per page.</p>
<ul class="chips">${[['/sudoku/', 'Sudoku'], ['/easy-sudoku/', 'Easy'], ['/hard-sudoku/', 'Hard'], ['/printable-sudoku/', 'Printable'], ['/printable-sudoku-for-kids/', 'For kids']].map(([u, l]) => `<li><a href="${u}"${u === `/${P.slug}/` ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul>`,
  });
}

{
  const P = PAGES.PRINTABLE_SUDOKU;
  page({
    url: '/printable-sudoku/',
    pageTitle: P.title,
    description: P.description,
    section: 'sudoku',
    crumbs: [['Sudoku', '/sudoku/'], [P.h1, '/printable-sudoku/']],
    scripts: [SCRIPT.sudoku],
    body: `<h1>${P.h1}</h1>
<p class="lede">${esc(P.intro)}</p>
<h2>Make a sheet</h2>
${printer([9])}
<h2>Ready-made PDFs</h2>
${sheetRows((s) => s.n === 9)}
<div class="prose"><h2>About these sheets</h2>${paragraphs(P.about)}${extraSections(P)}</div>
<ul class="chips"><li><a href="/sudoku/">Play online</a></li><li><a href="/printable-sudoku-for-kids/">Sudoku for kids</a></li><li><a href="/printable-word-search/">Printable word search</a></li></ul>`,
  });
}

{
  const P = PAGES.KIDS_SUDOKU;
  page({
    url: '/printable-sudoku-for-kids/',
    pageTitle: P.title,
    description: P.description,
    section: 'sudoku',
    crumbs: [['Sudoku', '/sudoku/'], [P.h1, '/printable-sudoku-for-kids/']],
    scripts: [SCRIPT.sudoku],
    body: `<h1>${P.h1}</h1>
<p class="lede">${esc(P.intro)}</p>
<h2>Print</h2>
${sheetRows((s) => s.n !== 9)}
${printer([4, 6])}
<h2>Play a 6 by 6 puzzle</h2>
${sudokuGame(6, 'easy')}
<div class="prose"><h2>For parents and teachers</h2>${paragraphs(P.about)}${extraSections(P)}</div>`,
  });
}

// ------------------------------------------------------------------ home
function heroArt() {
  const rows = ['KACEQUIZ', 'SHUFFLER', 'MSPADEST', 'WOOTARIN', 'DIALYESN', 'PENCVILS', 'GRIDSEAT'];
  const letters = rows.map((r, y) => [...r].map((ch, x) => `<text x="${168 + x * 30}" y="${76 + y * 31}">${ch}</text>`).join('')).join('');
  const card = (rank, s, angle) => `<g transform="translate(120 318) rotate(${angle}) translate(-46 -128)"><rect width="92" height="128" rx="9" fill="#fff" stroke="#0f4a4e" stroke-width="2"/><g fill="${s % 2 ? '#c4242f' : '#1a1a1a'}"><text x="10" y="28" font-size="24" font-weight="700">${rank}</text><g transform="translate(10 32) scale(.17)"><path d="${PATHS[s]}"/></g><g transform="translate(26 50) scale(.52)"><path d="${PATHS[s]}"/></g></g></g>`;
  return `<svg class="hero-art" viewBox="0 0 440 350" role="img" aria-label="Playing cards, a word search and a pencil">
<g font-family="Atkinson Hyperlegible, Verdana, sans-serif">
<g transform="rotate(3 273 165)"><rect x="140" y="30" width="268" height="262" rx="10" fill="#fff"/>
<g stroke="#f4b400" stroke-width="22" stroke-linecap="round" opacity=".75" fill="none"><path d="M168 100H348"/><path d="M198 131 318 255"/></g>
<g font-size="19" font-weight="700" text-anchor="middle" fill="#18212b">${letters}</g></g>
${card('A', 0, -22)}${card('K', 1, -4)}${card('Q', 2, 14)}
<g transform="translate(316 318) rotate(-38)"><rect x="0" y="-9" width="112" height="18" fill="#f4b400"/><rect x="0" y="-3" width="112" height="6" fill="#d99e00"/><path d="M112-9 140 0 112 9Z" fill="#f1d3a7"/><path d="M130-3 140 0 130 3Z" fill="#1a1a1a"/><rect x="-10" y="-9" width="10" height="18" fill="#c9d1d3"/><rect x="-26" y="-9" width="16" height="18" rx="4" fill="#e8808a"/></g>
</g></svg>`;
}

{
  const P = PAGES.HOME;
  const month = new Date().getUTCMonth() + 1;
  const seasonal = THEMES.filter((t) => t.month).sort((a, b) => ((a.month - month + 12) % 12) - ((b.month - month + 12) % 12));
  const popular = ['word-search-for-adults', 'large-print-word-search', 'word-search-for-seniors', 'word-search-for-kids', 'hard-word-search', 'bible-word-search', 'animal-word-search', 'us-states-word-search'];
  const script = `<script>(function(){var u=document.getElementById('season');if(!u)return;var m=new Date().getMonth()+1,li=[].slice.call(u.children);li.sort(function(a,b){return(a.dataset.m-m+12)%12-(b.dataset.m-m+12)%12});li.forEach(function(x,i){x.hidden=i>5;u.appendChild(x)})})()</script>`;
  page({
    url: '/',
    pageTitle: P.title,
    description: P.description,
    wide: true,
    body: `<section class="hero"><div class="wrap"><div><h1>Shuffle a deck.<br>Sharpen a pencil.</h1>
<p>Free solitaire, word search and sudoku. Play on any screen or print a copy. No sign-up, no download.</p>
<div class="actions"><a class="btn btn-primary" href="/solitaire/">Play solitaire</a><a class="btn" href="/printable-word-search/">Print a puzzle</a></div></div>
${heroArt()}</div></section>
<div class="wrap">
<h2>Puzzles for the season</h2>
<ul class="chips" id="season">${seasonal.map((t, i) => `<li data-m="${t.month}"${i > 5 ? ' hidden' : ''}><a href="/${t.slug}/">${esc(t.name)}</a></li>`).join('')}</ul>
<h2>Solitaire</h2>${tiles(SOLITAIRE.map((g) => g.id))}
</div>
<div class="band"><div class="wrap">
<h2>Word search</h2>
<p>Play on screen or print with an answer key. <a href="/word-search/">Play a word search now</a> or <a href="/word-search-maker/">make your own</a>.</p>
<ul class="previews">${['large-print-word-search', 'word-search-for-seniors', 'word-search-for-adults', 'word-search-for-kids'].map((s) => `<li><a href="/${s}/"><img src="/img/thumb/${s}.webp" width="170" height="220" loading="lazy" decoding="async" alt="${esc(themeBySlug[s].name)}, printable page"><span>${esc(themeBySlug[s].short)}</span></a></li>`).join('')}</ul>
${chips(popular.filter((s) => !['large-print-word-search', 'word-search-for-seniors', 'word-search-for-adults', 'word-search-for-kids'].includes(s)).map((s) => themeBySlug[s]))}
<p><a href="/printable-word-search/">See all ${THEMES.length} printable word searches</a></p>
</div></div>
<div class="wrap">
<h2>Sudoku</h2>
<ul class="rows">
<li><span class="what"><a href="/easy-sudoku/">Easy sudoku</a><span>A relaxed start with plenty of numbers filled in.</span></span><a class="btn" href="/easy-sudoku/">Play</a></li>
<li><span class="what"><a href="/sudoku/">Sudoku, four levels</a><span>Easy to expert, with notes and hints.</span></span><a class="btn" href="/sudoku/">Play</a></li>
<li><span class="what"><a href="/hard-sudoku/">Hard sudoku</a><span>For solvers who know their pairs.</span></span><a class="btn" href="/hard-sudoku/">Play</a></li>
<li><span class="what"><a href="/printable-sudoku/">Printable sudoku</a><span>One to six per page, with answers.</span></span><a class="btn" href="/printable-sudoku/">Print</a></li>
<li><span class="what"><a href="/printable-sudoku-for-kids/">Sudoku for kids</a><span>4 by 4 and 6 by 6 grids.</span></span><a class="btn" href="/printable-sudoku-for-kids/">Print</a></li>
</ul>
<div class="prose"><h2>Easy on the eyes</h2><p>Cards and letters are set in Atkinson Hyperlegible, a typeface created to help readers with low vision. Games remember where you left off on your own device, and every puzzle can be printed.</p>
<h2>For the kitchen table and the classroom</h2><p>Teachers, librarians and activity coordinators can print as many copies as they need: <a href="/word-search-for-seniors/">large-letter word searches for seniors</a>, <a href="/word-search-kindergarten/">simple ones for kindergarten</a>, <a href="/printable-sudoku/">sudoku with answer keys</a> and <a href="/printable-sudoku-for-kids/">small grids for children</a>. For your own list of words, try the <a href="/word-search-maker/">word search maker</a>. Card players can start with <a href="/klondike/">classic Klondike</a> or plan ahead with <a href="/freecell/">FreeCell</a>.</p></div>
</div>
${script}`,
  });
}

// ------------------------------------------------------------------ about, privacy, 404
page({
  url: '/about/', pageTitle: PAGES.ABOUT.title, description: PAGES.ABOUT.description,
  crumbs: [['About', '/about/']],
  body: `<div class="prose"><h1>${PAGES.ABOUT.h1}</h1>${paragraphs(PAGES.ABOUT.body)}${extraSections(PAGES.ABOUT)}</div>`,
});
page({
  url: '/privacy/', pageTitle: PAGES.PRIVACY.title, description: PAGES.PRIVACY.description,
  crumbs: [['Privacy', '/privacy/']],
  body: `<div class="prose"><h1>${PAGES.PRIVACY.h1}</h1><p>Last updated ${PAGES.PRIVACY.updated}.</p>${PAGES.PRIVACY.sections.map(([h, ps]) => `<h2>${h}</h2>${paragraphs(ps)}`).join('')}</div>`,
});
page({
  url: '/404.html', pageTitle: 'Page not found', description: 'That page is not here.', noindex: true,
  body: '<div class="prose notfound"><h1>That page is not in the deck</h1><p>The address may have changed. Try one of these instead.</p><p><a href="/solitaire/">Solitaire</a>, <a href="/word-search/">word search</a>, <a href="/sudoku/">sudoku</a> or the <a href="/">home page</a>.</p></div>',
});

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${URLS.sort().map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${lastmod[u][1]}</lastmod>${IMAGES.get(u).map((src) => `<image:image><image:loc>${SITE}${src}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(LASTMOD_FILE, JSON.stringify(Object.fromEntries(URLS.map((u) => [u, lastmod[u]])), null, 1) + '\n');
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// ------------------------------------------------------------------ Pinterest feeds
for (const [key, board] of Object.entries(BOARDS)) {
  const items = PINS.filter((pin) => pin.board === key).map((pin) => {
    if (!URLS.includes(pin.path)) throw new Error(`pin links to a missing page: ${pin.path}`);
    const file = `/pins/${pin.image}.jpg`;
    const size = fs.statSync(`src/static${file}`).size;
    return `<item><title>${esc(pin.title)}</title><link>${SITE}${pin.path}</link><guid isPermaLink="false">${pin.image}</guid><pubDate>${new Date(pin.date).toUTCString()}</pubDate><description>${esc(pin.text)}</description><enclosure url="${SITE}${file}" length="${size}" type="image/jpeg"/><media:content url="${SITE}${file}" medium="image" type="image/jpeg" width="1000" height="1500"/></item>`;
  });
  write(`pinterest/${key}.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">\n<channel>\n<title>${esc(board.name)} | ${esc(NAME)}</title>\n<link>${SITE}/</link>\n<description>${esc(board.description)}</description>\n<language>en-us</language>\n${items.join('\n')}\n</channel>\n</rss>\n`);
}

fs.mkdirSync('build', { recursive: true });
fs.writeFileSync('build/print.json', JSON.stringify(print));

console.log(`pages: ${URLS.length}, sudoku puzzles: ${Object.values(bank).flatMap((l) => Object.values(l)).reduce((n, a) => n + a.length, 0)}, pdf jobs: ${print.wordsearch.length + print.sudoku.length}`);
