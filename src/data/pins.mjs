// Pinterest builds Pins from the feeds in /pinterest/*.xml (auto-publish).
// One feed per board. Pinterest publishes the oldest date first.

export const PIN_VERIFY = '46eecaba5b434f3f805340d4baf82a7d';

export const BOARDS = {
  seasonal: { name: 'Holiday and Seasonal Word Search', description: 'Free printable word search puzzles for holidays and seasons, with answer keys.' },
  'large-print': { name: 'Large Print Puzzles for Seniors', description: 'Free large print word search and sudoku with answer keys.' },
  kids: { name: 'Printable Puzzles for Kids', description: 'Free printable word search and sudoku for young readers, with answers.' },
};

export const PINS = [
  { board: 'seasonal', image: 'valentines-word-search-printable', path: '/valentines-word-search/', date: '2026-12-26T08:00:00Z', title: 'Valentine’s Day Word Search Printable', text: 'Free Valentine’s Day word search with answers: cupid, hearts, roses and chocolates. Easy to print for a class party or a card.' },
  { board: 'seasonal', image: 'winter-word-search-printable', path: '/winter-word-search/', date: '2026-12-26T08:01:00Z', title: 'Free Printable Winter Word Search', text: 'A cozy winter word search with an answer key: snowmen, mittens, sleds and cocoa. Print it for a classroom, a snow day or a quiet evening.' },
  { board: 'large-print', image: 'large-print-word-search-printable', path: '/large-print-word-search/', date: '2026-12-26T08:02:00Z', title: 'Large Print Word Search With Answers', text: 'Big, bold letters that are easy on the eyes. Free large print word search pages for US Letter paper, answer key included.' },
  { board: 'large-print', image: 'word-search-for-seniors-printable', path: '/word-search-for-seniors/', date: '2026-12-26T08:03:00Z', title: 'Word Search for Seniors, Large Print', text: 'Words from the jukebox years: sock hop, typewriter, milkman and more. Free large-letter puzzles for senior centers and family visits.' },
  { board: 'kids', image: 'kindergarten-word-search-printable', path: '/word-search-kindergarten/', date: '2026-12-26T08:04:00Z', title: 'Kindergarten Word Search Printable', text: 'Short three-letter words and big letters for early readers: cat, dog, sun and more. Free to print, with answers.' },
  { board: 'kids', image: 'sudoku-for-kids-printable', path: '/printable-sudoku-for-kids/', date: '2026-12-26T08:05:00Z', title: 'Easy Sudoku for Kids, 4x4 Printable', text: 'A gentle first sudoku: 4 by 4 grids with answers, ready to print. Good for quiet time, travel and early logic practice.' },
  { board: 'large-print', image: 'large-print-sudoku-printable', path: '/printable-sudoku/', date: '2026-12-26T08:06:00Z', title: 'Large Print Sudoku With Answers', text: 'One easy sudoku per page with large squares and numbers, plus answer pages. A free PDF to print.' },
  { board: 'seasonal', image: 'st-patricks-word-search-printable', path: '/st-patricks-word-search/', date: '2026-12-26T08:07:00Z', title: 'St. Patrick’s Day Word Search Printable', text: 'Shamrocks, leprechauns and a pot of gold. A free St. Patrick’s Day word search with an answer key, ready to print for March 17.' },
  { board: 'seasonal', image: 'easter-word-search-printable', path: '/easter-word-search/', date: '2026-12-26T08:08:00Z', title: 'Easter Word Search for Kids and Adults', text: 'Free printable Easter word search with answers: bunny, eggs, basket, daffodil and spring words. Tuck a copy into every basket.' },
  { board: 'seasonal', image: 'spring-word-search-printable', path: '/spring-word-search/', date: '2026-12-26T08:09:00Z', title: 'Spring Word Search Printable', text: 'Blossoms, tulips, showers and ducklings. A free spring word search with an answer key for classrooms and rainy afternoons.' },
];
