# ALAMEDA — Wildlife 04 / Realm 1 asset pack

Baseline: Wildlife 03. Twelve new exact-ID presets, 44 cumulative entries. The original 32 preset files and all original scripted Alameda encounters are retained. The fourth supplied reference sheet is assets/wildlife/realm1-reference.jpeg.

## Implemented
- Exact case-sensitive R1 filenames and IDs, realm and category metadata, master manifest R1 index; static manifest generator and local Windows server discovery preserve these IDs. Validation now supports the R1 IDs and zone names.
- Specialized procedural skinned crab (four walking leg pairs, asymmetric claws, pincers, antennae, hair), two iguanas (sprawled limbs, digits, 12-section tapered tail, dorsal spines and raised scale details), 24-segment millipede and 16-segment centipede with paired articulated leg waves. Impact poses use the existing 80 ms blend and species-specific coil/flick/ricochet tuning; this is not full rigid-body ragdoll physics.
- GPU point-shader fly cluster with local orbit and startle scatter; no skeletal rig, no vehicle impulse. Points are simplified fly silhouettes, not individual detailed meshes. Zone-based placement is implemented in the generic population manager, but actual attachment to authored refuse/livestock objects and speck decals are not implemented.
- Shared quadruped Zebu profile with shoulder hump, dewlap and horn sockets; Creole goat with short horn sockets, beard, split hooves and 25-degree nominal joint limit. Exact Zebu sample values retained. Shared avian rig with curved ibis bill, black vulture head, brown pelican bill/pouch and bananaquit markings. Bananaquit remains the specified representative placeholder for the variety slot.
- All twelve are selectable in the existing wildlife workshop, with reference sheet link, model/particle inspection, full JSON editing and scripted vehicle pass. The workshop still uses the existing simplified vehicle fixture. Existing save-to-file workflow requires browser permission or manual download.
- Realm isolation: existing Alameda zones never spawn R1 species; the generic runtime accepts r1_* zone identifiers when a caller supplies them. This build does NOT add a tropical realm or modify the separate Four Realms Godot/Three.js project. A caller in that project must provide its road-space adapter, zone identifiers and actual scenery anchor nodes. No R1 roaming populations are enabled in the California route.

## Estimates and limitations
Dimensions, collider radii, joint settings and non-supplied movement parameters are starting estimates based on the provided illustrated sheet, not measured orthographic dimensions. Capsule values are recorded in presets; the runtime still uses the existing approximate swept body volume and horn volumes, not a per-limb physics solver. Shell clack, tail whip and similar event identifiers are stored; dedicated audio, decals and all real-world attachment points are not added. Live geometry rendering and visual quality are unverified (CDN DNS resolution failed). No claim of benchmark fidelity.

## Checks
44 presets validated, manifest loading via mocked file fetch, all specified masses and row mappings, realm isolation, 80 ms impact blend and recovery, no fly vehicle drag, exact Zebu fields, previous 12/22/32 behavior regression tests, road/bike and route/lake checks. JavaScript syntax checks: 108. Original 32 preset files byte-identical. No original files deleted.

## Launch
Extract the complete ZIP; run game/open-wildlife-workshop.bat, or game/play-alameda.bat for the unchanged California route. The factory and underwater expansion is not included.
