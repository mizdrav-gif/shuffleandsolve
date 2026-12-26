// Where each game keeps its piles, in card columns. Used by the table UI and by the build (diagrams).
import { range } from './rules.js';

// Suit shapes on a 100 by 100 grid: spade, heart, club, diamond.
export const PATHS = [
  'M50 5C62 26 92 38 92 62c0 14-10 23-22 23-7 0-12-3-16-8 1 9 4 14 10 18H36c6-4 9-9 10-18-4 5-9 8-16 8C18 85 8 76 8 62 8 38 38 26 50 5Z',
  'M50 92C20 70 6 52 6 33 6 19 17 9 29 9c9 0 17 5 21 13 4-8 12-13 21-13 12 0 23 10 23 24 0 19-14 37-44 59Z',
  'M50 8a19 19 0 0 1 15 31 19 19 0 1 1-10 32c1 10 4 16 10 21H35c6-5 9-11 10-21a19 19 0 1 1-10-32A19 19 0 0 1 50 8Z',
  'M50 4C60 22 74 38 88 50 74 62 60 78 50 96 40 78 26 62 12 50 26 38 40 22 50 4Z',
];

const cols = (prefix, from, to) => Object.fromEntries(range(to - from + 1).map((i) => [prefix + i, from + i]));
const klondikeLayout = { cols: 7, top: [{ s: 0, w: 1, ...cols('f', 3, 6) }], tall: 4.6 };
const spiderLayout = { cols: 10, top: [{ s: 0, ...cols('f', 2, 9) }], tall: 4.6 };
const freecellLayout = { cols: 8, top: [{ ...cols('c', 0, 3), ...cols('f', 4, 7) }], tall: 4.6 };
const yukonLayout = { cols: 7, top: [cols('f', 3, 6)], tall: 5 };

export const LAYOUT = {
  klondike: klondikeLayout,
  klondike3: klondikeLayout,
  spider1: spiderLayout,
  spider2: spiderLayout,
  spider4: spiderLayout,
  freecell: freecellLayout,
  bakers: freecellLayout,
  eightoff: { cols: 8, top: [cols('f', 2, 5), cols('c', 0, 7)], tall: 5.4 },
  seahaven: { cols: 10, top: [{ ...cols('c', 0, 3), ...cols('f', 6, 9) }], tall: 4.6 },
  yukon: yukonLayout,
  russian: yukonLayout,
  alaska: yukonLayout,
  scorpion: { cols: 7, top: [{ s: 0, ...cols('f', 3, 6) }], tall: 5 },
  forty: { cols: 10, top: [{ s: 0, w: 1, ...cols('f', 2, 9) }], tall: 4.6 },
  golf: { cols: 7, bottom: { s: 2, w: 3 }, tall: 3.6 },
  tripeaks: { cols: 10, step: 0.5, bottom: { s: 3, w: 5 }, tall: 3.8 },
  pyramid: { cols: 7, step: 0.48, bottom: { s: 1, w: 2, f0: 5 }, tall: 5.2 },
};

