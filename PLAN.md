# Boggle — Project Plan / Handoff

## What this is
A Boggle webapp built with **Svelte 5 (runes)** + **three.js**, bundled with **Vite**.
16 dice in a 4×4 grid, viewed from directly above (orthographic camera).
No animations — the scene renders on demand only (after shuffle / resize).

## Run it
```bash
npm install
npm run dev      # dev server
npm run build    # production build (verified working)
```

## Key files
| File | Purpose |
|---|---|
| `src/lib/defaults.js` | **The 16 default dice (6 letters each).** Used by the config dialog's "Set to default" button and as the localStorage fallback. Face order = BoxGeometry material order `[+X, -X, +Y, -Y, +Z, -Z]`; order only affects adjacency, not which face shows (orientations are randomized). |
| `src/lib/board.js` | three.js board: **rounded dice** (`RoundedBoxGeometry`, 6 material groups = one letter texture per face), flat cream faces with subtle border, `MeshStandardMaterial`, **camera tilted slightly toward the bottom of the screen** (ortho, ~14°) so the front sides of the dice are visible; gap widened to 0.28 so the side strips don't overlap the next row. `shuffle()` (Fisher-Yates position permutation + random quarter-turn orientation per cube), `setDice()` (live letter swap), `resize()`, `destroy()`. |
| `src/lib/ConfigDialog.svelte` | Modal popup: 16 dice × 6 letter inputs with validation, timer duration (min/sec) inputs, "Set to default" (dice only), Cancel/Apply, Esc/backdrop close. |
| `src/lib/Timer.svelte` | Countdown timer: Start/Pause/Reset, timestamp-based ticking, "Time's up!" state, WebAudio end chime (skippable via `soundEnabled`), `onFinish` callback. Right sidebar on wide screens (≥768px), bottom bar on small ones. |
| `src/App.svelte` | CSS-grid layout (header / board / timer-slot). Header with **Configure** / **Shuffle** buttons. End-of-timer overlay popup (closes on outside click / Esc). Dice, timer duration and sound toggle persisted in `localStorage` (`wordsquare.dice`, `wordsquare.timerDuration`, `wordsquare.sound`). Svelte 5 `$state`/`$effect`; board lifecycle in an effect with cleanup. |

## Done (iteration 1)
- [x] 4×4 grid of cubes rendered top-down, letters as canvas textures on all 6 faces
- [x] Shuffle button: permutes cube positions AND randomizes each cube's orientation
- [x] Responsive (ResizeObserver keeps the square board fully visible)
- [x] Git repo initialized; build verified

## Done (iteration 2)
- [x] **Configurable dice letters** via modal popup (Configure button in header)
- [x] 16×6 letter inputs, A–Z validation, Apply/Cancel, Esc & backdrop close
- [x] "Set to default" restores the built-in `DEFAULT_DICE` (the original hardcoded letters)
- [x] Letters persisted to localStorage (validated on load; corrupt data falls back to defaults)
- [x] Live update via `board.setDice()` — no board rebuild, positions kept

## Done (iteration 3)
- [x] Countdown timer (Start/Pause/Reset, accurate across tab switches, "Time's up!" state)
- [x] Timer on the **right** (sidebar) on wide screens ≥768px, **bottom bar** on small screens (CSS grid in App.svelte)
- [x] Duration editable in the config dialog (min + sec inputs, validated 1s–59min)
- [x] Default duration **2 minutes**; persisted to localStorage
- [x] End-of-timer notification sound (WebAudio two-tone chime, no asset files), toggleable in config, persisted
- [x] Central "Time's up!" popup on timer end — greys out the field, closes by clicking outside (or Esc)

## Done (iteration 4 — dice look like real dice)
- [x] **Proper Boggle letter distribution** as the new built-in defaults (`src/lib/defaults.js`)
- [x] Rounded cube geometry (`RoundedBoxGeometry` from three addons) instead of sharp `BoxGeometry` — keeps the 6 material groups, so per-face letter textures are unchanged
- [x] `MeshStandardMaterial` (roughness 0.5) instead of Lambert → subtle specular highlights on the rounded edges
- [x] **Camera tilted slightly toward the bottom of the screen** (~14°, still orthographic) — a straight top-down view hides the cube sides entirely, so no face shading can fake depth; the tilt makes the front sides genuinely visible and lit
- [x] Gap widened 0.22 → 0.28 so each die's projected side strip doesn't overlap the next row
- [x] Face textures kept flat & clean (cream + subtle border); baked-in vignette/emboss shading removed (looked fake without real depth cues)
- [x] No shadows (removed again — revisit later if wanted)
- [x] Still on-demand rendering (no animation loop)
- [x] Build verified

## Next iterations (suggested order)
1. ~**Real dice letters** — user provides them (can now be entered via the config dialog; `src/lib/defaults.js` holds the built-in fallback).~ -> DONE
2. (**Language/country-specific defaults** — e.g. DE dice sets selectable in the config dialog (future). Not really relevant right now)
3. ~***Polish*** make the dice look like dice (3d cubes).~ -> DONE
4. **Polish 2** — subtle animations (currently explicitly none).
--------------- ("play against computer" extension, not relevant for now) ---
5. **Word input** — keyboard/onscreen input for the currently selected word;
   drag/click across cubes to trace a path (raycast onto cube top faces;
   adjacency = 8-neighbour grid; each cube used at most once per word).
6. **Word validation** — dictionary (e.g. `word-list` / custom list) + Boggle
   rules (length ≥ 3, no same-die repeats). Scoring by word length. Score display.
7. **Feedback** — highlight valid/invalid words, list found words, end-game screen.

## Conventions
- **svelte-ignore quirk**: multiple warning codes in ONE comment only suppresses the first — use one comment per code (bit us on the two backdrop a11y warnings).
- Timer sync effect uses `untrack()` so `running`/`finished` aren't effect deps — otherwise pausing/finishing would reset the countdown.
- Git identity: repo-local config is set in this repo (persists). The container runs
  with `--rm` and only `/workspace` survives restarts — global config in `/root` is lost
  (Dockerfile now bakes it in; see /workspace/projects/AGENTS.md).
- No animation loop by design; call the internal `render()` after any state change
  (expose it from `createBoard` if later iterations need on-demand redraws).