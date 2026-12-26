// Solitaire rules engine. Pure logic, no DOM: the browser UI and the Node tests share it.
// Suits: 0 spades, 1 hearts, 2 clubs, 3 diamonds. Ranks: 1 (ace) to 13 (king).

export const isRed = (c) => c.s === 1 || c.s === 3;
export const range = (n) => Array.from({ length: n }, (_, i) => i);

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Microsoft FreeCell numbering: game #617 here is game #617 on Windows.
export function msDeal(number) {
  let state = number;
  const next = () => {
    state = (Math.imul(state, 214013) + 2531011) & 0x7fffffff;
    return state >> 16;
  };
  const deck = range(52);
  const order = [];
  for (let left = 52; left > 0; left--) {
    const j = next() % left;
    order.push(deck[j]);
    deck[j] = deck[left - 1];
  }
  const SUIT = [2, 3, 1, 0]; // clubs, diamonds, hearts, spades
  return order.map((c) => ({ r: Math.floor(c / 4) + 1, s: SUIT[c % 4] }));
}

const klondike = { type: 'stack', decks: 1, suits: 4, tableau: 7, cells: 0, foundations: 4, build: 'alt', empty: 'K', pick: 'run', stock: 'draw', draw: 1, redeals: Infinity, fromFoundation: true };
const spider = { type: 'stack', decks: 2, suits: 1, tableau: 10, cells: 0, foundations: 8, build: 'spider', empty: 'any', pick: 'suitrun', stock: 'spider', collectRuns: true };
const freecell = { type: 'stack', decks: 1, suits: 4, tableau: 8, cells: 4, foundations: 4, build: 'alt', empty: 'any', pick: 'run', limit: true, ms: true };
const yukon = { type: 'stack', decks: 1, suits: 4, tableau: 7, cells: 0, foundations: 4, build: 'alt', empty: 'K', pick: 'any' };

export const VARIANTS = {
  klondike,
  klondike3: { ...klondike, draw: 3 },
  spider1: spider,
  spider2: { ...spider, suits: 2 },
  spider4: { ...spider, suits: 4 },
  freecell,
  bakers: { ...freecell, build: 'suit' },
  eightoff: { ...freecell, ms: false, cells: 8, build: 'suit', empty: 'K' },
  seahaven: { ...freecell, ms: false, tableau: 10, build: 'suit', empty: 'K' },
  yukon,
  russian: { ...yukon, build: 'suit' },
  alaska: { ...yukon, build: 'suitupdown' },
  scorpion: { ...yukon, build: 'suit', stock: 'scorpion', collectRuns: true },
  forty: { type: 'stack', decks: 2, suits: 4, tableau: 10, cells: 0, foundations: 8, build: 'suit', empty: 'any', pick: 'run', limit: true, stock: 'draw', draw: 1, redeals: 0 },
  golf: { type: 'golf', decks: 1, suits: 4, tableau: 7, foundations: 1 },
  tripeaks: { type: 'tripeaks', decks: 1, suits: 4, foundations: 1 },
  pyramid: { type: 'pyramid', decks: 1, suits: 4, foundations: 1, redeals: 2 },
};

// Positions (in card widths / row steps) of the 28 cards in the two "peak" games.
export const GEOMETRY = {
  pyramid: range(7).flatMap((row) => range(row + 1).map((j) => ({ x: (6 - row) / 2 + j, y: row }))),
  tripeaks: [
    ...[1.5, 4.5, 7.5].map((x) => ({ x, y: 0 })),
    ...[1, 2, 4, 5, 7, 8].map((x) => ({ x, y: 1 })),
    ...range(9).map((i) => ({ x: i + 0.5, y: 2 })),
    ...range(10).map((i) => ({ x: i, y: 3 })),
  ],
};

const COVERS = {};
for (const [name, pos] of Object.entries(GEOMETRY)) {
  COVERS[name] = pos.map((a) => pos.map((b, i) => (b.y === a.y + 1 && Math.abs(b.x - a.x) === 0.5 ? i : -1)).filter((i) => i >= 0));
}

export class Game {
  constructor(id, seed) {
    this.id = id;
    this.v = VARIANTS[id];
    if (!this.v) throw new Error('Unknown game ' + id);
    this.seed = seed;
    this.history = [];
    this.moves = 0;
    this.deals = 0;
    this.streak = 0;
    this.score = 0;
    this.deal();
  }

  makeDeck() {
    const { decks, suits } = this.v;
    const list = decks === 2 && suits < 4 ? range(suits) : range(4);
    const copies = (decks * 4) / list.length;
    const cards = [];
    for (let k = 0; k < copies; k++) for (const s of list) for (let r = 1; r <= 13; r++) cards.push({ r, s });
    return cards;
  }

  deal() {
    const v = this.v;
    const deck = v.ms ? msDeal(this.seed) : shuffled(this.makeDeck(), rng(this.seed));
    deck.forEach((c, i) => { c.id = i; c.up = true; });
    this.cards = deck;
    const P = (this.piles = { s: [], w: [] });
    for (let i = 0; i < (v.tableau || 0); i++) P['t' + i] = [];
    for (let i = 0; i < (v.cells || 0); i++) P['c' + i] = [];
    for (let i = 0; i < v.foundations; i++) P['f' + i] = [];
    let n = 0;
    const take = (up) => { const c = deck[n++]; c.up = up; return c; };
    const rest = () => { while (n < deck.length) P.s.push(take(false)); };

    switch (this.id) {
      case 'klondike':
      case 'klondike3':
        for (let i = 0; i < 7; i++) for (let k = 0; k <= i; k++) P['t' + i].push(take(k === i));
        rest();
        break;
      case 'spider1':
      case 'spider2':
      case 'spider4':
        for (let i = 0; i < 10; i++) {
          const len = i < 4 ? 6 : 5;
          for (let k = 0; k < len; k++) P['t' + i].push(take(k === len - 1));
        }
        rest();
        break;
      case 'freecell':
      case 'bakers':
        for (let i = 0; i < 52; i++) P['t' + (i % 8)].push(take(true));
        break;
      case 'eightoff':
        for (let i = 0; i < 48; i++) P['t' + (i % 8)].push(take(true));
        for (let i = 0; i < 4; i++) P['c' + i].push(take(true));
        break;
      case 'seahaven':
        for (let i = 0; i < 50; i++) P['t' + (i % 10)].push(take(true));
        P.c1.push(take(true));
        P.c2.push(take(true));
        break;
      case 'yukon':
      case 'russian':
      case 'alaska':
        P.t0.push(take(true));
        for (let i = 1; i < 7; i++) {
          for (let k = 0; k < i; k++) P['t' + i].push(take(false));
          for (let k = 0; k < 5; k++) P['t' + i].push(take(true));
        }
        break;
      case 'scorpion':
        for (let i = 0; i < 7; i++) for (let k = 0; k < 7; k++) P['t' + i].push(take(!(i < 4 && k < 3)));
        rest();
        break;
      case 'forty':
        for (let i = 0; i < 10; i++) for (let k = 0; k < 4; k++) P['t' + i].push(take(true));
        rest();
        break;
      case 'golf':
        for (let k = 0; k < 5; k++) for (let i = 0; i < 7; i++) P['t' + i].push(take(true));
        P.w.push(take(true));
        rest();
        break;
      case 'tripeaks':
        for (let i = 0; i < 28; i++) P['p' + i] = [take(i >= 18)];
        P.w.push(take(true));
        rest();
        break;
      case 'pyramid':
        for (let i = 0; i < 28; i++) P['p' + i] = [take(true)];
        rest();
        break;
    }
  }

  top(name) {
    const p = this.piles[name];
    return p[p.length - 1];
  }

  exposed(i) {
    return this.piles['p' + i].length > 0 && COVERS[this.v.type][i].every((j) => !this.piles['p' + j].length);
  }

  follows(card, under, rule) {
    switch (rule) {
      case 'alt': return card.r === under.r - 1 && isRed(card) !== isRed(under);
      case 'suit': return card.r === under.r - 1 && card.s === under.s;
      case 'spider': return card.r === under.r - 1;
      case 'suitupdown': return Math.abs(card.r - under.r) === 1 && card.s === under.s;
      default: return false;
    }
  }

  canPick(name, idx) {
    const p = this.piles[name];
    const card = p[idx];
    if (!card) return false;
    const kind = name[0];
    const { type, pick } = this.v;
    if (type === 'golf') return kind === 't' && idx === p.length - 1;
    if (type === 'tripeaks' || type === 'pyramid') {
      if (kind === 'p') return this.exposed(+name.slice(1));
      return type === 'pyramid' && name === 'w' && idx === p.length - 1;
    }
    if (!card.up) return false;
    if (kind === 'w' || kind === 'c') return idx === p.length - 1;
    if (kind === 'f') return !!this.v.fromFoundation && idx === p.length - 1;
    if (kind !== 't') return false;
    if (pick === 'any') return true;
    const rule = pick === 'suitrun' ? 'suit' : this.v.build;
    for (let i = idx; i < p.length - 1; i++) if (!this.follows(p[i + 1], p[i], rule)) return false;
    return true;
  }

  // How many cards can travel together when a game moves one card at a time.
  capacity(to) {
    const free = range(this.v.cells).filter((i) => !this.piles['c' + i].length).length;
    let columns = 0;
    if (this.v.empty === 'any') columns = range(this.v.tableau).filter((i) => !this.piles['t' + i].length && 't' + i !== to).length;
    return (free + 1) * 2 ** columns;
  }

  canDrop(from, idx, to) {
    if (from === to || !this.canPick(from, idx)) return false;
    const src = this.piles[from];
    const dst = this.piles[to];
    const card = src[idx];
    const count = src.length - idx;
    const under = dst[dst.length - 1];
    const { type } = this.v;
    if (type === 'golf') return to === 'w' && Math.abs(card.r - under.r) === 1;
    if (type === 'tripeaks') {
      const d = Math.abs(card.r - under.r);
      return to === 'w' && (d === 1 || d === 12);
    }
    if (type === 'pyramid') return false;
    if (to[0] === 'f') {
      if (this.v.collectRuns || count !== 1) return false;
      return under ? under.s === card.s && card.r === under.r + 1 : card.r === 1;
    }
    if (to[0] === 'c') return count === 1 && !dst.length;
    if (to[0] === 't') {
      if (this.v.limit && count > this.capacity(to)) return false;
      if (!under) return this.v.empty === 'any' || card.r === 13;
      return under.up && this.follows(card, under, this.v.build);
    }
    return false;
  }

  snapshot() {
    const p = {};
    for (const [k, a] of Object.entries(this.piles)) p[k] = a.map((c) => (c.up ? c.id : ~c.id));
    return { p, d: this.deals, k: this.streak, s: this.score };
  }

  restore(snap) {
    for (const [k, a] of Object.entries(snap.p)) {
      this.piles[k] = a.map((x) => {
        const c = this.cards[x < 0 ? ~x : x];
        c.up = x >= 0;
        return c;
      });
    }
    this.deals = snap.d;
    this.streak = snap.k;
    this.score = snap.s;
  }

  commit(change) {
    this.history.push(this.snapshot());
    if (this.history.length > 600) this.history.shift();
    change();
    this.settle();
    this.moves++;
  }

  settle() {
    if (this.v.type === 'tripeaks') {
      for (let i = 0; i < 28; i++) {
        const c = this.piles['p' + i][0];
        if (c && !c.up && this.exposed(i)) c.up = true;
      }
    }
    for (let i = 0; i < (this.v.tableau || 0); i++) {
      const t = this.top('t' + i);
      if (t && !t.up) t.up = true;
    }
    if (this.v.collectRuns) this.collectRuns();
  }

  collectRuns() {
    for (let i = 0; i < this.v.tableau; i++) {
      const p = this.piles['t' + i];
      if (p.length < 13) continue;
      const run = p.slice(-13);
      const complete = run[0].r === 13 && run.every((c, k) => c.up && c.s === run[0].s && c.r === 13 - k);
      if (!complete) continue;
      let f = 0;
      while (this.piles['f' + f].length) f++;
      this.piles['f' + f] = p.splice(-13);
      const t = this.top('t' + i);
      if (t && !t.up) t.up = true;
    }
  }

  move(from, idx, to) {
    if (!this.canDrop(from, idx, to)) return false;
    this.commit(() => {
      this.piles[to].push(...this.piles[from].splice(idx));
      if (this.v.type === 'tripeaks' || this.v.type === 'golf') {
        this.streak++;
        this.score += this.streak;
      }
    });
    return true;
  }

  playable(name) {
    if (name === 'w') return this.piles.w.length > 0;
    return name[0] === 'p' && this.exposed(+name.slice(1));
  }

  // Pyramid: remove a king, or two cards that add up to 13.
  remove(a, b) {
    if (this.v.type !== 'pyramid' || !this.playable(a)) return false;
    const x = this.top(a);
    if (b === undefined) {
      if (x.r !== 13) return false;
    } else if (a === b || !this.playable(b) || x.r + this.top(b).r !== 13) {
      return false;
    }
    this.commit(() => {
      this.piles.f0.push(this.piles[a].pop());
      if (b !== undefined) this.piles.f0.push(this.piles[b].pop());
    });
    return true;
  }

  // What a click on the stock would do right now.
  stockState() {
    const { stock, tableau, redeals = 0 } = this.v;
    const P = this.piles;
    if (stock === 'spider') {
      if (!P.s.length) return null;
      return range(tableau).some((i) => !P['t' + i].length) ? 'blocked' : 'deal';
    }
    if (stock === 'scorpion') return P.s.length ? 'deal' : null;
    if (P.s.length) return 'draw';
    if (P.w.length && this.deals < redeals) return 'recycle';
    return null;
  }

  stock() {
    const kind = this.stockState();
    if (!kind || kind === 'blocked') return false;
    this.commit(() => {
      const P = this.piles;
      if (kind === 'draw') {
        const n = Math.min(this.v.draw || 1, P.s.length);
        for (let i = 0; i < n; i++) {
          const c = P.s.pop();
          c.up = true;
          P.w.push(c);
        }
        this.streak = 0;
      } else if (kind === 'recycle') {
        while (P.w.length) {
          const c = P.w.pop();
          c.up = false;
          P.s.push(c);
        }
        this.deals++;
      } else {
        const columns = this.v.stock === 'spider' ? this.v.tableau : 3;
        for (let i = 0; i < columns && P.s.length; i++) {
          const c = P.s.pop();
          c.up = true;
          P['t' + i].push(c);
        }
      }
    });
    return true;
  }

  undo() {
    const snap = this.history.pop();
    if (!snap) return false;
    this.restore(snap);
    this.moves++;
    return true;
  }

  isWon() {
    const { type, foundations } = this.v;
    if (type === 'golf') return range(7).every((i) => !this.piles['t' + i].length);
    if (type === 'tripeaks' || type === 'pyramid') return range(28).every((i) => !this.piles['p' + i].length);
    return range(foundations).reduce((n, i) => n + this.piles['f' + i].length, 0) === this.cards.length;
  }

  targets() {
    const { foundations, tableau, cells = 0 } = this.v;
    return [...range(foundations).map((i) => 'f' + i), ...range(tableau || 0).map((i) => 't' + i), ...range(cells).map((i) => 'c' + i)];
  }

  fitsFoundation(card) {
    if (this.v.collectRuns) return false;
    return range(this.v.foundations).some((i) => {
      const t = this.top('f' + i);
      return t ? t.s === card.s && card.r === t.r + 1 : card.r === 1;
    });
  }

  // Score a legal move for hints and tap-to-move. Zero means it achieves nothing.
  rate(from, idx, to) {
    const p = this.piles[from];
    const card = p[idx];
    const dst = this.piles[to];
    const under = p[idx - 1];
    const source = from[0];
    if (to[0] === 'f') return 1000;
    if (to[0] === 'c') {
      if (source === 'c' || !under) return 0;
      if (!under.up || this.fitsFoundation(under)) return 30;
      return 2;
    }
    if (!dst.length) {
      if (source !== 't') return 12;
      if (idx === 0) return 0;
      return !under.up ? 70 : 8;
    }
    const suited = dst[dst.length - 1].s === card.s;
    const bonus = this.v.build === 'spider' && suited ? 10 : 0;
    if (source === 'w') return 60 + bonus;
    if (source === 'c') return 55 + bonus;
    if (source === 'f') return 1;
    if (!under) return 65 + bonus;
    if (!under.up) return 80 + bonus;
    if (this.follows(card, under, this.v.build)) {
      if (this.v.build === 'spider' && under.s !== card.s && suited) return 40;
      return this.fitsFoundation(under) ? 35 : 0;
    }
    return 45 + bonus;
  }

  // Best destination for a card the player tapped.
  bestMove(from, idx) {
    if (!this.canPick(from, idx)) return null;
    if (this.v.type === 'golf' || this.v.type === 'tripeaks') {
      return this.canDrop(from, idx, 'w') ? { from, idx, to: 'w', score: 1 } : null;
    }
    let best = null;
    for (const to of this.targets()) {
      if (!this.canDrop(from, idx, to)) continue;
      if (to[0] === 't' && !this.piles[to].length && idx === 0 && from[0] === 't') continue;
      if (to[0] === 'c' && from[0] === 'c') continue;
      const score = this.rate(from, idx, to) || (to[0] === 'c' ? 1 : 3);
      if (!best || score > best.score) best = { from, idx, to, score };
    }
    return best;
  }

  moveList() {
    const out = [];
    const { type } = this.v;
    if (type === 'pyramid') {
      const open = [...range(28).map((i) => 'p' + i), 'w'].filter((n) => this.playable(n));
      for (let i = 0; i < open.length; i++) {
        const a = open[i];
        if (this.top(a).r === 13) out.push({ type: 'remove', a, score: 100 });
        for (let j = i + 1; j < open.length; j++) {
          const b = open[j];
          if (this.top(a).r + this.top(b).r === 13) out.push({ type: 'remove', a, b, score: b === 'w' ? 60 : 80 });
        }
      }
      return out.sort((x, y) => y.score - x.score);
    }
    if (type === 'golf' || type === 'tripeaks') {
      const sources = type === 'golf' ? range(7).map((i) => 't' + i) : range(28).map((i) => 'p' + i);
      for (const from of sources) {
        const n = this.piles[from].length;
        if (n && this.canDrop(from, n - 1, 'w')) out.push({ type: 'move', from, idx: n - 1, to: 'w', score: 50 + n });
      }
      return out.sort((x, y) => y.score - x.score);
    }
    const sources = [...range(this.v.tableau).map((i) => 't' + i), ...range(this.v.cells).map((i) => 'c' + i), 'w'];
    const targets = this.targets();
    for (const from of sources) {
      const p = this.piles[from];
      for (let idx = p.length - 1; idx >= 0; idx--) {
        if (!this.canPick(from, idx)) continue;
        for (const to of targets) {
          if (!this.canDrop(from, idx, to)) continue;
          const score = this.rate(from, idx, to);
          if (score > 0) out.push({ type: 'move', from, idx, to, score });
        }
      }
    }
    return out.sort((x, y) => y.score - x.score);
  }

  hint() {
    const list = this.moveList();
    const stock = this.stockState();
    const canStock = stock === 'draw' || stock === 'deal' || stock === 'recycle';
    if (list.length && (list[0].score > 2 || !canStock)) return list[0];
    if (canStock) return { type: 'stock' };
    return list[0] || null;
  }

  clone() {
    const g = Object.create(Game.prototype);
    Object.assign(g, this);
    g.history = [];
    g.cards = this.cards.map((c) => ({ ...c }));
    g.piles = {};
    for (const [k, a] of Object.entries(this.piles)) g.piles[k] = a.map((c) => g.cards[c.id]);
    return g;
  }

  // Move one card to a foundation, if any can go.
  autoStep() {
    const sources = [...range(this.v.tableau).map((i) => 't' + i), ...range(this.v.cells).map((i) => 'c' + i), 'w'];
    for (const from of sources) {
      const n = this.piles[from].length;
      if (!n) continue;
      for (let f = 0; f < this.v.foundations; f++) {
        if (this.canDrop(from, n - 1, 'f' + f)) return this.move(from, n - 1, 'f' + f);
      }
    }
    return false;
  }

  // True when the rest of the game is just sending cards up.
  canFinish() {
    if (this.v.type !== 'stack' || this.v.collectRuns || this.isWon()) return false;
    if (range(this.v.tableau).some((i) => this.piles['t' + i].some((c) => !c.up))) return false;
    const g = this.clone();
    let idle = 0;
    while (!g.isWon()) {
      if (g.autoStep()) { idle = 0; continue; }
      const s = g.stockState();
      if ((s === 'draw' || s === 'recycle') && ++idle < 120) { g.stock(); continue; }
      return false;
    }
    return true;
  }
}
