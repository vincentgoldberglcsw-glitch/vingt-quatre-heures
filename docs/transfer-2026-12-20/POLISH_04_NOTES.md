# Alameda Production Polish 04 — Road contact and motorcycles

Baseline: Production Polish 03 Batch 1. Existing workshop candidates and vehicle model files are preserved. This is a separate test candidate, not an approved visual or physics release.

## Implemented
- `game/js/alameda-game.js`: sample the actual main road ribbon triangles (including variable width, camber and intact quake strip) for player ground height and longitudinal slope. Use yaw-first YXZ rotation for the driven car, so road pitch is relative to its heading rather than fixed world axes. After suspension motion, prevent tyre contact points from sinking into intact main tarmac using actual model wheel centres/radii. This does not change throttle, tyre force, engine, or gearing. Keep existing airborne movement, detour fallback and scripted sinking/fall behavior. The wheel correction is disabled in the active quake deck region and deliberate sinking.
- Motorcycle/bicycle collision jumps now require substantially greater closing speed (15–16 m/s instead of 6–7 m/s); reduce normal hop velocity from 10 to 4.8 m/s and heavy-vehicle hop velocity from 12.5 to 5.8 m/s; add a collision cooldown. Lower-speed contacts use the existing separation response.
- Golden Gate storm: special motorcycle traffic now resists sideways drift, with a lane target, and falls require sustained severe wind near the rail or a high-relative-speed hit near the edge. Normal motorcycle traffic also needs sustained severe wind near the edge before the rare fall trigger. Pausing now pauses the special wind riders. Scripted storm and explicit destructive events remain.
- Cache version and local launcher label updated to Polish 04. Windows launcher remains `game/play-alameda.bat` (localhost:8780/alameda.html).

## Verified
- Node syntax check of all 100 JavaScript files under game/js; service worker also checked.
- Runnable source-extraction test `node game/tests/polish04-road-and-bike.cjs`: verifies mathematical road sampling on synthetic uphill, downhill, widened and banked deck, segment seam, intact and missing quake deck, and calculated bike launch apex under existing traffic gravity. Normal bike hop 0.60 m versus previous 3.12 m, excluding road movement; heavy-vehicle hop 0.84 m. This is arithmetic, not measured animation.
- No original files removed. Vehicle meshes, physics module, workshop and environment assets unchanged.
- Browser validation blocked by failure to resolve cdn.jsdelivr.net from this environment. Real route driving, Sauber ride clearance, all-camera behaviour and motorcycle animations require user playtesting. Other road meshes (side roads, detour and special scenes) not covered by the main-ribbon sampler.

## Proposed next pass (not implemented)
### Crash severity
Current normal bridge rail trigger: speed above 44.7 m/s (100 mph) and outward normal velocity above 3.5 m/s (7.8 mph). Elevated freeway: above 67 m/s (150 mph) and 6 m/s (13.4 mph) outward. Marin lake/cliff: above 22 m/s (49 mph) and 4.5 m/s (10 mph) outward. Ordinary wall wreck checks use 50 or 67 m/s total and 7 m/s outward (11 m/s for tough vehicles); protected zones and intentional encounters have exceptions. Traffic, obstacles and cinematic triggers have separate handling. Some ordinary traffic calls are converted into jolts rather than actual wrecks by crashPlayer. These thresholds are unchanged here.
Proposal: keep total-speed gates initially; increase outward velocity needed to breach intact steel bridge rails to 8–10 m/s, elevated freeway to 10–12 m/s, and timber rail to 6–7 m/s. Separate scrapes, recoverable impacts and major collisions by normal impact speed/closing speed, not speedometer alone. Preserve scripted earthquake holes, deliberate monster events, broken barriers and pre-Posey safety. Discuss whether the user wants more or fewer major crashes before tuning. Add repeatable test cases for shallow high-speed scrapes, perpendicular impact, slow impacts, and each protected section.

### Underwater sequences
There are three existing paths: Bay/quake dive (`startDive`, `diveTick`, `diveScene`, `seaTick`, `underwater`, including octopus, beetle, fish, jellyfish, turtle, shark, crocodilian, iguanas, manatee/tanker sequence); Marin lake (`lakeBuild`, `lakeTick`, `lakeScene`, `lakeCam`, giant fish, iguanas, lantern fish, snakes, viperfish, eel); Richmond-San Rafael (`rsrSplash`, `lakeEye` and reused lake system, eye monster instead of fish).
1. Water column and staging: surface transition, particulate depth, sediment, restrained shafts, distinct blue-green Bay vs green-brown lake and Richmond murk; cockpit and external camera visibility; preserve original atmosphere.
2. Creature fidelity: build on existing geometry, prioritize articulated tapered octopus arms/suckers and believable grip, then smooth iguana bodies/tails, giant fish jaws/fins, and eye monster expressions. Preserve manatee/pipe and other scripted character beats. No creature redesign without approval.
3. Motion and sound: smoother entry/approach/retreat, depth-dependent bubbles, silt on landing, muffled engine and underwater mix; avoid repetitive movement and clipping.
4. Cinematic/gameplay: preserve existing scene lengths and reset/skip logic initially; provide repeatable workshop previews for each water scene before changing pacing. Keep rendering costs bounded with reused pools and instancing; measure frame time during each scene on actual GPU.

## User acceptance checks
Drive Sauber through Posey Tube rise, Bay Bridge approaches, Hyde Street, Golden Gate approaches and Richmond-San Rafael crest, in straight and angled approaches; brake on slopes and inspect from chase and external views. Confirm intentional jumps still work. Compare low and high relative-speed bike contact and Golden Gate storm, without removing exceptional scripted falls. Report any remaining clipping with route, approximate speed, and camera view.
