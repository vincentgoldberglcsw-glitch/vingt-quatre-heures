# Alameda — Production Polish 02 (integration candidate)

## Launch
Extract the whole ZIP to a new directory. On Windows, open `game/play-alameda.bat` to start the local server and open Alameda. Alternatively, in the `game` folder run `python -m http.server 8000` and visit `http://localhost:8000/alameda.html`. Le Mans remains at `/index.html`; off-road remains at `/offroad.html`. Internet access is required for pinned Three.js CDN dependencies. Do not double-click HTML.

## Changes
- Integrated the existing recovered Alameda Polish 01 code into the complete VQH handover, retaining the newer handover's complete shared car library, notes, references and other games.
- Asphalt texture and normal relief, concrete and building surfaces, foliage variation, distant crowns, sky layers and bay ripples; existing creature relief and deer animation refinements. These are ported from Polish 01, not a new visual pass beyond that archive.
- Integrated the earlier Alameda-only traffic braking, road reset, resize and adaptive-resolution corrections, loading and title branding, and reduced halation sampling.
- Isolated modified animal, terrain and tree modules using Alameda-specific filenames so Le Mans and off-road retain their original shared source files.
- Fixed the Windows launcher starting the wrong port and opening a second browser tab; added a dedicated Alameda launcher. The existing PowerShell listener default is 8780.
- Versioned the service worker cache, included the added local resources, restricted cache cleanup to VQH-prefixed caches, and made an uncached offline request return a defined error response. This is not a full offline mode guarantee.

## Verification
All 96 JavaScript files passed Node syntax checks. No unresolved relative imports or missing precache files. All original files retained; all original source files except the Alameda game module, Alameda HTML, Windows launch scripts and shared service worker remain byte-identical (see VERIFICATION.json). Shared vehicle geometry, physics and Le Mans game files are unchanged. The browser smoke test could not run: Chromium blocked local navigation with ERR_BLOCKED_BY_ADMINISTRATOR. CDN DNS resolution also failed in this environment. No visual approval, shader runtime validation, actual gameplay or FPS results claimed. This is a candidate, not a certified release.

## Test priorities
1. Start the house, Bay Bridge, San Francisco, Golden Gate and Marin; inspect road surface, foliage coverage, daylight and weather.
2. Verify steering, braking, R reset, resizing, traffic and scripted creature encounters.
3. Open Le Mans and Dylan's off-road track to check isolation and launcher behavior.

The original HANDOVER.md and notes describe the exported baseline and are preserved unchanged. This note supersedes their launcher/cache details for this candidate only.
