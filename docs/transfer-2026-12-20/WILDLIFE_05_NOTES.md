# ALAMEDA — Wildlife 05 / SEA_R2 marine asset pack

Baseline: Wildlife 04. Seven new exact-ID presets; 51 cumulative profiles. All 44 previous preset files remain byte-identical. Reference sheet copied unchanged to `game/assets/wildlife/sea-r2-reference.jpeg`. No SEA_R1 preset files existed in the baseline; no invented SEA_R1 assets were added.

## Implemented source
- `game/js/wildlife/marine.js`: indexed, vertex-colored skinned procedural geometry; eight short squid arms (9 joints each), two long feeding tentacles (12 joints each), mantle fins, simple sucker details; separate whale profiles with articulated vertical fluke pitch, flippers and throat pleats; walrus with folds, whiskers, articulated flippers and separately detachable tusks. The three skeleton models have individually articulated skull, vertebra and rib pieces, and scatter by independently moving and rotating their bones on impact. This is an approximation, not a rigid-body solver; no actual fixed-joint constraints or independently colliding debris bodies are present.
- `game/js/wildlife/marine-physics.js`: supports zero movement/detection values for remains, masses through 50,000 kg, marine event IDs, 80 ms impact blend, heavy collision feedback, full whale stop, minke rebound parameter, tusk threshold and persistent break-apart state until reset/despawn. Uses capped simplified momentum transfer; the rebound is demonstrated by the workshop, not applied by the current Alameda route adapter. No dedicated sound effects or realistic fluid simulation.
- Shared loader, static and Windows dynamic manifest, workshop and service-worker inventory updated. All seven models selectable in the workshop. Flight demonstration also poses marine swimming. Full JSON editor, per-species selection, pass controls and save/export remain available.
- All exact IDs, masses and reference row numbers retained. Manatee skeleton sample's supplied fields retained exactly; walrus tusk multiplier 1.5. Additional dimensions, movement parameters and collider radii are initial estimates, not measured from an orthographic scale. Collider metadata is not a separate articulated physics implementation. Marine models use the generic road-space population adapter when supplied with a matching r2_* zone; California and R1 zones excluded.

## Not implemented / not verified
No new underwater realm, route, breach or offshore swim path, bridge deck lash event, beaching script or actual placement in existing Alameda underwater sequences. These remain separate world-integration tasks. Bone clatter and related hit events are identifiers, not dedicated audio. Squid and whale geometry is first-pass, not reference-certified. Live WebGL validation blocked by CDN DNS resolution failure; numerical checks are not visual tests. No modifications to existing main game, vehicle models or driving physics.

## Verification
110 JavaScript syntax checks; 51 validated profiles, exact marine sample fields, realm isolation, mocked manifest load, 80 ms blend, persistent scatter, whale stop/rebound, walrus tusk release, prior 12/22/32/44 species regression checks, road/bike and route/lake regression checks passed. Original 44 presets byte-identical; no original game files missing. See `WILDLIFE_05_VERIFICATION.json`.

## Launch
Extract into a fresh directory. Run `game/open-wildlife-workshop.bat` (model candidates and tuning) or `game/play-alameda.bat` (existing California route). Internet access for Three.js is still required unless previously cached.
