# Ferrari 512 BB – uncropped-photo geometry pass (24 December 2026)

Baseline f37b5d546c692e58cbc59347136c7950cf6fc641; candidate 63ef74fef9942598e6224657ee1e0ff4e7c90ec6. Preserved all 19 owner upper and 20 lower correction arrays, wheel positions and handling source. Actual Three.js full-detail side, front, front three-quarter and rear three-quarter rendered in the existing cached desktop browser harness. No production promotion.

## Evidence

[Matched actual engine side JPEG](bb512-v5-matched-engine-side.jpg) (compressed contact sheet; reference photograph not copied into repo). [Regional signed samples and registration](bb512-v5-full-photo-seam.json).

Recovered full RM Sotheby's side photograph of chassis 35409, 1920×1440, from the listing. Approximate near-side axle registration, no independent horizontal/vertical stretching. The photographed nose appears shorter than nominal dimensions; do not force the uncertain perspective into the 4400mm length. Source frame and direct URL recorded in JSON.

| Region | Prior mean absolute error | Candidate mean absolute error | Samples |
|---|---:|---:|---:|
| Nose-side two-tone division | 79.5 mm | 5.9 mm | 3 |
| Door and flank division | 112.4 mm | 6.4 mm | 11 |
| Tail-side division | 99.4 mm | 13.2 mm | 2 |

These are **one internal character line**, not full-body fidelity. Photo and color threshold uncertainty remain. Same-camera exterior upper mask unchanged at 185 sampled columns; not a new upper contour residual. Real mesh precise bounds 1.838 × 1.159 × 4.426m (width, height, length), 331702 triangles, zero non-finite vertex values. Wheelbase 2.500m; all wheel centers unchanged. Previous bounding-box-only 1.271m height was conservative transformed-box extent, not precise vertex height.

Rebuilt physical side break and paint boundary, lower chin and tail return, door and rear clamshell line, front/rear fascia and dependent details, raised exposed carpet. Actual render shows cleaner chin and tail, substantially closer side division. Remaining: nose length and curvature, prominent front-wing/shoulder hump, front and rear cross-section fitting, window aperture and internal lines, true 1.120m height vs provisional photograph/owner roof corrections, lower arch joins and complete lower mask, clearance/mobile/drive QA. Do not silently move the owner controls to force a fit. No overall score or release. Full independent triple QA and Vincent final alignment required.