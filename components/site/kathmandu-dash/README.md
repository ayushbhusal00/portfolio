# Kathmandu Dash

A small endless skateboarding game for the portfolio footer. A four-armed bronze
dancer skates along a mosaic floor past a carved stone arcade. Before a run she
dances kathak on her board.

The art is three images, built by scripts in `scripts/game/` from the sources in
`scripts/game/source/`:

| File | From | Built by |
| --- | --- | --- |
| `public/game/arcade.webp` (~110 KB) | `arcade-bg.png`, cropped pillar to pillar so it loops | `build-background.mjs` |
| `public/game/mosaic.webp` (~10 KB) | `mosaic-floor.png`, one band | `build-background.mjs` |
| `public/game/dancer.webp` (~300 KB) | `dancer-sheet.png`: 6 skate, 7 jump, 8 kathak frames | `slice-dancer.mjs` (also writes `dancer-data.ts`) |
| `public/game/asur.webp` (~100 KB) | `asur-sheet.png`: 8 idle frames, mirrored to face the skater | `slice-asur.mjs` (also writes `asur-data.ts`) |

Both slicers use `slice-sheet.mjs`.


## How it works

- **Lazy by default.** `index.tsx` renders a 3:1 placeholder. The engine loads only
  when the game is within 400px of the viewport, or when the visitor presses Play.
- **Canvas engine, no React in the loop.** Fixed 960×320 virtual resolution. The
  backing store scales in quarter steps (1×–3×) so cached tiles stay whole device
  pixels wide and never show seams. Fixed 120 Hz step inside `requestAnimationFrame`.
  While idle and on screen, only the dancer animates: the simulation is skipped and
  the frame is redrawn about 14 times a second. The loop stops when the game is off
  screen, paused, hidden or after the crash animation ends.
- **Two backdrop layers.** The arcade image scrolls at 0.45× and the mosaic floor
  at 1×, each tiled across the 960px-wide view.
- **Dancer.** Sprite cells from `dancer.webp`: kathak while idle, a skate loop that
  speeds up with the run, jump cells picked by vertical speed, a landing cell, and a
  backwards tip on a crash.
- **Obstacles.** A stone Asur statue on its pedestal, planted on the floor. It loops
  its idle snarl (each statue starts on its own frame) and never moves. One per
  cluster. The hitbox covers the pedestal and body, not the raised claws. The gap to
  the next statue is always at least
  `speed × (airTime + cooldown + reaction) + width`, so every one can be jumped.
- **Scoring.** Distance ÷ 10. Best score saved in `localStorage` (`kd-best`).
- **States.** `idle` (still scene with a Play pill) → `intro` → `playing` → `over`.
  A run pauses when the tab is hidden.
- **Input.** Space, Arrow Up, click and tap jump. Hold for a full jump, release early
  for a short hop. Keys are captured only while the game has focus or a run is live.
- **Audio.** WebAudio synth effects, no files. Mute saved in `kd-muted`.
- **Reduced motion.** The idle dance and intro roll hold still. The game stays playable.

## Files

| Path | What |
| --- | --- |
| `index.tsx` | React wrapper: lazy loading, overlays, keyboard/touch, mute, aria-live |
| `engine.ts` | Game engine and drawing (vanilla TS) |
| `dancer-data.ts`, `asur-data.ts` | Generated: sprite cell size and frames per clip |
| `audio.ts` | WebAudio sound effects |

`sprite-data.ts`, `scripts/game/generate-sprites.mjs`, `png.mjs` and the PNGs in
`public/game/` belong to the old pixel-art version and are no longer used.
