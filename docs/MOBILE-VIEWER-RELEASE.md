# Mobile car viewer — release checklist
- The viewer is a standalone preview; the game's production branch is not changed by its releases.
- When publishing a new or refined vehicle to the viewer, sync the actual model and any dependencies from the approved source commit. Add new catalogue entries to the cars array in car-viewer.html. Run `node tools/update-viewer-revisions.mjs` and commit the result with the model changes.
- Keep the stable preview branch `preview/mobile-car-viewer` current. Verify the Vercel deployment SHA and render the models before claiming fidelity. A viewer alert denotes source changes, not benchmark approval.
- The viewer remembers which revision each device has reviewed. Review next opens the next unread model; Clear marks all current revisions seen. Shared donor changes may flag several models conservatively; review those individually.
- The initial alert list is based on the four model sources changed in commit 2db699b9794ef4ffb4777d5764822c195863ee13: Carabo, BMW M1, McLaren M6GT and Jaguar XKSS.
