# Alameda — Production Polish 03 / Batch 1 vehicle workshop

## Launch
Extract the entire ZIP into a new folder. Open `game/open-batch1-workshop.bat` on Windows. This starts the existing PowerShell server on port 8780 and opens the comparison page. If the server is already running, open `http://localhost:8780/batch1-workshop.html` instead. Or run `python -m http.server 8000` from `game` and open `http://localhost:8000/batch1-workshop.html`. Internet access is required for Three.js 0.165.0 and its add-ons from the existing CDN. Use `game/play-alameda.bat` for the existing driving game.

## Scope and changes
Four separate, runnable model-source candidates in `game/js/offroad/`. The normal driving game and all original models remain unchanged. The 917K benchmark is unchanged. The new studio comparison page uses the actual source, with the same lighting and camera setup for originals and candidates, front, rear, side, cockpit and wireframe views, and assembled triangle counts when loaded in the browser. No artificial preview images or reference replacements were generated.

| Model | Candidate file | Source modifications |
|---|---|---|
| Mercedes-Benz CW311 | `cw311-batch1.js` | Four separately constructed curved reflector bowls, bulbs, sealing rings and transparent lens covers instead of filled lamp cylinders; mirror recess and reflective insert. Existing baked shell, dimensions, paint, wheel design, cockpit and mechanical setup retained. |
| Alfa Romeo Carabo | `carabo-batch1.js` | Based on the existing dimensional Carabo alternate (`carabo-gpt.js`), not the earlier independent `carabo.js`. Five existing bonnet slots changed from coplanar black overlays into actual recessed skin regions with 12 mm return walls and shaped blades. Existing 40 mm rear tray, wheels, canopy, interior, body dimensions and colours preserved. Both original models remain accessible for comparison. |
| Audi Concept C | `conceptc-batch1.js` | Reordered flank/shoulder stations at wheel arches to remove an inverted section; outer lip closer to the fender surface. Actual 35 mm inward side-duct geometry and 34 mm recessed rear-deck tray replace flat black overlays. Six original deck slats become solid sections. Door seams sampled continuously on the body; brake rings behind the existing six-spoke wheels. Original titanium colour and cabin retained. |
| Porsche 911 Carrera RS | `p911-batch1.js` | Based on `p911-gpt.js`, the earlier alternate Carrera RS. Widened the existing recessed grille to cover both adjacent roof runs, replaced rounded grille rods with closed-section longitudinal bars, eased the ducktail attachment, and removed nearest-neighbour jumps from the rear badge surface mapping. Existing liveries, wheels, cockpit and suspension remain unchanged. |

Recess depths, lamp profiles and station corrections are modelling estimates, not factory measurements. This is a targeted construction pass, not a complete rebuild. No new creative direction was introduced. The candidates are deliberately not placed in the active driving registry; this follows `game/docs/CAR-STANDARD.md` and the requirement to protect approved models until visual approval. No new vehicles or game interface redesign included. All existing files are retained byte-identically.

## Verification and limitations
- `BATCH1_VERIFICATION.json`: 101 JS files syntax-checked; comparison page module syntax checked; original files byte-identical; no missing relative static imports in added modules.
- `BATCH1_GEOMETRY_TEST.txt`: CPU tests of actual loft station definitions and recess arithmetic. Carabo shell length 4.170 m, width 1.780 m, roof height 0.990 m above ground, sampled static upper tyre clearance about 51 mm (not a full tyre/body intersection test). Audi flank rise at least 12 mm at the sampled station endpoints. Porsche grille recess is 15 mm. CW311 baked shell has 109,328 triangles and unchanged finite positions/normals/valid indices.
- Existing dimension inconsistencies remain: Audi shell measures approximately 4.64 m long although its metadata says 4.52 m; 911 RS shell excluding attachments measures approximately 4.135 m against metadata length 4.35 m. These are not full assembled measurements and have not been silently rescaled; actual overall length and references need review.
- Test triangle counts are shell-only. Total assembled 400,000-triangle limit must be verified from the actual studio readout; no pass claimed. The CPU tests do not execute all assembly code, shader compilation, draw calls or physics.
- Live Three.js/WebGL rendering was not run: CDN host could not resolve in this execution environment. No visual before/after images, gameplay integration, frame-rate benchmark, complete reference match or 917 quality grade is claimed.
- Remaining gates: review all four views in the workshop; inspect panel fit, wheel clearance, cockpit, lamps and finish; compare available owner reference sheets/photos; verify assembled dimensions, triangle count and runtime; obtain owner approval before replacing playable models.

Original handover and Polish 02 notes remain intact. New documentation is supplementary.
