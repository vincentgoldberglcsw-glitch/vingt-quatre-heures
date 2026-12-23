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
