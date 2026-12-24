# Minimum standard for a car to go into the game

Applies to Vingt-Quatre Heures (Le Mans and Alameda) and to the Realms game.
A car that misses any **must** item stays in the preview or the reserve list: it does not go into a selectable class, the garage, or a live push.

The benchmark cars are the Porsche 917K (`k917.js`), the Sauber C9 (`c9.js`) and the GMA T.50 (`t50.js`).

## 0. Geometry-first execution gate (2026-12-24)

Required for every vehicle modification, including imports and existing cars. Optimize for meaningful whole-body corrections, not cosmetic iterations that leave shape errors unresolved.

1. Retrieve existing reference archive first. Record exact variant, sources, verified dimensions, axle landmarks and uncertainty; reuse this packet across revisions.
2. Baseline actual model in neutral gray using fixed side/front/rear orthographic cameras, three-quarter and cockpit. Register side reference at both axle centers with a uniform similarity transform; register front/rear by wheel track and landmarks. Reject unsuitable perspective or mismatched variants. Design renders are not calibrated photographs.
3. Measure signed contour errors by nose, screen, roof, rear quarters, arches and tail, with coverage and dimensions. Correct major deviations together by rebuilding loft stations and cross-sections; update dependent glass, seams and panel boundaries in the same pass. Preserve approved styling, axle positions, verified dimensions and physics.
4. Rerender and measure against identical references. Record before/after residuals, reject regressions, repeat substantial shape passes. A single outline or dimensional match is not an overall fidelity score.
5. Only once shape passes, refine lamps, glass, trim, wheels, cockpit and materials. Reuse 917K/C9/T.50 geometry techniques and approved materials. Recheck shape after detailing.
6. Verify precise mesh dimensions, clearance, full-detail triangle limit, real multi-angle render, mobile/desktop load and short drive. Keep actual JPEGs and source revision, measured evidence, and limitations.
7. Release only with evidence supporting >=85% overall fidelity (Bravo >=90%, higher owner-specific targets take precedence). Standing owner approval authorizes incremental deployment once all gates are met; no routine reapproval. Missing evidence means unverified; do not invent grades or tests. Do not skip geometry gate for cosmetic updates.

## 1. References (before any building)
- **Must:** a spec sheet with length, width, height, wheelbase, front and rear track, and tyre sizes.
- **Must:** photos of the front three-quarter, rear three-quarter, side and cockpit. Close-ups of the wheels, lamps and badges are strongly wanted.
- **Must:** a named livery or colour and an interior colour.
- **Must:** nothing modelled that isn't in the references. Where the sheet and the photos disagree, the photos win, and the difference is written down.

## 2. Shape and proportions
- **Must:** length, width, height, wheelbase and track within 1% of the sheet. Wheel and tyre size within 1%.
- **Must:** the body is one continuous curved surface, built section by section (`loft`) or by the same method. No body made of boxes or flat cut-outs.
- **Must:** the silhouette matches the side photo: nose height, screen rake, roof line, tail height and wheel-arch shape.
- **Must:** wheels sit inside the arches, with no tyre poking through the bodywork from any angle.

## 3. Detail
- **Must:** every lamp, intake, vent, mirror, wiper, badge and exhaust visible in the photos is modelled in its place.
- **Must:** wheels have the real spoke pattern, a tyre with a shaped sidewall, and the tyre maker's name where the photos show it.
- **Must:** lettering and numbers read the right way round from every side.
- **Must:** a glasshouse you can see into, with an interior behind it.

## 4. Cockpit
- **Must:** the seat, steering wheel, instruments and gear lever are where the cockpit photo puts them, on the correct side of the car.
- **Must:** the driver's-seat camera looks over the dash and through the screen, with nothing passing through the bodywork.
- **Must:** real hands on the wheel, as on every other car, never sticks or balls.

## 5. Realism
- **Must:** no toy look. Paint with clearcoat, proper glass, matt rubber, real panel lines.
- **Must:** silver and metallic paints checked in daylight, so they don't read as blue or brown.

## 6. Technical
- **Must:** loads in the model preview and in the game (title screen and a short drive) with no console errors.
- **Must:** no more than 400,000 triangles at full detail. The 917K is about 355,000 and the T.50 about 312,000.
- **Must:** a picture in `assets/inventory/` and an up-to-date line in the inventory.

## 7. Sign-off
- **Must:** a side-by-side of renders and reference photos, a table of measurements against the sheet, and a list of what couldn't be matched.
- **Must:** approved design and evidence gates met before selectable class or live push; standing owner authorization in section 0 applies.

## Realms game
The same rules apply. Before a car moves between the two games, it is checked against this list in the game it is moving to.
