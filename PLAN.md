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
| `src/lib/dice.js` | **The 16 dice (6 letters each). Placeholder data — the user will supply the real letters.** Face order = BoxGeometry material order `[+X, -X, +Y, -Y, +Z, -Z]`; order only affects adjacency, not which face shows (orientations are randomized). |
| `src/lib/board.js` | three.js board: letter canvas textures, cube meshes, top-down ortho camera, `shuffle()` (Fisher-Yates position permutation + random quarter-turn orientation per cube), `resize()`, `destroy()`. |
| `src/App.svelte` | Header with title + **Shuffle** button, board container. Svelte 5 `$state`/`$effect`; board lifecycle in an effect with cleanup. |

## Done (iteration 1)
- [x] 4×4 grid of cubes rendered top-down, letters as canvas textures on all 6 faces
- [x] Shuffle button: permutes cube positions AND randomizes each cube's orientation
- [x] Responsive (ResizeObserver keeps the square board fully visible)
- [x] Git repo initialized; build verified

## Next iterations (suggested order)
1. **Real dice letters** — user provides them; edit `src/lib/dice.js` only.
2. **Configurable dice letter** Extra page/popup to configure the letters of the dice. Option to pick language/country specific defaults (only DE for now).
3. **Game rules UI** — timer (e.g. 3 min countdown), start/stop.
4. **Polish** — subtle animations (currently explicitly none).
--------------- 
5. **Word input** — keyboard/onscreen input for the currently selected word;
   drag/click across cubes to trace a path (raycast onto cube top faces;
   adjacency = 8-neighbour grid; each cube used at most once per word).
6. **Word validation** — dictionary (e.g. `word-list` / custom list) + Boggle
   rules (length ≥ 3, no same-die repeats). Scoring by word length. Score display.
7. **Feedback** — highlight valid/invalid words, list found words, end-game screen.

## Conventions
- Git identity: repo-local config is set in this repo (persists). The container runs
  with `--rm` and only `/workspace` survives restarts — global config in `/root` is lost
  (Dockerfile now bakes it in; see /workspace/projects/AGENTS.md).
- No animation loop by design; call the internal `render()` after any state change
  (expose it from `createBoard` if later iterations need on-demand redraws).