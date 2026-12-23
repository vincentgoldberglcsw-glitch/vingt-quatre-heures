# LP400 reference fit — two refinement passes, 2026-12-23

Candidate source blob `83c6ba9c6eac8f023774452f014ede07ef65af98` tested in Vercel sandbox, Three.js r165 with Chromium/SwiftShader. Production main unchanged. Prior source-only intake and outward-normal pilot retained.

## References
- Stuart Codling / James Mann, *Lamborghini Supercars: 50 Years*, 2015, pp 56–57, PDF page index 28: https://edelweiss-assets.abovethetreeline.com/QS/supplemental/9780760347959_spreads.pdf#page=29 . Orange LP400, near side; not exact yellow chassis. Reference screenshot 1560 × 960. Approximate rear and front wheel centers (266,780), (784,783). Uniform similarity transform only: wheelbase 2.450 m, rear model axle z=-1.2, front z=1.25, mean wheel center y=.32. Perspective, tyres and trace uncertainty remain; use provisional diagnosis, not factory data.
- https://lambocars.com/countach-lp400-specs-performance : length 4.140 m, height 1.070 m, width 1.890 m, front/rear overhang 0.933/0.757 m. Also https://www.ultimatecarpage.com/spec/1289/Lamborghini-Countach-LP400.html confirms principal dimensions.
- Exact chassis #1120168 yellow RHD: https://www.classicdriver.com/en/car/lamborghini/countach/1974/1094664 . Oblique views not treated as a true-side measurement.

## Geometry changes
Sharpen front body profile by coordinated waist/shoulder/bonnet control points. Second pass narrows the vertical bands above the fixed front wheel opening and adds a taper station. Keep narrow-body trapezoidal arches, all original axle centers, wheel radius, roof, cabin, mechanical attachment points and paint choices. End region longitudinal monotonic remap only outside z=[-1.69,1.66] m; body cap nominal front and rear moved +107 and +123 mm respectively. Surface normals transformed with the map Jacobian; no global anisotropic scaling. Published overhang targets refer to body, not projecting trim or exhaust.

## Measured projected mesh upper envelope
Manual photo pixels (x,y): (760,691), (780,697), (800,703), (820,710), (840,716), (860,724), (880,732), (900,740), (920,749), (940,760). Intersect actual Three.js mesh triangles with registered longitudinal station planes. Canvas drawing stubbed for this numeric test only. Values mm rounded.

| z (m) | target Y (m) | baseline Y (m) | pass 2 Y (m) | pass 2 absolute error mm |
|---:|---:|---:|---:|---:|
|1.134|.754|.764|.743|11.1|
|1.229|.727|.754|.726|0.9|
|1.323|.699|.746|.697|1.5|
|1.418|.666|.739|.674|7.8|
|1.513|.638|.728|.654|15.8|
|1.608|.601|.715|.601|0.4|
|1.703|.564|.666|.551|13.1|
|1.797|.527|.616|.509|17.6|
|1.892|.485|.566|.471|13.5|
|1.987|.433|.521|.439|5.7|

Mean absolute error 71.994 -> 16.550 -> 8.733 mm. Maximum 113.725 -> 41.755 -> 17.624 mm. This is a provisional partial contour fit, NOT an overall visual fidelity score. Approximate manual trace accuracy is limited, so do not infer subpixel photographic precision.
Actual candidate triangles 252,160 (baseline 248,344); no non-finite vertex positions or normals in numeric test; four wheel centers exactly unchanged. Browser rendered both revisions in side, front 3/4 and rear 3/4 without reported page errors. Actual reduced-size comparison JPEG: lp400-comparison-20261223.jpg. Rear shape, greenhouse, front/rear tyre differentiation, lighting details, ground/steering clearance, mobile performance and drive verification remain incomplete. No verified 85% or 90% score; do not merge or deploy as a certified car.
