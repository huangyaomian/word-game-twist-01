# FIB LETTER — One Letter Lies

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/huangyaomian/word-game-twist-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/huangyaomian/word-game-twist-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the [make.fun “Build a Word Game People Want to Play” bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). Pure static files — no build step, no network, plays offline in desktop Chrome.

## The twist

You are not guessing a word — you are **interrogating** one. Every round shows a clue and a real word in which **exactly one letter has been swapped for a wrong one: the fib**. Every letter is a suspect, and only one of them is lying. Accuse the lying tile, type the true letter, and press CHECK.

## How to play

1. Read the clue, look at the word. One letter is a fib.
2. **Click a tile** to accuse it, **type the true letter** (keyboard or the on-screen A–Z keys), then press **CHECK**.
3. Right tile + right letter: fib caught, **+100 points**. Wrong accusation costs one of your **3 tries** per round.
4. Mark a tile **TRUSTED** to rule it out while you narrow the search. A **HINT** points at the fib for −25 points.
5. **10 rounds.** Score 800+ for 3 stars.

**Controls:** mouse click to pick a tile · A–Z to type a letter · Enter to check · ← → to move between tiles · H for a hint.

## Play it

Serve `game/` with any static server and open `game/index.html`. For example,
from this directory:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

No install and no network is needed: every script, style and letter the page
uses lives under `game/`.

## Files

- `game/index.html` — the page (start screen, play screen, end screen)
- `game/styles.css` — the paper-and-ink detective look
- `game/words.js` — the word bank: 30 words with original one-line clues
- `game/game.js` — the game: fib picker, rounds, scoring, hints, keyboard
- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real browser renders: how-to-play, a round in progress, the end of a game

## License

MIT — see [LICENSE](LICENSE).
