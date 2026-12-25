# Opus vehicle reconstruction handoff — 25 December 2026

This is an isolated, reduced source package for geometry reconstruction, not a complete runnable game or production release.

## Provenance
- Lotus Esprit branch: review/esprit-s1-measured-qa-dec25, commit 8f89815c6692e8c57bca794264673c900061a315. The donor body and original comparison builder are included unchanged.
- BMW E9 and Porsche 911 branch: review/e9-911-coachwork-reconstruction-dec25, commit d41b7956434ac6a4024adcdefc9a742e3449fc5c. Geometry baseline c320498741a06afa5d29f40bf17a480aed7cb167. The actual E9 builder is the bmwe9 export in js/offroad/new-reference.js; bmwe9.js is a re-export. Porsche p911.js supports classic and Carrera RS paint/config variants; distinguish early 1964/65 SWB and 1973 LWB and verify dimensions independently.
- The earlier comparison source is included as new-reference-baseline.js and p911-baseline.js from the Esprit branch.
- Benchmark construction: f400.js, bravo.js, manx.js, k917.js; common kit.js, coachwork.js and related helpers.
- Both owner correction JSON exports are provided under docs/. Preserve the values and original baseline IDs. Schema: edges.upper/lower arrays of sections, each with points containing station_mm_from_front_axle, original_y_mm, target_station_mm and target_y_mm. +Z is forward in these builders, hence z = frontAxleZ - station_mm/1000. Do not reapply deltas to absolute target coordinates.
- Reference URLs and provisional registration metadata are in the JSON and aligner sources. The actual photographs are not embedded in this reduced archive. Esprit photo is oblique; duplicated station boundaries disagree. BMW reference hubs are provisional and some controls cross. Do not average, silently weaken or discard any owner edit. Treat conflicts as unresolved and report them; establish calibrated side views and preserve wheelbase.
- Some general viewer options and imports may refer to unrelated modules/assets omitted from this focused bundle. The full repositories remain available to the owner. Do not claim successful browser runs or renders without evidence.

## Deliverable
Return actual executable replacement geometry or unified patches against the indicated source files, starting with the Esprit, then BMW and Porsche. Reuse the proven seven-panel loft and preserve game contracts, wheels, paint variants and collisions. Avoid cosmetic-only edits, generic QA scripts or speculative fidelity scores. Return compact per-car patches suitable for application on isolated review branches, with unresolved assumptions and test instructions. Production must remain unchanged pending owner approval.
