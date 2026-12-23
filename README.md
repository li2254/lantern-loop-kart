# Lantern Loop Kart

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/li2254/lantern-loop-kart/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/li2254/lantern-loop-kart/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

Built for [make.fun](https://make.fun).

Once a year, the harbor town of Lantern Loop strings ten thousand paper
lanterns over its streets, piers, bamboo hills and market rooftops — and
then, naturally, races karts underneath them. You are the newest driver in
the festival cup. Seven local rivals know every bend by heart. Drift the
switchbacks, slipstream down the pier, grab a glowing item box, and try not
to end up in a soap slick in front of the whole town.

A complete, original kart racer in **one static HTML file** — no downloads,
no network, no external assets. Every lantern, boat, bamboo stalk, kart and
firework is drawn in code on a Canvas 2D pseudo-3D road renderer, and every
sound is synthesized with WebAudio.

## How to play

Open `game/index.html` in a desktop browser. Pick a track, a kart, a mode
and a difficulty, then hit **START RACE**. Mouse/touch works for all menus;
on touch devices on-screen driving buttons appear.

| Control | Action |
|---|---|
| ↑ ↓ ← → / WASD | Accelerate, brake/reverse, steer |
| SHIFT or SPACE (hold) | Drift — hold through corners to charge blue → gold → pink boost tiers, release to fire |
| E | Use item |
| P / Esc | Pause |
| R | Restart race |
| M | Mute |

**Rocket start:** hold ↑ just as the countdown turns GO. Too early and your
engine stalls. Tuck in behind a rival to charge a **slipstream boost**.
Collect ★ coins for score, hit **? boxes** for items, and keep off the
grass/water — offroad and roadside bumps scrub your speed.

## Content

- **3 tracks**, each built from segment data (curves + hills) with its own
  palette and roadside props:
  - *Harbor Dusk* (584 segments) — lantern boats, pier houses, dusk water
  - *Bamboo Switchbacks* (466 segments) — mist, bamboo groves, fireflies
  - *Festival Rooftops* (478 segments) — market stalls and paper moons
- **3 karts** with distinct speed/acceleration/handling stats:
  Puffin (nimble), Comet (balanced), Lantern (top-end)
- **7 AI rivals** (Mika, Ren, Sora, Yuna, Kaito, Hina, Daichi) with racing
  lines, curve caution, overtaking avoidance, item use and mild
  rubber-banding
- **5 original items**: Lantern Flare (boost), Soap Slick (dropped trap),
  Coin Magnet, Bubble Shield (blocks one hit), Firecracker (slows the kart
  ahead) — grants favour racers who are behind
- **3 modes**: Single Race, Championship (all 3 tracks, 10-8-6-5-4-3-2-1
  points), Time Trial with a recorded best-lap **ghost** to chase
- **3 difficulties** (Casual / Standard / Festival Pro), 1/3/5 lap races
- Countdown with false-start stall + rocket start, drift boost tiers,
  slipstream, kart-kart bumps, offroad slowdown, wrong-way warning,
  minimap with live dots, position/lap/time/speed HUD, pause, results
  podium + standings with best laps, confetti finish
- Best laps, best race times, wins, ghost and mute saved in `localStorage`
- Synthesized audio: engine hum pitched by speed, drift screech, item and
  coin chimes, countdown beeps, finish fanfare

## Design notes

- **Renderer:** classic segment-based pseudo-3D projection (curve bend
  accumulation, hill crests with sprite clipping, distance fog), layered
  parallax sky/hills/town silhouettes, lantern arches strung over the road.
- **Physics:** speed/steer model with centrifugal push on curves, drift
  state with three charge tiers, boost/offroad/slow speed caps, collision
  push-apart with speed exchange.
- **Race logic:** checkpoint-gated lap counting (must pass half-way),
  position ranking by total progress, estimated finish times for the table.
- **Determinism:** a seeded mulberry32 RNG drives all randomness — same
  inputs always produce the same race. No `Math.random`, no wall-clock in
  game logic.
- **Test hooks:** `window.__game` exposes `state()`, `startRace()`,
  `step(dt, input)`, `giveItem()`, `teleport()`, `finishRace()`,
  `openTitle()`, `openResults()`, and `#shot=cover|title|drift|results`
  deterministic screenshot scenes.

## Files

- `game/index.html` — the entire game (single file, offline)
- `screenshots/` — cover, title, drift and results renders of the game's
  own drawing code
- `main.ts` — Node 22 staging entry that copies `game/` + `screenshots/`
  to the output directory and writes `dossier.json` via the official kit

## License

MIT — see `LICENSE`.
