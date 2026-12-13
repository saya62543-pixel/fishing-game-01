# Lantern Tide

![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/saya62543-pixel/fishing-game-01/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/saya62543-pixel/fishing-game-01/reward.svg)

Entry for [Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200) on make.fun.

A dawn-to-dusk fishing day on a lantern-lit dock. Charge your cast, read the
bobber rings (nibbles are not the bite), strike on the plunge, then reel
against a line-tension meter that surges with the fish. Three spots matter —
Reed Shallows at dawn, the deep Lantern Pool at dusk, Rocky Falls for
sideways fighters — and eight original species fill a counted day log that
shows exactly what the day was worth. Spend coins in the dock shop on a cedar
rod, firefly lure, silk line and cedar creel; each changes the cast, the bite
or the fight.

## Play

Serve `game/` with any static server, or run `node serve.ts` and open
http://localhost:8080. No network requests, no build step.

- **SPACE / mouse hold** — charge the cast, release to throw
- **SPACE / click on the plunge** — set the hook
- **Hold to reel, release in the red** — land the fish without snapping
- **A/D or mouse** — aim · **1/2/3** — fishing spot · **S** — dock shop
- **Enter** — end the day and count the creel · **R** — fish another day

## Structure

- `game/src/config.js` — species, spots, gear tables
- `game/src/world.js` — cast / bite / fight / land / sell rules
- `game/src/render.js` — lake, dock angler, fish, log and shop drawing
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — WebAudio plucks and splashes, no audio files
- `game/src/shots.js` — deterministic screenshot scenes
- `main.ts` — hands `game/` + `screenshots/` in and writes the dossier
