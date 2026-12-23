# Vehicle fidelity: geometry-first release protocol (2026-12-23)

Owner-approved process correction after the two actual Carabo inspector photographs. The stronger Claude build is the donor for Carabo-specific geometry; the Porsche 917K is the relative 100% benchmark, with C9 and T.50 as secondary construction references. The photographs show a visible difference; they do not establish a numeric score or identify every defect. Retain all source variants and compare them at identical camera, lighting and detail settings. Do not assume authorship alone guarantees quality.

## Priority order
1. Le Mans: fast reliable startup is the project-wide P0. Defer optional slideshow/film. Confirm cold-start and playable race on mobile before claiming fixed.
2. Countach LPI 800-4 (`js/offroad/countach-lpi.js`, inspector `lpi800`).
3. Meyers Manx (`js/offroad/manx.js`, inspector `manx`).
4. Off-road: better rocks; tower collapse on impact; vintage desert motel signs; reference-matched bilingual DANGER/PELIGRO signs.
5. Next vehicle wave after these priorities: LP400, Ferrari 512 BB, stronger Carabo donor, then other weak vehicles as references and actual evidence permit. This later wave is a proposed sequence, not a release claim.

## Reuse-first, two-pass workflow
- Read AGENTS.md, handover, CAR-STANDARD.md, kit.js and the benchmark modules. Inventory variants and references before changing geometry. Preserve stronger donor geometry and working functions; do not overwrite or discard candidates.
- Pass 1: neutral gray, actual engine front/rear three-quarter, side and cockpit render; same focal length and camera elevation as comparison. Trace the real silhouette, wheel centers and arches, nose, shoulder, roof, rear deck and greenhouse using reference landmarks and dimensions. Fix loft section constraints and panel transition continuity rather than increasing tessellation or adding textures to camouflage defects. For angular cars keep deliberate creases; for rounded fiberglass keep smooth connected surfaces. Compare candidate versus donor before selecting. Do not proceed if geometry fails.
- Pass 2: accurate lamp, vent, wheel, glazing, door shut line, cockpit and material detail; actual engine render under standard daylight and normal game camera. Verify door pivots, wheel clearance, mobile/detail variants and driving. Preserve controls, mechanics, damage and accepted liveries. Run syntax checks and actual browser tests. If a mandatory check fails, keep the model in development, isolate the defect and correct it; no repeated cosmetic passes.
- Evidence: actual renders only, not AI images or concept art. Record reference source, model ID/variant, commit, detail mode, angles, measurement comparisons, pass/fail, unresolved gaps, and live deployment separately. Keep the same camera for before/after comparisons. No score from code, model complexity or deployment alone.

## Proposed quantitative rubric (subjective, evidence-backed)
Use the 917K as relative 100%, not a claim of perfect real-world accuracy. Score each category against actual reference-supported evidence, then weight:
- 40% proportions, silhouette, major body surfaces;
- 20% wheel fitment, wheels, glazing and panel geometry;
- 20% reference-specific exterior details;
- 10% materials and finish;
- 10% cockpit.
A release candidate must score at least 90/100 overall, meet all mandatory CAR-STANDARD.md checks, have no major silhouette/fitment flaw, and have verified load/drive. If any critical evidence is missing, mark UNVERIFIED, not a numeric score. Keep release status distinct from visual QA. Notify individually when a new car genuinely crosses 90%, with actual evidence and direct inspector link. Do not bypass existing approval and integration rules.

## First vehicle batches
- LPI 800-4: compare actual wedge/greenhouse, wheel arch shape, side NACA intake, front lamps, rear diffuser and taillights; preserve scissor-door pivots. Assess current model before changing.
- Manx: compare connected fiberglass bonnet/fenders and open tub, reference wheels, chrome windshield frame/roll bar, exposed engine and exhaust, interior and Dylan livery; preserve damage and handling.
- LP400: resolve the crude silhouette using reference geometry and measured hard creases; no cosmetic-only upgrade.
- 512 BB: compare nose, greenhouse, rear haunches, axle placement and wheel fitment after recent source changes.
- Carabo: use stronger existing `carabo.js` geometry as baseline, retain alternative GPT and workshop variants; compare same camera, material and reference before selecting further corrections.


## Reference-outline alignment experiment (Superamerica, 2026-12-23)
Owner approved this method as a new classic-car workflow benchmark and explicitly authorized a live drive test. Preserve the 917K as relative 100% visual benchmark. Use a single wheel-center-registered similarity transform (no separate height/length scaling), exact orthographic model camera, a trace of the photographed outer body, and before/after station error. Record source/chassis, camera mismatch, exclusions and owner-approved departures. For the Series II Superamerica, mean absolute upper section error over the measured common range dropped from 25 mm to 6 mm; maximum from 77 mm to 46 mm. This is a numerical fit to a manual trace, NOT a whole-car fidelity score or independent photo verification. Preserve exposed-headlight variant and owner-approved raised sill; do not force incompatible covered-headlight geometry. Actual multi-angle, wheel-clearance, cockpit, mobile and drive tests remain necessary for certification. Overlay: /f400-silhouette.html. Start with outline before spending time on details for future cars.

## Mandatory silhouette gate — top 20 (owner direction, December 23)
For every vehicle fidelity review, record a matching, identified true-side reference; register both actual model axle centers with one uniform similarity transform; trace coachwork and report before/after upper silhouette errors and deviations at the nose, arch, greenhouse and tail. Explicitly flag perspective, variant and trim exclusions. No anisotropic fit. Numeric contour error is not a fidelity percentage. Require a second actual multi-angle/cockpit and drive QC pass before claiming a finished audit or pushing geometry live. Keep previously approved geometry if it matches; fix only demonstrated deviation. Use the separate `vehicle-silhouette-qa.html` bench; export actual engine overlay and evidence JSON. Do not accept an auto-generated or model-derived reference as ground truth.
