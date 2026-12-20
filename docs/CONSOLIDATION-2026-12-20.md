# Consolidation: the GPT transfer and `main` (20 December 2026)

Branch `claude/alameda-transfer`. Screenshots in `docs/screenshots/consolidation-2026-12-20/`; the transfer's own notes in `docs/transfer-2026-12-20/`.

## How it was merged
- The transfer (`ALAMEDA_Claude_Transfer.zip`) was built from commit `2436e93` (19 Dec). It was applied on that commit, then today's `main` was merged in. There were no conflicts.
- The transfer changed only six existing files: `js/alameda-game.js`, `alameda.html`, `js/dirt/main.js`, `sw.js`, `serve.ps1` and `play.bat`. Everything else it brought is new files. Every car model, `kit.js`, `dress.js` and `vehicle.js` are byte-identical to the base. So all newer car work on `main` is kept: the H1, the dump and gas trucks, the Land Rover Series I at Dylan's desk, the 917K Salzburg 25, the Le Mans trackside kit and the off-road cameras and pause.
- Line endings were normalised to LF.

## Comparison, rendered in a browser (software WebGL)
The same eight places, with the same car and the same camera, in `main` and in the transfer (`compare-*.jpg`, `main` left, transfer right).

| Area | Verdict | Evidence |
|---|---|---|
| Sky | Transfer better: layered clouds with lit edges and depth, where `main` has a flat grey | all `compare-*` |
| Road surface | Transfer better: weathered asphalt with a normal map and concrete textures | `compare-steel`, `compare-alameda` |
| Road contact | Transfer better: the car sits on the rendered road. In `main` the 917K is tilted off the deck in Marin | `compare-marin` |
| I-880 steelworks | Transfer: deck lowered over the viewing section, factory visible | `compare-steel` |
| Underwater route | New, first pass. It loads and drives (progress 1% → 10% in the test); flat lighting, sparse | `underwater-*` |
| Wildlife | 67 presets, all build without error. California mammals and birds are simple procedural shapes, below the turkey benchmark. Toxic and monster creatures are in a deliberately toy-vinyl style | `wildlife-67-contact-sheet.jpg` |
| Dylan's toxic pools | Placement was broken (see below); fixed here | `dylan-*-before/after` |

## Fixed here, after rendering
1. **Dylan's toxic pools.** One pool cut into the tyre wall, one was buried in the scorpion's rocks, and the drums floated. Each pool now finds nearly level open ground clear of the dirt, rocks and tyre walls, with level water, a mud rim and drums resting on the ground; fish sit at the water line.
2. **Load time.** A CPU profile showed about 11–15 s of every Alameda load spent building the parked BMW 633s (`e24.js` fired its detail rays at every triangle of the skin). The same hits now come from a grid lookup, identical on 3,000 test rays, about 100 times faster. Measured on the test machine: whole load **73 s → 51 s**, and the world-building stage 25 s → 7.5 s. The Le Mans game benefits too.
3. **Title.** The owner's push-to-start button, hidden by the transfer's CSS, is back. The Sherp no longer appears twice in the vehicle list.
4. The service-worker cache version is bumped, so returning players get the new files.

## Loading: where the time goes (test machine: no GPU, 4 CPU cores)
- First visit downloads about **10.5 MB**. The largest items are `cw311-shell-data.js` 3.5 MB (loaded even when the CW311 isn't chosen), `alameda-game.js` 2.2 MB and the polish textures about 1.8 MB, plus three.js from the jsDelivr CDN. Vercel compresses the JS in transit.
- Remaining load stages after the fix: compiling shaders 17 s (mostly an artefact of software rendering; a real GPU takes a few seconds), the world-building stage ("dashboard and controls") 7.5 s, the East Bay 2.8 s, Alameda houses 2.9 s, warming up 2.6 s, the tubes 1 s.
- Next candidates, not done: load the CW311 shell data only when that car is chosen; build the parked cars after the first frame; precompile shaders in parallel where the browser supports it.

## Tested
- Node: `tests/transfer-candidate.mjs`, `polish04-road-and-bike.cjs` and `polish05-route-and-lake.cjs` PASS. All JS passes a syntax check.
- Browser (Playwright, software WebGL): Alameda loads to the title with no game errors; starting from the house, I-880 and Underwater works; the eight-place tour works in both builds. Dylan's track loads and drives with the toxic pools; the wildlife contact sheet builds all 67; the Le Mans page loads to its title.

## Not tested or outstanding
- Driving feel at real frame rates (the test machine runs at about 1 fps), sound, touch controls, and performance on a real GPU.
- The transfer's own outstanding list stands (`docs/transfer-2026-12-20/TRANSFER_STATUS.md`): the freeway shortening and factory perimeter, the cinematic underwater pass, Dylan's wider industrial course, and creature rebuilds at turkey quality.
- Batch 1 vehicle refinements stay in `batch1-workshop.html` awaiting the owner's approval; nothing in play was substituted.
- The title camera passes through the picket fence on both builds (existing in `main`).

## Pass 2 (same day, live)
- **Mammals** (`js/wildlife/rig.js`, about 30 species share it): anatomical lofted legs with shoulder and thigh muscle, elbow, stifle and a backward hock, a cannon and fetlock, cloven or single hooves with dew claws, padded toed paws with claws for the bear, anteater, armadillo, raccoon, possum and skunk, and a mouth line on every head. Same bones, so the gait is unchanged. See `wildlife-mammals-pass2.jpg`. Birds are unchanged and still below the turkey benchmark.
- **Underwater route**: moving sunlight caustics on the sand, road and rocks, ripple bands in the sand, and slanting light shafts from the surface, all fading with depth zone by zone. Driving is untouched. See `underwater-pass2-*.jpg`.
