# Boggle — Project Plan / Handoff

## What this is
A Boggle webapp built with **Svelte 5 (runes)** + **three.js**, bundled with **Vite**.
16 dice in a 4×4 grid, viewed from directly above (orthographic camera).
Shuffle animates: cubes slide to their new spots and tumble to new orientations.

## Run it
```bash
npm install
npm run dev      # dev server (base '/' — localhost unchanged)
npm run build    # production build for GitHub Pages (base '/wordsquare/', includes PWA)
npm run icons    # regenerate PWA icons from scripts/make-icons.mjs (sharp)
```

## Key files
| File | Purpose |
|---|---|
| `src/lib/defaults.js` | **The 16 default dice (6 letters each, one die carries "Qu").** Used by the config dialog's "Set to default" button and as the localStorage fallback. Face order = BoxGeometry material order `[+X, -X, +Y, -Y, +Z, -Z]`; order only affects adjacency, not which face shows (orientations are randomized). |
| `src/lib/letters.js` | Shared die-face letter rules: `LETTER_RE` (a single A–Z, or the two-letter exception `Qu`) + `normalizeLetterInput()` for the config dialog's inputs. |
| `src/lib/board.js` | three.js board: plain `BoxGeometry` cubes (original, un-rounded), flat cream faces with letter only (no baked border/shading), `MeshLambertMaterial`, straight top-down ortho camera. `shuffle(animated = true)` (Fisher-Yates position permutation + random quarter-turn orientation per cube, animated via position lerp + quaternion slerp over 600 ms; `animated=false` applies instantly — used on initial load), `setDice()` (live letter swap), `resize()`, `destroy()`. |
| `src/lib/ConfigDialog.svelte` | Modal popup: 16 dice × 6 letter inputs with validation (single A–Z, or "Qu"), timer duration (min/sec) inputs, "Set to default" (dice only), Cancel/Apply, Esc/backdrop close. |
| `src/lib/Timer.svelte` | Countdown timer: Start/Pause/Reset, timestamp-based ticking, "Time's up!" state, WebAudio end chime (skippable via `soundEnabled`), `onFinish` callback. Right sidebar on wide screens (≥768px), bottom bar on small ones. |
| `vite.config.js` | Svelte plugin + `VitePWA` (manifest, autoUpdate SW, precache of the whole build). Build base = `/wordsquare/` (GitHub Pages project page — update `PAGES_BASE` if the repo is renamed); dev stays on `/`. |
| `scripts/make-icons.mjs` | Generates `public/icons/*.png` (192, 512, maskable, apple-touch) from an inline SVG via `sharp`. Run `npm run icons`. |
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
- [x] **Strongly rounded edges** (radius 0.25, was 0.11): the curved rims catch the light differently from the flat face, so the 3D feel comes from real lighting even in the straight top-down view
- [x] Camera back to straight top-down (tilt experiments removed); face textures flat & clean (cream + letter, no baked border/shading — a border would land on the curved rim and look squashed)
- [x] Gap back to 0.22 (the wider gap only existed to accommodate the tilted camera)
- [x] No shadows (removed — revisit later if wanted)
- [x] **"Qu" exception**: a die face may hold the two letters `Qu` — config dialog input/validation + localStorage loader use the shared rules in `src/lib/letters.js`; face rendering auto-shrinks multi-letter faces to fit
- [x] Still on-demand rendering (no animation loop)
- [x] Build verified

## Done (iteration 5 — back to plain cubes + shuffle animation)
- [x] Reverted to the original look: plain `BoxGeometry` + `MeshLambertMaterial` (rounded-geometry / `MeshStandardMaterial` experiment removed)
- [x] **Simple shuffle animation** (~900 ms, ease-out cubic): cubes slide to their new grid spots (position lerp), grow slightly mid-flight (scale pulse ≈ a top-down "hop", makes position swaps obvious) and tumble to their new orientations (quaternion slerp)
- [x] Initial shuffle on load applies instantly (no slide-in from the centre); a new shuffle cancels a running animation; `destroy()` cancels too
- [x] Still on-demand rendering outside the animation window
- [x] Build verified

## Done (iteration 6 — PWA / installable on Android)
- [x] `vite-plugin-pwa`: web app manifest (name, `display: standalone`, dark theme/background `#20262e`, 192/512/maskable icons) + generated Workbox service worker (`autoUpdate`)
- [x] Whole build precached → app works fully offline after first load
- [x] Icons generated by `scripts/make-icons.mjs` (`npm run icons`, sharp rasterizes an SVG of the 4×4 dice grid); maskable variant shrunk into the launcher safe zone
- [x] `index.html`: theme-color, apple-touch-icon, `viewport-fit=cover`, mobile-web-app meta tags
- [x] Build verified; preview server serves manifest/sw/icons with correct content types
- **Deployed via GitHub Pages**: `.github/workflows/deploy.yml` builds `dist/` and publishes it on every push to `main` (Settings → Pages → Source: **GitHub Actions**). Live at **https://marvinboe.github.io/wordsquare/**.

## Next iterations (suggested order)
1. ~**Real dice letters** — user provides them (can now be entered via the config dialog; `src/lib/defaults.js` holds the built-in fallback).~ -> DONE
2. (**Language/country-specific defaults** — e.g. DE dice sets selectable in the config dialog (future). Not really relevant right now)
3. ~***Polish*** make the dice look like dice (3d cubes).~ -> DONE (later reverted to plain cubes)
4. ~**Polish 2** — subtle animations.~ -> DONE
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
- **Never hard-pin platform-specific binaries** (e.g. `@rolldown/binding-linux-arm64-gnu`) in package.json — `npm ci` fails on other architectures (bit us on GitHub Actions x64). Platform binaries resolve automatically via rolldown's optionalDependencies.
- No animation loop by design; call the internal `render()` after any state change.
  The only exception is the ~600 ms shuffle animation, which runs a
  `requestAnimationFrame` loop until it settles and then stops.