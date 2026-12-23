# Wildlife consolidation register — 2026-12-23

Scope: inventory and development labels only. No spawn, behavior, geometry, collision, or gameplay changes. Preserve existing encounters and all source variants until rendered comparisons establish the stronger asset. Status is provisional development triage, not visual grade or release acceptance.

## Fidelity standard
Existing detailed wild turkey is the visual comparison baseline (relative index 100 by definition, not an independently verified 100% photographic match). Score each model against species-specific references and the turkey's quality level: silhouette/proportions 35, anatomy and articulation 25, geometry/surface continuity 20, material/markings 15, game-scale readability 5. Require actual side/front/three-quarter renders; do not assign percentages from code alone. Behavior fidelity is a separate later pass. U = ungraded (render audit needed).

## Shared library (67 preset IDs, from assets/wildlife/manifest.json)
| Group | Assets | Development label | Relative fidelity |
|---|---|---|---|
| Benchmark | wild_turkey (compare legacy turkeyTemplate with shared preset) | Benchmark retained; select canonical implementation after comparison | 100 relative baseline |
| Core mammals | raccoon, striped_skunk, virginia_opossum, brown_rat | Retain current gameplay; consolidate legacy and shared variants after comparison | U |
| Core suids | wild_boar, warthog, feral_pig | Retain current interactions; review shared vs legacy geometry; keep distinct species/variants | U |
| Other mammals | capybara, giant_anteater, babirusa, lowland_tapir, nine_banded_armadillo, rocky_mountain_elk, grizzly_bear | Under development / reserve for visual review; do not change spawn availability | U |
| Livestock | asian_water_buffalo, texas_longhorn, blue_wildebeest, holstein_dairy_cow, domestic_beef_cow, ankole_watusi, scottish_highland_cattle, gaur | Under development / consolidate compatible rig; keep distinct species/breeds | U |
| Birds | turkey_vulture, great_horned_owl, common_raven, red_tailed_hawk, california_brown_pelican, western_gull, mallard_hen, mallard_duckling | Vulture and ducks retained priority; other birds under development pending visual review | U |
| Bats | common_vampire_bat | Compare with legacy tunnel bat, preserve existing tunnel scene | U |
| Realm I ground | FAUNA_R1_CoconutCrab_01, FAUNA_R1_GiantIguana_02, FAUNA_R1_RoadsideIguana_03, FAUNA_R1_GiantMillipede_04, FAUNA_R1_GiantCentipede_05, VFX_R1_FliesSwarm_06, FAUNA_R1_CaribbeanLivestock_07, FAUNA_R1_CaribbeanGoat_08 | Iguana and millipede retained for comparison; remaining presets under development; distinguish species, sizes and VFX | U |
| Realm I birds | BIRD_R1_ScarletIbis_09, BIRD_R1_CorbeauxVulture_10, BIRD_R1_TropicalPelican_11, BIRD_R1_TropicalVariety_12 | Corbeaux retained; others under development for visual review, preserve distinct bird identities | U |
| Realm II marine | SEA_R2_GiantSquid_01, SEA_R2_HumpbackWhale_02, SEA_R2_MinkeWhale_03, SEA_R2_ManateeSkeleton_04, SEA_R2_GiantWalrus_05, SEA_R2_TunaFishSkeleton_06, SEA_R2_FlatfishSkeleton_07 | Separate marine/skeleton collection; under development for review, not part of roadside animal batch | U |
| Toxic | TOXIC_FISH_ThreeEyePerch_01, TOXIC_FISH_TwoHeadCarp_02, TOXIC_FISH_GlowCatfish_03, TOXIC_FAUNA_FinFrog_04, TOXIC_FISH_LeggedBass_05, TOXIC_FAUNA_OozeNewt_06, TOXIC_FISH_AccordionEel_07, TOXIC_FAUNA_CoolingCrab_08, TOXIC_FAUNA_MultiEyeSquirrel_09, TOXIC_FAUNA_GiantSnail_10, TOXIC_FAUNA_ReactorSpider_11, TOXIC_FISH_BlinkyType_12 | Separate fantasy collection; under development, preserve existing encounters | U |
| Monsters | INSECT_MOSQUITO_01, MONSTER_EYEBIPED_02, MONSTER_CLAYFISH_03, MONSTER_BEETLEKAIJU_04 | Separate fantasy collection; under development | U |

## Legacy game-specific source inventory (overlaps shared presets)
Alameda: detailed wild turkeys, raccoons, skunks, opossums, rats, roaches, goats, hogs/warthogs, ducks/ducklings, generic flock birds, black-faced ibises, tunnel bats, giant rooster, horses, deer, rabbits and wildebeest. Keep existing scenes; review duplicated implementations. Do not merge black-faced ibis with scarlet ibis or turkey vulture with black vulture merely because both fly.
Dylan: shared Corbeaux vulture, iguana and millipede, procedural giant snakes, scorpions, toxic fauna, pit monster. Retain these existing encounters; snakes, scorpions, toxic creatures and pit monster are under development for visual comparison/refinement.
Le Mans: separate sheep encounter; retain unchanged. Shared source definitions are not proof of active race spawning.

## Priority visual audit
1. Turkey benchmark actual renders; compare shared and legacy turkey.
2. Warthog/boar, raccoon, skunk, opossum and rat: compare shared/legacy geometry; avoid breaking existing behavior hooks.
3. Corbeaux vulture, snake, scorpion, iguana, millipede, roach: species-specific silhouette and multiple views.
4. Ducks, bats, ibis and remaining birds.
5. Other mammals and livestock, then marine and fantasy collections separately.

Sources: assets/wildlife/manifest.json, js/wildlife/behavior.js, js/wildlife/population.js, js/wildlife/rig.js, js/alameda-game.js, js/lemans-game.js, js/dirt/main.js, js/dirt/final-encounters.js, js/dirt/scenery.js, js/dirt/toxic-fauna.js, js/dirt/pit.js.
Limitations: preset availability is not proof of spawning, rendered fidelity, or production QA. No new behavior work in this pass. No deletion or disabling authorized by this register.

## Owner-approved thresholds (2026-12-23)
- Below 70 relative to the original turkey: UNDER DEVELOPMENT. Preserve sources; quarantine from new ordinary gameplay integration. Any removal from existing scripted scenes must preserve those scenes and be separately verified.
- 70–89: REFINE. Prioritize abundant animals, geometry-first and reuse-first, then two QC passes.
- 90–100: release eligible after actual multi-angle rendered comparison, reference fit, runtime and integration checks.
- U: ungraded. Do not infer a numeric score from procedural source, old reference illustrations or deployment. No new release certification for ungraded models.
- Consolidate warthog, feral pig and boar as one hog-family development workstream with distinct visual variants and existing behavior preserved. Existing legacy hogTemplate already shares its rig; do not misrepresent this as a new global migration of shared presets.
- First candidate branch: refine/wildlife-common-20261223. Existing Alameda small-mammal/hog/roach and Dylan scorpion/millipede visual changes only. No behavioral additions or spawn edits. Scorpion: dry matte chitin, warm charcoal/umber and muted amber for contrast with desert, no emissive red barb.
- Visual score status: original turkey = 100 relative baseline; all candidate models U pending genuine renders. Current inspection priority: hog family, raccoon, skunk, opossum, rat, cockroach, millipede, scorpion. No numerical 70–89 or below-70 classification is verified as of this entry.
