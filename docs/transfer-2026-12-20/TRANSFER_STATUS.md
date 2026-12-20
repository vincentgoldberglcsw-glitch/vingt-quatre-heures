# Consolidated transfer status

## Implemented in the latest source
- Preserved Wildlife 05 as the baseline and consolidated the missing toxic and monster batches. 67 validated profiles: 12 small/medium quadrupeds, 10 megafauna, 10 winged creatures, 12 tropical assets, 7 SEA_R2 assets, 4 insect/monster candidates and 12 toxic assets. Original 51 presets retained byte-identical.
- Fixed the toxic profile loader/rig mismatch from Wildlife 06. Added distinct custom geometry for the fish, amphibians, eel, extra-claw crab, multi-eye squirrel, snail, spider, mosquito and vinyl/clay monsters. Reference images supplied in the conversation are included.
- Connected eight toxic creatures to the existing mosquito lake sequence (not the RSR eye-monster variant).
- I-880 steelworks: existing road deck lowered over the viewing section, collapse starts by approach position rather than depending entirely on the quake. Original XY route and factory architecture preserved.
- Portal: road strip now ends at the ring; markings and ring use corrected elevation. Ring enlarged; existing guided ramp retained. The optional detour now enters a separate underwater scene rather than teleporting directly to Richmond.
- Underwater scene: 1,000 m forward extent, five zones, continuous driveable road with descent and ascent, same selected hero and existing vehicle solver, water drag, road-edge recovery, headlight, fog/lighting variation, kelp, rocks, suspended particles, schools of simple fish, industrial drums and pipes, selected marine skeletons, whales, squid and toxic/monster candidates. Completion returns to Richmond; exit button returns to I-880. Direct start available in title menu.
- Alameda title: explicit vehicle and starting-location dropdowns and start button; original keyboard controls and legacy vehicle options retained.
- Dylan: three small runoff-pool dressing sites and all 12 toxic profiles instantiated on the existing off-road track, animated and given approximate vehicle impact response. No change to original terrain geometry, pit monster, or vehicle mechanics.
- Updated cache version and added new modules and presets to the service worker's core list.

## Not complete or not verified
- First freeway has not been literally shortened by the proposed 25–30%; factory perimeter geometry has not been constructed. Lowered existing deck and retimed collapse are partial changes. A literal route redesign requires preserving all route marks, terrain/bridge anchors and event locations and then testing them. The old guided exit ramp is not fully manual.
- The optional underwater scene is a first-pass route, not the completed cinematic environment. No full caustic shader, volumetric shafts, full muffled sound mix, or integration of every legacy aquatic creature. It contains limited atmospheric encounters, not complete creature interaction scripting. The original three crash-dive scenes are retained. Underwater camera modes are simplified; reset and exit are code-implemented only.
- Dylan's broader industrial course, flooded terrain/crossings, suspension and traction improvements, wet tyre tracks, persistent slime trails, and detailed creature interactions are not finished. The pools are terrain-following surface dressing rather than a water simulation. Do not represent this as a completed course expansion.
- All 67 profiles are loadable by the data loader and workshop source, not all are placed in Alameda's normal road route. SEA_R2/R1 assets remain realm-specific; no separate Four Realms integration. Toy monsters are candidates; existing primary giant mosquito and scripted monster encounters retained, not replaced wholesale. The new mosquito is not certified as better than the original.
- Wildlife geometry, collision response and custom rigs are procedural first-pass candidates. Articulation uses lightweight damped approximations rather than a full rigid-body ragdoll solver. Some collider data is descriptive rather than physically implemented. Not all sound/VFX event IDs have dedicated effect handlers.
- Four vehicle refinements from Batch 1 remain in the separate workshop, awaiting visual approval; other C-grade vehicles and creature rebuilding at 917/turkey quality remain incomplete. No playable model substitutions made.
- Live WebGL rendering, actual gameplay (including new route and Dylan placement), reference fidelity, GPU/CPU performance, browser errors, and release regression testing are outstanding. CDN DNS failed; Three.js and remote resources are not vendored.

## Test evidence
- All 113 JavaScript files under game/js plus service worker passed Node syntax checks (113 total checks).
- `tests/transfer-candidate.mjs`: PASS, all 67 presets, exact manifest membership, numerical simulation states, toxic realm isolation, underwater path math.
- `tests/polish04-road-and-bike.cjs`: PASS, numerical road sampler and motorcycle launch thresholds.
- `tests/polish05-route-and-lake.cjs`: PASS, existing Richmond route distances, bridge anchors, irregular shoreline and floating drum response.
- These are not visual or end-to-end browser tests. Historical verification files refer to historical builds, not this one.
