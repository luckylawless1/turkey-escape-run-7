# Turkey Run 7: The Great Thanksgiving Breakout — Midnight Kitchen

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/luckylawless1/turkey-escape-run-7/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/luckylawless1/turkey-escape-run-7/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original turkey escape game for make.fun's `turkey-run-game-01`
($250, blind rounds). You are a turkey escaping becoming Thanksgiving
dinner: run 2600 m from the farmyard, through the Pumpkin Patch, the
Cornfield, the Barnyard, Dawn Meadow and the Golden Field, and slip out of
the **Midnight Kitchen** — past the ovens, the swinging cleavers, the knives
the Chef hurls at you, and the Chef himself — out the window to freedom.

## Play

Open `game/index.html` in desktop Chrome (or `node serve.ts`, then
http://localhost:8080). No network, no build step, no assets: every sound
is synthesised live with WebAudio.

- **SPACE** jump, flap twice mid-air, hold to glide
- **SHIFT** dash (stamina)
- **↓** roll on open ground — or hide in a haystack when one is near
- **G** Gobble Blast when the feather meter is full (5 feathers): shoves the
  farmer back and scatters the falling knives
- **F** Feather Shield (3 feathers): a golden bubble that blocks one hit
- **P** pause, **R** restart, **ENTER** start

## The run

- **7 stages, 2600 m** — the final stage is the Midnight Kitchen, with its
  own night palette, hanging pans, tiled floor, faster music, and the Chef:
  the farmer in a toque, quicker on his feet and swinging a cleaver.
- **New in v7: the Chef's thrown knives** — in the kitchen the Chef hurls
  carving knives at the turkey, faster than the run itself. Jump clean over
  one (feet above the blade) or roll under it.
- **New in v7: CLOSE! near-misses** — threading past a live hazard within a
  hair's breadth earns +50 points and a cheer, once per hazard. Late jumps,
  low glides and last-heartbeat rolls finally pay.
- **New in v7: the double flap** — two mid-air flaps now, so a mistimed jump
  can still be saved, and a second flap lifts the turkey again.
- **New in v7: golden feathers** — rare, glowing, worth +2 on the gobble
  meter and 300 points, hiding in the Dawn Meadow, the Golden Field and the
  kitchen.
- **New hazard: the cleaver** — a pendulum blade from the kitchen ceiling.
  Pass when it swings high, or take the hit on your shield.
- **New pickup: the gravy boat** (500 pts, kitchen only), beside the
  cornucopia (800) and acorns of the Golden Field.
- **New mechanic: the Feather Shield** — spend 3 feathers for 6 seconds of
  one-hit protection. Feathers are also the Gobble Blast's fuel, so every
  shield is a choice: defence now, or a blast later.
- The farmer trails, grows suspicious, searches and chases; **Buster** the
  dog winds up and lunges past 120 m; **Mittens** the cat stalks, crouches
  and pounces past 500 m. Haystack stealth, dash + stamina, combo up to
  x5, corn / pie / wishbone / cranberry FEAST RUSH, knife rain, ovens,
  pumpkins, mud, streams, ditches, scarecrows, rolling bales, the combine
  harvester (roll under its blades or glide over it), and a full end screen
  — caught or escaped — with your run's stats and a restart.

## Files

- `game/src/config.js` — tuning and the 7-stage table
- `game/src/random.js` — seeded RNG (a seed replays the same farm)
- `game/src/input.js` — keyboard state and one-shot presses
- `game/src/world.js` — chunk spawning, knife rain, harvester, cleavers, thrown knives
- `game/src/physics.js` — the turkey, collisions, pickups, near-misses, score, the chase gap
- `game/src/dog.js` — Buster's trail / windup / lunge / sniff
- `game/src/cat.js` — Mittens' stalk / crouch / pounce / retreat
- `game/src/farmer.js` — the farmer's trail / suspicious / search / chase (Chef in the kitchen)
- `game/src/render.js` — every frame, drawn from scratch on one canvas
- `game/src/hud.js` — score, hearts, stamina, gobble meter, shield, close calls, warnings
- `game/src/audio.js` — synthesised SFX and the per-stage music sequencer
- `game/src/main.js` — state, frame loop, staged screenshot scenes, debug hooks
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes the dossier)
- `serve.ts` — tiny static server for local play

## Screenshots

The four screenshots in `screenshots/` are real renders of this game's own
code, taken by the playtest driver (`playtest.cjs` in the workspace, not
shipped here).
