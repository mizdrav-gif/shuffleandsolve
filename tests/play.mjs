// Plays the games in a real browser. Serve public/ on :8765 first.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = 'http://127.0.0.1:8765';
const shots = process.env.SHOTS || '/tmp/shots';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--disable-background-networking', '--no-first-run'] });
const errors = [];
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const text = (sel) => page.textContent(sel).then((t) => t.trim());

// Every solitaire variant: deal, ask for hints and follow them, undo, full screen.
const slugs = ['klondike', 'klondike-turn-3', 'spider-solitaire', 'spider-solitaire-2-suits', 'spider-solitaire-4-suits', 'freecell', 'bakers-game', 'eight-off', 'seahaven-towers', 'yukon-solitaire', 'russian-solitaire', 'alaska-solitaire', 'scorpion-solitaire', 'forty-thieves', 'golf-solitaire', 'tripeaks', 'pyramid-solitaire'];
for (const slug of slugs) {
  await page.goto(`${BASE}/${slug}/?game=5`, { waitUntil: 'networkidle' });
  const cards = await page.locator('.card:visible').count();
  assert.ok(cards >= 52, `${slug}: only ${cards} cards`);
  let made = 0;
  for (let i = 0; i < 6; i++) {
    await page.click('[data-act="hint"]');
    const msg = await text('.game-msg');
    const move = msg.match(/^Move (10|[2-9AJQK])([♠♥♣♦])/);
    const king = msg.match(/^Remove(?: the king)? (10|[2-9AJQK])([♠♥♣♦])(?: with (10|[2-9AJQK])([♠♥♣♦]))?/);
    const before = +(await text('[data-stat="moves"]'));
    if (/stock|waste pile back/.test(msg)) await page.keyboard.press('d');
    else if (move) {
      const rank = { A: 'ace', J: 'jack', Q: 'queen', K: 'king' }[move[1]] || move[1];
      const suit = { '♠': 'spades', '♥': 'hearts', '♣': 'clubs', '♦': 'diamonds' }[move[2]];
      await page.locator(`.card.hinted[aria-label="${rank} of ${suit}"]`).first().click({ position: { x: 8, y: 8 }, force: true });
    } else if (king) {
      const ids = await page.locator('.card.hinted').evaluateAll((els) => els.map((e) => e.dataset.id));
      for (const id of ids) await page.locator(`.card[data-id="${id}"]`).click({ position: { x: 8, y: 8 }, force: true });
    } else break;
    await page.waitForTimeout(260);
    if (+(await text('[data-stat="moves"]')) > before) made++;
  }
  assert.ok(made > 0, `${slug}: no hinted move could be made`);
  const moves = +(await text('[data-stat="moves"]'));
  await page.click('[data-act="undo"]');
  assert.ok(+(await text('[data-stat="moves"]')) > moves, `${slug}: undo did nothing`);
  await page.click('[data-act="full"]');
  await page.waitForTimeout(350);
  if (['spider-solitaire-4-suits', 'pyramid-solitaire', 'yukon-solitaire'].includes(slug)) await page.screenshot({ path: `${shots}/full-${slug}.png` });
  await page.click('[data-act="full"]');
  await page.click('[data-act="new"]');
  await page.waitForTimeout(300);
  console.log(`${slug.padEnd(26)} ok, hinted moves made: ${made}`);
}

// Dragging a card onto a legal pile.
await page.goto(`${BASE}/freecell/?game=1`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800); // let the deal animation finish
const last = page.locator('.card[aria-label="6 of spades"]');
const cell = page.locator('.slot[data-pile="c0"]');
const a = await last.boundingBox();
const b = await cell.boundingBox();
await page.mouse.move(a.x + 20, a.y + 10);
await page.mouse.down();
await page.mouse.move(b.x + 30, b.y + 30, { steps: 8 });
await page.mouse.up();
await page.waitForTimeout(300);
assert.equal(await text('[data-stat="moves"]'), '1', 'drag to a free cell');
await page.reload({ waitUntil: 'networkidle' });
assert.equal(await text('[data-stat="moves"]'), '1', 'game is restored after reload');
console.log('drag and saved game ok');

// Finish button: a nearly won FreeCell game.
await page.evaluate(() => {
  const ids = [...Array(52).keys()];
  const byName = {};
  document.querySelectorAll('.card').forEach((el) => { byName[el.getAttribute('aria-label')] = +el.dataset.id; });
  const R = ['', 'ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'queen', 'king'];
  const S = ['spades', 'hearts', 'clubs', 'diamonds'];
  const piles = { s: [], w: [], c0: [], c1: [], c2: [], c3: [], f0: [], f1: [], f2: [], f3: [] };
  for (let i = 0; i < 8; i++) piles['t' + i] = [];
  S.forEach((suit, s) => {
    for (let r = 1; r <= 11; r++) piles['f' + s].push(byName[`${R[r]} of ${suit}`]);
    piles['t' + s].push(byName[`king of ${suit}`], byName[`queen of ${suit}`]);
  });
  localStorage.setItem('ss-save-freecell', JSON.stringify({ seed: 1, now: { p: piles, d: 0, k: 0, s: 0 }, history: [], moves: 90, seconds: 200 }));
});
await page.reload({ waitUntil: 'networkidle' });
await page.click('[data-act="finish"]');
await page.waitForSelector('.win', { timeout: 5000 });
await page.screenshot({ path: `${shots}/won.png` });
console.log('finish and win screen ok:', (await text('.win-card p:nth-child(2)')));

// Word search: solve one word by dragging, then show answers and print.
await page.goto(`${BASE}/christmas-word-search/`, { waitUntil: 'networkidle' });
const spot = await page.evaluate(() => {
  const cells = [...document.querySelectorAll('.ws-cell')];
  const n = Math.sqrt(cells.length);
  const grid = Array.from({ length: n }, (_, r) => cells.slice(r * n, r * n + n).map((c) => c.textContent));
  const word = document.querySelector('.ws-list li').dataset.word;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [-1, 1]]) {
    let i = 0;
    while (i < word.length && grid[r + dr * i]?.[c + dc * i] === word[i]) i++;
    if (i === word.length) return { a: r * n + c, b: (r + dr * (i - 1)) * n + c + dc * (i - 1), word };
  }
});
const A = await page.locator('.ws-cell').nth(spot.a).boundingBox();
const B = await page.locator('.ws-cell').nth(spot.b).boundingBox();
await page.mouse.move(A.x + A.width / 2, A.y + A.height / 2);
await page.mouse.down();
await page.mouse.move(B.x + B.width / 2, B.y + B.height / 2, { steps: 6 });
await page.mouse.up();
assert.equal(await text('[data-stat="found"]'), '1/20', 'found by dragging ' + spot.word);
await page.screenshot({ path: `${shots}/ws-found.png` });
await page.click('[data-act="reveal"]');
assert.equal(await text('[data-stat="found"]'), '20/20');
await page.evaluate(() => { window.print = () => {}; });
await page.click('[data-act="print"]');
await page.waitForTimeout(150);
await page.emulateMedia({ media: 'print' });
await page.pdf({ path: `${shots}/ws-print.pdf`, format: 'Letter', printBackground: false, preferCSSPageSize: true });
await page.emulateMedia({ media: null });
console.log('word search ok');

// Maker.
await page.goto(`${BASE}/word-search-maker/`, { waitUntil: 'networkidle' });
await page.fill('input[name="title"]', 'Family Reunion');
await page.fill('textarea[name="words"]', 'Grandma Rose\nUncle Joe\npicnic, barbecue; horseshoes\nphoto\nlemonade\ncousins');
await page.click('button[type="submit"]');
await page.waitForSelector('.maker-output .ws-cell');
assert.equal(await text('[data-stat="found"]'), '0/8');
await page.screenshot({ path: `${shots}/maker.png`, fullPage: true });
console.log('maker ok');

// Sudoku: fill the whole puzzle with hints, then check the printer.
await page.goto(`${BASE}/easy-sudoku/`, { waitUntil: 'networkidle' });
await page.waitForSelector('.su-cell.given');
await page.click('[data-act="notes"]');
await page.keyboard.press('5');
await page.click('[data-act="notes"]');
for (let i = 0; i < 60; i++) {
  if (await page.locator('.game.solved').count()) break;
  await page.click('[data-act="hint"]');
}
assert.ok(await page.locator('.game.solved').count(), 'sudoku solved by hints');
console.log('sudoku ok:', await text('.game-msg'));
await page.goto(`${BASE}/printable-sudoku/`, { waitUntil: 'networkidle' });
await page.selectOption('select[name="level"]', 'medium');
await page.selectOption('select[name="pages"]', '2');
await page.evaluate(() => { window.print = () => {}; });
await page.click('.su-printer button[type="submit"]');
await page.waitForSelector('#print-area .sheet', { state: 'attached' });
await page.emulateMedia({ media: 'print' });
await page.pdf({ path: `${shots}/su-print.pdf`, format: 'Letter', preferCSSPageSize: true });
console.log('printer ok');

await browser.close();
assert.deepEqual(errors, []);
console.log('all play tests passed');
