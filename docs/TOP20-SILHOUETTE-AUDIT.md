# Top 20 silhouette alignment — initial source audit

Source baseline: c86c5f565147288b4ac4cf6c22fd933af79ea2e2. Selection uses historical 22 Dec Vehicle Build Ranking grades/quality, not fresh certified ranking. T.50, M1, XKSS and M6GT are additional controls because approved rebuilds have no applicable numerical grade in that register. The model IDs below are actual shared-repo viewer variants. Static inspection found an exported build and front/rear wheel nodes for all 24. No geometry was altered in this QA branch.

| Model | Source | State |
|---|---|---|
| Porsche 917K | js/offroad/k917.js | Source checked; matching trace and real rendered comparison pending |
| Ferrari 512 S | js/offroad/f512.js | Source checked; matching trace and real rendered comparison pending |
| Ford GT40 | js/offroad/gt40.js | Source checked; matching trace and real rendered comparison pending |
| Sauber-Mercedes C9 | js/offroad/c9.js | Source checked; matching trace and real rendered comparison pending |
| Ferrari 512 M | js/offroad/f512m.js | Source checked; matching trace and real rendered comparison pending |
| Alfa Romeo Carabo · Claude | js/offroad/carabo.js | Source checked; matching trace and real rendered comparison pending |
| BMW 507 | js/offroad/b507.js | Source checked; matching trace and real rendered comparison pending |
| Rolls-Royce Phantom II | js/offroad/phantom.js | Source checked; matching trace and real rendered comparison pending |
| Ferrari 250 LM | js/offroad/lm250.js | Source checked; matching trace and real rendered comparison pending |
| Porsche 904 Carrera GTS | js/offroad/p904.js | Source checked; matching trace and real rendered comparison pending |
| Land Rover Defender 130 | js/offroad/d130.js | Source checked; matching trace and real rendered comparison pending |
| Land Rover · Cheshire Fire Brigade | js/offroad/firetruck.js | Source checked; matching trace and real rendered comparison pending |
| Cadillac Fleetwood · Claude | js/offroad/cad66.js | Source checked; matching trace and real rendered comparison pending |
| Bizzarrini 5300 Strada | js/offroad/bz.js | Source checked; matching trace and real rendered comparison pending |
| Ferrari 400 Superamerica | js/offroad/f400.js | Existing historical trace available; re-render and independent reference/variant validation pending |
| Maserati Ghibli | js/offroad/ghibli.js | Source checked; matching trace and real rendered comparison pending |
| Green Tipper | js/offroad/dump-truck.js | Source checked; matching trace and real rendered comparison pending |
| Lamborghini LM002 | js/offroad/lm002.js | Source checked; matching trace and real rendered comparison pending |
| Land Rover Series I pickup | js/offroad/landrover.js | Source checked; matching trace and real rendered comparison pending |
| Porsche 906 Carrera 6 | js/offroad/p906.js | Source checked; matching trace and real rendered comparison pending |
| Gordon Murray T.50 | js/offroad/t50.js | Source checked; matching trace and real rendered comparison pending |
| BMW M1 | js/offroad/m1.js | Source checked; matching trace and real rendered comparison pending |
| Jaguar XKSS | js/offroad/xkss.js | Source checked; matching trace and real rendered comparison pending |
| McLaren M6GT | js/offroad/m6gt.js | Source checked; matching trace and real rendered comparison pending |

The Superamerica existing historical manual fit recorded 25 → 6 mm mean, 77 → 46 mm maximum over its measured range; this is not a fresh result from this bench. It uses covered-headlight chassis 4251 SA as a partial reference for the open-headlight model. No new numeric scores assigned. No current render/drive test executed in this environment. Geometry release not authorized as complete until all required evidence passes. The bench includes source import, exact side camera, axle-center registration, reference trace entry, diagnostic upper-contour error, and export. Upper mask includes accessories; document exclusions and verify dimensions separately.

## Pass 1A — independent dimensional preflight (2026-12-23)

Inspected literal front/rear axle coordinates in all 20 model modules; these are source-derived dimensions, not engine render measurements. Public specifications below provide a separate scale check (wheel-center registration alone can conceal an incorrect physical wheelbase). No photo trace or new visual certification is implied. 15 provisional screens within 1%, 3 variant/ conflicting-source holds, 1 failed baseline, 1 missing independent reference.

| Model ID | Baseline mm | Reference mm | Delta mm | Finding / source |
|---|---:|---:|---:|---|
| k | 2300 | 2300 | 0.0 | screen · [reference](https://www.ultimatecarpage.com/spec/418/Porsche-917-K.html) |
| f512 | 2400 | 2400 | 0.0 | screen · [reference](https://en.wikipedia.org/wiki/Ferrari_512) |
| gt40 | 2410 | 2413 | -3.0 | screen · [reference](https://www.ultimatecarpage.com/spec/1599/Ford-GT40-Mk-I-Gulf.html) |
| c9 | 2700 | 2700 | 0.0 | conditional: conflicting 2770 mm secondary references; confirm exact #62 · [reference](https://www.ultimatecarpage.com/spec/766/Sauber-Mercedes-C9.html) |
| f512m | 2400 | 2400 | 0.0 | screen · [reference](https://en.wikipedia.org/wiki/Ferrari_512) |
| carabo | 2350 | 2350 | 0.0 | screen; track dimensions separately need verification · [reference](https://www.cert.museoalfaromeo.com/en-us/collezione/Pages/Carabo.aspx) |
| b507 | 2480 | 2480 | 0.0 | screen · [reference](https://www.ultimatecarpage.com/spec/51/BMW-507-Roadster.html) |
| phantom | 3810 | 3810 | 0.0 | conditional: long 150-inch chassis; confirm matching coachwork · [reference](https://www.rmw.lv/car/en/40-50-phantom-ii-o2-series-sedanca-de-ville-by-windover) |
| lm250 | 2400 | 2400 | 0.0 | screen · [reference](https://mitorosso.com/250-lm/) |
| p904 | 2300 | 2300 | 0.0 | screen · [reference](https://www.ultimatecarpage.com/spec/640/Porsche-904-GTS.html) |
| d130 | 3230 | 3225.8 | 4.2 | screen: 127-inch chassis designation; confirm exact year · [reference](https://blog.roversnorth.com/pdf-viewer/2002/2002-Owners-Guide.pdf) |
| firetruck | 2716 | 2717.8 | -1.8 | conditional: assumed 107-inch long-wheelbase donor · [reference](https://www.lrfaq.org/IDAR/SeriesI.html) |
| cad66 | 3380 | 3378.2 | 1.8 | screen · [reference](https://rmsothebys.com/auctions/az17/lots/r260-1966-cadillac-fleetwood-sixty-special-brougham/) |
| bz | 2450 | 2450 | 0.0 | screen · [reference](https://rmsothebys.com/auctions/ve11/lots/r126-1968-bizzarrini-5300gt-strada/) |
| f400 | 2600 | 2600 | 0.0 | screen: Series II; covered vs exposed lamps mismatch remains · [reference](https://mitorosso.com/400-superamerica-coupe-pininfarina-serie-2/) |
| ghibli | 2620 | 2550 | 70.0 | fail baseline; branch candidate 2550, model wheelbase only · [reference](https://www.ultimatecarpage.com/spec/5068/Maserati-Ghibli.html) |
| dump | 2900 | — | — | blocked: exact identity/dimensions unverified; source says provisional |
| lm002 | 2970 | 2950 | 20.0 | screen · [reference](https://www.lamborghiniregistry.com/lamborghini-models/lm002/tech-specs) |
| lr | 2032 | 2032 | 0.0 | screen: 80-inch 1950 chassis · [reference](https://www.lrfaq.org/IDAR/SeriesI.html) |
| p906 | 2300 | 2300 | 0.0 | screen · [reference](https://www.ixocollections.com/en/magazine/porsche-906-carrera-6-1966) |

Ghibli correction candidate: 2620 → 2550 mm. Move each axle 35 mm inward; wheel locations, arch calculation, loft station sampling and arch trim already use the same ZF/ZR constants. Preserved outer coachwork, controls and physics. Static arithmetic passes; actual wheel clearance, body/side overlay and multi-angle drive checks pending. No geometry release yet. The other 19 source models remain unchanged. Source lengths and tracks require independent measurement; do not assume wheelbase passing proves silhouette fidelity.

## Owner-authorized incremental drive-test release — 23 December 2026

Owner explicitly requested immediate implementation and later correction rather than holding the current candidate for visual approval. This exception applies to the staged Ghibli wheelbase correction and standalone QA bench, not a blanket fidelity certification or permission to invent evidence. Independent cross-check of the 2550 mm wheelbase: [Ghibli AM115 specifications](https://www.auto-data.net/en/maserati-ghibli-i-am115-generation-8128) and [period technical specifications](https://www.onlymanuals.com/maserati/ghibli/maserati_ghibli_brochure_1967_1967). Exact source diff verified: only the front and rear axle constants change in ghibli.js. Both move inward by 35 mm; no physics code changes. Remaining reference URLs and variant assumptions in the dimensional preflight are provisional, not individually revalidated in this release. Actual game rendering, wheel clearance and drive verification are still outstanding; no fresh silhouette scores. Rollback baseline: c86c5f565147288b4ac4cf6c22fd933af79ea2e2. Other 19 model geometries remain unchanged. Continue the full audit independently of this incremental release.
