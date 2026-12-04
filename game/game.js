// game.js — FIB LETTER: one letter lies.
// The twist: every round shows a real word with exactly ONE letter swapped
// for a wrong one (the "fib"), plus a clue. The player must accuse the
// lying tile, type the true letter, and press CHECK. Honest tiles can be
// marked TRUSTED to narrow the search. Three wrong accusations per round;
// a hint points at the fib but costs points.
'use strict';

/* ---------- tiny seeded random, so ?seed= replays the same game ---------- */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickFib(word, rng) {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const pos = Math.floor(rng() * word.length);
  let wrong = letters[Math.floor(rng() * 26)];
  while (wrong === word[pos]) wrong = letters[Math.floor(rng() * 26)];
  return { pos, wrong, shown: word.slice(0, pos) + wrong + word.slice(pos + 1) };
}

function shuffle(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

/* ---------- game state ---------- */
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || Date.now() % 2147483647);
const rng = mulberry32(seed);

const deck = shuffle(WORD_BANK, rng).slice(0, ROUNDS_PER_GAME).map((entry) => {
  const fib = pickFib(entry.word, rng);
  return { ...entry, fibPos: fib.pos, fibLetter: fib.wrong, shown: fib.shown };
});

const state = {
  screen: 'start',
  round: 0,
  score: 0,
  attemptsLeft: 3,
  hintUsed: false,
  selected: 0,
  typed: '',
  trusted: new Set(),
  feedback: '',
  feedbackKind: '',
  solved: false,
  recap: [],
};

/* ---------- dom helpers ---------- */
const $ = (id) => document.getElementById(id);
const screens = { start: $('screen-start'), play: $('screen-play'), end: $('screen-end') };

function showScreen(name) {
  state.screen = name;
  for (const key of Object.keys(screens)) screens[key].classList.toggle('hidden', key !== name);
}

function current() { return deck[state.round]; }

/* ---------- rendering ---------- */
function renderTiles() {
  const round = current();
  const row = $('tiles');
  row.innerHTML = '';
  for (let i = 0; i < round.shown.length; i += 1) {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.type = 'button';
    tile.textContent = round.shown[i];
    if (state.trusted.has(i)) tile.classList.add('trusted');
    if (state.selected === i) tile.classList.add('selected');
    if (state.solved && i === round.fibPos) tile.classList.add('fib');
    if (state.solved && i !== round.fibPos) tile.classList.add('honest');
    tile.addEventListener('click', () => {
      state.selected = i;
      state.typed = '';
      renderTiles();
      renderPanel();
    });
    row.appendChild(tile);
  }
}

function renderPanel() {
  const round = current();
  $('round-label').textContent = `Round ${state.round + 1} of ${ROUNDS_PER_GAME}`;
  $('clue').textContent = round.clue;
  $('score').textContent = `Score ${state.score}`;
  $('tries').textContent = `Tries left ${state.attemptsLeft}`;
  $('accused').textContent = state.typed
    ? `You accuse tile ${state.selected + 1} (“${round.shown[state.selected]}”) — it should be “${state.typed}”.`
    : `Tile ${state.selected + 1} (“${round.shown[state.selected]}”) is selected. Type its true letter.`;
  const fb = $('feedback');
  fb.textContent = state.feedback;
  fb.className = `feedback ${state.feedbackKind}`;
  $('hint-btn').disabled = state.hintUsed || state.solved;
  $('trust-btn').disabled = state.solved;
  $('check-btn').disabled = state.solved || !state.typed;
  $('next-btn').classList.toggle('hidden', !state.solved);
  $('check-btn').classList.toggle('hidden', state.solved);
  $('trust-btn').classList.toggle('hidden', state.solved);
  $('hint-btn').classList.toggle('hidden', state.solved);
}

function renderProgress() {
  const dots = $('progress');
  dots.innerHTML = '';
  deck.forEach((entry, i) => {
    const dot = document.createElement('span');
    dot.className = 'dot';
    if (i < state.round) dot.classList.add(state.recap[i].won ? 'won' : 'lost');
    if (i === state.round) dot.classList.add('now');
    dot.textContent = String(i + 1);
    dots.appendChild(dot);
  });
}

function renderAll() {
  renderTiles();
  renderPanel();
  renderProgress();
}

/* ---------- round flow ---------- */
function startRound() {
  state.attemptsLeft = 3;
  state.hintUsed = false;
  state.selected = 0;
  state.typed = '';
  state.trusted = new Set();
  state.feedback = 'One letter in this word is lying. Find it!';
  state.feedbackKind = '';
  state.solved = false;
  showScreen('play');
  renderAll();
}

function checkAccusation() {
  const round = current();
  if (state.solved || !state.typed) return;
  if (state.selected !== round.fibPos) {
    state.attemptsLeft -= 1;
    state.trusted.add(state.selected);
    state.feedback = `“${round.shown[state.selected]}” is honest — that tile tells the truth. ${state.attemptsLeft} ${state.attemptsLeft === 1 ? 'try' : 'tries'} left.`;
    state.feedbackKind = 'bad';
    state.typed = '';
  } else if (state.typed !== round.word[round.fibPos]) {
    state.attemptsLeft -= 1;
    state.feedback = `Right tile — but “${state.typed}” is not the true letter. ${state.attemptsLeft} ${state.attemptsLeft === 1 ? 'try' : 'tries'} left.`;
    state.feedbackKind = 'bad';
    state.typed = '';
  } else {
    const points = 100 - (3 - state.attemptsLeft) * 15 - (state.hintUsed ? 25 : 0);
    state.score += points;
    state.solved = true;
    state.recap.push({ word: round.word, shown: round.shown, won: true, points });
    state.feedback = `Caught it! The fib was “${round.fibLetter}” — the word is ${round.word}. +${points} points.`;
    state.feedbackKind = 'good';
  }
  if (!state.solved && state.attemptsLeft <= 0) {
    state.solved = true;
    state.recap.push({ word: round.word, shown: round.shown, won: false, points: 0 });
    state.feedback = `Out of tries! The fib was tile ${round.fibPos + 1} (“${round.fibLetter}”) — the word is ${round.word}.`;
    state.feedbackKind = 'bad';
  }
  renderAll();
}

function nextRound() {
  if (state.round + 1 >= ROUNDS_PER_GAME) return endGame();
  state.round += 1;
  startRound();
}

function endGame() {
  const won = state.recap.filter((r) => r.won).length;
  const max = ROUNDS_PER_GAME * 100;
  const stars = state.score >= 800 ? 3 : state.score >= 550 ? 2 : 1;
  $('final-score').textContent = `${state.score} / ${max}`;
  $('final-words').textContent = `${won} of ${ROUNDS_PER_GAME} fibs caught`;
  $('final-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  const verdict = $('final-verdict');
  verdict.textContent = stars === 3
    ? 'Master Fib-Catcher! Not a single lie slipped past you.'
    : stars === 2
      ? 'Sharp eyes! A few fibs still got away — play again to catch them all.'
      : 'The fibs fooled you this time. Trust no letter — play again!';
  const list = $('recap');
  list.innerHTML = '';
  state.recap.forEach((r) => {
    const li = document.createElement('li');
    li.textContent = `${r.won ? '✓' : '✗'} ${r.shown} → ${r.word}  (${r.won ? `+${r.points}` : '0'})`;
    li.className = r.won ? 'won' : 'lost';
    list.appendChild(li);
  });
  showScreen('end');
}

/* ---------- hint & trust ---------- */
function useHint() {
  const round = current();
  if (state.hintUsed || state.solved) return;
  state.hintUsed = true;
  state.selected = round.fibPos;
  state.feedback = `Hint (−25 pts): the fib is tile ${round.fibPos + 1}. Now type its true letter.`;
  state.feedbackKind = 'hint';
  renderAll();
}

function trustSelected() {
  if (state.solved) return;
  state.trusted.add(state.selected);
  state.feedback = `Tile ${state.selected + 1} marked TRUSTED — you believe it tells the truth.`;
  state.feedbackKind = '';
  renderAll();
}

/* ---------- on-screen keyboard ---------- */
function buildKeyboard() {
  const kb = $('keyboard');
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((letter) => {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'key';
    key.textContent = letter;
    key.addEventListener('click', () => typeLetter(letter));
    kb.appendChild(key);
  });
}

function typeLetter(letter) {
  if (state.screen !== 'play' || state.solved) return;
  state.typed = letter;
  renderPanel();
}

/* ---------- wiring ---------- */
$('start-btn').addEventListener('click', () => { state.round = 0; state.score = 0; state.recap = []; startRound(); });
$('check-btn').addEventListener('click', checkAccusation);
$('next-btn').addEventListener('click', nextRound);
$('hint-btn').addEventListener('click', useHint);
$('trust-btn').addEventListener('click', trustSelected);
$('again-btn').addEventListener('click', () => { state.round = 0; state.score = 0; state.recap = []; startRound(); });
$('how-btn').addEventListener('click', () => showScreen('start'));

document.addEventListener('keydown', (ev) => {
  if (state.screen !== 'play') {
    if (ev.key === 'Enter' && state.screen === 'start') $('start-btn').click();
    if (ev.key === 'Enter' && state.screen === 'end') $('again-btn').click();
    return;
  }
  if (/^[a-zA-Z]$/.test(ev.key)) typeLetter(ev.key.toUpperCase());
  else if (ev.key === 'Enter') { if (state.solved) nextRound(); else checkAccusation(); }
  else if (ev.key === 'Backspace') { state.typed = ''; renderPanel(); }
  else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
    const round = current();
    state.selected = (state.selected + (ev.key === 'ArrowRight' ? 1 : -1) + round.shown.length) % round.shown.length;
    state.typed = '';
    renderAll();
  } else if (ev.key.toLowerCase() === 'h') useHint();
});

buildKeyboard();
window.__shotReady = true;

/* ---------- ?shot= scenes: real renders of the game in a set state ---------- */
const shot = params.get('shot');
if (shot === 'play') {
  // Mid-game: round 4, one honest tile already exposed, one accusation pending.
  state.round = 3;
  state.score = 245;
  state.attemptsLeft = 2;
  state.trusted = new Set([0]);
  state.selected = 2;
  state.typed = 'E';
  state.feedback = '“G” is honest — that tile tells the truth. 2 tries left.';
  state.feedbackKind = 'bad';
  state.recap = deck.slice(0, 3).map((entry, i) => ({ word: entry.word, shown: entry.shown, won: i !== 1, points: i === 1 ? 0 : 85 }));
  showScreen('play');
  renderAll();
} else if (shot === 'end') {
  state.score = 760;
  state.recap = deck.slice(0, ROUNDS_PER_GAME).map((entry, i) => ({
    word: entry.word, shown: entry.shown, won: i !== 4 && i !== 7, points: i === 4 || i === 7 ? 0 : 95,
  }));
  endGame();
}
