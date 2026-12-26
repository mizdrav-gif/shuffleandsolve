// Word search generator, shared by the browser, the build script and the printable PDFs.

export const LEVELS = {
  easy: [[0, 1], [1, 0]],
  medium: [[0, 1], [1, 0], [1, 1], [-1, 1]],
  hard: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]],
};

export const LEVEL_NOTES = {
  easy: 'Words read across or down.',
  medium: 'Words read across, down, or diagonally, always left to right.',
  hard: 'Words run in all eight directions, including backwards.',
};

export const clean = (word) => word.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();

const rot13 = (s) => s.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 52) % 26) + 65));
// Words that random filler letters must never spell, stored rot13.
const BLOCKED = 'FUVG SHPX PHAG PBPX QVPX CVFF FYHG JUBER GJNG NFF GVG PHZ SNT AVT XXX ENCR FRK NANY NAHF NEFR CBEA CBBC QVXR ONFGNEQ OVGPU ANMV'.split(' ').map(rot13);
const ENGLISH = 'EEEEEEEEEEEETTTTTTTTTAAAAAAAAOOOOOOOOIIIIIIINNNNNNNSSSSSSHHHHHHRRRRRRDDDDLLLLCCCUUUMMMWWFFGGYYPPBBVKJXQZ';
const EIGHT = LEVELS.hard;

export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sample(list, n, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

export function fitSize(words, level, min = 8, max = 22) {
  const letters = words.map(clean);
  const longest = Math.max(...letters.map((w) => w.length));
  const total = letters.reduce((n, w) => n + w.length, 0);
  const roomy = level === 'hard' ? 1.6 : level === 'easy' ? 2.1 : 1.85;
  return Math.min(max, Math.max(min, longest, Math.ceil(Math.sqrt(total * roomy))));
}

const pick = (list, rand) => list[Math.floor(rand() * list.length)];

function place(list, size, dirs, rand) {
  const grid = Array.from({ length: size }, () => Array(size).fill(''));
  const placed = [];
  const skipped = [];
  for (const word of list) {
    const letters = word.letters;
    const options = [];
    for (const [dr, dc] of dirs) {
      const here = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const er = r + dr * (letters.length - 1);
          const ec = c + dc * (letters.length - 1);
          if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
          let shared = 0;
          let fits = true;
          for (let i = 0; i < letters.length; i++) {
            const cell = grid[r + dr * i][c + dc * i];
            if (!cell) continue;
            if (cell !== letters[i]) { fits = false; break; }
            shared++;
          }
          if (fits && shared < letters.length) here.push({ r, c, dr, dc, shared });
        }
      }
      if (here.length) options.push(here);
    }
    if (!options.length) { skipped.push(word.text); continue; }
    // Choose a direction first so every direction gets used, then favour crossings.
    let candidates = pick(options, rand);
    const crossing = candidates.filter((o) => o.shared > 0);
    if (crossing.length && rand() < 0.6) candidates = crossing;
    const at = pick(candidates, rand);
    for (let i = 0; i < letters.length; i++) grid[at.r + at.dr * i][at.c + at.dc * i] = letters[i];
    placed.push({ text: word.text, letters, r: at.r, c: at.c, dr: at.dr, dc: at.dc });
  }
  return { grid, placed, skipped };
}

// Every straight-line position where `letters` can be read.
export function occurrences(grid, letters) {
  const size = grid.length;
  const found = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] !== letters[0]) continue;
      for (const [dr, dc] of EIGHT) {
        const er = r + dr * (letters.length - 1);
        const ec = c + dc * (letters.length - 1);
        if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
        let i = 1;
        while (i < letters.length && grid[r + dr * i][c + dc * i] === letters[i]) i++;
        if (i === letters.length) found.push({ r, c, dr, dc });
      }
    }
  }
  return found;
}

// Fills the empty cells. Returns false if an unwanted word is spelled by placed letters alone.
function fill(puzzle, rand) {
  const { grid, placed } = puzzle;
  const size = grid.length;
  const own = placed.map((p) => p.letters).join('');
  const letter = () => (rand() < 0.45 && own ? own[Math.floor(rand() * own.length)] : ENGLISH[Math.floor(rand() * ENGLISH.length)]);
  const free = grid.map((row) => row.map((cell) => !cell));
  const redo = (r, c) => { grid[r][c] = letter(); };
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (free[r][c]) redo(r, c);

  const lines = placed.map((p) => new Set([...p.letters].map((_, i) => `${p.r + p.dr * i},${p.c + p.dc * i}`)));
  const targets = [...BLOCKED, ...placed.map((p) => p.letters)];

  for (let pass = 0; pass < 120; pass++) {
    const bad = [];
    let found = 0;
    for (const letters of targets) {
      for (const h of occurrences(grid, letters)) {
        const cells = [...letters].map((_, i) => [h.r + h.dr * i, h.c + h.dc * i]);
        // Reading a listed word, or part of one, is expected.
        if (lines.some((line) => cells.every(([r, c]) => line.has(`${r},${c}`)))) continue;
        found++;
        bad.push(...cells.filter(([r, c]) => free[r][c]));
      }
    }
    if (!found) return true;
    if (!bad.length) return false;
    bad.forEach(([r, c]) => redo(r, c));
  }
  return false;
}

export function generate({ words, size, level = 'medium', rand = Math.random }) {
  const dirs = LEVELS[level] || LEVELS.medium;
  const list = words
    .map((text) => ({ text, letters: clean(text) }))
    .filter((w) => w.letters.length > 1)
    .sort((a, b) => b.letters.length - a.letters.length);
  let side = size || fitSize(words, level);
  side = Math.max(side, Math.min(24, Math.max(...list.map((w) => w.letters.length))));
  let best = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const result = place(list, side + Math.floor(attempt / 12), dirs, rand);
    result.ok = fill(result, rand);
    const better = !best || result.skipped.length < best.skipped.length || (result.ok && !best.ok && result.skipped.length === best.skipped.length);
    if (better) best = result;
    if (best.ok && !best.skipped.length) break;
  }
  return { ...best, size: best.grid.length, level };
}
