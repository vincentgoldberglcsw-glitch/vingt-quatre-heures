# ALAMEDA — source transfer candidate, 20 December 2026

## Start here

This directory is the complete consolidated game source for the owner's independent production polish pass. Do not rebuild from scratch. The owner wants a playable, polished game and fidelity to the supplied reference sheets, not further speculative planning. Make changes in a separate branch or backup copy. Preserve the 917K and original turkey as visual benchmarks, all original vehicle and encounter assets, the original vehicle dynamics, and companion games. Do not silently substitute designs, delete reserve models or claim visual quality without rendering and comparing the actual geometry.

- `game/alameda.html`: Alameda entry point. On Windows run `game/play-alameda.bat`; the local server uses port 8780. Alternatively run `python -m http.server 8780` from the `game` directory, then open `http://localhost:8780/alameda.html`.
- `game/index.html`: original Vingt-Quatre Heures; `game/offroad.html`: Dylan's Off Road Track.
- `game/wildlife-workshop.html`: 67 species presets and live behavior editor. `game/batch1-workshop.html`: four vehicle comparisons.
- Deploy the **game** directory as a static site. No transpilation required. The import maps currently fetch Three.js **0.165.0** and its addons from jsDelivr. A network connection is necessary on first launch. Pin this exact version if vendoring it. Google Fonts and optional external audio streams are not vendored. Do not assume this archive is fully offline.

## Read these files in order
1. This file and `TRANSFER_STATUS.md` (current status overrides older notes).
2. `HANDOVER.md` (original architecture, file map and historic features).
3. `game/docs/CAR-STANDARD.md` (benchmark and model acceptance criteria).
4. `POLISH_04_NOTES.md`, `POLISH_05_NOTES.md`, `WILDLIFE_01_NOTES.md` to `WILDLIFE_06_NOTES.md` (historical changes, not current release certification).
5. `notes/transfer-references/` (factory and underwater approval checklist; illustrated provisional creature grading PDF). Reference sheets in `game/assets/wildlife/` are target illustrations, not actual mesh renders. `notes/PENDING-CHANGES.md` is a historical backlog, not a list of already verified features.

## Main source locations
- `game/js/alameda-game.js`: main route, environment, collision, camera, monster and population sequences; a large monolithic ES module with top-level initialization.
- `game/js/sim/vehicle.js`: shared solver and vehicle settings; protect these and the original car geometry under `js/offroad/`.
- `game/js/world/underwater-route.js`: new separate underwater scene, using the existing hero model and vehicle solver with an underwater drag/cap. Portal and exit callbacks in `alameda-game.js`.
- `game/js/wildlife/`: manifest loading, JSON validation, movement/impact approximations, rig construction, workshop. `mutants.js` now contains dedicated custom monster/toxic geometry. `game/assets/wildlife/presets/` contains 67 files, registered in the manifest and fallback list. R1 and SEA_R2 assets are isolated from ordinary California road spawning.
- `game/js/dirt/toxic-fauna.js`: new first-pass runoff pools and 12 toxic fauna candidates for Dylan. Existing `track.js`, terrain and physics remain unchanged.
- `game/js/world/terrain-alameda.js`, `realtrees-alameda.js`, `production-polish.js`: environment refinements.
- `game/serve.ps1`: local Windows server, automatically discovers preset JSON files. For static deployment after adding a preset run `python tools/update-wildlife-manifest.py` from game (inspect script first).

## Verification and first task
This is a source transfer **candidate**, not a production-certified final release. DNS resolution for jsDelivr failed in the previous execution environment, so WebGL initialization, geometry rendering, actual gameplay, frame rate and visual reference fidelity were not verified. On a machine with Three.js available, launch and test the real game before modifying it. Use Playwright or a real browser, capture actual screenshots and console logs. First smoke-test every entry page, all 67 workshop species, Sauber road contact on both bridge approaches, I-880 portal entry and both return paths, and the original lake and monster sequences. Compare against the previous user-tested Polish 05 baseline if available. Do not claim success from syntax tests alone.

From `game/`, using Node 22+: 
```
node --experimental-default-type=module tests/transfer-candidate.mjs
node tests/polish04-road-and-bike.cjs
node tests/polish05-route-and-lake.cjs
```
The old wildlife tests are retained as historical regression snapshots; several hard-code earlier total counts. The new transfer test uses 67. It tests data and numerical functions, not GPU rendering or full gameplay.

## Owner preferences
Minimal questions; implement approved changes and deliver a testable build, with explicit blockers. Preserve approved designs and previously supplied references. Distinguish actual geometry, registered assets, runtime placement, visual approval and future work. New reference sheets and species data tables should append to the existing shared runtime and manifest. The underwater world is an optional route, not a replacement for the main tour. No generic horror redesigns or forced combat/oxygen mechanics. Preserve quirky toy-vinyl and clay monster finishes.
