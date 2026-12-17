# Super Cat Game — Pixel Mario-like, Level 1

A tiny Mario-like platformer built with [Phaser 3](https://github.com/phaserjs/phaser) —
but the hero is a **cat** 🐱. All sprites are generated at runtime from pixel grids —
no external image assets, no build step. Just open `index.html` (or play it on GitHub Pages).

## Controls
- **← / →** — move
- **Z / Space / ↑** — jump (hold for higher jumps)
- **Shift** — run
- **R** — restart

## Level 1 features
- 🍄 Mushroom power-up (makes you big — take one hit without dying, break bricks)
- 🪙 Coins (floating + inside `?` blocks)
- 👾 Goombas (гумбы) — stomp them
- 🐢 Koopas (черепахи) — stomp to a shell, then kick it
- `?` blocks, bricks, pipes, a goal flag

## Tech
- `index.html` — page shell + Phaser/game script tags
- `src/game.js` — all game logic and pixel-art definitions
- `vendor/phaser.min.js` — vendored Phaser 3.80.1 (runs offline, no npm)

## Run locally
Open `index.html` in a browser, or serve the folder:
```
python -m http.server 8000
```
then visit http://localhost:8000
