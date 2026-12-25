# AGENTS.md: read this first (Codex, Claude or any coding agent)

This repo is the owner's browser driving games. It is all live at https://vingt-quatre-heures.vercel.app/ and
Vercel redeploys it automatically from `main`.
- **Alameda · Around the Bay:** `alameda.html`. Share link: `/alameda.html`.
- **Dylan's Off Road Track:** `offroad.html`. Share link: `/offroad.html`.
- **Le Mans 1970:** `index.html`.
- **Creature workshop:** `wildlife-workshop.html`.

All four share one car library and one creature library. It is plain ES modules with Three.js r165 from jsDelivr
(import maps). There is **no build step**: edit a file, reload the page.

## The owner's standing rules
- Continue the existing game. Never rebuild it from scratch or swap a bespoke asset for a generic one.
- Preserve the art direction, vehicle models, driving physics, creatures, geography and scripted encounters.
- **Quality bars:** the Porsche 917K (`js/offroad/` 917K model) for vehicles, and the original wild turkey for animals.
- Don't claim something looks good or works without evidence: a rendered screenshot or a passing test.
- No silent design substitutions. Don't delete reserve models. Underwater is an optional route, with no horror redesign and no forced oxygen or combat mechanics. Keep the toy-vinyl and clay finishes on the monster creatures.
- Real people (the owner, Debbie, Rafe, Dylan) are personal content. Keep their likenesses respectful.
- Report work in three groups: done, tested, still outstanding.
- Work on a branch. Merge to `main` only when the owner says to go live, because `main` **is** the live site.

- **Visual baseline lock (owner 2026-12-25):** preserve approved palettes, light/shadow contrast, crowd density and backgrounds, framing and atmosphere across all games. Performance and asset patches must not silently change the look. Before promotion, compare actual matched in-game frames (same camera, weather, time, device profile) against the last accepted version; test desktop and iPhone/iPad, and stop on visual regressions. For Le Mans, protect the original dense rear grandstand crowd, warm subdued surfaces and shaded roof interior; retain 3D foreground seating. No unapproved global lighting changes. Source checks are not visual signoff.

## Vehicle quality workflow (owner-approved 2026-12-23)
Before modifying any vehicle, follow [docs/VEHICLE-90-PIPELINE.md](docs/VEHICLE-90-PIPELINE.md). Reuse the strongest existing geometry; geometry-first actual rendered comparison precedes finish detail. Do not infer 90% fidelity from code changes. Current P0: Le Mans startup; first vehicle targets LPI 800-4 and Manx. Preserve all existing release and approval rules.

## Where things are
| Part | Files |
|---|---|
| Alameda game | `js/alameda-game.js` (about 12,900 lines; search it, don't read it whole), `alameda.html` |
| Alameda world | `js/terrain-alameda.js`, `js/realtrees-alameda.js`, `js/production-polish.js`, `js/beasts-alameda.js`, `js/world/underwater-route.js` |
| Dylan's track | `offroad.html`, `js/dirt/`: `main.js` (vehicles table, physics, desk menu, cameras, keys), `track.js` (course shape, `HALF` width, jumps), `scenery.js` (rocks, tyre walls, crowd, scorpion statues and live scorpions), `desk.js` (Dylan at the entry desk), `pit.js`, `toxic-fauna.js` |
| Cars (shared) | `js/offroad/*.js`, one file per vehicle, built with `js/offroad/kit.js`. Preview any car: `js/offroad/preview.html?car=<key>` |
| Creatures (shared) | `js/wildlife/` (rig, behaviour, birds) + `assets/wildlife/*.json` (67 presets). Contact sheet: `tools/wildlife-sheet.html` |
| Menu pictures | `assets/inventory/menu/<vehicle key>.jpg` (320×200) |
| Loading screen | `js/boot.js` (`window.__boot.log` has stage timings) |
| Offline cache | `sw.js`. **Change the `V` string whenever you change files**, or players keep the old copy |
| History | `docs/CONSOLIDATION-2026-12-20.md` (merge of the GPT version, with screenshots), `docs/transfer-2026-12-20/` (GPT handover notes) |

## Run it locally
Windows: double-click `play.bat` (it serves on http://localhost:8780).
Anything else: `npx http-server -p 8780` or `python3 -m http.server 8780` in the repo folder, then open
`http://localhost:8780/alameda.html`. Opening the HTML files straight from disk does **not** work.

## Test before pushing
- Syntax: `node --check <file>` on every JS file you touched. A broken line stops the whole page, which shows
  "COULD NOT START". This happened once: a `//` comment inserted mid-line swallowed the rest of the line.
- Node checks (they need `three` installed: `npm i three@0.165.0` in a scratch folder, or symlink a `node_modules`):
  `node tests/transfer-candidate.mjs`, `node tests/wildlife-05.mjs`.
- Browser: load the page, wait for the loading screen to go, drive a little, and check the console for errors.
  Test hooks: `window.__test` in Alameda; `window.__dirt` on Dylan's track (`start(i)`, `place(k)`, `P`, `T`,
  `scenery.crawlers`). `window.__cam = {p:[x,y,z], t:[x,y,z]}` fixes the camera on Dylan's track.

## Current state (2026-12-21)
Done and live:
- The GPT version is merged.
- The BMW 633 builds about 100× faster at load.
- Mammal legs, hooves and paws are rebuilt.
- The underwater route has light shafts and caustics.

Dylan's track (live):
- Picture-strip vehicle menu, with Dylan visible.
- **G** toggles high gear (2× top speed); trucks have more pull all the time.
- The dirt is 26 m wide (`HALF = 13`); the jumps are about 2× higher and the big climb is 13 m.
- 16 live scorpions scuttle across the track.

Outstanding, in the owner's priority order:
1. **Give Dylan's track Alameda's normal set-up.** Done so far: the camera order matches. Still to do: Alameda's camera behaviour (including the cockpit view with the driver's hands), its sky, light and haze, and its HUD style.
2. Birds are still below the turkey bar. Mammal bodies are still simpler than the turkey.
3. The underwater route's sound and creature encounters are first-pass.
4. `js/cw311-shell-data.js` (3.5 MB) loads even when nobody picks the CW311. Lazy-loading it would speed up a first visit.
5. Split `js/alameda-game.js` into smaller modules, gradually, keeping behaviour identical.
