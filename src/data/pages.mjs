// Copy for the section pages, sudoku pages, about and privacy.

export const HOME = {
  title: 'Shuffle & Solve: Free Solitaire, Word Search and Sudoku',
  description: 'Play 17 kinds of solitaire, word search and sudoku free in your browser, or print puzzles with answers. No sign-up and no download.',
};

export const SOLITAIRE_HUB = {
  title: 'Play Solitaire Online Free: 17 Card Games',
  description: 'Free solitaire online with no download: classic Klondike, Spider, FreeCell, Pyramid, TriPeaks and more. Large clear cards, undo and hints.',
  h1: 'Play Solitaire Online Free',
  intro: 'Start with classic Klondike right here, or pick another game below.',
  choose: [
    ['Just want the classic?', 'Play Klondike, turn one card at a time. It is the game most people mean by solitaire.'],
    ['Like to plan ahead?', 'Try FreeCell. Every card is face up and nearly every deal can be solved.'],
    ['Want a long, absorbing game?', 'Spider Solitaire with two suits is a good step up, and four suits is for experts.'],
    ['Only have five minutes?', 'Golf, TriPeaks and Pyramid finish quickly.'],
  ],
  faq: [
    ['Is it really free?', 'Yes. Every game on this site is free to play, with no account and nothing to install.'],
    ['Is it easy to read?', 'The cards use a typeface made for low-vision readers, with large ranks and suits. On a computer, press Full screen for even bigger cards.'],
    ['Does it save my game?', 'Your current deal and your win record are saved in your browser on this device. Clearing browser data removes them.'],
  ],
};

export const WORDSEARCH_HUB = {
  title: 'Word Search Online: Free Puzzles to Play',
  description: 'Play free word search puzzles online in easy, medium and hard, or print them with answers. A new puzzle every time you press the button.',
  h1: 'Word Search Online',
  intro: 'Drag across the letters to mark a word. Press New puzzle whenever you want another one.',
  words: ['garden', 'window', 'bridge', 'candle', 'planet', 'forest', 'island', 'pencil', 'rocket', 'basket', 'mirror', 'sunset', 'harbor', 'meadow', 'castle', 'guitar', 'lantern', 'violet', 'puzzle', 'river', 'blanket', 'orange', 'winter', 'summer', 'museum', 'ticket', 'journey', 'pocket', 'engine', 'kettle', 'feather', 'marble', 'saddle', 'thunder', 'cabin', 'compass', 'muffin', 'ribbon', 'silver', 'valley'],
  how: [
    'Every word on the list is hidden in the grid in a straight line. Drag from its first letter to its last, or tap the first letter and then the last one.',
    'On Easy, words read across or down. Medium adds diagonals. Hard hides words in all eight directions, including backwards.',
    'Stuck? Show answers marks everything that is left in gray. Print gives you a clean copy with its own answer key.',
  ],
};

export const MAKER = {
  title: 'Word Search Maker: Free Printable Generator',
  description: 'Make your own word search from any list of words. Free generator with answer key, ready to print. Nothing is uploaded.',
  h1: 'Word Search Maker',
  intro: 'Type your words, press Make puzzle, then play it or print it with an answer key.',
  how: [
    'Put one word or short phrase on each line, or separate them with commas. Spaces and punctuation are removed inside the grid, so "ice cream" hides as ICECREAM.',
    'Up to 40 words of 2 to 20 letters fit. The grid grows to hold your longest word.',
    'Your list stays on your own device. Teachers can reuse it next time without typing it again.',
  ],
  ideas: ['Spelling words for this week', 'Guest names for a party or reunion', 'Vocabulary for a unit test', 'Places you visited on a family trip', 'Words from a birthday honoree’s life'],
};

export const PRINTABLE_WS = {
  title: 'Printable Word Search Puzzles with Answers',
  description: 'Free printable word searches in PDF: holidays, seasons, school grades, large print and more. Every PDF includes an answer key.',
  h1: 'Printable Word Search Puzzles',
  intro: 'Each PDF holds three different puzzles and an answer key, on US Letter paper.',
};

export const SUDOKU = {
  sudoku: {
    slug: 'sudoku', level: 'easy',
    title: 'Sudoku Online: Free Puzzles to Play',
    description: 'Play free sudoku online from easy to expert, with notes, hints and mistake checking. Print any puzzle. No sign-up.',
    h1: 'Sudoku Online',
    intro: 'Fill the grid so that every row, column and 3 by 3 box holds the digits 1 to 9 once each.',
    sections: [
      ['How to play', [
        'Tap a cell, then tap a number. Use Notes to pencil in the digits that could go in a cell, and tap Notes again to enter answers.',
        'Every puzzle here has exactly one solution and can be finished by logic. Easy and medium need only simple scanning. Hard asks you to spot pairs and locked numbers. Expert goes beyond that.',
      ]],
      ['Solving tips', [
        'Look for a digit that fits in only one cell of a box, row or column.',
        'When two cells in a row can hold only the same two digits, no other cell in that row can use them.',
        'If a digit in one box can only sit in one row, remove it from the rest of that row.',
      ]],
    ],
  },
  easy: {
    slug: 'easy-sudoku', level: 'easy',
    title: 'Easy Sudoku: Play Online Free or Print',
    description: 'Easy sudoku puzzles to play online or print as PDF with answers. Plenty of starting numbers, great for beginners.',
    h1: 'Easy Sudoku',
    intro: 'Forty or more starting numbers, solvable by simple scanning. A good place to learn.',
    sections: [
      ['Where to start', [
        'Choose a digit that already appears many times. For each box that lacks it, cross off the rows and columns that already have it, and see if only one spot remains.',
        'Then check rows, columns and boxes that have just one or two empty cells.',
      ]],
    ],
  },
  hard: {
    slug: 'hard-sudoku', level: 'hard',
    title: 'Hard Sudoku: Play Online Free',
    description: 'Hard sudoku puzzles online with notes, checking and undo. Each has one solution and needs real technique. Printable too.',
    h1: 'Hard Sudoku',
    intro: 'Fewer starting numbers, and simple scanning is not enough.',
    sections: [
      ['Techniques you will need', [
        'Locked candidates: when every possible spot for a digit in a box lies in one row or column, you can erase that digit from the rest of the line.',
        'Naked and hidden pairs: two cells that share the same two options, or two digits that fit only in the same two cells, let you clear other notes.',
        'Fill in notes for every empty cell first. These patterns are much easier to see that way.',
      ]],
    ],
  },
};

export const PRINTABLE_SUDOKU = {
  title: 'Printable Sudoku Puzzles, Free PDF with Answers',
  description: 'Free printable sudoku in easy, medium, hard and expert: 1, 2, 4 or 6 puzzles per page, with answers. Download PDF or print.',
  h1: 'Printable Sudoku',
  intro: 'Make a fresh sheet with the number of puzzles per page you like, or download a ready-made PDF.',
  about: [
    'Large print sheets hold one puzzle per page, which is comfortable for tired eyes or a clipboard. Four per page saves paper for classrooms and waiting rooms.',
    'Answer keys print on their own pages, so you can keep them back.',
  ],
};

export const KIDS_SUDOKU = {
  title: 'Printable Sudoku for Kids: 4x4 and 6x6',
  description: 'Free printable sudoku for kids in 4x4 and 6x6 sizes with answers. Easy first puzzles to print or play online.',
  h1: 'Sudoku for Kids',
  intro: 'Small grids make sudoku approachable: 4 by 4 for beginners and 6 by 6 when they are ready for more.',
  about: [
    'In a 4 by 4 puzzle, each row, column and box needs the numbers 1 to 4. In a 6 by 6 puzzle the boxes are three cells wide and two tall, and use 1 to 6.',
    'Ask children to say why a number goes in a square. Explaining the choice is where the reasoning practice happens.',
  ],
};

export const ABOUT = {
  title: 'About Shuffle & Solve',
  description: 'Shuffle & Solve is a free collection of solitaire, word search and sudoku to play online or print.',
  h1: 'About Shuffle & Solve',
  body: [
    'Shuffle & Solve is a small collection of the games people have played with a deck of cards and a sharp pencil for generations: solitaire, word search and sudoku.',
    'Everything is free to use. There is no account to create and nothing to install. Pages are built to load quickly and to be read comfortably, with large type and high contrast.',
    'You are welcome to print the puzzles for personal use, classrooms, libraries, senior centers and community groups.',
  ],
};

export const PRIVACY = {
  title: 'Privacy Policy | Shuffle & Solve',
  description: 'What Shuffle & Solve stores and what it does not.',
  h1: 'Privacy Policy',
  updated: 'December 26, 2026',
  sections: [
    ['What we collect', [
      'We do not ask for your name, email address or any account. The games run in your browser.',
      'Your saved games, win records and word lists are kept in your browser’s local storage on your own device. They are not sent to us. Clearing your browser data removes them.',
    ]],
    ['Server logs', [
      'Like most websites, our web server and our network provider, Cloudflare, record technical information such as IP address, browser type and the pages requested. These logs are used to keep the site running and to prevent abuse.',
    ]],
    ['Cookies and advertising', [
      'The site does not currently show advertising or use analytics cookies. If that changes, this page will be updated first, and visitors will be offered the choices the law requires.',
    ]],
    ['Children', [
      'Some puzzles are made for children. We do not knowingly collect personal information from children.',
    ]],
    ['Changes', [
      'If this policy changes, the new version will appear on this page with a new date.',
    ]],
  ],
};
