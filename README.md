# EMBER & FROST — Elemental Duel

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Rendarpn/ember-frost/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Rendarpn/ember-frost/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A complete, playable two-player elemental fighting game for the make.fun
`best-two-player-fighting-game-20261129-1200` bounty. Two fighters, one
keyboard, best of 3 rounds, 60 seconds per round — on a battlefield that is
literally split between lava and ice, and whose floor changes state as you
fight.

## The fighters

- **EMBER (P1)** — the magma brawler. Dark volcanic armor with glowing magma
  cracks, giant flaming fists, horned helm. Heavy close-range pressure.
- **FROST (P2)** — the glacial duelist. Translucent crystalline armor, a long
  ice sword, a waving frozen cloak, glowing cyan eyes. Fast swordplay and
  spacing control.

## Controls

| | P1 — Ember | P2 — Frost |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab | F | J |
| Heavy | G | K |
| Special (50 meter) | H | L |

Press Enter to start, Enter again for a rematch. `?demo=1` runs an autopilot
match; `?shot=cover|fight|special|result` stages the four submission
screenshots from real game state.

## Systems

- **Real combat** — hitbox vs hurtbox every frame, startup/active/recovery
  frames at 60fps, hit-stop, knockback, combos, chip damage through block,
  jump attacks, KO slow motion, round transitions.
- **Elemental terrain** — a 20-tile grid (lava / neutral / ice). Meter
  charges +2/s on your own terrain, +1/s neutral, +0.5/s on enemy terrain.
  Specials convert tiles around the caster (radius 3).
- **Status effects** — BURN (3s, 2 dmg/s) from Ember's heavy/special;
  FREEZE (2s, −40% speed) from Frost's heavy/special.
- **Hazards** — a rotating scheduler (lava eruption, ice spike, falling
  debris, thermal shock, elemental surge) with a 2-second warning and a
  marked danger zone, plus a lava fissure that spreads every 15 seconds
  after a 7-second "CRACK SPREADS" warning.
- **HUD & stats** — health, timer, round pips, meters with charge rate,
  terrain bar, status icons, move list with real frame data, damage log,
  last-input display, round history, and end-of-match statistics (damage,
  max combo, blocks, specials, BURN/FREEZE counts, tiles converted, hazard
  dodges) — all computed from actual gameplay.

## Move list (frame data = implemented data, see `game/src/moves.js`)

| Fighter | Move | Dmg | Range | Startup/Active/Recovery | Effect |
|---|---|---|---|---|---|
| Ember | Flame Jab | 8 | 120 | 6/4/10 | FIRE |
| Ember | Magma Breaker | 18 | 150 | 14/5/22 | FIRE + BURN |
| Ember | Inferno Burst (special) | 14 | 220 | 18/6/28 | FIRE + BURN, ice→lava |
| Frost | Frost Slash | 12 | 140 | 5/4/9 | ICE |
| Frost | Glacier Pierce | 16 | 200 | 12/5/20 | ICE + FREEZE |
| Frost | Absolute Zero (special) | 12 | 240 | 18/6/26 | ICE + FREEZE, lava→ice |

## Run it

Serve `game/` with any static server and open `game/index.html`, e.g.:

```
cd game && python3 -m http.server 8000
```

No build step, no dependencies, no network requests. `main.ts` (kit
scaffolding) copies `game/` + `screenshots/` to the output directory and
writes the dossier:

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page + canvas
- `game/src/config.js` — constants, terrain, economy
- `game/src/moves.js` — the move table (single source of truth for combat + HUD)
- `game/src/fighter.js` — fighter state machine, statuses, combat
- `game/src/physics.js` — hitbox / hurtbox resolution
- `game/src/input.js` — two-player keyboard input
- `game/src/stage.js` — terrain grid, fissures, hazards, particles
- `game/src/render.js` — stage + layered fighter rendering
- `game/src/hud.js` — HUD, side panels, banners, result screen
- `game/src/audio.js` — synthesized WebAudio effects (no files)
- `game/src/shots.js` — deterministic `?shot=` screenshot scenes
- `game/src/main.js` — match flow, meter economy, autopilot, game loop
- `screenshots/` — the four submission screenshots (real game renders)
- `vendor/makefun-game.ts`, `main.ts`, `LICENSE` — kit scaffolding (unchanged)

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=tybbfbne&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
