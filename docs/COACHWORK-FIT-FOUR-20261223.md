# Four-car offline coachwork fitting pilot — 23 Dec 2026

Owner supplied Sonnet optimizer; adapted to enforce bounds on all evaluations and accept improvements in both weighted landmark error and regularized objective. No production/game files changed. Run `node tools/test-fit-coachwork.mjs`; run `node tools/coachwork-profile-fit.mjs <id>` for source-derived cross-section baseline or append registered reference JSON for proposed corrections. Node 22 Vercel sandbox executed the regression tests and four profile baselines successfully. General synthetic mean error 40 mm -> 0.000401 mm; wheelbase unchanged; bounded validation, invalid initial bounds and masked axes passed.

| Model | Source curve keys | Source axle centers m (+Z forward) | Synthetic +10mm roof target residual mm |
|---|---:|---|---:|
| LPI 800-4 | 83 | 1.35 / -1.35 | 0.000260 |
| M1 | 105 | 1.18 / -1.38 (historic blueprint remap) | 0.000274 |
| T.50 | 80 | 1.35 / -1.35 | 0.000260 |
| M6GT | 70 | 1.1875 / -1.1875 | 0.000260 |

Each diagnostic accepted 3 steps, with a 20 mm maximum permitted parameter adjustment. These deliberately artificial targets prove the adapter can measure and fit the actual source profiles; they are NOT photographic measurements, whole-car geometry certification, or justification for applying those adjustments to production. The profile gate checks finite sections, displacement and unchanged sill/arch height, not full mesh or mechanical clearance. Do not use synthetic diagnostics as a visual fidelity score. Next gate: independently registered exact-variant references, actual candidate mesh generation, attachment alignment, rendered comparison, and drive tests. Owner prioritizes 85% or better intermediate quality, existing 90% final target remains; no new fidelity claim or live release from this branch.
