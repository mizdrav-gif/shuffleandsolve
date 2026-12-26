// Sudoku: solver, logic-based grading, generator and shuffling transforms.
// A grid is a flat array of numbers, 0 meaning empty. Sizes: 4 (2x2), 6 (3x2), 9 (3x3).

export const SHAPES = { 4: { bw: 2, bh: 2 }, 6: { bw: 3, bh: 2 }, 9: { bw: 3, bh: 3 } };

const cache = {};
export function units(n) {
  if (cache[n]) return cache[n];
  const { bw, bh } = SHAPES[n];
  const rows = [];
  const cols = [];
  const boxes = [];
  for (let i = 0; i < n; i++) {
    rows.push(Array.from({ length: n }, (_, c) => i * n + c));
    cols.push(Array.from({ length: n }, (_, r) => r * n + i));
    boxes.push([]);
  }
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) boxes[Math.floor(r / bh) * (n / bw) + Math.floor(c / bw)].push(r * n + c);
  }
  const all = [...rows, ...cols, ...boxes];
  const peers = Array.from({ length: n * n }, (_, i) => [...new Set(all.filter((u) => u.includes(i)).flat())].filter((j) => j !== i));
  return (cache[n] = { rows, cols, boxes, all, peers });
}

const bits = (m) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
const value = (m) => 31 - Math.clz32(m) + 1;

export function candidates(grid, n) {
  const { peers } = units(n);
  const full = (1 << n) - 1;
  return grid.map((v, i) => {
    if (v) return 0;
    let mask = full;
    for (const j of peers[i]) if (grid[j]) mask &= ~(1 << (grid[j] - 1));
    return mask;
  });
}

// Backtracking search; returns up to `limit` solutions.
export function solve(grid, n, limit = 1, rand = null) {
  const out = [];
  const g = grid.slice();
  const { peers } = units(n);
  const c = candidates(g, n);
  const step = () => {
    let best = -1;
    let bestCount = 99;
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue;
      const k = bits(c[i]);
      if (k < bestCount) { best = i; bestCount = k; if (k < 2) break; }
    }
    if (best < 0) { out.push(g.slice()); return out.length >= limit; }
    if (!bestCount) return false;
    const options = [];
    for (let m = c[best]; m; m &= m - 1) options.push(m & -m);
    if (rand) for (let i = options.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [options[i], options[j]] = [options[j], options[i]]; }
    for (const bit of options) {
      g[best] = value(bit);
      const changed = [];
      for (const j of peers[best]) if (!g[j] && c[j] & bit) { c[j] &= ~bit; changed.push(j); }
      const stop = step();
      for (const j of changed) c[j] |= bit;
      g[best] = 0;
      if (stop) return true;
    }
    return false;
  };
  step();
  return out;
}

// Solve the way a person would. Returns 1 (singles), 2 (pairs and locked
// candidates) or 3 (needs something harder).
export function grade(puzzle, n) {
  const { all, rows, cols, boxes, peers } = units(n);
  const g = puzzle.slice();
  const c = candidates(g, n);
  let level = 1;
  const set = (i, bit) => {
    g[i] = value(bit);
    c[i] = 0;
    for (const j of peers[i]) c[j] &= ~bit;
  };
  const singles = () => {
    for (let i = 0; i < g.length; i++) if (!g[i] && bits(c[i]) === 1) { set(i, c[i]); return true; }
    for (const unit of all) {
      for (let d = 0; d < n; d++) {
        const bit = 1 << d;
        const spots = unit.filter((i) => c[i] & bit);
        if (spots.length === 1) { set(spots[0], bit); return true; }
      }
    }
    return false;
  };
  const drop = (cells, mask) => {
    let changed = false;
    for (const i of cells) if (c[i] & mask) { c[i] &= ~mask; changed = true; }
    return changed;
  };
  const locked = () => {
    for (let d = 0; d < n; d++) {
      const bit = 1 << d;
      for (const box of boxes) {
        const spots = box.filter((i) => c[i] & bit);
        if (spots.length < 2) continue;
        for (const lines of [rows, cols]) {
          const line = lines.find((l) => spots.every((i) => l.includes(i)));
          if (line && drop(line.filter((i) => !box.includes(i)), bit)) return true;
        }
      }
      for (const line of [...rows, ...cols]) {
        const spots = line.filter((i) => c[i] & bit);
        if (spots.length < 2) continue;
        const box = boxes.find((b) => spots.every((i) => b.includes(i)));
        if (box && drop(box.filter((i) => !line.includes(i)), bit)) return true;
      }
    }
    return false;
  };
  const pairs = () => {
    for (const unit of all) {
      const open = unit.filter((i) => !g[i]);
      for (let a = 0; a < open.length; a++) {
        for (let b = a + 1; b < open.length; b++) {
          const m = c[open[a]];
          if (bits(m) === 2 && c[open[b]] === m && drop(open.filter((_, k) => k !== a && k !== b), m)) return true;
        }
      }
      for (let d1 = 0; d1 < n; d1++) {
        for (let d2 = d1 + 1; d2 < n; d2++) {
          const pair = (1 << d1) | (1 << d2);
          const one = open.filter((i) => c[i] & (1 << d1));
          const two = open.filter((i) => c[i] & (1 << d2));
          if (one.length !== 2 || two.length !== 2 || one[0] !== two[0] || one[1] !== two[1]) continue;
          let changed = false;
          for (const i of one) if (c[i] & ~pair) { c[i] &= pair; changed = true; }
          if (changed) return true;
        }
      }
    }
    return false;
  };
  for (;;) {
    if (singles()) continue;
    if (locked() || pairs()) { level = 2; continue; }
    break;
  }
  return g.every(Boolean) ? level : 3;
}

export const LEVEL_SPEC = {
  9: {
    easy: { grade: 1, clues: [40, 45] },
    medium: { grade: 1, clues: [30, 34] },
    hard: { grade: 2, clues: [26, 32] },
    expert: { grade: 3, clues: [22, 30] },
  },
  6: { easy: { grade: 1, clues: [20, 22] }, medium: { grade: 1, clues: [15, 17] } },
  4: { easy: { grade: 1, clues: [8, 10] }, medium: { grade: 1, clues: [6, 7] } },
};

const int = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));

export function generate(n, levelName, rand) {
  const spec = LEVEL_SPEC[n][levelName];
  for (let attempt = 0; attempt < 400; attempt++) {
    const solution = solve(Array(n * n).fill(0), n, 1, rand)[0];
    const puzzle = solution.slice();
    let clues = n * n;
    const target = int(rand, spec.clues[0], spec.clues[1]);
    const order = Array.from({ length: n * n }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (const i of order) {
      if (clues <= target && spec.grade < 3) break;
      if (!puzzle[i]) continue;
      // Remove cells in mirrored pairs, the usual newspaper look.
      const cells = [...new Set([i, n * n - 1 - i])];
      const saved = cells.map((k) => puzzle[k]);
      cells.forEach((k) => { puzzle[k] = 0; });
      const ok = spec.grade < 3 ? grade(puzzle, n) <= spec.grade : solve(puzzle, n, 2).length === 1;
      if (ok) clues -= cells.length;
      else cells.forEach((k, x) => { puzzle[k] = saved[x]; });
    }
    // Logical solvability guarantees a single solution for grades 1 and 2.
    if (clues >= spec.clues[0] - 1 && clues <= spec.clues[1] + 1 && grade(puzzle, n) === spec.grade) return { puzzle, solution };
  }
  throw new Error(`could not generate a ${levelName} ${n}x${n} sudoku`);
}

// A new-looking puzzle of the same difficulty: relabel digits and reorder lines.
export function transform(puzzle, n, rand = Math.random) {
  const { bw, bh } = SHAPES[n];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const seq = (k) => Array.from({ length: k }, (_, i) => i);
  const order = (block) => shuffle(seq(n / block)).flatMap((b) => shuffle(seq(block)).map((i) => b * block + i));
  const rows = order(bh);
  const cols = order(bw);
  const digits = [0, ...shuffle(seq(n).map((i) => i + 1))];
  const flip = bw === bh && rand() < 0.5;
  return puzzle.map((_, i) => {
    let r = Math.floor(i / n);
    let c = i % n;
    if (flip) [r, c] = [c, r];
    return digits[puzzle[rows[r] * n + cols[c]]];
  });
}
