# Asset generator

Turns a short brief (JSON) into a checksummed bundle: spec sheet, manifest, turnaround prompt, camera sequence, code stub and ZIP.
Needs Node 22.2 or later and nothing else. Rendering also needs Playwright.

```
node tools/asset-gen/gen.mjs init VEH MyTruck --created 2026-12-22        # blank brief in briefs/
node tools/asset-gen/gen.mjs build tools/asset-gen/briefs/*.json --out ../asset-bundle
node tools/asset-gen/render.mjs --bundle ../asset-bundle --glb            # blockout sheets + GLB for Godot / Unreal
node tools/asset-gen/gen.mjs gate ../asset-bundle VEH_ALM_BigfootTrike_001 --today 2026-12-25
node --test tools/asset-gen/test.mjs
```

Turnaround sheet of any car already in the game, with measured size and triangle count:
`node tools/asset-gen/render.mjs --src js/offroad/k917.js --png 917k.png`

## Photo match
`node tools/asset-gen/render.mjs --src js/offroad/bigfoottrike.js --match tools/asset-gen/briefs/bigfoottrike.json --png match.png`

Works out where the photo was taken from, renders the model from the same spot, and measures how much the outlines overlap. The brief needs a `match` block:
`{"ref": "R1", "points": [{"name": "front boss", "at": [x, y, z], "px": [u, v]}, ...], "outline": [[u, v], ...]}`. `at` is on the model in metres; `px` and
`outline` are photo pixels. Use 8 or more points, spread front to back. It scores one view's outline only, not colour, detail or hidden sides, and the outline is hand-traced.
`js/offroad/sculpt.js` makes one-piece sculpted forms. `PROMPT.md` is the prompt to start a new asset with.

## Rules the tool enforces
- Every fact is `[value, TAG, source]`. `PROVIDED` must cite a reference id. Anything the brief leaves out is filled in and tagged `PROPOSED`.
- `created` is required and starts the 3-day hold. The tool never reads the clock, so the same brief always gives the same bundle.
- The gate passes only with all four scores at 8.5 or more, evidence, the owner's approval, a real model at the target path, and the hold over.
  Any score under 8.5 is `REJECT_TO_STAGING`. Locomotion may be `null` for props and weapons.
- `--urgent --reason "..." --rollback "..."` waives the hold only, never quality or approval.
- Scores are a person's judgement. Put them in the brief, then build again:
  `"review": {"scores": {"silhouette": 9, "pbr": 8.7, "hardware": 8.6, "locomotion": 8.5}, "evidence": ["renders/x.png"], "approved_by": "owner"}`
- Stubs are blockouts with the right size, wheels, bones and sockets. The gate refuses them as final models. Cars still have to meet `docs/CAR-STANDARD.md`.

## Coordinates
Three.js and Godot: metres, Y up, +Z forward, +X = left. Unreal: centimetres, `(z, -x, y)`. The manifest lists every socket in all three.
Creature briefs also carry `preset`, the `js/wildlife` fields; the key becomes `speciesId`, because the game does not accept `CRE_NEW_...` ids.

## Prompt for ChatGPT (photos to brief)
> Using the attached photos, fill in this blank brief and return JSON only. Every fact is `[value, TAG, source]`. Use `PROVIDED` only for what
> is visible in a photo, and cite its reference id. Use `ESTIMATED` for approximations and say how you got them. Use `PROPOSED` for design choices.
> Copy lettering and markings exactly. List everything hidden, cropped or unclear under `open`. Do not add scores or approval.
> (Paste the output of `gen.mjs init` here.)
