# Vingt-Quatre Heures: technical handover

**Export date:** 19 December 2026.
**Exported version:** commit `2436e93` on `main` of `github.com/vincentgoldberglcsw-glitch/vingt-quatre-heures`. This is exactly what is live at https://vingt-quatre-heures.vercel.app.
**Contents of this package:**

| Folder | What it is |
|---|---|
| `game/` | The complete game, file for file as committed (279 files, ~34 MB). Nothing has been changed, optimised or rebuilt. |
| `notes/` | Development notes that live outside the repository: the owner's master to-do list (`PENDING-CHANGES.md`), the car-build prompt, the per-car reference checklist (PDF), and the standalone version of the opening animatic. |
| `HANDOVER.md` | This document. |

Every statement below is labelled where it matters:

- **IMPLEMENTED**: in the exported code and working.
- **PARTIAL**: in the code but unfinished or with known faults.
- **PLACEHOLDER**: stands in for something not yet made.
- **PLANNED**: discussed or specified but not in the code.

---

## 1. Architecture

### 1.1 Engine and libraries

- **Rendering:** three.js **r165** (`0.165.0`), loaded at run time from the jsDelivr CDN through an import map in each HTML page. There is no copy in the repository. See §10.
- **three.js add-ons used:**
  - post-processing: `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass`, `ShaderPass`
  - `BufferGeometryUtils` (`mergeVertices`, `mergeGeometries`)
  - `RoomEnvironment`, for image-based reflections
- **No build step, no bundler, no package manager, no npm dependencies.** Everything is plain ES modules served as static files.
- **Procedural content:** almost everything is generated in code at load time, including models, textures (canvas), sounds (WebAudio synthesis), terrain and buildings. Image files are used only for posters, title stills, garage thumbnails, the Bay elevation map and storyboard sheets.
- **Audio:** WebAudio, all synthesised, with two exceptions: two live radio streams (§10).
- **Speech:** the browser's `speechSynthesis` speaks the announcer and some character lines.
- **Offline cache:** `sw.js`, a service worker, caches the core files after the first visit on https.

### 1.2 Two games, one set of cars

The project was split on 19 December 2026 into two separate games that share the vehicle code.

| Game | Page | Game file | Notes |
|---|---|---|---|
| **Le Mans 1970** | `index.html` | `js/lemans-game.js` | Opens with the storyboard film (`js/intro-film.js`), then the title page, car card and garage (`js/garage.js`). |
| **Alameda · Around the Bay** | `alameda.html` | `js/alameda-game.js` | A 34 km free drive round San Francisco Bay. Old-style front page with start points. |
| Dylan's Off Road Track | `offroad.html` | `js/dirt/main.js` | A separate small game: desert dirt loop, Sherp and Defender. Linked from the Alameda start screen. |
| Classic | `classic/index.html` | single file | The original single-file version, kept untouched. |

**Important:** `js/lemans-game.js` and `js/alameda-game.js` began as identical copies of the former shared `js/game.js` (12,802 lines each).
- Each is pinned to its mode by one constant on line 113: `const DRIVE=false` for Le Mans, `DRIVE=true` for Alameda.
- Each still contains the other game's code, unused, behind about 200 `DRIVE` checks.
- A fix to shared behaviour (HUD, physics glue, cameras, crash) must be made in both files.
- See §8, Known defects.

### 1.3 File structure

```
index.html            Le Mans page (title, programme card, garage button, loading screen, import map)
alameda.html          Alameda page
offroad.html          Dylan's Off Road Track
inventory.html        Every vehicle with picture, status and where it appears (dev reference page)
vehicle-tests.html    Developer test bench for vehicles
sw.js                 Service worker (offline cache list + cache version string)
vercel.json           Cache headers for the Vercel host
serve.ps1, play.bat   Local Windows web server on port 8765 and a launcher
README.md             Older project overview (Nov 2026; partly out of date, see §8)
IMG_6450.jpeg         Screenshot of an old instruction (cargo-bike rider); not used by the game
classic/              Original single-file game
docs/CAR-STANDARD.md  Minimum standard every car must meet before it is selectable
docs/chatgpt-builds/  Notes from 33 builds made in another tool, merged on 19 Dec
tests/                flag-close.html (film close-up test), starter-12a.cjs
tools/                Node / PowerShell / Python test and bake scripts (not needed to run the game)
assets/
  bay-dem.png           Surveyed elevation of the Bay (USGS via AWS Terrain Tiles)
  billboards/           Poster images on Alameda billboards
  shot-*.jpg            Title-page stills (Le Mans lm1-3, Alameda bb/tube/gg/sf)
  title-montage/        Le Mans title montage stills (+ README)
  teaser/               Storyboard stills used by the old title film
  video/                lemans.webm, alameda.webm (old two-track menu clips)
  intro-film/           sheetA/C/P.webp: the three storyboard sheets the opening film pans across
  inventory/            Garage / inventory thumbnails, one per vehicle key (14 MB, the largest folder)
  references/           CW311 reference renders, a baked CW311 GLB, a fixture JSON, one owner reference picture
  archive/              Old reference photos, not loaded by the game
js/
  lemans-game.js, alameda-game.js   the two games (see 1.2)
  intro-film.js         Le Mans opening animatic (canvas player + synthesised sound)
  garage.js             Le Mans garage overlay (talks to the game through window.VQH_GARAGE)
  swing-radio.js, swing-ui.js  Swing-A-Ling truck sound system + its car-card panel (window.VQH_SWING)
  sim/vehicle.js        Vehicle dynamics (shared)
  sim/cane-motion.js    Spring motion for the sugar-cane load
  offroad/              ALL vehicle models (54 files, see section 3)
  cockpit.js            First-person cockpits, hands, sleeves, steering wheels
  body.js, people.js    Driver and people bodies / heads
  film/                 The older in-engine opening film and macro "studio" sets
  world/                terrain.js, realtrees.js, sfdetails.js, lemans-foliage.js
  beasts.js, elephant.js, moto.js, t87.js, e24.js  creatures, tin elephant, motorcycles, Tatra, BMW 633
  boot.js               Loading screen with named build stages
  menu.js               Old two-track opening menu (Alameda page no longer loads it)
  title-montage.js      Le Mans title montage
  startbtn.js           Push-to-start button
  touch.js              Touch controls for phones and tablets
  dirt/                 Dylan's Off Road Track
```

### 1.4 Start-up sequence (both games)

1. **The HTML page loads:**
   - the import map for three.js
   - the CSS and loading screen
   - the classic scripts (`touch.js`, `startbtn.js`, and for Le Mans also `title-montage.js`, `intro-film.js`, `garage.js`, `swing-ui.js`)
   - then the game module
2. **Le Mans only:** `intro-film.js` puts a full-screen overlay over everything and plays the animatic while the world builds behind it.
   - It plays once per browser session (`sessionStorage 'vqh-intro-film'`).
   - Esc, S or Skip ends it.
   - It is skipped for URLs with `go`, `auto`, `render` or `nofilm`.
3. **The game module builds the world in named stages** through `BOOT.step(name, fraction)` (`js/boot.js`). It yields one frame between stages so the progress bar moves. Stages, in order:
   1. tyre and engine tables
   2. road survey
   3. verges
   4. trackside structures
   5. roadside
   6. Bay elevation*
   7. land and water
   8. kerbs and barriers
   9. tubes*
   10. Alameda houses*
   11. Port of Oakland*
   12. three bridges*
   13. San Francisco*
   14. Marin*
   15. Richmond*
   16. East Bay*
   17. **rolling out the cars** (all vehicle modules are imported and built here)
   18. the driver
   19. sky and lighting
   20. weather fronts
   21. engine note
   22. the film
   23. dashboard and controls
   24. warming up

   Stages marked \* run only in the Alameda game.
4. **Title state.** The game sits on the title or car screen (`G.state='title'`).
5. **States after that:**
   - `G.state` moves through `intro` (running start or film), `count`, `race` and `finish`.
   - Pause is `G.paused`, a flag rather than a state.
   - The crash cinematic is `PL.crash.cine`.
6. **Every frame:** the frame function steps physics (`stepVehicle`, 480 Hz substeps), AI, creatures, weather, cameras and HUD, then renders through the composer with a colour-grade shader.

### 1.5 Debug and test hooks

- **`window.__test`** (in both games) exposes internal state:
  - `G` (game state), `PL` (player car), `P` (track points), `ents` (all cars)
  - `ARM` (Armco), `CINE` (crash cinematic)
  - `scene`
  - `goto(i)`, which jumps the player to track point i
- **`window.VQH`:** `{state, home, drive}`. Read by `touch.js`.
- **Query parameters:**

| Parameter | Effect |
|---|---|
| `go=1` | Skip the front page. |
| `model=<key>` | Choose the car. |
| `liv=<n>` | Choose the livery. |
| `wx=sun\|overcast\|rain\|hail\|snow` | Choose the weather. |
| `film=1` | Play the old in-engine film. |
| `nofilm` | Skip the opening animatic. |
| `mode=drive` | On `index.html`, redirects to `alameda.html`. |
| `from=<jump>` | Alameda start point. |

- **Model preview:** `js/offroad/preview.html?car=<key>&view=front|rear|side|top|cockpit&paint=<name>` renders any vehicle on a turntable.
  - It accepts `shot=1&save=<file>`, which POSTs a screenshot to `http://localhost:8791/`. That is a local capture helper, not part of the game.

---

## 2. Running and deploying

### 2.1 Run locally

The pages load ES modules, so they **must be served over http**. Opening the files directly (`file://`) will not work.

- **Windows:** double-click `game/play.bat`. It starts `serve.ps1` on port 8765 and opens the browser.
- **Any machine:** in `game/`, run one of:
  ```
  python -m http.server 8000
  npx serve .
  ```
  Then open:
  - http://localhost:8000/ for Le Mans
  - http://localhost:8000/alameda.html for Alameda
  - http://localhost:8000/offroad.html for Dylan's Off Road Track
- **Internet:** needed at least on the first load, for three.js from the CDN (§10).
- **Browser:** a desktop browser with WebGL2. Chrome and Edge are tested; others are not systematically tested.
- **Loading time:** first load takes roughly 30–90 seconds while the world builds. Alameda takes longer, because of the terrain and city.

### 2.2 Deploy

- **Any static host works:** Vercel, Netlify, GitHub Pages, S3 or nginx. Upload the contents of `game/` as the site root.
- **Current setup:** Vercel auto-deploys `main` on every push. `vercel.json` sets a 7-day cache on `/assets/*` and no-cache on `/sw.js`.
- **Service worker:** when you change files, bump the cache version string `V` at the top of `sw.js`, and update its `CORE` list if files are added, removed or renamed. Otherwise returning players keep old copies. Registration only happens on https (`js/boot.js`).

---

## 3. Vehicles

### 3.1 Where vehicles live

| What | Where |
|---|---|
| Procedural models, one file per vehicle | `js/offroad/<key>.js`. Each exports `build(M, opts)` returning `{root, ...}` in metres, +Z forward, +Y up. |
| Shared modelling toolkit | `js/offroad/kit.js`: lofted skins, tyres, lamps, rivets, canvas textures, the `DETAIL` level, `baseMats()` materials |
| Shared small parts | `js/offroad/sports-detail.js`, `coachwork.js`, `recess-detail.js`, `weathering.js` (deterministic wear) |
| Putting a model into the game | `js/offroad/dress.js`: per-car entries (paint function, lamp positions, driver hands, seat/cockpit). Merges each car's meshes by material to cut draw calls. Exposes `hero.gm.seat()` for showing the driver. |
| Cars built inside the game file | `js/lemans-game.js` / `js/alameda-game.js`, `const MODELS` at about line 3626, and `makeCar()` at about line 4031. These cover the original 917 family (`o`, `k`, `lh`, `lhs`) and parts of others. `js/t87.js` and `js/e24.js` hold the Tatra and BMW 633. |
| Car list and menu groups | Same files, about line 3681: `RACERS`, `CLASSIC_POOL`/`CLASSICS`, `FICTION`, `MISC`, `UNDER_DEV`, `SHELVED` |
| Liveries | `const LIVS` (about line 4160) in the game files; paint presets per car in `dress.js` and in each model file |
| Physics and handling | `js/sim/vehicle.js`. `SPEC[key]` per car: mass, wheelbase, weight split, track, tyre radius, redline, horsepower, gears, downforce, grip, and `smooth`/`loose`/`spr`/`roll`/`steer` options. `makeCar(key, M)` derives drag from the listed top speed (`M.top` in the game's `MODELS`). |
| Handling feel in the game | `MODELS[key]` fields `grip`, `acc`, `top`, `twitch`, `B`/`W` braking and turn-in tables, `CL` car length |
| Cockpits | `js/cockpit.js` (period wheels, hands, sleeves, dials per car) |
| Engine sound | Synthesised in the game files (`TUNING THE ENGINE NOTE` stage), with per-car extras in `t87.js` and `e24.js` |
| Garage pictures | `assets/inventory/<key>.jpg`. Keys with no picture: `o`, `lh`, `t87`, `e24`, `ac` (set `NOPIC` in `garage.js`). |
| Reference standard | `docs/CAR-STANDARD.md`: measurements within 1%, curved lofted bodies (no boxes), real hands, under 400,000 triangles, owner sign-off |

### 3.2 Vehicle inventory and status

From `inventory.html`.

| Status | Meaning |
|---|---|
| **done** | Finished and approved. |
| **work** | Needs work. |
| **dev** | Under development; hidden from the menus. |
| **pick** | Owner must choose between two versions. |
| **hold** | Shelved. |

| Group | Vehicles |
|---|---|
| Le Mans racers, selectable, done | Porsche 917K (`k`), Ferrari 512 S (`f512`), Ford GT40 (`gt40`), 917LH Special (`lhs`), Ferrari 250 LM (`lm250`), Porsche 904 (`p904`), Porsche 906 (`p906`), Sauber-Mercedes C9 (`c9`) |
| Classic road cars, selectable | Tatra T87 (`t87`, done), Bizzarrini 5300 (`bz`, done), Alfa Romeo Carabo (`carabo`, pick), Porsche 911 1964 (`p911s`, done), Rolls-Royce Phantom II (`phantom`, done), Maserati Ghibli (`ghibli`, done), BMW M1 (`m1`, done), Mercedes CW311 (`cw311`, work), Cast-Iron Racer (`toy`, done) |
| Concepts & sports, selectable, done | Gordon Murray T.50 (`t50`), Jaguar XKSS (`xkss`), McLaren M6GT (`m6gt`) |
| Off-road / misc, selectable | Swing-A-Ling truck (`swing`, work), sugar-cane truck (`cane`, work), green transport (`greentruck`, work), Land Rover fire engine (`firetruck`, done), Sherp (`sherp`, work), Meyers Manx (`manx`, done), Plymouth Fury police (`fury`, work) |
| Under development, hidden | Defender 130 (`d130`), LM002 (`lm002`), BMW 507 (`b507`), Audi Concept C (`conceptc`), 400 Superamerica (`f400`), Cadillac Fleetwood 1966 (`cad66`), BMW 633 (`e24`), Ferrari 512 BB (`bb`) |
| Shelved, or kept for comparison | 917 (1969, `o`), 917LH (`lh`), 512 M (`f512m`), 911 Carrera 1973 (`p911`) and its other-tool edit (`p911gpt`), other-tool Carabo (`carabo-gpt.js`) and Fleetwood (`fleetwood`), BMW E9 (`bmwe9`), Cadillac Osceola (`osceola`), Concept Coupe (`ac`), Hummer H1 (`h1`, preview only), Land Rover Series I/II (`lr`), sound stack (`soundstack`) |

Two support props are not drivable: the Gulf / JW race transporter (`gulf-transporter.js`, in the Le Mans paddock) and the Swing-A-Ling sound rig (`swing-radio.js`).

### 3.3 Dependencies to protect from modification

Changing any of these affects every car or both games:

- **`js/offroad/kit.js`:** the lofting and loft-sampling functions, `DETAIL`, `tyreParts`, `baseMats`. Every modern model is built on it.
- **`js/offroad/dress.js`:** the bridge between models and game. It handles merging by material, driver visibility (`material.userData.driver`), cockpit flags and lamp positions.
- **`js/sim/vehicle.js`:** physics shared by both games. Rival AI corner speeds also come from `latCap()`, so changing the tyre model changes race pacing.
- **`js/cockpit.js`, `js/body.js`, `js/people.js`:** the driver is modelled on the owner's own build. The memory notes say his look must not be changed without references.
- **`js/offroad/cw311-shell-data.js`:** a baked binary shell, about 1 MB in one line. It is generated by `tools/bake-cw311-shell.py`; do not edit it by hand.
- **The per-car `SPEC`, `MODELS` and `LIVS` keys:** every vehicle key is used in several files (model file, `dress.js`, `vehicle.js` `SPEC`, the game's `MODELS`, `LIVS` and menu lists, `garage.js`, `inventory.html`, `assets/inventory`). Renaming a key in one place breaks the car.
- **`window.VQH_GARAGE` and `window.VQH_SWING`:** the only contracts between the overlays and the game.

---

## 4. Environment

| Element | Le Mans | Alameda | Where |
|---|---|---|---|
| **Track or road** | IMPLEMENTED. A closed circuit sampled into track points `P[]` with heights `H[]`; tarmac half-width 10.45 m. Two-lap race. | IMPLEMENTED. A 34 km loop (Alameda → Posey Tube → I-880 → Bay Bridge → San Francisco → Golden Gate → Marin → Richmond → East Bay → Webster Tube → home); half-width 6.6 m; widened junction radii. | game files, `SURVEYING THE ROAD` |
| **Terrain** | Hand-built verges and hills backdrop | IMPLEMENTED. Real elevation from `assets/bay-dem.png`, fitted to the compressed map through 29 control points; streamed in 640 m tiles nearest first (`Terrain.pump`); horizon panorama redrawn as you drive. | `js/world/terrain.js`, `tools/fetch-elevation.ps1` |
| **Vegetation** | IMPLEMENTED. Poplars, verges, pasture shader, wheat, ploughed soil; the Le Mans foliage kit (maritime and young pines, scrub hedges, spectator banks) | IMPLEMENTED. Woodland on the hills, Marin redwoods, three real trees (yucca and others) | game files, `js/world/lemans-foliage.js`, `js/world/realtrees.js` (instanced) |
| **Buildings** | IMPLEMENTED. Pits, grandstand, Dunlop bridge, ad boards, Gulf transporter in the paddock | IMPLEMENTED. Alameda houses built one by one, Port of Oakland, Bayside Steel Works, downtown SF with the pyramid tower, Coit Tower, Alcatraz, the bridges, Grandpa's house, Out and In Burger, refinery | game files, `js/world/sfdetails.js` |
| **Trackside safety** | IMPLEMENTED. Armco with breakable sections, flying rail pieces and sparks | Kerbs and barriers | game files (`ARM`, `armcoBreach`, `railShards`) |
| **Trackside kit** (grandstand, catch fence, camera tower) | PLANNED / in progress in another session; **not in this export** | — | — |
| **Water** | — | IMPLEMENTED. The Bay, a breaking sea at Marina Blvd that washes over the road and pushes the car, an underwater kelp-forest scene if you fall through the quake gap | game files |
| **Sky, lighting, shadows** | IMPLEMENTED. Sky dome follows the camera; sun and ambient change through "24 hours of light"; one directional shadow light with a 2048² map, PCF soft shadows; ACES filmic tone mapping; bloom; a custom colour-grade pass | same | `LIGHTING THE SKY` stage |
| **Fog, atmosphere** | IMPLEMENTED. `THREE.Fog`, with per-weather near/far | IMPLEMENTED. Golden Gate fog | |
| **Weather** | IMPLEMENTED. Sun, overcast, rain with lightning, hail, snow; each changes grip (`WX` table) and the look. T cycles it. | same; overcast by default | `WEATHER FRONTS` stage |
| **Events** | Potholes, wildfires and melting tyres in a heatwave | Earthquakes (lane drops, rubble), mushroom cloud, burning wrecks, giant blinking eyes, AI billboards | game files |

---

## 5. Creatures and population

All are IMPLEMENTED unless marked otherwise. Behaviour is scripted: track-index triggers, timers and simple steering. There is no navmesh or general AI.

| Who | Game | Where / notes |
|---|---|---|
| **Rival racing cars** (seven) | Le Mans | `ents[]`. Rubber-banded to stay close to the player; corner speeds from the shared tyre model. |
| **Road traffic** (cars, pickups, trucks, motorcycles, horse and buggy) | Alameda | `trafficTick`, `trafficApart`, `heroTraffic`. Spawned along the route; quake lanes swallow traffic. Motorcycles in `js/moto.js`. |
| **Debbie on her cargo bike** | Alameda | `spawnDeb`. Weaves across Alameda; when hit she wobbles but stays upright, and says a line. |
| **Wild turkeys** | both | `turkeyTemplate`, `turkeysTick`, `roofTurkeys`, `gpaTurkeys`. Instanced flocks on the track and roofs. |
| **Old man with a cane, angry shepherd** | Le Mans | Scripted crossings |
| **Ox** | Alameda | Jumps onto the bonnet: dents, squat, thud |
| **Coconut crabs, mule deer** | Alameda | `js/beasts.js`: lofted tubes with per-vertex paint and a walk cycle |
| **Cows, hawks** | Alameda | Field cows on Marina Blvd; hawks swooping in Marin |
| **Octopus, manatee, kelp, tanker** | Alameda | Underwater scene |
| **The grandpa beetle, Lucy the Elephant, tin circus elephant** | Alameda | Giant set pieces. `js/elephant.js` is the tinplate elephant on a scooter. |
| **"The Leader" silver giant** | Alameda | Propaganda-poster set pieces and billboards |
| **Spectators, crowd, photographers** | Le Mans | Crowd textures (`crowdTex`), crowd roar; photographers in the film |
| **Marshals** | Le Mans | `marSpawn` |
| **Drivers** | both | The hero driver (the owner's build, `js/body.js`, `js/people.js`) sits in the car and jumps in at the running start; stands beside the car during pause |
| **Dylan** (8-year-old at the entry desk) | Off Road | `js/dirt/desk.js`; plus the sand-pit monster in `js/dirt/pit.js` |

---

## 6. Gameplay

### 6.1 Controls (keyboard)

| Key | Action |
|---|---|
| Arrows / WASD | Drive (throttle, brake, steer) |
| Space | Brake |
| Enter | Start, or skip intro |
| Esc | Back to title |
| C | Camera: far chase → driver → bumper → **orbit** → cockpit → bonnet → close chase |
| P | Pause ("cigarette break": the driver stands beside the car) |
| R | Reset onto the track |
| H | Driver aids on/off (ABS, traction control, steering help) |
| T / ▲▼ on title | Weather |
| V | Car class (racers → classics → concepts → misc) |
| ◄ ► / A D | Car / colours on the title |
| [ ] | Steering sensitivity |
| G | Le Mans garage (all cars by group, with pictures) |
| B | Swing-A-Ling radio panel (only with that truck) |
| N / M | Announcer / music on or off |
| 1, 2 … | Track choice and jump points on the Alameda front page; number keys in the garage |

**Touch:** `js/touch.js` handles touch controls on phones and tablets. They appear only on touch screens and only while driving.

### 6.2 Systems

- **Collision:**
  - The track is a ribbon, so the car is kept relative to the nearest track point.
  - Kerbs and grass change grip per wheel (`createEnv().mu`).
  - Barriers and Armco are checked against track offset. Car-to-car contact is simple impulse separation.
  - Crashes happen above a speed threshold and trigger the crash cinematic: eyes close-up, dive to black, white flash, then the wreck with crumpled bodywork, fire, Armco breach with flying rails and sparks.
- **Cameras:** seven modes as listed above (`G.cam` 0–6). There is also the film camera, the title camera and the crash cinematic camera (`cineCam`).
- **Le Mans flow:**
  1. opening animatic
  2. title / car card / garage
  3. running start (drivers sprint to cars) or the in-engine film
  4. countdown
  5. two laps through 24 hours of light
  6. chequered flag
  7. results ("CLASSEMENT")
- **Alameda flow:** start point choice, then a free drive with set pieces triggered by position. There are no laps or score.
- **Swing-A-Ling truck:** the "SWING-A-LING · RADIO LAP" button on the car card gives free drive or a one-lap autopilot, with cycling camera views and radio on or off. A speaker rig appears when parked.
- **UI:** HTML overlays:
  - loading screen
  - title
  - programme-style car card
  - garage
  - HUD with Goldberg Watchworks gauges and a lap/position readout
  - messages (`say()`)
  - results
- **Progression:** none persistent. `localStorage` keeps settings such as aids and radio.

---

## 7. Performance

- **Code size:** each game is one 12,800-line module, about 1.3 MB. Both contain the other game's code, unused.
- **Eager loading:** all 54 vehicle modules are imported at start-up, in the "rolling out the cars" stage, whichever car is chosen. This is the biggest load-time cost after the world itself.
- **Geometry:** hero-car models are dense, 260,000–400,000 triangles each (the 400,000 budget is in `docs/CAR-STANDARD.md`). `dress.js` merges each car's meshes by material, to a few dozen draw calls per car.
- **Instancing:** used about 140 times (trees, turkeys, crowds, houses, posts) and `mergeGeometries` about 50 times.
- **No `THREE.LOD` objects.** Distance handling is fog plus frustum culling. Alameda terrain is streamed by tile.
- **Rendering cost:** shadows use a 2048² PCF soft map with one light. Bloom and a full-screen grade pass run every frame.
- **Pixel ratio:** capped at 2 and reduced during some states.
- **Physics:** 480 Hz substeps, with no memory allocation per step (tables built at load).
- **Memory:** about 38 `dispose()` calls, mostly for transient effects. The world is built once and kept for the session. Expect high GPU memory on Alameda (city, terrain tiles, traffic).
- **Known performance issues:**
  - Long first load (30–90 s).
  - Frame-rate dips in downtown San Francisco and during crash effects.
  - Slow frames when the browser pane or tab is in the background.
  - The opening film and the world build compete for the CPU on first load.

---

## 8. Known defects, unfinished features and placeholders

### 8.1 Structure

- **PARTIAL: the two game files are duplicated.** Shared fixes need doing twice, until the dead code for the other game is removed or the shared parts are moved into a common module.
- **Old README:** `README.md` describes the November 2026 state. It mentions one combined home screen, a 3-lap race and older car lists. This handover is the current description.
- **Leftover code:**
  - `js/menu.js` (the old two-track menu) is no longer loaded by Alameda.
  - Track-chooser buttons are hidden by CSS on both pages.
  - The KCSM jazz radio code in the game files is switched off (`if(false&&…)`).

### 8.2 Le Mans opening film (`js/intro-film.js`)

PARTIAL. It pans across three storyboard sheets.
- **Two panels missing**, cut until new art exists: the driver walking to the 917 No. 20, and the driver helmet-on in the cockpit.
- **Inconsistent art:** some sheet panels show a different driver's face and a Gulf car numbered 22 instead of 20.
- **Storyboard notes:** sheet 3 panel 6 is the wrong car (ignored); sheet 2 panels 4, 5 and 8 are wrong per the owner.
- **Audio:** the synthesised sound occasionally threw a "non-finite value" error on the first frame. That was fixed in the standalone version; watch for it.

### 8.3 Pre-race montage (`js/film/`)

PARTIAL.
- The flag bearer's hand is still a blocky pale shape and needs a sculpted hand.
- The planned tight shots (driver's face, gloved hand at ignition, start lights with the clock, press box, spectators on the bank) are not built.

### 8.4 Vehicles

| Vehicle | Status | Outstanding |
|---|---|---|
| T.50 | done | Side-window corner slightly stepped; nose a little blunt; orange interior only in the preview |
| XKSS | done | Steering-wheel spoke count unconfirmed; no number plates |
| M6GT | done | Doors don't open; inner wings visible at the screen corners from the cockpit; no tyre lettering |
| M1 | done | Rear roof ends about 25 cm short of the blueprint; cockpit not checked against photos |
| Porsche 911 (1964) | done | Engine lid has a slight kink |
| Audi Concept C | hidden | Roof doesn't fold; no electric sound |
| Rolls-Royce Phantom II | done | Body wider than the sheet's 60 in, because the sheet conflicts with its own track width |
| Sauber C9 | done | Doors don't open; cockpit unchecked |
| Pick-one pairs | pick | Carabo, Cadillac Fleetwood and 911 1973 each exist in two versions awaiting the owner's choice |
| Other-tool builds | work | `swing`, `cane`, `greentruck`, `fury`, `bmwe9`, `osceola`, `f512m` |
| CW311 | work | Needs work |
| Sherp, H1, Land Rover | work | Need detail. The H1 and Land Rover Series I are not drivable on Dylan's track. |
| Upgrade queue | planned | GT40, 250 LM, 904, 906, Bizzarrini, Ghibli, BMW 507, 512 BB still to be brought up to the 917 standard |

### 8.5 Swing-A-Ling truck

IMPLEMENTED but not fully verified.
- The live radio depends on a third-party stream (§10).
- The B key on the title screen, the knob click and the sound have not been checked by ear.
- It went live without the owner's sign-off.

### 8.6 Not verified after last change

- The pause screen showing only one driver.
- Sparks in the crash: visible in code, hard to see in captures.

### 8.7 Planned, not in the code

- 917K enhancement: Salzburg No. 25, Gulf No. 22 with an opening clamshell, bare spaceframe.
- Trackside kit: covered grandstand, Armco with catch fence, camera tower. In progress elsewhere, not exported.
- Countryside lanes and villages (Mulsanne, Arnage) with signposts and km stones: suggestions only.
- Cigarette and smoke rendering for the gas-station and cockpit scenes.
- A real 3D version of the opening drive: would need a Citroën H-style corrugated van model.
- Dylan's Off Road Track has further uncommitted work elsewhere (`js/dirt/main.js`, `scenery.js`, `offroad.html`), not in this export.

### 8.8 Assets and content to check before sharing further

- **`assets/references/osceola-owner-reference.webp`:** a reference picture from the other-tool builds. It is not used by the game; check its content before redistribution.
- **`IMG_6450.jpeg` and `assets/archive/`:** not used by the game.
- **Real names, addresses and likenesses:** the game includes real addresses (the owner's street, Grandpa's house) and characters modelled on real people (the owner, Debbie, Rafe, Dylan). Treat these as personal content.

---

## 9. Design intent

**Tone.** A driving film you can play, built in the spirit of the 1971 film *Le Mans*:
- period-correct 1970 machines
- a documentary, Ektachrome look
- heartbeat-paced montage
- long quiet straights

Alameda is the counterpoint: a dreamlike, slightly apocalyptic drive round the real San Francisco Bay, with quakes, giant creatures, propaganda posters for "The Leader" (a silver giant) and surreal set pieces, all anchored in real geography and real elevation.

**Art rules the owner has set:**
- Realistic, never toy-like or childish.
- Vintage propaganda-poster style for posters.
- People with sculpted, realistic faces and real hands with knuckles.
- Places and people reuse the existing photo-based looks; never invent new ones without references.
- Cars are built from the owner's reference sheets and photos, to `docs/CAR-STANDARD.md`.

**Signature features:**
- The opening storyboard film.
- The running start with drivers sprinting to their cars.
- Twenty-four hours of light in two laps.
- The crash cinematic (eyes, dive to black, white flash).
- The pause "cigarette break".
- The Swing-A-Ling radio lap, live Jamaican radio from Alpha Boys School. The truck is meant to travel to the owner's separate "tropical realm" game (`swing-radio.js` is self-contained for that).
- Real tyre physics with aids that can be switched off for a true 1970 feel.

---

## 10. External dependencies (loaded at run time, not in the source)

| Resource | URL | Used by | If unavailable |
|---|---|---|---|
| three.js r165 core + add-ons | `https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js` and `.../examples/jsm/` | every page (import map) | **The game does not start.** For an offline or locked-down build, vendor three.js r165 locally and point the import maps at it. |
| Google Fonts "Chewy" | `https://fonts.googleapis.com/css2?family=Chewy&display=swap` | `index.html`, `alameda.html` | Falls back to a system font |
| Alpha Boys School Radio (live MP3) | `https://alphaboys-live.streamguys1.com/alphaboys.mp3` | `js/swing-radio.js` (Swing-A-Ling radio) | Shows "Stream offline"; game continues |
| KCSM 91.1 jazz (live) | `https://ice5.securenetsystems.net/KCSM` | game files (Alameda car radio) | Currently switched off in code |
| Local capture helper | `http://localhost:8791/` | `js/offroad/preview.html` only, when `save=` is used | Developer tool; not part of the game |
| Speech synthesis | the browser's built-in voices | announcer and character lines | Silent if the browser has none |

Everything else (models, textures, sounds, terrain) is generated in code or included in `game/assets/`.

---

## Appendix: notes and references in this package

- `notes/PENDING-CHANGES.md`: the owner's running list of requests, done and waiting. The newest entries are summarised in §8.
- `notes/car-build-prompt.md`: the prompt used to build cars to the standard in one pass.
- `notes/Car-upgrades-what-I-need.pdf`: per-car checklist of the references needed for each upgrade.
- `notes/intro-animatic-standalone/`: the two versions of the opening animatic (`v1.html` slow pans, `v2.html` moving cuts) as standalone pages. Version 2 is the one in the game. Serve the folder to run them; the three sheet images are included beside them.
- `game/docs/CAR-STANDARD.md`: minimum standard for cars.
- `game/docs/chatgpt-builds/`: notes from the 33 builds made in another tool and merged on 19 December 2026. They describe the opening titles, crash, damage, cameras and countryside that came from that line of work. Their own caveat: parts were never tested in a browser there.
- `game/assets/references/`: CW311 reference renders and the baked GLB the CW311 shell came from.
- Git history: 605 commits on `main` in the GitHub repository. Commit messages describe each change in plain words.


## Wildlife 06
- Toxic runoff batch appended with 6 new TOXIC_* presets and manifest registration.
