# Batch A — alignment and refinement, 23 December 2026

Owner instruction: after Swing-A-Ling and the four priority cars, revise the nine easiest existing candidates, confirm against benchmarks and release only vehicles demonstrated at 90% or better. Do not hold independently qualifying cars for others. SCG Boot remains a separate prototype.

Source preflight (not measurements of rendered geometry). The source axle constants were independently read from the nine actual builder files; public values below for six original top-20 entries are carried from the existing provisional top-20 report, not newly validated sources.

| Candidate | Source axle spacing mm | Previous independent reference mm | Next step |
|---|---:|---:|---|
| McLaren M6GT | 2375 | Not independently checked | Confirm variant and dimensions |
| Ferrari 512 S | 2400 | 2400 | Registered silhouette |
| Porsche 906 | 2300 | 2300 | Registered silhouette |
| Ford GT40 | 2410 | 2413 | Confirm exact variant, dimensions |
| Porsche 904 | 2300 | 2300 | Registered silhouette |
| Ferrari 250 LM | 2400 | 2400 | Registered silhouette |
| Maserati Ghibli | 2550 | 2550 | Verify corrected axle/arch clearance |
| Bizzarrini 5300 | 2450 | 2450 | Registered silhouette |
| Meyers Manx | 2000 | Not independently checked | Confirm exact chassis variant |

All nine builders return a real model and have existing geometry. No new mesh modifications have been made on this branch. The separate batch-a-multiview.html bench stages six orthographic viewpoints, two three-quarter views, neutral-gray rendering, uniform two-landmark registration, silhouette intersection-over-union and JSON/PNG evidence export. It has not yet been browser/runtime verified. Its mask overlap is NOT a vehicle fidelity percentage.

Release gate (proposed operational scoring structure; owner explicitly requires >=90%, not specific component weights): 40 points geometry/silhouette across available verified axes, 20 dimensions/stance/wheels, 20 external detail, 10 cockpit, 10 materials/weathering. Evidence required in every applicable category; missing/variant-mismatched references must be flagged and cannot be scored as passed. Also require all mandatory CAR-STANDARD checks, 1% dimensions against confirmed specifications, 917K/C9/T.50 comparison, actual full-detail renders, before/after comparisons, two QC passes, mobile/desktop load and short drive, no control or physics regressions. Do not equate silhouette overlap with aggregate score. Do not push a model without an evidence-backed score and mandatory checks.

Current qualification: 0/9 verified; 0/9 newly corrected or released. Need exact-variant reference images/drawings and runtime capture; no fresh before/after renders or drive results. No production changes made by this batch.
