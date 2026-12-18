# LANTERN DUEL

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/RizqiAlm/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/RizqiAlm/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A card duel on a floating night market. Cream cards with gold edges on an
ink-teal table, paper lanterns for life, and three rivals who telegraph
every move — Sela the Net-Mender, Captain Rook of the Black Barge, and
Mother Vesper, the Lantern Queen.

Entry for the make.fun bounty
[best-card-game-20261218-0000](https://make.fun/bounty/best-card-game-20261218-0000).

## How it plays

- **28 unique cards** in three families: ▲ Ember attacks and Burn,
  ● Tide blocks, shields and heals, ◆ Gilt draws, gains energy and poisons.
- A 34-card deck with discard and reshuffle, 3 energy a turn, a 5-card hand.
- The rival's **intent is always shown** — block the big hit, cleanse the
  burn, race the rest.
- Play **3 cards in one turn** to trigger a Lantern Chain burst.
- Status effects: Burn, Poison, Block, Shield. Score, win and loss screens,
  restart, tutorial overlay, synthesised WebAudio sound, no external files.

Controls: click a card to play it, or press **1–5** to select and **Enter**
to play; **E** ends the turn, **M** mutes, **H** opens help.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

Static files under `game/`, no build step, no network requests.
