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
  sections: [
    ['Find words faster', [
      'Pick one word and look only for its first letter. Each time you spot it, check the letters around it for the second one.',
      'Rare letters are the quickest clues. A Q, Z, X or J has only a few places to hide, and double letters such as LL or SS stand out in a row.',
      'Find the long words first. They cross more of the grid, and once they are marked the short ones are easier to see.',
    ]],
  ],
  faq: [
    ['Can I play on a phone?', 'Yes. Drag across the word with your finger, or tap its first letter and then its last one.'],
    ['Can I print the puzzle I am playing?', 'Yes. Press Print for a copy with its answer key. Each theme page also has a ready-made PDF with three puzzles.'],
  ],
};

export const MAKER = {
  title: 'Word Search Maker: Free Printable Generator',
  description: 'Make your own word search from any list of words. Free generator with an answer key, ready to print or save as PDF. Nothing is uploaded.',
  h1: 'Word Search Maker',
  intro: 'Type your words, press Make puzzle, then play it or print it with an answer key.',
  how: [
    'Put one word or short phrase on each line, or separate them with commas. Spaces and punctuation are removed inside the grid, so "ice cream" hides as ICECREAM.',
    'Up to 40 words of 2 to 20 letters fit. The grid grows to hold your longest word.',
    'Your list stays on your own device. Teachers can reuse it next time without typing it again.',
  ],
  ideas: ['Spelling words for this week', 'Guest names for a party or reunion', 'Vocabulary for a unit test', 'Places you visited on a family trip', 'Words from a birthday honoree’s life'],
  faq: [
    ['How many words can I use?', 'Up to 40 words or short phrases, each from 2 to 20 letters. The more words you add, the bigger the grid and the smaller the printed letters.'],
    ['Can I save the puzzle as a PDF?', 'Press Print, then choose Save as PDF as the printer in your browser’s print window.'],
    ['Which level should I pick for young children?', 'Choose Easy. Words then read only across or down, never backwards or diagonally.'],
    ['Are my words saved anywhere online?', 'No. The puzzle is made in your browser, and your list is remembered only on your own device.'],
  ],
};

export const PRINTABLE_WS = {
  title: 'Printable Word Search Puzzles with Answers',
  description: 'Free printable word searches in PDF: holidays, seasons, school grades, large print and more. Every PDF includes an answer key.',
  h1: 'Printable Word Search Puzzles',
  intro: 'Each PDF holds three different puzzles and an answer key, on US Letter paper.',
  sections: [
    ['How to print them', [
      'Download a PDF and open it, then choose Print. Pages 1 to 3 are the puzzles and page 4 is the answer key, so you can print only the first three for your group and keep the last one.',
      'The pages are black and white and sized for US Letter. If your printer uses A4 paper, choose Fit to page.',
    ]],
    ['Which one to choose', [
      'For small children, start with [kindergarten](/word-search-kindergarten/) or [1st grade](/word-search-1st-grade/): short words and very large letters. For older eyes, the [large print](/large-print-word-search/) and [seniors](/word-search-for-seniors/) puzzles keep the grid small and the letters big. If your solvers finish too fast, hand them the [hard word search](/hard-word-search/).',
    ]],
  ],
  faq: [
    ['Are the PDFs free for classrooms and senior centers?', 'Yes. Print as many copies as you need for personal use, classrooms, libraries, senior centers and community groups.'],
  ],
};

export const SUDOKU = {
  sudoku: {
    slug: 'sudoku', level: 'easy',
    title: 'Sudoku Online: Free Puzzles to Play',
    description: 'Play free sudoku online from easy to expert, with notes, hints and mistake checking. Print any puzzle or download PDFs. No sign-up.',
    h1: 'Sudoku Online',
    intro: 'Fill the grid so that every row, column and 3 by 3 box holds the digits 1 to 9 once each.',
    sections: [
      ['How to play', [
        'Tap a cell, then tap a number. Use Notes to pencil in the digits that could go in a cell, and tap Notes again to enter answers.',
        'Every puzzle here has exactly one solution. Press Check to see wrong numbers marked in red, or Hint to fill one in.',
      ]],
      ['Solving tips', [
        'Look for a digit that fits in only one cell of a box, row or column. This is called a hidden single, and it solves most of an easy puzzle.',
        'Check for a cell where only one digit is left once you rule out everything in its row, column and box. That is a naked single.',
        'When two cells in a row can hold only the same two digits, no other cell in that row can use them.',
        'If a digit in one box can only sit in one row, remove it from the rest of that row.',
      ]],
      ['Choosing a level', [
        '[Easy](/easy-sudoku/) starts with about forty numbers and needs only scanning. Medium gives fewer clues but yields to the same ideas. [Hard](/hard-sudoku/) asks for pairs and locked candidates. Expert goes beyond those, so expect to need triples, an X-wing or a longer chain of reasoning.',
      ]],
      ['Where sudoku came from', [
        'The puzzle first appeared as Number Place in a Dell puzzle magazine in 1979, designed by Howard Garns, a retired architect from Indiana. The Japanese publisher Nikoli took it up in 1984, in Japan it became known as Sudoku, and it spread through newspapers around the world from 2004, helped by a computer program written by Wayne Gould.',
      ]],
    ],
    faq: [
      ['Do I need to be good at math?', 'No. There is no arithmetic. The digits are just nine symbols that must not repeat in a row, column or box.'],
      ['Does every puzzle have one answer?', 'Yes. Each puzzle here has exactly one solution. Easy, medium and hard can be finished by logic alone, using the ideas on these pages.'],
    ],
  },
  easy: {
    slug: 'easy-sudoku', level: 'easy',
    title: 'Easy Sudoku: Play Online Free or Print',
    description: 'Easy sudoku puzzles to play online or print as PDF with answers. Plenty of starting numbers and a worked example for beginners.',
    h1: 'Easy Sudoku',
    intro: 'About forty starting numbers, solvable by simple scanning. A good place to learn.',
    sections: [
      ['Where to start', [
        'Choose a digit that already appears many times. For each box that lacks it, cross off the rows and columns that already have it, and see if only one spot remains.',
        'Then check rows, columns and boxes that have just one or two empty cells.',
      ]],
      ['A worked example', [
        'Say the top left box has no 5 yet. There is a 5 somewhere in the first row and another in the second row, so the 5 for this box must go in the third row. If two cells in that row are already filled, only one square is left, and you can write the 5 in with confidence.',
      ]],
      ['When you get stuck', [
        'Press Check to mark wrong numbers in red, or Hint to fill one correct number. Notes let you pencil small candidates into a cell while you work them out.',
      ]],
    ],
    faq: [
      ['How long should an easy sudoku take?', 'There is no par time. It gets quicker with practice, and the timer on the page shows how you are doing.'],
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
        'Locked candidates: when every possible spot for a digit in a box lies in one row, you can erase that digit from the rest of the row. The same works for columns, and in reverse when a row’s only spots for a digit sit inside one box.',
        'Naked pairs: if two cells in a row show only 2 and 8, those digits belong to that pair, so every other cell in the row can drop them.',
        'Hidden pairs: if 4 and 9 can each go in only the same two cells of a box, those two cells can hold nothing else.',
        'Fill in notes for every empty cell first. These patterns are much easier to see that way.',
      ]],
      ['A steady method', [
        'Scan for singles first, then write notes, then look for locked candidates, then pairs. After every number you place, start again with singles: one new digit often unlocks several more.',
      ]],
    ],
    faq: [
      ['Should I ever guess?', 'You should not need to. Each puzzle has one solution that follows from logic. If you are tempted to guess, look for a locked candidate or pair you have missed.'],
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
  sections: [
    ['Which level to print', [
      'For a mixed group, print easy and medium: most people can finish them in one sitting. Hard and expert suit regular solvers who like to use notes. A large print page with one easy puzzle is a kind choice for a hospital visit or a long car ride.',
    ]],
    ['Printing tips', [
      'The pages are sized for US Letter. If your printer uses A4 paper, choose Fit to page. A pencil with a good eraser beats a pen, especially on harder levels.',
    ]],
  ],
  faq: [
    ['Can I print new puzzles every time?', 'Yes. The sheet maker above picks fresh puzzles each time you press Print sheets. The ready-made PDFs stay the same, which is handy when everyone needs the same puzzle.'],
  ],
};

export const KIDS_SUDOKU = {
  title: 'Printable Sudoku for Kids: 4x4 and 6x6',
  description: 'Free printable sudoku for kids in 4x4 and 6x6 sizes with answers. Easy first puzzles to print or play online, plus tips for parents.',
  h1: 'Sudoku for Kids',
  intro: 'Small grids make sudoku approachable: 4 by 4 for beginners and 6 by 6 when they are ready for more.',
  about: [
    'In a 4 by 4 puzzle, each row, column and box needs the numbers 1 to 4. In a 6 by 6 puzzle the boxes are three cells wide and two tall, and use 1 to 6.',
    'Ask children to say why a number goes in a square. Explaining the choice is where the reasoning practice happens.',
  ],
  sections: [
    ['A first puzzle together', [
      'Start with a row or box that has only one empty square and ask which number is missing. Then move to a column, and finally to squares where your child has to check both the row and the box. Praise the reason, not just the answer.',
      'When 4 by 4 grids feel easy, move to the 6 by 6 sheets, and later try an [easy 9 by 9](/easy-sudoku/).',
    ]],
  ],
  faq: [
    ['What age can start sudoku?', 'Many children can try a 4 by 4 grid once they know the numbers 1 to 4 and can follow a row with a finger. Go by interest rather than age.'],
  ],
};

export const ABOUT = {
  title: 'About Shuffle & Solve',
  description: 'Shuffle & Solve is a free collection of solitaire, word search and sudoku to play online or print. See how the puzzles are made.',
  h1: 'About Shuffle & Solve',
  body: [
    'Shuffle & Solve is a small collection of the games people have played with a deck of cards and a sharp pencil for generations: solitaire, word search and sudoku.',
    'Everything is free to use. There is no account to create and nothing to install. Pages are built to load quickly and to be read comfortably, with large type and high contrast.',
    'You are welcome to print the puzzles for personal use, classrooms, libraries, senior centers and community groups.',
  ],
  sections: [
    ['How the games are made', [
      'Solitaire deals are shuffled in your browser and numbered, so you can replay any of them. FreeCell numbers match the classic Microsoft deals.',
      'Word search puzzles are built from themed word lists, so each new puzzle hides the words in different places. Sudoku puzzles are generated and checked to have exactly one solution.',
    ]],
    ['Made to be read', [
      'Cards and letter grids use Atkinson Hyperlegible, a typeface the Braille Institute created to help readers with low vision tell characters apart. On a computer, the Full screen button gives the cards more room.',
    ]],
  ],
};

export const PRIVACY = {
  title: 'Privacy Policy | Shuffle & Solve',
  description: 'What Shuffle & Solve stores and what it does not: saved games stay in your browser, no account is needed and there are no analytics cookies.',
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
