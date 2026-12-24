# LP400 owner target residual recheck — 2026-12-24

Owner rejected the visual magnitude of production revision 071d9b3 (model blob 0ec76ea). Exact owner side, front/rear and roof submissions retained on this branch. Prior release reduced the 31 roof controls into 13 approximate displacement anchors and did not fit the full rear target envelope; archival preservation is not equivalent to implementation.

Actual Three.js r165 full-detail projected contour audit, wheels hidden, end clip planes front z >= 1.68 m / rear z <= -1.69 m, end camera 1000x650 at 434.7826 px/m, side camera 1400x600 at 280 px/m. Measured absolute vertical deviations at submitted final target x coordinates; this is a diagnostic of owner target agreement, not a photographic or overall fidelity score. Some corner points are not valid vertical correspondences; roof reference registration null and duplicated target stations remain unresolved.

| Model | Roof 31 points MAE/max mm | Front 24 MAE/max mm | Rear 24 MAE/max mm |
|---|---:|---:|---:|
| Old production d26f4e0 | 50.6 / 131.0 | 45.7 / 345.0 | 116.0 / 349.6 |
| Current production 0ec76ea | 11.2 / 46.4 | 31.2 / 342.7 | 113.6 / 292.1 |
| Second pass 345d0db | 11.2 / 46.4 | 24.1 / 342.7 | 25.4 / 87.4 |

Second pass uses absolute end-envelope targets and lifts rear underside beyond the wheel footprint. Five actual matched engine views generated; 260266 triangles, zero nonfinite position coordinates, four wheel centers unchanged; dimensions unchanged from current production. Visual inspection shows improved rear lower contour but an overly conspicuous dark underbody/cutaway in the side view; front corners remain unresolved. No further production release or benchmark certification. Next solve painted rear panel and valance/underfloor independently with exact depth/feature correspondence, not an additional general deformation. Keep the exact owner control archive and evaluate every target before release.
