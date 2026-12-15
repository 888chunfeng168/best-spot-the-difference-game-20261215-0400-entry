# Second Look — The Twinlight Gallery

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/888chunfeng168/best-spot-the-difference-game-20261215-0400-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/888chunfeng168/best-spot-the-difference-game-20261215-0400-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Every painting in the Twinlight Gallery hangs beside its twin — and one of
them is lying. **Second Look** is a spot-the-difference game with four
hand-painted scenes (every pixel drawn in code, every sound synthesised,
zero network requests), 36 differences, and a clock that does not forgive.

## The paintings

1. **Harbor Dawn** — 8 differences, 3:00. A fishing port, a fibbing lighthouse.
2. **Alpine Village** — 9 differences, 2:50. Sheep, smoke, a restless cable car.
3. **The Glasshouse** — 9 differences, 2:40. Orchids, a fountain, one unbothered cat.
4. **Night Market** — 10 differences, 2:30. Lanterns, noodles, an observatory.

Differences mix colour swaps, missing or extra objects, moves, resizes,
pattern changes and flips, so no single scanning trick carries you through.
Solving a painting unlocks the next; stars, best scores and progress are
kept in `localStorage`.

## How to play

- Click **either** twin where they disagree — both get circled, your combo
  climbs, and the chime climbs with it.
- A wrong mark costs **5 seconds** and breaks the combo.
- **Hint** (3 per scene) pulses near a hiding spot without giving it away.
- **Magnifier** zooms both twins at the same spot, so you can compare detail.
- Keyboard: arrows move the crosshair, `Enter`/`Space` marks, `H` hint,
  `M` magnifier, `P`/`Esc` pause.
- The last 30 seconds tick, pulse red and heartbeat. Finish with time to
  spare for a time bonus and up to three stars.
- Every lie you catch is named in a chip under the frames, and the big
  counter always shows how many are still hiding. `0` mutes the gallery.

## Run it

The game is plain static files — serve `game/` with any static server and
open it in a desktop browser:

```sh
npx serve game        # or: python3 -m http.server -d game
```

No build step, no dependencies, no network: `game/index.html` plus the ES
modules in `game/src/` (`scenes.js` paints, `paint-kit.js` brushes,
`audio.js` synthesises, `main.js` runs the game).

## Handing in (make.fun)

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`dossier.json` with the kit's `vendor/makefun-game.ts`. Locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the gallery page (HUD, frames, title, overlays)
- `game/src/scenes.js` — the four painters and their 36 differences
- `game/src/paint-kit.js` — shared canvas brushes
- `game/src/audio.js` — WebAudio-synthesised chimes, thuds and ambience
- `game/src/main.js` — game flow, marking, hints, magnifier, keyboard, saves
- `screenshots/` — real browser renders of the game, cover first

MIT licensed — see [LICENSE](LICENSE).
