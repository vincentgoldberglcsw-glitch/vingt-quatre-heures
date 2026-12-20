# Alameda Wildlife 06 — Toxic Runoff Batch

Added 6 toxic runoff creatures based on the provided turnaround sheet:
- TOXIC_FISH_ThreeEyePerch_01
- TOXIC_FISH_TwoHeadCarp_02
- TOXIC_FISH_GlowCatfish_03
- TOXIC_FAUNA_FinFrog_04
- TOXIC_FISH_LeggedBass_05
- TOXIC_FAUNA_OozeNewt_06

Project changes:
- Appended 6 new JSON presets under `game/assets/wildlife/presets/`
- Updated `game/assets/wildlife/manifest.json`
- Added `TOXIC` realm grouping
- Added `toxic-reference.jpeg`
- Expanded `game/js/wildlife/behavior.js` ID validation, accepted spawn zones, and hit-event support
- Updated `game/js/wildlife/ids.js` fallback list

Implementation notes:
- Toxic fish use existing marine / mutant body approximations so they can load immediately in the current runtime.
- Amphibious hybrids use sprawl / quadruped approximations for immediate road-AI and impact behavior.
- Emissive and material profile fields are stored in preset JSON now for future shader-specific handling.
