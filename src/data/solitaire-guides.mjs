// Longer guide for each solitaire page: facts at a glance, strategy, background and extra
// questions. Rules match src/js/solitaire/rules.js. [text](/path/) becomes a link.

export const GUIDES = {
  klondike: {
    difficulty: "Medium",
    glance: [
      ["Cards", "One deck of 52"],
      ["Goal", "All cards onto four foundations, ace to king by suit"],
      ["Columns", "Build down, alternating colors"],
      ["Empty column", "Kings only"],
      ["Stock", "24 cards, one at a time, unlimited passes"],
    ],
    strategy: ["How to win at Klondike", [
      "Before you touch the stock, look across the seven columns for moves that turn over a hidden card. Every face-down card you flip opens new choices, while a card in the stock can wait.",
      "When two moves both flip a card, take the one from the column with more cards still hidden. The deep columns on the right are where games usually get stuck.",
      "Send aces and twos to the foundations right away, since nothing in the columns ever needs them. Higher cards are different. A red 6 is safe to send up once both black 5s are already on the foundations, because no card can need it anymore. Until then it may be the only landing spot for a black 5.",
      "Think before you empty a column. A space accepts only a king, so it is worth little with no king to move there and a lot when you can choose between two. Pick the king whose color lets you use the queens and jacks you can already see.",
    ]],
    background: ["Where you have seen it before", [
      "If you first met solitaire on a computer, it was probably Klondike. Microsoft included it, under the plain name Solitaire, with Windows 3.0 in 1990. An intern named Wes Cherry wrote it, and it doubled as gentle practice in dragging with a mouse.",
    ]],
    faq: [
      ["What is the best first move?", "Play any ace to a foundation, then look for moves that turn over face-down cards, starting with the longer columns. Leave the stock until the columns offer nothing useful."],
      ["Can I take a card back from a foundation?", "Yes. Drag the top card of a foundation onto a column where it fits. This can free a card that has nowhere else to go."],
    ],
  },
  klondike3: {
    difficulty: "Hard",
    glance: [
      ["Cards", "One deck of 52"],
      ["Goal", "All cards onto four foundations, ace to king by suit"],
      ["Columns", "Build down, alternating colors"],
      ["Empty column", "Kings only"],
      ["Stock", "24 cards, three at a time, unlimited passes"],
    ],
    strategy: ["Strategy for turn three", [
      "Think of the stock as a queue. With 24 cards, one full pass offers you eight top cards, one from each group of three. Every card you take from the waste moves the cards behind it forward by one, so the next pass can show a different set.",
      "That makes the order of your takes matter. Sometimes it pays to leave a playable card on the waste for one pass, because taking another card first brings up the one you really need.",
      "Use Undo to scout ahead: flip through a pass, note which cards come up, then rewind and decide what to take.",
      "As in turn one, a move that flips a hidden column card is usually worth more than a play from the waste.",
    ]],
    background: ["Turn 1 or turn 3?", [
      "Turn 1 puts every stock card within reach on every pass, so more deals can be won and games go faster. Turn 3 asks you to plan further ahead. If you keep getting stuck, warm up with [Klondike turn 1](/klondike/).",
    ]],
    faq: [
      ["What should I do when I am stuck?", "Go through the stock once without taking anything and watch which cards come up. Then work out which single take would change the groups in your favor. Undo can step back if it does not help."],
    ],
  },
  spider1: {
    difficulty: "Easy",
    glance: [
      ["Cards", "Two decks, 104 cards, all spades"],
      ["Goal", "Remove eight runs from king to ace"],
      ["Columns", "Place any card on the next rank up"],
      ["Empty column", "Any card or run"],
      ["Stock", "50 cards, five deals of ten"],
    ],
    strategy: ["How to win at one-suit Spider", [
      "Treat an empty column as your main tool. With one, you can lift a card out of the way, rearrange a run and put things back in a better order. Short columns are the easiest to clear, so start there.",
      "Make moves that turn over a hidden card before moves that only tidy up.",
      "Before you deal, make every useful move. A deal drops one new card on each of the ten columns and can bury a run you were about to finish.",
      "The stock cannot be dealt while a column is empty, so you will sometimes need to move something into the space just before a deal. Choose a card or run you do not mind leaving there.",
    ]],
    background: ["Why it is called Spider", [
      "A spider has eight legs, and the game asks you to take eight complete runs off the table. Spider dates back to the 1940s. Many players met it on Windows, when Microsoft added Spider Solitaire with the Plus! 98 pack.",
    ]],
    faq: [
      ["Which Spider level should I start with?", "Start with one suit. When you win most games, move up to [two suits](/spider-solitaire-2-suits/), then [four suits](/spider-solitaire-4-suits/)."],
      ["Why can't I deal more cards?", "One of your columns is empty. Move a card into it, then tap the stock."],
    ],
  },
  spider2: {
    difficulty: "Hard",
    glance: [
      ["Cards", "104 cards, spades and hearts"],
      ["Goal", "Remove eight runs of one suit"],
      ["Columns", "Any card on the next rank up; only same-suit runs move together"],
      ["Empty column", "Any card or run"],
      ["Stock", "50 cards, five deals of ten"],
    ],
    strategy: ["How to win at two-suit Spider", [
      "When you have a choice, build on the same suit. A 9 of spades on a 10 of spades travels with it. A 9 of hearts on that same 10 pins the 10 until you move the heart again.",
      "Mixed moves are still worth making when they turn over a card or empty a column. Make your same-suit moves first and mixed moves last, and put mixed cards on columns you will not need to move soon.",
      "An empty column lets you sort suits. Move the odd card into the space, finish the clean run underneath, then decide whether the odd card goes back.",
      "Before each deal, try to keep one column short enough to empty again afterward. Undo lets you peek at a deal and then go back to set up a better position first.",
    ]],
    faq: [
      ["Which suits are in two-suit Spider?", "Spades and hearts, four copies of each, which makes 104 cards."],
    ],
  },
  spider4: {
    difficulty: "Expert",
    glance: [
      ["Cards", "Two full decks, 104 cards, four suits"],
      ["Goal", "Remove eight runs of one suit"],
      ["Columns", "Any card on the next rank up; only same-suit runs move together"],
      ["Empty column", "Any card or run"],
      ["Stock", "50 cards, five deals of ten"],
    ],
    strategy: ["How to win at four-suit Spider", [
      "Expect mixed stacks and plan how to take them apart. Every time you place a card on a different suit, picture the move that will free it again.",
      "Small same-suit pairs add up. A clean chain of two or three cards is easier to park and rebuild than loose single cards.",
      "Protect empty columns. Use one to split a mixed stack and rebuild it by suit. Be careful about playing a king into it, because that king will not move until its whole run is finished.",
      "Removing even one complete run changes the game, since thirteen cards leave the table. When one suit is close, put your effort there.",
    ]],
    faq: [
      ["Is it normal to lose at four-suit Spider?", "Yes. Many games end blocked, even for experienced players. Press Restart to try the same deal again with a different plan."],
    ],
  },
  freecell: {
    difficulty: "Medium",
    glance: [
      ["Cards", "One deck, all face up"],
      ["Goal", "All cards onto four foundations, ace to king by suit"],
      ["Columns", "Build down, alternating colors"],
      ["Empty column", "Any card"],
      ["Free cells", "Four, one card each"],
    ],
    strategy: ["How to win at FreeCell", [
      "Read the whole layout before you move. Find the aces and twos, see what sits on top of each one, and plan the first few moves together.",
      "Free cells are short-term parking. A card you put there should have a clear way out within a move or two.",
      "Empty a column early if you can do it without filling the cells. An empty column holds a whole run, not just one card, and a king moved into one starts a run that can stay put.",
      "Send cards to the foundations with care. A low card in the columns can still be the landing spot for the next card down in the other color.",
    ]],
    moves: true,
    background: ["Unsolvable deals and a short history", [
      "Deal numbers from 1 to 1,000,000 give the same layouts as Microsoft FreeCell. Of those million deals, only eight cannot be won: 11982, 146692, 186216, 455889, 495505, 512118, 517776 and 781948. Want to see one for yourself? [Try deal 11982](/freecell/?game=11982).",
      "Paul Alfille wrote FreeCell in 1978 for the PLATO computer system, after changing [Baker's Game](/bakers-game/) so that columns alternate colors. Jim Horne later wrote versions for DOS and Windows, and FreeCell has shipped with Windows since Windows 95.",
    ]],
    faq: [
      ["What is the game number for?", "It identifies the exact layout. Tap it to type any number from 1 to 1,000,000, for example to replay a deal or to give a friend the same one."],
    ],
  },
  bakers: {
    difficulty: "Hard",
    glance: [
      ["Cards", "One deck, all face up"],
      ["Goal", "All cards onto four foundations, ace to king by suit"],
      ["Columns", "Build down in the same suit"],
      ["Empty column", "Any card"],
      ["Free cells", "Four, one card each"],
    ],
    strategy: ["How to win at Baker's Game", [
      "Each card has exactly one card it can sit on: the next rank up in its own suit. Before you move a card into a free cell, check whether that partner is free, buried or already on a foundation.",
      "Look for low cards trapped under higher cards of the same suit. Those knots decide the deal, so plan around them first.",
      "Empty columns matter even more than in FreeCell, because they are the best way to take a badly ordered stack apart. Try to clear one early.",
      "Do not fill the free cells with cards whose next home is buried deep. They will sit there and block you.",
    ]],
    background: ["Baker's Game and FreeCell", [
      "Martin Gardner described Baker's Game in his Scientific American column in 1968 and credited it to C. L. Baker. In 1978 Paul Alfille switched the columns to alternating colors and created [FreeCell](/freecell/), which gives most cards two possible homes instead of one.",
    ]],
    faq: [
      ["Do FreeCell game numbers work here?", "A number deals the same cards in both games, so you can replay a FreeCell deal here and see how the suit rule changes it."],
    ],
  },
  eightoff: {
    difficulty: "Easy",
    glance: [
      ["Cards", "One deck, all face up"],
      ["Goal", "All cards onto four foundations, ace to king by suit"],
      ["Columns", "Build down in the same suit"],
      ["Empty column", "Kings only"],
      ["Free cells", "Eight; four are filled at the start"],
    ],
    strategy: ["How to win at Eight Off", [
      "Eight cells are generous, but they are also your only moving space. Because only a king can enter an empty column, clearing one does not let you move longer runs.",
      "With five cells open you can move six cards at once. Try to keep two or three cells free so you are never limited to single cards.",
      "Get the aces out early and clear the four cards that start in the cells. Each one you remove is an extra cell.",
      "Build long same-suit runs on kings. A run that starts with a king in its own column is lasting progress, so clear a column when a king is ready to use it.",
    ]],
    background: ["An ancestor of FreeCell", [
      "Eight Off is one of the oldest relatives of [FreeCell](/freecell/). The two share the idea of spare cells that hold one card each.",
    ]],
    faq: [
      ["How many cards can I move at once?", "One more than the number of empty cells. With all eight empty, that is nine cards."],
    ],
  },
  seahaven: {
    difficulty: "Medium",
    glance: [
      ["Cards", "One deck, all face up"],
      ["Goal", "All cards onto four foundations, ace to king by suit"],
      ["Columns", "Build down in the same suit"],
      ["Empty column", "Kings only"],
      ["Towers", "Four cells; two are filled at the start"],
    ],
    strategy: ["How to win at Seahaven Towers", [
      "Ten short columns leave many cards close to the surface. Look for aces and twos that one or two moves can free.",
      "Plan around the kings. Only a king fills an empty column, and a king stuck in the middle of a column can block its suit for the whole game. Short columns are the easiest to empty, so choose one with a king ready to move in.",
      "With all four towers open you can move five cards together. Each occupied tower cuts that by one, so do not fill both spare towers unless the move opens something important.",
      "Watch for a high card of a suit sitting above the low cards of that suit. It has only one home, so work out how to get it there.",
    ]],
    background: ["About the name", [
      "The game became widely known as Seahaven Towers through Art Cabral's 1988 version for the Apple Macintosh, though Cabral said he did not invent the rules.",
    ]],
    faq: [
      ["Is Seahaven Towers harder than FreeCell?", "The suit rule makes it stricter, but ten columns of five cards give you more places to work from. Many players find it a comfortable middle step before [Baker's Game](/bakers-game/)."],
    ],
  },
  yukon: {
    difficulty: "Medium",
    glance: [
      ["Cards", "One deck, all dealt at the start"],
      ["Goal", "All cards onto four foundations, ace to king by suit"],
      ["Columns", "Build down, alternating colors"],
      ["Empty column", "Kings only"],
      ["Stock", "None"],
    ],
    strategy: ["How to win at Yukon", [
      "Because you can move any face-up card with everything on it, you can often uncover a face-down card by lifting the card right above it, even when the pile on top is a jumble.",
      "Work on the columns with the most hidden cards first. The column on the far right starts with six face down.",
      "An empty column is a tool for reorganizing. Move a king there together with everything on it, and whatever was under it comes free.",
      "Get aces and twos out before you build long stacks, and avoid burying a card you will need soon under an unrelated group.",
    ]],
    background: ["Yukon and Klondike", [
      "Yukon shares its building rule with [Klondike](/klondike/), but all 52 cards are dealt at once and there is no stock to fall back on. That makes every decision count.",
    ]],
    faq: [
      ["Do the cards I drag along need to be in order?", "No. Only the card you pick up has to fit where you put it. Everything on top of it simply comes along."],
    ],
  },
  russian: {
    difficulty: "Expert",
    glance: [
      ["Cards", "One deck, all dealt at the start"],
      ["Goal", "All cards onto four foundations, ace to king by suit"],
      ["Columns", "Build down in the same suit"],
      ["Empty column", "Kings only"],
      ["Stock", "None"],
    ],
    strategy: ["How to win at Russian Solitaire", [
      "Each card has one target: the next rank up in the same suit. Trace that chain before you move and you will see which cards must come out first.",
      "Crosswise blocks are the real danger: a card you need to move sits underneath the very card it has to go on. Undo as soon as you see one forming.",
      "Flip hidden cards whenever a move allows it, especially in the long columns on the right.",
      "When you empty a column, choose the king whose suit already has the most cards ready to follow it.",
    ]],
    faq: [
      ["Can every Russian Solitaire deal be won?", "No. Suit-only building leaves some deals with no way out, so losing is common even with careful play."],
    ],
  },
  alaska: {
    difficulty: "Hard",
    glance: [
      ["Cards", "One deck, all dealt at the start"],
      ["Goal", "All cards onto four foundations, ace to king by suit"],
      ["Columns", "Same suit, one rank up or down"],
      ["Empty column", "Kings only"],
      ["Stock", "None"],
    ],
    strategy: ["How to win at Alaska", [
      "Building up or down gives most cards two landing spots, the rank above and the rank below. Use the second one to park cards you want out of the way.",
      "Remember which way each run points. Cards leave for the foundations from the end of a column, so a run that ends with its lowest card can go up one card after another. A run that climbs toward its end has to be rebuilt the other way first.",
      "Uncover face-down cards before you polish runs that already work. Long zigzags look tidy but do not help by themselves.",
    ]],
    faq: [
      ["How is Alaska different from Russian Solitaire?", "Both build by suit, but Alaska also lets you go up, which gives you many more moves. [Russian Solitaire](/russian-solitaire/) allows only downward steps."],
    ],
  },
  scorpion: {
    difficulty: "Hard",
    glance: [
      ["Cards", "One deck of 52"],
      ["Goal", "Four runs from king to ace, one per suit"],
      ["Columns", "Build down in the same suit"],
      ["Empty column", "Kings only"],
      ["Stock", "Three cards, dealt once onto the first three columns"],
    ],
    strategy: ["How to win at Scorpion", [
      "Your first job is the twelve hidden cards in the first four columns. Judge every move by whether it brings you closer to flipping one.",
      "Each card has only one place to go, so one move often blocks another. Watch for a card trapped under the very card it needs to go on, and untangle it before it spreads.",
      "Empty columns take only kings. A buried king is much easier to rescue once a space is waiting for it.",
      "Do not deal the three extra cards out of habit. They cover the first three columns, so deal when you are stuck or when those columns can take new cards without harm.",
    ]],
    background: ["Scorpion and Spider", [
      "Scorpion asks for the same kind of finish as [Spider](/spider-solitaire/), complete runs from king to ace, but with one deck, strict suit building and the freedom to move any face-up group.",
    ]],
    faq: [
      ["Do finished runs stay on the table?", "No. As soon as a run from king to ace in one suit is complete, it moves off the columns."],
    ],
  },
  forty: {
    difficulty: "Expert",
    glance: [
      ["Cards", "Two decks, 104 cards"],
      ["Goal", "Eight foundations, ace to king by suit"],
      ["Columns", "Build down in the same suit"],
      ["Empty column", "Any card"],
      ["Stock", "64 cards, one at a time, one pass only"],
    ],
    strategy: ["How to win at Forty Thieves", [
      "An empty column is the most valuable thing in this game. With one space you can move two cards in order, with two spaces four, so keep spaces open as long as you can.",
      "Use the columns before the stock. You only get one pass, and a card left on the waste is harder to reach later.",
      "Think about what each new waste card covers. A useful card underneath comes back only after the cards on top of it are played.",
      "Remember there are two of every card, so you can often choose which copy goes up first. Never bury an ace or a two under cards you cannot move again.",
    ]],
    background: ["A card game with a legend", [
      "Forty Thieves is also known as Napoleon at St Helena, after a story that Napoleon played it in exile. There is no firm proof that he did, but the game probably dates back to the nineteenth century.",
    ]],
    faq: [
      ["Can I move several cards at once?", "Only when you have empty columns to use as temporary space. The game then moves a short run for you, one card at a time."],
    ],
  },
  golf: {
    difficulty: "Medium",
    glance: [
      ["Cards", "One deck of 52"],
      ["Goal", "Clear all 35 cards from seven columns"],
      ["Moves", "One rank up or down; no wrapping from king to ace"],
      ["Stock", "16 cards, one pass"],
      ["Score", "Each card in a chain is worth one point more than the last"],
    ],
    strategy: ["How to score high at Golf", [
      "Before you play a card, look at what sits under it in every column and choose the path that keeps your chain alive longest.",
      "Watch the ends of the ranks. Only a queen can follow a king, and only a 2 can follow an ace.",
      "Count what you have seen. If three jacks are already gone, do not count on another jack to rescue a chain.",
      "Stock cards are your safety net, so use the columns as long as you can before turning one. Work down the longest columns first to keep your choices open.",
    ]],
    background: ["Why chains matter", [
      "A chain of five cards scores 1 + 2 + 3 + 4 + 5 = 15 points, while five separate single moves score 5. One long chain beats several short ones by a wide margin.",
    ]],
    faq: [
      ["Do suits matter in Golf?", "No. Only the rank counts, so any 8 can go on any 7 or 9."],
    ],
  },
  tripeaks: {
    difficulty: "Easy",
    glance: [
      ["Cards", "One deck of 52"],
      ["Goal", "Clear all 28 cards in the three peaks"],
      ["Moves", "One rank up or down; king and ace connect"],
      ["Stock", "23 cards, one pass"],
      ["Score", "Longer streaks score more"],
    ],
    strategy: ["How to win at TriPeaks", [
      "Eighteen cards start face down in the peaks. When two cards can be played, prefer the one that turns over a hidden card.",
      "Plan a chain before you start it. Because the ranks wrap around, a run can go queen, king, ace, 2 and back again.",
      "Clear the peaks evenly. Keeping cards open on all three sides gives you more choices than emptying one side first.",
      "The 23 stock cards are your only way out of a stall. Do not draw while a card on the peaks can still be played.",
    ]],
    background: ["A newer classic", [
      "Most solitaire games are old, but Robert Hogue invented TriPeaks in 1989, and it reached many people through Microsoft's game packs. Hogue's own analysis found that more than 90 percent of deals in his original game can be cleared.",
    ]],
    faq: [
      ["Can I play a king on an ace?", "Yes. In TriPeaks the ranks wrap around, so a king can go on an ace and an ace on a king."],
    ],
  },
  pyramid: {
    difficulty: "Hard",
    glance: [
      ["Cards", "One deck of 52"],
      ["Goal", "Remove all 28 cards of the pyramid"],
      ["Moves", "Pairs that add up to 13; kings go alone"],
      ["Stock", "24 cards, three passes"],
    ],
    strategy: ["How to win at Pyramid", [
      "Take kings as soon as they are uncovered. Removing one never costs you anything.",
      "Before you remove a pair, check which cards it frees. When a waste card and a pyramid card could both finish a pair, choose the one that opens more of the pyramid.",
      "Two cards that add to 13 cannot leave together if one of them lies on the other. That card needs its partner from somewhere else.",
      "A card is stuck for good if all four of its partners are in the small triangle above it, because they cannot be reached until it is gone. Spot those early. If a partner is still in the stock, your three passes are the chance to reach it.",
    ]],
    faq: [
      ["How many times can I go through the stock?", "Three. After the first and second pass you can turn the waste back over; after the third the stock stays empty."],
    ],
  },
};
