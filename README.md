# Lentera Terakhir

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/weinbrush/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/weinbrush/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A tiny original point-and-click game, painted in SVG at a lighthouse keeper's
cottage porch at dusk. Mira's lantern has gone out at the worst tide — oil it,
unlock the lamp room, find the flint, and light it again before dark. Milo the
cat remembers whether you were kind to him.

Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

## Run it

Serve `game/` with any static server and open `game/index.html` in a desktop
browser — no build step, no network requests, no assets to download:

```sh
node serve.ts
# open http://localhost:8080
```

Play with mouse, touch or keyboard: click/tap the scene to look and use
things, Tab cycles the three hotspots, Enter uses one, 1–3 pick an inventory
item, Esc cancels, H hints, R restarts. Sound is synthesized in the browser
(Web Audio); the mute button is in the header. A title screen opens the game
with the story and how to play; lighting the lantern ends it with a win
screen and a Play Again button.

## How it is laid out

- `game/index.html` + `game/style.css` — the page and the look.
- `game/src/config.js` — the scene data: hotspots, items, every dialogue line.
- `game/src/state.js` — flags, inventory, and Milo's memory.
- `game/src/render.js` — the painted SVG scene, dialogue box, inventory strip.
- `game/src/input.js` — mouse, touch + keyboard, and the cursor that names its target.
- `game/src/puzzle.js` — the puzzle rules: oil, key, flint, light.
- `game/src/audio.js` — synthesized waves, music box and chimes (Web Audio, no audio files).
- `game/src/shots.js` — deterministic staging for the screenshots (`?shot=`).
- `game/src/main.js` — boot, title screen and the animation loop.
- `game/assets/icons/` — bundled inventory icons (see Attribution below).
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with the kit's vendored library.

## Attribution

The scene, the characters Mira and Milo, and all sound are original work made
for this game. The inventory icons are bundled from game-icons.net and are
used under the Creative Commons Attribution 3.0 licence (CC BY 3.0), recoloured
to the game's palette and credited here and in the game itself:

- `game/assets/icons/key.svg` — "Key" by Lorc, game-icons.net (CC BY 3.0)
- `game/assets/icons/oil.svg` — "Jerrycan" by Delapouite, game-icons.net (CC BY 3.0)
- `game/assets/icons/flint.svg` — "Flint Spark" by Delapouite, game-icons.net (CC BY 3.0)
- `game/assets/icons/lantern.svg` — "Lantern" by Lorc, game-icons.net (CC BY 3.0)

Source: the game-icons/icons repository on GitHub (github.com/game-icons/icons),
files `lorc/key.svg`, `delapouite/jerrycan.svg`, `delapouite/flint-spark.svg`
and `lorc/lantern.svg`. Licence text: creativecommons.org/licenses/by/3.0/.

No other third-party assets are used. No AI-generated images are used.

## Screenshots

`screenshots/` holds 4 shots of the game running in a desktop browser
(1280×720): the opening scene, the oiled lantern, the open lamp room, and the
lit lantern — the first by name is the cover.

---

<sub>Entered on [make.fun](https://make.fun/?ref=weinbrush&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
