// words.js — the word bank for FIB LETTER.
// Every entry is an everyday English word with a one-line clue written for
// this game. The game shows the word with exactly one letter swapped out
// (the "fib"), and the player must find and fix that letter.
'use strict';

const WORD_BANK = [
  { word: 'APPLE', clue: 'Keeps the doctor away, so the saying goes' },
  { word: 'OCEAN', clue: 'Most of Earth is covered by it' },
  { word: 'GUITAR', clue: 'Six strings, strummed or plucked' },
  { word: 'ROCKET', clue: 'Blasts off toward the stars' },
  { word: 'PUZZLE', clue: 'Pieces that fit together to show a picture' },
  { word: 'LANTERN', clue: 'A portable light with a handle' },
  { word: 'BRIDGE', clue: 'It spans a river so you can cross' },
  { word: 'CASTLE', clue: "A king's stone fortress" },
  { word: 'DESERT', clue: 'Miles of sand, almost no rain' },
  { word: 'FALCON', clue: 'A swift hunting bird' },
  { word: 'GARDEN', clue: 'Where flowers and vegetables grow' },
  { word: 'HARBOR', clue: 'Where ships shelter from a storm' },
  { word: 'ISLAND', clue: 'Land with water all around it' },
  { word: 'JUNGLE', clue: 'A dense, tangled rainforest' },
  { word: 'KITTEN', clue: 'A baby cat' },
  { word: 'LADDER', clue: 'You climb it to reach high shelves' },
  { word: 'MAGNET', clue: 'It pulls iron close without touching' },
  { word: 'NEEDLE', clue: 'It sews cloth with thread' },
  { word: 'ORANGE', clue: 'A citrus fruit, also a colour' },
  { word: 'PIRATE', clue: 'Sails the seas hunting treasure' },
  { word: 'QUEEN', clue: 'She wears the crown beside the king' },
  { word: 'RAINBOW', clue: 'Colours arched across the sky after rain' },
  { word: 'SADDLE', clue: 'You sit on it to ride a horse' },
  { word: 'TIGER', clue: 'A big striped cat of Asia' },
  { word: 'UMBRELLA', clue: 'Keeps the rain off your head' },
  { word: 'VOLCANO', clue: 'A mountain that can erupt with lava' },
  { word: 'WINDOW', clue: 'Glass you look through in a wall' },
  { word: 'YOGURT', clue: 'Thick, tangy milk in a small pot' },
  { word: 'ZIPPER', clue: 'Teeth that close your jacket' },
  { word: 'ANCHOR', clue: 'Holds a ship still in the bay' },
];

// How many rounds one game lasts.
const ROUNDS_PER_GAME = 10;
