// Run with: node tests/themes.test.mjs
import { NOTES, CAPITALS } from '../src/data/theme-notes.mjs';
import assert from 'node:assert/strict';
import { THEMES } from '../src/data/themes.mjs';
import { generate, clean, seeded } from '../src/js/wordsearch/generator.js';

assert.equal(new Set(THEMES.map((t) => t.slug)).size, THEMES.length, 'unique slugs');
let worst = [];
for (const t of THEMES) {
  const letters = t.words.map(clean);
  assert.equal(new Set(letters).size, letters.length, t.slug + ' has a repeated word');
  assert.ok(t.words.length >= t.count + 2, t.slug + ' needs more words than it shows');
  assert.ok(t.description.length <= 160, t.slug + ' description ' + t.description.length);
  if (t.slug !== 'us-states-word-search') {
    for (const a of letters) for (const b of letters) assert.ok(a === b || !b.includes(a) || a.length < 3, `${t.slug}: ${a} is inside ${b}`);
  }
  let skipped = 0;
  let grown = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const rand = seeded(seed);
    const p = generate({ words: [...t.words].sort(() => rand() - 0.5).slice(0, t.count), size: t.size, level: t.level, rand });
    skipped += p.skipped.length;
    if (p.size > t.size) grown++;
  }
  if (skipped || grown > 3) worst.push([t.slug, skipped, grown]);
}
console.log(THEMES.length, 'themes checked; skipped words or enlarged grids:', worst);

// Every theme has its extra copy, and every explained word really is in that puzzle's list.
for (const t of THEMES) {
  const n = NOTES[t.slug];
  if (!n || !n.use) throw new Error('no notes for ' + t.slug);
  for (const [w] of n.words || []) if (!t.words.includes(w)) throw new Error(`${t.slug}: "${w}" is not in the word list`);
}
for (const slug of Object.keys(NOTES)) if (!THEMES.some((t) => t.slug === slug)) throw new Error('notes for unknown theme ' + slug);
if (CAPITALS.length !== 50) throw new Error('expected 50 capitals');
console.log('theme notes checked');
