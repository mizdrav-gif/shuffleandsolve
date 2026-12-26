// Run with: node tests/sudoku.test.mjs
import assert from 'node:assert/strict';
import { generate, transform, solve, grade, LEVEL_SPEC } from '../src/js/sudoku/generator.js';
import { seeded } from '../src/js/wordsearch/generator.js';

for (const [size, levels] of Object.entries(LEVEL_SPEC)) {
  const n = +size;
  for (const level of Object.keys(levels)) {
    const rand = seeded(n * 100 + level.length);
    const t0 = Date.now();
    const clues = [];
    for (let i = 0; i < 12; i++) {
      const { puzzle, solution } = generate(n, level, rand);
      const found = solve(puzzle, n, 2);
      assert.equal(found.length, 1, 'unique');
      assert.deepEqual(found[0], solution);
      clues.push(puzzle.filter(Boolean).length);
      const t = transform(puzzle, n, rand);
      assert.equal(solve(t, n, 2).length, 1, 'transform keeps one solution');
      assert.equal(t.filter(Boolean).length, puzzle.filter(Boolean).length);
      assert.equal(grade(t, n), grade(puzzle, n), 'transform keeps grade');
    }
    console.log(`${n}x${n} ${level.padEnd(7)} clues ${Math.min(...clues)}-${Math.max(...clues)}  ${((Date.now() - t0) / 12).toFixed(1)} ms each`);
  }
}
console.log('sudoku tests passed');
