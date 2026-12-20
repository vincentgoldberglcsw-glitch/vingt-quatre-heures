# Alameda — Production Polish 05

Separate test candidate based on Polish 04. Existing vehicle models, dedicated driving simulation, Batch 1 workshop, prior notes and assets retained. No replacement vehicles. Prior notes describe earlier builds, not current validation.

## Implemented changes

- Barrier failure requires stronger lateral impact: bridge ~20 mph, elevated freeway ~23.5 mph, Marin timber ~16 mph. Existing forward-speed gates remain. General catastrophic collision gates increased; ordinary contact and scripted encounters retained.
- Richmond to I-80 shortened by ~250 m (control-polyline distance); Richmond to Grandpa's house marker shortened by ~155 m. I-80 alignment moves west by 250 m to maintain route continuity; existing bridge control points unchanged. The scripted driveway driving phases are approximately 36% quicker, excluding the greeting. The house itself is retained.
- Extended the open wildflower/hillside approach after Golden Gate by delaying redwood onset ~170 m; this is a longer open landscape, not an extension of the actual road centerline. Added localized subtle sunlight flare when the sun is in view.
- Removed the suspect floating San Quentin route shield and lowered the wanted billboard. Prison gate signs remain. Prisoners emerge earlier, with an advance party of twelve approaching the car, red eyes and enlarged prison badges on uniforms.
- Disabled the scripted Golden Gate wind event and repeated bridge beetle attack; retained eye monster encounters and ordinary traffic. Other bridge encounters are not globally removed.
- Expanded road-going coconut crab pool and added leg hair geometry to existing merged meshes. Marina/Golden Gate approach monster has a two-crab feeding sequence; at Bay Bridge exit the monster pauses its crab meal, waves, says “Bye bye-eeee!” (existing subtitle/speech system), then resumes.
- Mosquito-drop camera pulls back overhead before easing into the driver's view. Lake has an irregular shoreline, green-brown opaque-looking surface, darker underwater atmosphere and reduced visibility. Existing poison drum materials and available Marina debris (fish skeletons, rubbish, bottles) are reused. Floating drums bob and react to entry splash; underwater waste and sediment added. Existing fish encounter retained. The reused debris pool has a simple fallback if unavailable at runtime.
- Increased wet surface highlights on eye monster, beetle and lake creature materials. Existing creature designs preserved. Updated service-worker cache version.

## Validation

101 JavaScript files passed Node ES-module syntax checking. Existing Polish 04 road contact/motorcycle numerical tests passed. New tests checked finite route coordinates, preserved bridge positions, expected route distances, irregular lake outline, and drum impact response. These are source and arithmetic checks, not a live playthrough. The environment could not resolve cdn.jsdelivr.net, so Three.js could not be loaded for visual/browser verification. No claim of measured frame-rate improvement or completed visual approval is made.

## Launch

Close the previous local server, extract the ZIP into a new directory, open `Alameda_Polish_05/game`, run `play-alameda.bat`. If the browser retains the previous version, use a hard refresh. Test the Richmond route, Grandpa driveway, San Quentin prisoners and sign, mosquito drop, Marina crabs, Bay Bridge exit and Golden Gate events. The start menu and remaining vehicle workshop upgrades are unchanged from Polish 04.
