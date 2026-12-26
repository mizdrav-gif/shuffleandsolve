// Word search maker: the visitor's own word list, never sent anywhere.
import { createWordSearch } from './wordsearch/ui.js';
import { clean } from './wordsearch/generator.js';

const root = document.querySelector('.maker');
if (root) {
  const form = root.querySelector('form');
  const output = root.querySelector('.maker-output');
  const note = root.querySelector('.maker-note');
  const board = output.querySelector('.ws');
  const key = 'ss-maker';
  let api = null;
  let title = 'My word search';

  const read = () => {
    const raw = form.elements.words.value.split(/[\n,;]+/).map((w) => w.trim()).filter(Boolean);
    const seen = new Set();
    const words = [];
    for (const w of raw) {
      const letters = clean(w);
      if (letters.length < 2 || letters.length > 20 || seen.has(letters)) continue;
      seen.add(letters);
      words.push(w);
    }
    return words.slice(0, 40);
  };

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      form.elements.title.value = saved.title;
      form.elements.words.value = saved.words;
      form.elements.size.value = saved.size;
      form.elements.level.value = saved.level;
    }
  } catch { /* nothing saved */ }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const words = read();
    if (words.length < 2) {
      note.textContent = 'Type at least two words, each 2 to 20 letters long.';
      return;
    }
    note.textContent = '';
    title = form.elements.title.value.trim() || 'My word search';
    const size = +form.elements.size.value || 0;
    const level = form.elements.level.value;
    try {
      localStorage.setItem(key, JSON.stringify({ title: form.elements.title.value, words: form.elements.words.value, size: form.elements.size.value, level }));
    } catch { /* private mode */ }
    output.hidden = false;
    output.querySelector('h2').textContent = title;
    const config = { words, size, level, exact: true, title: () => title };
    if (api) api.update(config);
    else api = createWordSearch(board, config);
    output.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
