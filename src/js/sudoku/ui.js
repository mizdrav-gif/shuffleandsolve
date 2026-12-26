// Playable sudoku and the printable sheet maker.
import { solve, transform, SHAPES } from './generator.js';
import { printArea } from '../print.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' };

const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ } },
  drop(key) { try { localStorage.removeItem(key); } catch { /* private mode */ } },
};

let bankPromise;
const loadBank = (url) => (bankPromise ||= fetch(url).then((r) => {
  if (!r.ok) throw new Error('bank ' + r.status);
  return r.json();
}));

const fromString = (s) => Array.from(s, Number);

export async function draw(url, n, level, count) {
  const bank = await loadBank(url);
  const list = bank[n][level];
  const picks = [];
  const used = new Set();
  while (picks.length < count) {
    const i = Math.floor(Math.random() * list.length);
    if (used.has(i) && used.size < list.length) continue;
    used.add(i);
    picks.push(transform(fromString(list[i]), n));
  }
  return picks;
}

export function sheetGrid(values, n) {
  const { bw, bh } = SHAPES[n];
  let lines = '';
  for (let i = 0; i <= n; i++) {
    lines += `<line x1="${i}" y1="0" x2="${i}" y2="${n}" stroke-width="${i % bw ? 0.02 : 0.08}"/>`;
    lines += `<line x1="0" y1="${i}" x2="${n}" y2="${i}" stroke-width="${i % bh ? 0.02 : 0.08}"/>`;
  }
  const digits = values.map((v, i) => (v ? `<text x="${(i % n) + 0.5}" y="${Math.floor(i / n) + 0.72}">${v}</text>` : '')).join('');
  return `<svg class="sheet-grid" viewBox="-0.05 -0.05 ${n + 0.1} ${n + 0.1}" xmlns="http://www.w3.org/2000/svg"><g stroke="#000" stroke-linecap="square">${lines}</g>`
    + `<g font-family="Atkinson Hyperlegible, Arial, sans-serif" font-size="0.64" font-weight="700" text-anchor="middle" fill="#000">${digits}</g></svg>`;
}

export function sheetPages(puzzles, n, level, perPage, answers) {
  const pages = [];
  const name = n === 9 ? `${NAMES[level]} sudoku` : `${n}x${n} sudoku for kids`;
  for (let i = 0; i < puzzles.length; i += perPage) {
    const grids = puzzles.slice(i, i + perPage).map((p, k) => `<figure>${sheetGrid(p, n)}<figcaption>Puzzle ${i + k + 1}</figcaption></figure>`).join('');
    pages.push(`<section class="sheet"><h1>${name}</h1><div class="sheet-set per-${perPage}">${grids}</div><p class="sheet-foot">shuffleandsolve.com</p></section>`);
  }
  if (answers) {
    for (let i = 0; i < puzzles.length; i += 12) {
      const grids = puzzles.slice(i, i + 12).map((p, k) => `<figure>${sheetGrid(solve(p, n)[0], n)}<figcaption>Puzzle ${i + k + 1}</figcaption></figure>`).join('');
      pages.push(`<section class="sheet"><h1>Answers</h1><div class="sheet-set per-12">${grids}</div><p class="sheet-foot">shuffleandsolve.com</p></section>`);
    }
  }
  return pages.join('');
}

export function mountSudoku(root) {
  const n = +root.dataset.size || 9;
  const { bw, bh } = SHAPES[n];
  const gridEl = root.querySelector('.su-grid');
  const pad = root.querySelector('.su-pad');
  const message = root.querySelector('.game-msg');
  const select = root.querySelector('[data-act="level"]');
  const timeEl = root.querySelector('[data-stat="time"]');
  const notesButton = root.querySelector('[data-act="notes"]');
  const url = root.dataset.bank;
  let level = root.dataset.level || 'easy';
  const saveKey = () => `ss-sudoku-${n}-${level}`;

  let given = [];
  let values = [];
  let notes = [];
  let solution = [];
  let history = [];
  let cells = [];
  let selected = 0;
  let noting = false;
  let seconds = 0;
  let ticking = null;
  let done = false;

  const say = (text) => { message.textContent = text; };

  function stopTimer() { clearInterval(ticking); ticking = null; }
  function startTimer() {
    if (ticking || done) return;
    ticking = setInterval(() => {
      if (document.hidden) return;
      seconds++;
      if (timeEl) timeEl.textContent = clock(seconds);
    }, 1000);
  }

  gridEl.textContent = '';
  gridEl.style.setProperty('--n', n);
  cells = Array.from({ length: n * n }, (_, i) => {
    const r = Math.floor(i / n);
    const c = i % n;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'su-cell';
    if (c % bw === 0 && c) el.classList.add('box-left');
    if (r % bh === 0 && r) el.classList.add('box-top');
    el.dataset.i = i;
    el.tabIndex = -1;
    gridEl.append(el);
    return el;
  });

  pad.querySelector('.su-digits').innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" data-digit="${i + 1}">${i + 1}</button>`).join('');

  function render() {
    const sel = values[selected];
    const sr = Math.floor(selected / n);
    const sc = selected % n;
    cells.forEach((el, i) => {
      const r = Math.floor(i / n);
      const c = i % n;
      const v = values[i];
      const sameBox = Math.floor(r / bh) === Math.floor(sr / bh) && Math.floor(c / bw) === Math.floor(sc / bw);
      const clash = v && cells.some((_, j) => j !== i && values[j] === v && (Math.floor(j / n) === r || j % n === c || (Math.floor(Math.floor(j / n) / bh) === Math.floor(r / bh) && Math.floor((j % n) / bw) === Math.floor(c / bw))));
      el.classList.toggle('given', !!given[i]);
      el.classList.toggle('selected', i === selected);
      el.classList.toggle('peer', i !== selected && (r === sr || c === sc || sameBox));
      el.classList.toggle('same', !!v && v === sel && i !== selected);
      el.classList.toggle('clash', !!clash && !given[i]);
      el.classList.remove('wrong');
      el.tabIndex = i === selected ? 0 : -1;
      if (v) el.textContent = v;
      else if (notes[i] && notes[i].size) el.innerHTML = `<span class="notes n${n}">${Array.from({ length: n }, (_, k) => `<i>${notes[i].has(k + 1) ? k + 1 : ''}</i>`).join('')}</span>`;
      else el.textContent = '';
      el.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}, ${v ? v : 'empty'}${given[i] ? ', given' : ''}`);
    });
    pad.querySelectorAll('[data-digit]').forEach((b) => {
      const d = +b.dataset.digit;
      b.classList.toggle('spent', values.filter((v) => v === d).length >= n);
    });
  }

  function save() {
    if (done) return store.drop(saveKey());
    store.set(saveKey(), { given: given.join(''), values: values.join(''), notes: notes.map((s) => [...s]), seconds });
  }

  function setup(puzzle, saved) {
    stopTimer();
    done = false;
    root.classList.remove('solved');
    given = puzzle.slice();
    values = saved ? fromString(saved.values) : puzzle.slice();
    notes = saved ? saved.notes.map((a) => new Set(a)) : puzzle.map(() => new Set());
    seconds = saved ? saved.seconds : 0;
    solution = solve(puzzle, n)[0];
    history = [];
    selected = Math.max(0, values.findIndex((v) => !v));
    if (timeEl) timeEl.textContent = clock(seconds);
    render();
  }

  async function fresh(ignoreSaved) {
    say('');
    const saved = !ignoreSaved && store.get(saveKey());
    if (saved) {
      try {
        setup(fromString(saved.given), saved);
        say('Picked up where you left off.');
        return;
      } catch { store.drop(saveKey()); }
    }
    try {
      const [puzzle] = await draw(url, n, level, 1);
      setup(puzzle);
    } catch {
      say('The puzzle list did not load. Check your connection and press New puzzle.');
      bankPromise = undefined;
    }
  }

  function remember() {
    history.push({ values: values.slice(), notes: notes.map((s) => new Set(s)) });
    if (history.length > 400) history.shift();
  }

  function enter(d) {
    if (done || given[selected] || !values.length) return;
    startTimer();
    remember();
    if (noting && d) {
      values[selected] = 0;
      if (!notes[selected].delete(d)) notes[selected].add(d);
    } else {
      values[selected] = values[selected] === d ? 0 : d;
      notes[selected].clear();
      // Clear that digit from the notes it can no longer fill.
      if (values[selected]) {
        const r = Math.floor(selected / n);
        const c = selected % n;
        notes.forEach((set, j) => {
          const jr = Math.floor(j / n);
          const jc = j % n;
          if (jr === r || jc === c || (Math.floor(jr / bh) === Math.floor(r / bh) && Math.floor(jc / bw) === Math.floor(c / bw))) set.delete(d);
        });
      }
    }
    say('');
    render();
    check(false);
    save();
  }

  function check(explicit) {
    if (values.every((v, i) => v === solution[i])) {
      done = true;
      stopTimer();
      root.classList.add('solved');
      save();
      say(`Solved in ${clock(seconds)}. Nice work.`);
      return;
    }
    if (!explicit) {
      if (values.every(Boolean)) say('Every cell is filled, but something is off. Press Check to see where.');
      return;
    }
    let wrong = 0;
    values.forEach((v, i) => {
      if (v && v !== solution[i]) { cells[i].classList.add('wrong'); wrong++; }
    });
    say(wrong ? `${wrong} ${wrong === 1 ? 'number is' : 'numbers are'} wrong, marked in red.` : 'No mistakes so far.');
  }

  const actions = {
    new: () => { store.drop(saveKey()); fresh(true); },
    check: () => check(true),
    notes: () => {
      noting = !noting;
      notesButton.setAttribute('aria-pressed', noting);
    },
    erase: () => {
      if (done || given[selected]) return;
      remember();
      values[selected] = 0;
      notes[selected].clear();
      render();
      save();
    },
    undo: () => {
      const last = history.pop();
      if (!last || done) return;
      values = last.values;
      notes = last.notes;
      say('');
      render();
      save();
    },
    hint: () => {
      if (done || !values.length) return;
      let i = !given[selected] && values[selected] !== solution[selected] ? selected : values.findIndex((v, k) => v !== solution[k]);
      if (i < 0) return;
      startTimer();
      remember();
      selected = i;
      values[i] = solution[i];
      notes[i].clear();
      render();
      say(`Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1} is ${solution[i]}.`);
      check(false);
      save();
    },
    print: () => {
      if (values.length) printArea(sheetPages([given], n, level, 1, true));
    },
  };

  root.addEventListener('click', (e) => {
    const cell = e.target.closest('.su-cell');
    if (cell) {
      selected = +cell.dataset.i;
      render();
      return;
    }
    const digit = e.target.closest('[data-digit]');
    if (digit) return enter(+digit.dataset.digit);
    const button = e.target.closest('[data-act]');
    if (button && actions[button.dataset.act]) actions[button.dataset.act]();
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    const d = +e.key;
    const move = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (move) {
      if (!gridEl.contains(document.activeElement)) return;
      e.preventDefault();
      const next = selected + move;
      if (next >= 0 && next < n * n && (Math.abs(move) === n || Math.floor(next / n) === Math.floor(selected / n))) {
        selected = next;
        render();
        cells[selected].focus();
      }
    } else if (d >= 1 && d <= n) enter(d);
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') actions.erase();
    else if (e.key.toLowerCase() === 'n') actions.notes();
  });

  if (select) {
    select.value = level;
    select.addEventListener('change', () => { level = select.value; fresh(false); });
  }
  fresh(false);
}

// "Print your own" sheet maker on the printable pages.
export function mountPrinter(root) {
  const url = root.dataset.bank;
  const form = root.querySelector('form');
  const message = root.querySelector('.game-msg');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const n = +data.get('size') || 9;
    let level = data.get('level') || 'easy';
    if (n !== 9 && level !== 'easy' && level !== 'medium') level = 'medium';
    const perPage = +data.get('per') || 4;
    const pages = +data.get('pages') || 1;
    message.textContent = '';
    try {
      const puzzles = await draw(url, n, level, perPage * pages);
      printArea(sheetPages(puzzles, n, level, perPage, data.get('answers') === 'on'));
    } catch {
      message.textContent = 'The puzzle list did not load. Check your connection and try again.';
      bankPromise = undefined;
    }
  });
}

document.querySelectorAll('.su[data-game="sudoku"]').forEach(mountSudoku);
document.querySelectorAll('.su-printer').forEach(mountPrinter);
