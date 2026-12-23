# Vehicle fidelity audit — 2026-12-23 (Eastern)
Scope: Vingt-Quatre Heures shared vehicle library, inventory and release lists; production deployment reported READY at dca6ca1f2. This is a source/history audit, not a rendered-model certification.

## Rules
- PLAYABLE describes membership in release lists, not quality.
- No percentage or letter grade without current engine renders, reference comparisons and recorded QC.
- Review actual selected builder, not an alternate candidate or saved JPEG.
- Existing 917K and T.50 serve as comparisons. C9 doors and cockpit remain an inspection item.
- Preserve physics, vehicle identity, approved livery and current release membership. No production release from this branch without authorization.

## First-pass ranking: likely lowest-effort A-minus candidates, pending visual gate
1. BMW M1 — approved reference base, 2db699b97 material pass.
2. Jaguar XKSS — approved reference base, 2db699b97.
3. McLaren M6GT — approved reference base, 2db699b97.
4. Ferrari 512 S — geometry/livery pass 95f1ae73e.
5. Porsche 906 — reference-based build c6890224b; later import 7335f27f6.
6. Ford GT40 — reference-based build 741abd34d.
7. Porsche 904 — reference-based model, 7335f27f6 import.
8. Ferrari 250 LM — reference build 745dcee8d; later import.
9. Meyers Manx — curved tub and Dylan livery b01e19496, 4894a8940.
10. Maserati Ghibli — current builder last changed in 7335f27f6 import.
11. Bizzarrini 5300 — reference build 15aa33d1f; later import.
These are candidates for inspection, not confirmed B+ ratings.

## High priority corrective work
- Phantom II: owner engine screenshot shows toy-like body/wheels/materials; original dedicated model commit 34f5245e. Major rebuild, not a polish pass.
- LP400: recovered original 1f11152bc, not fidelity overhaul; owner reports poor appearance.
- 512 BB: real axle/arch/wheel/louver/cabin pass 1a40074e6; archive per release list, no visual acceptance.
- Carabo: 2db699b97 and dca6ca1f2; check selected carabo.js rather than carabo-gpt.js or carabo-batch1.js. Ready deployment is not visual certification.
- LPI 800-4: 5102a6db6 restored archived candidate for drive test; acceptance pending.
- CW311, 911, Audi Concept C: compare actual selected base with alternate batch1 workshop files; p911s is a legacy inventory key not in current road release list.
- BMW E9, Fury, Fleetwood variants, BMW 507, Ferrari 400 Superamerica, Cadillac Osceola, Ferrari 512 M: reserve/legacy models; dedicated refinement or fresh inspection needed.
- Genesis GMR-001, Porsche 962C and Bravo: development candidates, no approval inferred.
- Tatra T87, BMW 633 CSi, Concept Coupe and original/long-tail 917 variants: legacy/in-engine routes require separate capture of their actual game builders. Do not infer quality from lack of standalone preview.
- Cast-iron racer is intentionally a toy; assess against its own reference, not as a full-size road car.

## Off-road pass
- Manx: prioritized above.
- H1 and Series I: verify current geometry and ride height; playable by dirt release list.
- Fire Brigade, Defender, cane truck and gas truck: distinguish damage / cargo / labeling updates from coachwork fidelity; Defender absent from dirt list.
- Sherp, green transport, tipper, Gulf transporter, Swing-A-Ling: inspect body and mechanical details; cargo or behavior changes are not fidelity evidence.
- LM002: archived, old model history; inspect separately.
- Sound stack is a prop; not a car.

## Release gate for each model
Capture front three-quarter, rear three-quarter, side and cockpit in current renderer; compare with owner references; verify dimensions and wheel/arch clearance, materials, lamps/trim, wheels, cockpit and performance. Record selected builder path, commit, deployment, test outcome and approval separately. Two QC passes. No claim of 85%/90% or A-minus before evidence.

## Inventory repair
Branch changes remove saved-JPEG fallback from inventory cards, request actual current low-detail render for mapped models when visible, show explicit no-standalone-render state otherwise, and add quality notes distinct from availability. The thumbnail is still low detail; use full 3D viewer for visual grading. Browser execution and performance remain to be tested.
