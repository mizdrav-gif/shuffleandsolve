// Run with: node tests/rules.test.mjs
import assert from 'node:assert/strict';
import { Game, VARIANTS, msDeal, rng } from '../src/js/solitaire/rules.js';

const R = 'A23456789TJQK';
const S = 'SHCD';
const name = (c) => R[c.r - 1] + S[c.s];

// Microsoft FreeCell game #1, first row and last row.
const one = msDeal(1).map(name);
assert.equal(one.slice(0, 8).join(' '), 'JD 2D 9H JC 5D 7H 7C 5H');
assert.equal(one.slice(48).join(' '), '6S 9C 2H 6H');
// Game #617.
assert.equal(msDeal(617).map(name).slice(0, 8).join(' '), '7D AD 5C 3S 5S 8C 2D AH');

const SIZES = { klondike: 52, klondike3: 52, spider1: 104, spider2: 104, spider4: 104, freecell: 52, bakers: 52, eightoff: 52, seahaven: 52, yukon: 52, russian: 52, alaska: 52, scorpion: 52, forty: 104, golf: 52, tripeaks: 52, pyramid: 52 };
const total = (g) => Object.values(g.piles).reduce((n, p) => n + p.length, 0);
const unique = (g) => new Set(Object.values(g.piles).flat().map((c) => c.id)).size;

for (const id of Object.keys(VARIANTS)) {
  let wins = 0;
  let steps = 0;
  for (let seed = 1; seed <= 150; seed++) {
    const g = new Game(id, seed);
    const rand = rng(seed * 7);
    assert.equal(total(g), SIZES[id], id + ' deal size');
    const start = JSON.stringify(g.snapshot().p);
    for (let step = 0; step < 400 && !g.isWon(); step++) {
      const list = g.moveList();
      let done = false;
      // Mostly play the best move, sometimes a random one, sometimes the stock.
      const canStock = ['draw', 'deal', 'recycle'].includes(g.stockState());
      const pick = list.length && (!canStock || rand() < 0.93) ? list[rand() < 0.7 ? 0 : Math.floor(rand() * list.length)] : null;
      if (pick) done = pick.type === 'remove' ? g.remove(pick.a, pick.b) : g.move(pick.from, pick.idx, pick.to);
      if (pick) assert.ok(done, `${id} seed ${seed}: hinted move refused ${JSON.stringify(pick)}`);
      if (!done) done = g.stock();
      if (!done) break;
      steps++;
      assert.equal(total(g), SIZES[id], id + ' lost a card');
      assert.equal(unique(g), SIZES[id], id + ' duplicated a card');
      if (g.canFinish()) {
        let n = 0;
        while (!g.isWon() && n++ < 1000) if (!g.autoStep()) assert.ok(g.stock(), id + ' finish stuck');
        assert.ok(g.isWon(), id + ' finish did not win');
      }
    }
    if (g.isWon()) wins++;
    while (g.history.length) g.undo();
    if (g.moves < 600) assert.equal(JSON.stringify(g.snapshot().p), start, id + ' undo to start');
    // Tap-to-move never returns an illegal destination.
    for (const [pile, cards] of Object.entries(g.piles)) {
      for (let i = 0; i < cards.length; i++) {
        const m = g.bestMove(pile, i);
        if (m) assert.ok(g.canDrop(m.from, m.idx, m.to), id + ' illegal tap move');
      }
    }
  }
  console.log(id.padEnd(10), 'wins by simple bot:', String(wins).padStart(3), '/150  moves tested:', steps);
}
console.log('all rule tests passed');
