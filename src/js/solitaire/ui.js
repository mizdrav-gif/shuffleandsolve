// Solitaire table: renders a Game from rules.js and handles taps, drags and keys.
import { Game, GEOMETRY, range } from './rules.js';
import { LAYOUT, PATHS } from './layouts.js';

const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RANK_NAMES = ['', 'ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'queen', 'king'];
const SUITS = ['spades', 'hearts', 'clubs', 'diamonds'];
const pip = (s) => `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="${PATHS[s]}"/></svg>`;
const cardName = (c) => `${RANK_NAMES[c.r]} of ${SUITS[c.s]}`;
const cardShort = (c) => RANKS[c.r] + '♠♥♣♦'[c.s];

const store = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
  },
  drop(key) {
    try { localStorage.removeItem(key); } catch { /* private mode */ }
  },
};

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const randomSeed = () => 1 + Math.floor(Math.random() * 1000000);

export function mountSolitaire(root) {
  const id = root.dataset.game;
  const L = LAYOUT[id];
  const table = root.querySelector('.table');
  const message = root.querySelector('.game-msg');
  const record = root.querySelector('.game-record');
  const finishButton = root.querySelector('[data-act="finish"]');
  const undoButton = root.querySelector('[data-act="undo"]');
  const dealForm = root.querySelector('.deal-form');
  const stat = (name) => root.querySelector(`[data-stat="${name}"]`);
  const saveKey = 'ss-save-' + id;
  const statsKey = 'ss-stats-' + id;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let game;
  let els = [];
  let slotEls = {};
  let at = new Map();
  let slots = {};
  let size = { cw: 0, ch: 0 };
  let selected = null;
  let drag = null;
  let seconds = 0;
  let ticking = null;
  let counted = false;
  let finishing = null;

  function start(seed, saved) {
    stopTimer();
    clearInterval(finishing);
    finishing = null;
    game = new Game(id, seed);
    seconds = 0;
    counted = false;
    selected = null;
    if (saved) {
      game.restore(saved.now);
      game.history = saved.history || [];
      game.moves = saved.moves || 0;
      seconds = saved.seconds || 0;
      counted = true;
    }
    build();
    render({ deal: !saved });
    say('');
    update();
  }

  function build() {
    table.textContent = '';
    slotEls = {};
    at = new Map();
    const spots = slotsFor();
    for (const name of Object.keys(game.piles)) {
      const isTableau = name[0] === 't';
      // Only piles with a place on this table get an outline.
      if (!isTableau && !(name in spots)) continue;
      const slot = document.createElement('div');
      slot.className = 'slot slot-' + (isTableau ? 'tableau' : name[0]);
      slot.dataset.pile = name;
      if (name[0] === 'f' && !game.v.collectRuns && game.v.type === 'stack') slot.textContent = 'A';
      if (isTableau && game.v.empty === 'K') slot.textContent = 'K';
      if (name === 's') {
        slot.tabIndex = 0;
        slot.setAttribute('role', 'button');
        slot.setAttribute('aria-label', 'Stock');
      }
      table.append(slot);
      slotEls[name] = slot;
    }
    els = game.cards.map((c) => {
      const el = document.createElement('div');
      el.className = `card s${c.s}`;
      el.dataset.id = c.id;
      const centre = c.r > 10 ? `<span class="court">${RANKS[c.r]}</span>` : pip(c.s);
      el.innerHTML = `<span class="corner"><b>${RANKS[c.r]}</b>${pip(c.s)}</span><span class="corner2">${pip(c.s)}</span><span class="centre">${centre}</span>`;
      table.append(el);
      return el;
    });
  }

  function slotsFor() {
    const out = {};
    for (const row of L.top || []) Object.assign(out, row);
    Object.assign(out, L.bottom || {});
    return out;
  }

  function measure() {
    const full = root.classList.contains('is-full');
    const width = table.clientWidth;
    const gap = Math.max(3, Math.min(14, Math.round(width * 0.011)));
    const pad = Math.max(6, gap);
    let cw = Math.floor((width - pad * 2 - gap * (L.cols - 1)) / L.cols);
    cw = Math.min(cw, full ? 132 : L.cols >= 10 ? 88 : 104);
    if (full) cw = Math.min(cw, Math.floor((table.clientHeight - pad * 2) / (L.tall * 1.42)));
    // Pyramid and peak layouts should fit on screen without scrolling.
    else if (L.step) cw = Math.min(cw, Math.floor((window.innerHeight * 0.8) / (L.tall * 1.42)));
    cw = Math.max(cw, 26);
    const ch = Math.round(cw * 1.42);
    const narrow = cw < 58;
    const font = Math.round(cw * (narrow ? 0.42 : 0.3));
    const left = Math.round((width - (L.cols * cw + (L.cols - 1) * gap)) / 2);
    return { full, width, gap, pad, cw, ch, narrow, font, left };
  }

  // Work out where every pile and card sits.
  function layout() {
    const m = measure();
    const { gap, pad, cw, ch, font, left } = m;
    const x = (col) => Math.round(left + col * (cw + gap));
    const P = game.piles;
    const where = new Map();
    const pos = {};
    let height = pad;
    const place = (card, px, py, z, pile, idx) => {
      where.set(card.id, { x: px, y: Math.round(py), z, pile, idx });
      height = Math.max(height, py + ch);
    };
    const rows = L.top || [];
    rows.forEach((row, ri) => {
      for (const [name, col] of Object.entries(row)) pos[name] = { x: x(col), y: pad + ri * (ch + gap) };
    });
    const peaks = game.v.type === 'tripeaks' || game.v.type === 'pyramid';
    const tableauTop = pad + (rows.length ? rows.length * (ch + gap) + gap : 0);
    const up = Math.max(Math.round(ch * 0.27), Math.round(font * 1.3));
    const down = Math.max(4, Math.round(ch * 0.12));
    let bottomTop = 0;

    if (peaks) {
      const geo = GEOMETRY[game.v.type];
      geo.forEach((g, i) => {
        pos['p' + i] = { x: x(g.x), y: pad + Math.round(g.y * ch * L.step) };
        const card = P['p' + i][0];
        if (card) place(card, pos['p' + i].x, pos['p' + i].y, 100 + g.y * 30 + i, 'p' + i, 0);
      });
      bottomTop = pad + Math.round(Math.max(...geo.map((g) => g.y)) * ch * L.step) + ch + gap * 2;
    } else {
      const limit = m.full
        ? table.clientHeight - tableauTop - pad
        : Math.max(Math.round(ch * 4.4), Math.round(window.innerHeight * 0.86) - tableauTop);
      for (let i = 0; i < game.v.tableau; i++) {
        const name = 't' + i;
        pos[name] = { x: x(i), y: tableauTop };
        const pile = P[name];
        const steps = pile.map((c, k) => (k ? (pile[k - 1].up ? up : down) : 0));
        const total = steps.reduce((a, b) => a + b, 0);
        const squeeze = total + ch > limit ? Math.max(0.3, (limit - ch) / total) : 1;
        let py = tableauTop;
        pile.forEach((c, k) => {
          py += steps[k] * squeeze;
          place(c, pos[name].x, py, 10 + k, name, k);
        });
      }
      if (L.bottom) bottomTop = tableauTop + up * 4 + ch + gap * 3;
    }

    if (L.bottom) {
      for (const [name, col] of Object.entries(L.bottom)) pos[name] = { x: x(col), y: bottomTop };
    }
    if (pos.s) {
      P.s.forEach((c, i) => {
        const shift = game.v.stock === 'spider' ? Math.floor(i / 10) * Math.min(cw * 0.1, 8) : Math.min(Math.floor(i / 9), 4) * 1.5;
        place(c, Math.round(pos.s.x + shift), pos.s.y, 10 + i, 's', i);
      });
    }
    if (pos.w) {
      const n = P.w.length;
      P.w.forEach((c, i) => {
        const fan = game.v.draw === 3 ? Math.max(0, i - Math.max(0, n - 3)) * Math.round(cw * 0.3) : 0;
        place(c, pos.w.x + fan, pos.w.y, 10 + i, 'w', i);
      });
    }
    for (const [name, pile] of Object.entries(P)) {
      if ((name[0] === 'f' || name[0] === 'c') && pos[name]) pile.forEach((c, i) => place(c, pos[name].x, pos[name].y, 10 + i, name, i));
    }
    for (const p of Object.values(pos)) height = Math.max(height, p.y + ch);
    return { m, pos, where, height: Math.round(height + pad) };
  }

  function render({ deal = false, instant = false } = {}) {
    const { m, pos, where, height } = layout();
    size = { cw: m.cw, ch: m.ch };
    slots = pos;
    table.style.height = m.full ? '' : Math.max(height, Math.round(m.ch * (L.step || L.bottom ? 3.2 : 3.9))) + 'px';
    table.style.setProperty('--cw', m.cw + 'px');
    table.style.setProperty('--ch', m.ch + 'px');
    table.style.setProperty('--font', m.font + 'px');
    table.classList.toggle('narrow', m.narrow);
    for (const [name, el] of Object.entries(slotEls)) {
      if (pos[name]) el.style.transform = `translate(${pos[name].x}px, ${pos[name].y}px)`;
    }
    const movable = new Set(game.moveList().flatMap((mv) => (mv.type === 'remove' ? [game.top(mv.a).id, ...(mv.b ? [game.top(mv.b).id] : [])] : [game.piles[mv.from][mv.idx].id])));
    const stockSlot = pos.s;
    const animate = !instant && !reduceMotion.matches;
    els.forEach((el, cardId) => {
      const card = game.cards[cardId];
      const now = where.get(cardId);
      if (!now) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      const before = at.get(cardId);
      el.classList.toggle('down', !card.up);
      el.classList.toggle('selected', !!selected && selected.id === cardId);
      if (deal && animate && stockSlot !== undefined && now.pile !== 's') {
        el.style.transition = 'none';
        el.style.transform = `translate(${stockSlot.x}px, ${stockSlot.y}px)`;
      } else if (deal && animate) {
        el.style.transition = 'none';
        el.style.transform = `translate(${Math.round(m.width / 2 - m.cw / 2)}px, ${-m.ch}px)`;
      }
      if (deal && animate) {
        void el.offsetWidth; // apply the starting position before animating
        el.style.transition = '';
        el.style.transitionDelay = (cardId % 52) * 9 + 'ms';
      } else {
        el.style.transition = animate ? '' : 'none';
        el.style.transitionDelay = '';
      }
      const moved = before && (before.pile !== now.pile || before.x !== now.x || before.y !== now.y);
      el.style.zIndex = moved && animate ? 3000 + now.z : now.z;
      if (moved && animate) setTimeout(() => { const cur = at.get(cardId); if (cur) el.style.zIndex = cur.z; }, 220);
      el.style.transform = `translate(${now.x}px, ${now.y}px)`;
      const active = card.up && (movable.has(cardId) || (now.pile === 's' && now.idx === game.piles.s.length - 1));
      if (active) {
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
      } else {
        el.removeAttribute('tabindex');
        el.setAttribute('role', 'img');
      }
      el.setAttribute('aria-label', card.up ? cardName(card) : 'face-down card');
    });
    at = where;
    if (slotEls.s) slotEls.s.classList.toggle('recycle', game.stockState() === 'recycle');
  }

  function say(text) {
    message.textContent = text;
  }

  function startTimer() {
    if (ticking || game.isWon()) return;
    ticking = setInterval(() => {
      if (document.hidden) return;
      seconds++;
      stat('time').textContent = clock(seconds);
    }, 1000);
  }

  function stopTimer() {
    clearInterval(ticking);
    ticking = null;
  }

  function stats() {
    return store.get(statsKey) || { played: 0, won: 0, best: 0 };
  }

  function update() {
    stat('time').textContent = clock(seconds);
    stat('moves').textContent = game.moves;
    stat('deal').textContent = game.seed;
    if (stat('score')) stat('score').textContent = game.score;
    undoButton.disabled = !game.history.length;
    finishButton.hidden = !!finishing || !game.canFinish();
    const s = stats();
    if (record) record.textContent = s.played ? `On this device: ${s.won} won out of ${s.played} played${s.best ? `, best time ${clock(s.best)}` : ''}.` : '';
  }

  function save() {
    if (game.isWon()) return store.drop(saveKey);
    store.set(saveKey, { seed: game.seed, now: game.snapshot(), history: game.history.slice(-80), moves: game.moves, seconds, h: parseInt(table.style.height, 10) || 0, w: table.clientWidth });
  }

  function afterMove() {
    if (!counted) {
      counted = true;
      const s = stats();
      s.played++;
      store.set(statsKey, s);
    }
    selected = null;
    startTimer();
    render();
    update();
    save();
    if (game.isWon()) return win();
    if (!finishing && !game.hint()) say(game.v.type === 'stack' ? 'No useful moves left. Undo a few moves or start a new game.' : 'No moves left. Undo or start a new game.');
    else say('');
  }

  function win() {
    stopTimer();
    clearInterval(finishing);
    finishing = null;
    const s = stats();
    s.won++;
    if (!s.best || seconds < s.best) s.best = seconds;
    store.set(statsKey, s);
    store.drop(saveKey);
    update();
    say('You won!');
    const panel = document.createElement('div');
    panel.className = 'win';
    panel.innerHTML = `<div class="win-card"><p class="win-title">You won!</p><p>${clock(seconds)} and ${game.moves} moves on deal ${game.seed}.</p><p><button type="button" class="btn btn-primary" data-act="new">New game</button> <button type="button" class="btn" data-act="restart">Play it again</button></p></div>`;
    setTimeout(() => {
      table.append(panel);
      panel.querySelector('button').focus({ preventScroll: true });
    }, 450);
  }

  function shake(cardId) {
    const el = els[cardId];
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
  }

  function drawStock() {
    if (finishing) return;
    const state = game.stockState();
    if (state === 'blocked') return say('Put a card in every empty column before you deal.');
    if (game.stock()) afterMove();
    else say('The stock is empty.');
  }

  function tap(pile, idx) {
    const card = game.piles[pile][idx];
    if (game.v.type === 'pyramid') {
      if (card.r === 13) {
        if (game.remove(pile)) afterMove();
        return;
      }
      if (selected && selected.pile !== pile) {
        if (game.remove(selected.pile, pile)) return afterMove();
      }
      if (selected && selected.id === card.id) selected = null;
      else {
        selected = { id: card.id, pile };
        say(`${cardShort(card)} selected. Pick a card that makes 13 with it.`);
      }
      return render();
    }
    const best = game.bestMove(pile, idx);
    if (best && game.move(best.from, best.idx, best.to)) return afterMove();
    shake(card.id);
  }

  function dropTargets() {
    if (game.v.type === 'golf' || game.v.type === 'tripeaks') return ['w'];
    if (game.v.type === 'pyramid') return [...range(28).map((i) => 'p' + i), 'w'].filter((n) => game.playable(n));
    return game.targets();
  }

  function pileRect(name) {
    const base = slots[name];
    if (!base) return null;
    const pile = game.piles[name];
    const last = pile.length ? at.get(pile[pile.length - 1].id) : null;
    const lx = last ? last.x : base.x;
    const ly = last ? last.y : base.y;
    const top = name[0] === 't' ? base.y : ly;
    return { x: lx, y: top, w: size.cw, h: ly - top + size.ch };
  }

  function dropAt(px, py) {
    let best = null;
    for (const to of dropTargets()) {
      if (to === drag.pile) continue;
      const r = pileRect(to);
      if (!r) continue;
      const w = Math.min(px + size.cw, r.x + r.w) - Math.max(px, r.x);
      const h = Math.min(py + size.ch, r.y + r.h) - Math.max(py, r.y);
      if (w <= 0 || h <= 0) continue;
      const legal = game.v.type === 'pyramid'
        ? game.top(drag.pile).r + game.top(to).r === 13
        : game.canDrop(drag.pile, drag.idx, to);
      if (legal && (!best || w * h > best.area)) best = { to, area: w * h };
    }
    return best && best.to;
  }

  function onDown(e) {
    if (finishing || (e.button !== undefined && e.button !== 0)) return;
    if (e.target.closest('.win')) return;
    const el = e.target.closest('.card');
    const slot = e.target.closest('.slot');
    if (slot && slot.dataset.pile === 's') return drawStock();
    if (!el) return;
    const cardId = +el.dataset.id;
    const here = at.get(cardId);
    if (!here) return;
    if (here.pile === 's') return drawStock();
    if (!game.canPick(here.pile, here.idx)) {
      if (game.cards[cardId].up) shake(cardId);
      return;
    }
    e.preventDefault();
    const ids = /^p\d/.test(here.pile) ? [cardId] : game.piles[here.pile].slice(here.idx).map((c) => c.id);
    drag = { pile: here.pile, idx: here.idx, ids, x: e.clientX, y: e.clientY, moved: false, pointer: e.pointerId };
    table.setPointerCapture(e.pointerId);
  }

  function onMove(e) {
    if (!drag || e.pointerId !== drag.pointer) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    drag.ids.forEach((cardId, k) => {
      const base = at.get(cardId);
      const el = els[cardId];
      el.classList.add('dragging');
      el.style.zIndex = 5000 + k;
      el.style.transform = `translate(${base.x + dx}px, ${base.y + dy}px)`;
    });
  }

  function onUp(e) {
    if (!drag || e.pointerId !== drag.pointer) return;
    const d = drag;
    drag.ids.forEach((cardId) => els[cardId].classList.remove('dragging'));
    if (!d.moved) {
      drag = null;
      if (e.type !== 'pointercancel') tap(d.pile, d.idx);
      return;
    }
    const base = at.get(d.ids[0]);
    const to = e.type === 'pointercancel' ? null : dropAt(base.x + e.clientX - d.x, base.y + e.clientY - d.y);
    drag = null;
    if (to) {
      // Cards glide from where they were dropped.
      d.ids.forEach((cardId) => { const b = at.get(cardId); at.set(cardId, { ...b, x: b.x + e.clientX - d.x, y: b.y + e.clientY - d.y }); });
      const done = game.v.type === 'pyramid' ? game.remove(d.pile, to) : game.move(d.pile, d.idx, to);
      if (done) return afterMove();
    }
    d.ids.forEach((cardId) => { const b = at.get(cardId); at.set(cardId, { ...b, x: -1 }); });
    render();
  }

  function hint() {
    const h = game.hint();
    root.querySelectorAll('.hinted').forEach((el) => el.classList.remove('hinted'));
    if (!h) return say('No useful moves left. Undo or start a new game.');
    const marks = [];
    if (h.type === 'stock') {
      say(game.stockState() === 'recycle' ? 'Turn the waste pile back over.' : 'Deal from the stock.');
      marks.push(game.piles.s.length ? els[game.top('s').id] : slotEls.s);
    } else if (h.type === 'remove') {
      const a = game.top(h.a);
      const b = h.b && game.top(h.b);
      say(b ? `Remove ${cardShort(a)} with ${cardShort(b)}.` : `Remove the king ${cardShort(a)}.`);
      marks.push(els[a.id], b && els[b.id]);
    } else {
      const card = game.piles[h.from][h.idx];
      const target = game.top(h.to);
      const places = { f: 'a foundation', c: 'a free cell', t: 'the empty column', w: 'the waste pile' };
      say(`Move ${cardShort(card)} ${target ? 'onto ' + cardShort(target) : 'to ' + places[h.to[0]]}.`);
      marks.push(...game.piles[h.from].slice(h.idx).map((c) => els[c.id]), target ? els[target.id] : slotEls[h.to]);
    }
    marks.filter(Boolean).forEach((el) => {
      void el.offsetWidth;
      el.classList.add('hinted');
      setTimeout(() => el.classList.remove('hinted'), 1900);
    });
  }

  function finish() {
    if (finishing) return;
    finishButton.hidden = true;
    finishing = setInterval(() => {
      if (!game.autoStep() && !game.stock()) {
        clearInterval(finishing);
        finishing = null;
        update();
        return;
      }
      afterMove();
    }, reduceMotion.matches ? 10 : 90);
  }

  function fullScreen(on) {
    root.classList.toggle('is-full', on);
    document.documentElement.classList.toggle('no-scroll', on);
    const button = root.querySelector('[data-act="full"]');
    button.title = on ? 'Exit full screen' : 'Full screen';
    button.querySelector('.full-label').textContent = button.title;
    if (on && root.requestFullscreen) root.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    requestAnimationFrame(() => render({ instant: true }));
  }

  const actions = {
    new: () => { dealForm.hidden = true; store.drop(saveKey); history.replaceState(null, '', location.pathname); start(randomSeed()); },
    restart: () => { store.drop(saveKey); start(game.seed); },
    undo: () => {
      if (finishing || !game.undo()) return;
      table.querySelector('.win')?.remove();
      selected = null;
      say('');
      render();
      update();
      save();
    },
    hint,
    finish,
    full: () => fullScreen(!root.classList.contains('is-full')),
    number: () => {
      dealForm.hidden = !dealForm.hidden;
      if (!dealForm.hidden) dealForm.querySelector('input').focus();
    },
  };

  root.addEventListener('click', (e) => {
    const button = e.target.closest('[data-act]');
    if (button && actions[button.dataset.act]) actions[button.dataset.act]();
  });
  dealForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = Math.floor(+dealForm.querySelector('input').value);
    if (!(n >= 1 && n <= 1000000)) return;
    dealForm.hidden = true;
    store.drop(saveKey);
    history.replaceState(null, '', location.pathname + '?game=' + n);
    start(n);
  });
  table.addEventListener('pointerdown', onDown);
  table.addEventListener('pointermove', onMove);
  table.addEventListener('pointerup', onUp);
  table.addEventListener('pointercancel', onUp);
  table.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest('.card');
    const slot = e.target.closest('.slot');
    if (!el && !slot) return;
    e.preventDefault();
    e.stopPropagation();
    if (slot) return drawStock();
    const here = at.get(+el.dataset.id);
    if (here.pile === 's') return drawStock();
    tap(here.pile, here.idx);
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    const key = e.key.toLowerCase();
    if (key === 'z' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); return actions.undo(); }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (key === 'u') actions.undo();
    else if (key === 'h') hint();
    else if (key === 'd' && slots.s) drawStock();
    else if (key === 'escape' && root.classList.contains('is-full')) fullScreen(false);
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && root.classList.contains('is-full')) fullScreen(false);
    else requestAnimationFrame(() => render({ instant: true }));
  });
  let lastWidth = 0;
  new ResizeObserver(() => {
    if (table.clientWidth === lastWidth && !root.classList.contains('is-full')) return;
    lastWidth = table.clientWidth;
    if (game) render({ instant: true });
  }).observe(table);

  const wanted = Math.floor(+new URLSearchParams(location.search).get('game'));
  const saved = store.get(saveKey);
  const usable = saved && saved.now && (!wanted || wanted === saved.seed);
  lastWidth = table.clientWidth;
  try {
    if (usable) start(saved.seed, saved);
    else start(wanted >= 1 && wanted <= 1000000 ? wanted : randomSeed());
  } catch {
    store.drop(saveKey);
    start(randomSeed());
  }
  if (usable) say('Picked up where you left off.');
}

document.querySelectorAll('.game[data-game]').forEach(mountSolitaire);
