// Run with: node tests/wordsearch.test.mjs
import assert from 'node:assert/strict';
import { generate, occurrences, clean, seeded, fitSize, LEVELS } from '../src/js/wordsearch/generator.js';

const words = ['Snowman', 'Reindeer', 'Sleigh', 'Holly', 'Mistletoe', 'Ornament', 'Stocking', 'Chimney', 'Candy cane', 'Elf', 'Tinsel', 'Wreath', 'Carol', 'Gingerbread', 'Present', 'Star', 'Angel', 'Bells', 'Snowflake', 'Fireplace'];
let skipped = 0;
for (const level of Object.keys(LEVELS)) {
  for (let seed = 1; seed <= 200; seed++) {
    const p = generate({ words, level, size: level === 'easy' ? 15 : 14, rand: seeded(seed) });
    skipped += p.skipped.length;
    for (const w of p.placed) {
      const read = [...w.letters].map((_, i) => p.grid[w.r + w.dr * i][w.c + w.dc * i]).join('');
      assert.equal(read, w.letters);
      assert.ok(LEVELS[level].some(([dr, dc]) => dr === w.dr && dc === w.dc), 'direction allowed');
      const palindrome = w.letters === [...w.letters].reverse().join('');
      assert.ok(occurrences(p.grid, w.letters).length <= (palindrome ? 2 : 1), 'no second copy of ' + w.letters);
    }
    assert.ok(p.grid.every((row) => row.every((c) => /^[A-Z]$/.test(c))), 'grid full');
  }
}
console.log('word search: 600 puzzles ok, words skipped:', skipped);
console.log('fitSize', fitSize(words, 'medium'), 'clean', clean("St. Patrick's Day"));
