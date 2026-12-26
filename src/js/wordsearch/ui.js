// Playable and printable word search.
import { generate, sample, LEVEL_NOTES } from './generator.js';
import { puzzleSvg, printArea } from '../print.js';

const COLORS = ['#F4B400', '#2BB3A3', '#F0719B', '#6AAEF0', '#93C556', '#FF8F5E', '#B589D6'];
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createWordSearch(root, config) {
  const gridEl = root.querySelector('.ws-grid');
  const listEl = root.querySelector('.ws-list');
  const message = root.querySelector('.game-msg');
  const levelSelect = root.querySelector('[data-act="level"]');
  const timeEl = root.querySelector('[data-stat="time"]');
  const foundEl = root.querySelector('[data-stat="found"]');
  const svgNS = 'http://www.w3.org/2000/svg';

  let puzzle;
  let cells = [];
  let marks;
  let found = new Set();
  let anchor = null;
  let drag = null;
  let cursor = { r: 0, c: 0 };
  let seconds = 0;
  let ticking = null;
  let level = config.level || 'medium';

  const say = (text) => { message.textContent = text; };

  function stopTimer() {
    clearInterval(ticking);
    ticking = null;
  }

  function startTimer() {
    if (ticking) return;
    ticking = setInterval(() => {
      if (document.hidden) return;
      seconds++;
      if (timeEl) timeEl.textContent = clock(seconds);
    }, 1000);
  }

  function newPuzzle() {
    stopTimer();
    seconds = 0;
    found = new Set();
    anchor = null;
    drag = null;
    cursor = { r: 0, c: 0 };
    const words = config.count && config.words.length > config.count ? sample(config.words, config.count, Math.random) : config.words;
    // Harder levels get a slightly bigger grid so the longest words still cross.
    const size = config.size ? config.size + (level === 'hard' && !config.exact ? 2 : 0) : 0;
    puzzle = generate({ words, size, level });
    build();
    if (timeEl) timeEl.textContent = '0:00';
    say(puzzle.skipped.length ? `These words did not fit: ${puzzle.skipped.join(', ')}.` : '');
  }

  function build() {
    const n = puzzle.size;
    gridEl.textContent = '';
    gridEl.style.setProperty('--n', n);
    gridEl.setAttribute('aria-label', `Word search grid, ${n} by ${n} letters`);
    cells = puzzle.grid.map((row, r) => row.map((letter, c) => {
      const el = document.createElement('span');
      el.className = 'ws-cell';
      el.textContent = letter;
      el.dataset.r = r;
      el.dataset.c = c;
      gridEl.append(el);
      return el;
    }));
    marks = document.createElementNS(svgNS, 'svg');
    marks.setAttribute('class', 'ws-marks');
    marks.setAttribute('viewBox', `0 0 ${n} ${n}`);
    marks.setAttribute('aria-hidden', 'true');
    gridEl.append(marks);
    listEl.textContent = '';
    for (const p of [...puzzle.placed].sort((a, b) => a.letters.localeCompare(b.letters))) {
      const li = document.createElement('li');
      li.dataset.word = p.letters;
      li.textContent = p.text;
      listEl.append(li);
    }
    count();
  }

  function count() {
    if (foundEl) foundEl.textContent = `${found.size}/${puzzle.placed.length}`;
  }

  function stroke(a, b, color, cls) {
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', a.c + 0.5);
    line.setAttribute('y1', a.r + 0.5);
    line.setAttribute('x2', b.c + 0.5);
    line.setAttribute('y2', b.r + 0.5);
    line.setAttribute('stroke', color);
    line.setAttribute('class', cls);
    marks.append(line);
    return line;
  }

  // Snap the pointer to one of the eight straight directions from the start cell.
  function snap(from, to) {
    const dr = to.r - from.r;
    const dc = to.c - from.c;
    if (!dr && !dc) return { ...from };
    const angle = Math.round(Math.atan2(dr, dc) / (Math.PI / 4));
    const sr = Math.round(Math.sin(angle * Math.PI / 4));
    const sc = Math.round(Math.cos(angle * Math.PI / 4));
    let len = sr && sc ? Math.max(Math.abs(dr), Math.abs(dc)) : sr ? Math.abs(dr) : Math.abs(dc);
    const n = puzzle.size;
    while (len > 0 && (from.r + sr * len < 0 || from.r + sr * len >= n || from.c + sc * len < 0 || from.c + sc * len >= n)) len--;
    return { r: from.r + sr * len, c: from.c + sc * len };
  }

  function preview(from, to) {
    marks.querySelector('.ws-live')?.remove();
    if (from && to) stroke(from, to, '#18212B', 'ws-live');
  }

  // Any straight line that spells a word still on the list counts.
  function tryWord(a, b) {
    preview();
    const len = Math.max(Math.abs(b.r - a.r), Math.abs(b.c - a.c));
    if (!len) return false;
    const dr = Math.sign(b.r - a.r);
    const dc = Math.sign(b.c - a.c);
    let text = '';
    for (let i = 0; i <= len; i++) text += puzzle.grid[a.r + dr * i][a.c + dc * i];
    const back = [...text].reverse().join('');
    const hit = puzzle.placed.find((p) => !found.has(p.letters) && (p.letters === text || p.letters === back));
    if (!hit) return false;
    stroke(a, b, COLORS[found.size % COLORS.length], 'ws-found');
    found.add(hit.letters);
    listEl.querySelector(`[data-word="${hit.letters}"]`)?.classList.add('done');
    count();
    if (found.size === puzzle.placed.length) {
      stopTimer();
      say(`You found all ${found.size} words in ${clock(seconds)}.`);
      root.classList.add('solved');
    } else say(`Found ${hit.text}.`);
    return true;
  }

  function mark(p, color) {
    const end = { r: p.r + p.dr * (p.letters.length - 1), c: p.c + p.dc * (p.letters.length - 1) };
    stroke(p, end, color, 'ws-found');
  }

  const cellAt = (e) => {
    const box = gridEl.getBoundingClientRect();
    const n = puzzle.size;
    const clamp = (v) => Math.max(0, Math.min(n - 1, v));
    return { r: clamp(Math.floor((e.clientY - box.top) / box.height * n)), c: clamp(Math.floor((e.clientX - box.left) / box.width * n)) };
  };

  function setAnchor(cell) {
    gridEl.querySelector('.ws-anchor')?.classList.remove('ws-anchor');
    anchor = cell;
    if (cell) cells[cell.r][cell.c].classList.add('ws-anchor');
  }

  gridEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    startTimer();
    drag = { from: cellAt(e), to: cellAt(e), id: e.pointerId };
    gridEl.setPointerCapture(e.pointerId);
    preview(anchor || drag.from, anchor ? snap(anchor, drag.from) : drag.from);
  });
  gridEl.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) {
      if (anchor && e.pointerType === 'mouse') preview(anchor, snap(anchor, cellAt(e)));
      return;
    }
    drag.to = cellAt(e);
    preview(drag.from, snap(drag.from, drag.to));
  });
  gridEl.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { from } = drag;
    const to = snap(from, cellAt(e));
    drag = null;
    const tap = from.r === to.r && from.c === to.c;
    if (!tap) {
      setAnchor(null);
      tryWord(from, to);
    } else if (anchor) {
      const start = anchor;
      setAnchor(null);
      if (!tryWord(start, from) && (start.r !== from.r || start.c !== from.c)) setAnchor(from);
      preview();
    } else {
      setAnchor(from);
      preview(from, from);
    }
  });
  gridEl.addEventListener('pointercancel', () => { drag = null; preview(); });

  gridEl.addEventListener('keydown', (e) => {
    const move = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    const n = puzzle.size;
    if (move) {
      e.preventDefault();
      cursor = { r: (cursor.r + move[0] + n) % n, c: (cursor.c + move[1] + n) % n };
      focusCell();
      if (anchor) preview(anchor, snap(anchor, cursor));
      say(`${puzzle.grid[cursor.r][cursor.c]}, row ${cursor.r + 1}, column ${cursor.c + 1}`);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      startTimer();
      if (!anchor) { setAnchor({ ...cursor }); say('Start marked. Move to the last letter and press Enter.'); }
      else {
        const start = anchor;
        setAnchor(null);
        if (!tryWord(start, cursor)) say('Not a word on the list.');
      }
    } else if (e.key === 'Escape') {
      setAnchor(null);
      preview();
    }
  });

  function focusCell() {
    gridEl.querySelector('.ws-cursor')?.classList.remove('ws-cursor');
    cells[cursor.r][cursor.c].classList.add('ws-cursor');
  }
  gridEl.addEventListener('focus', () => { if (gridEl.matches(':focus-visible')) focusCell(); });
  gridEl.addEventListener('blur', () => gridEl.querySelector('.ws-cursor')?.classList.remove('ws-cursor'));

  function reveal() {
    stopTimer();
    for (const p of puzzle.placed) {
      if (found.has(p.letters)) continue;
      mark(p, '#9AA6AC');
      listEl.querySelector(`[data-word="${p.letters}"]`)?.classList.add('shown');
      found.add(p.letters);
    }
    count();
    say('Answers are shown in gray.');
  }

  function print() {
    const title = config.title();
    const words = [...puzzle.placed].sort((a, b) => a.letters.localeCompare(b.letters)).map((p) => `<li>${esc(p.text)}</li>`).join('');
    printArea(
      `<section class="sheet${puzzle.placed.length > 20 ? ' sheet-long' : ''}"><h1>${esc(title)}</h1><p class="sheet-name">Name: <span></span> Date: <span></span></p>`
      + `${puzzleSvg(puzzle, false)}<p class="sheet-note">${LEVEL_NOTES[puzzle.level]}</p><ul class="sheet-words">${words}</ul>`
      + `<p class="sheet-foot">shuffleandsolve.com</p></section>`
      + `<section class="sheet"><h1>${esc(title)}: answer key</h1>${puzzleSvg(puzzle, true)}<p class="sheet-foot">shuffleandsolve.com</p></section>`,
    );
  }

  const actions = {
    new: () => { root.classList.remove('solved'); newPuzzle(); },
    reveal,
    print,
  };
  root.addEventListener('click', (e) => {
    const button = e.target.closest('[data-act]');
    if (button && actions[button.dataset.act]) actions[button.dataset.act]();
  });
  if (levelSelect) {
    levelSelect.value = level;
    levelSelect.addEventListener('change', () => { level = levelSelect.value; root.classList.remove('solved'); newPuzzle(); });
  }

  newPuzzle();
  return {
    update(next) {
      Object.assign(config, next);
      if (next.level) level = next.level;
      root.classList.remove('solved');
      newPuzzle();
    },
    print,
  };
}

document.querySelectorAll('.ws[data-game="wordsearch"]').forEach((root) => {
  const data = root.querySelector('script.ws-data');
  if (!data) return;
  const set = JSON.parse(data.textContent);
  createWordSearch(root, {
    words: set.words,
    count: set.count,
    size: set.size,
    level: set.level,
    title: () => set.title,
  });
});
