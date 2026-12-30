# A28 · Roma in live Practice

[Setup](picker.jpg) · [Day](day.jpg) · [Night](night.jpg) · [Selecting a fan](tap.jpg)

![Aulus and Cassius in live Roma Practice at night](night.jpg)

## Play

Serve the checkout over HTTP and open `flavius-arena.html`. With stands and arena art enabled, choose Play Now → Aulus vs Cassius, choose Roma Day or Night in Arena, then select Aulus. Auto assigns Cassius. Use the regular action panel to move, attack and end the turn. Hover a fan, or tap one on a touch screen. Try the same duel with two bears to see the guard zones. Leave Practice and reopen the picker to return to Standard.

Standard remains the default. File mode, a disabled stands setting or `localStorage.flavius_roma471off='1'` before reload leaves the existing picker. Other modes and other camera orientations retain their normal art. No artwork from this feature is requested in Standard.

## What is live

- Play Now 439 still launches the original unrecorded event. These are real turns, the existing CPU, fighter renderer, props, attacks, legal moves, effects and movement costs. No A26 replay, simulator, wound study or replacement combat loop ships here.
- A28 carries the A26 architecture, animated Flavius box and 32 spectator figures over to the human seat. Each visible interactive figure maps to an actual fan in one of the eight sections. The upper background audience is painted scenery. The hands carry the existing game's favourite flags. Reduced motion stops the idle and cheer frames.
- The selected Practice variant requests 32 visitors and clear weather. The day and night versions use the same opening dice. This is a distinct event setup from Standard’s empty stands. No change to combat, class definitions, persistent settings, saves or production release files.
- Practice isolates seating from stored tickets. A missing or slow art file leaves an ordinary playable board and the same 32 visitors. On exit, abort in-flight requests, close decoded images, drop the rail buffers and clear stale flag and selection state. Zoom still uses the live game camera. No new animation loop.
- The captures above are from Chromium during the branch review, before the final small-screen filter, reduced-motion selection cleanup and guarded-bear overlay refinements. They show live play with the two-bear option off.

## Cost

The built page grew by 9,300 bytes before transfer compression relative to C14. The two paintings, people, box and metadata total 3,216,436 bytes. A single first visit requests 2,520,550 bytes by day or 2,508,172 at night before HTTP compression, independent of the existing fighter packs. The three decoded full-size images alone correspond to about 25.2 MiB RGBA. This excludes occlusion rails, compositing, transient decode, flag and browser caches, GPU memory and the rest of the game. Measure resident memory on hardware.

For a new art export use `tools/art/roma471.cjs` with the A26 art sources at `ce236537`. The five committed outputs under `assets/roma471-*` suffice at runtime. There is no dependency on the viewer at runtime.

## Reproduction

Run `BUILD_REQUIRE_MIN=1 sh build.sh`, then `node tools/tests/troma471.js flavius-arena.html`. It serves the page on loopback, rejects external requests and tests menu entry, the default with no art requests, two lighting choices, fan identities and sections, a pointer hover and click, walk input, a CPU reply, bear guard tiles, a forced HTTP 503, return to menu and unchanged saves, ticketed crowd, calendar and draft list.

Use `ROMA471_PROFILE=1` for an optional 60-step 1× → 2.6× → 1× camera pass. The failed-download comparison uses the ordinary board with the same crowd and event. Timings are requestAnimationFrame intervals, including scheduling, on the host that runs the test. Run sequentially on an idle host for a meaningful comparison. Use `PW_BROWSER=webkit` for Playwright's engine. Physical Safari still needs real pinch, pan, low-memory re-entry and repeated leave/rejoin checks.

## Results on the work branch

Strict minified builds, diff checks, regression discovery and the offline deployment-helper test passed. The dry run is test discovery only. The existing tfitDuel passed in Chromium with both kits, prior saves, bears, exit and reload. The new troma471 passed in Chromium with the live fan, CPU, zoom, bear and failure cases. Playwright WebKit 26.5 on Linux passed the default, both Roma lights, pointer and CPU checks, 503 and cleanup on the earlier review build. Its run started before the last guard-zone and reduced-motion changes. No physical Apple device or deployment was used.

### Isolated compatibility check

A scratch copy of A28 source with A29 Studio 458 substituted, plus both branches’ assets, built with the strict flag. Its 9,254,184-byte page passed troma471 and tfaceRange in consecutive Chromium runs, including a saved new face. No integration ref changed. Combine both module index entries, both tests in tools/runreg.sh and all additions to tools/deploy/art-check.txt. Regenerate HTML. Use feature hashes only to avoid baton conflicts. The integration lead still owns the full smart run.

### Zoom sample

One serial run of the combined scratch build on headless Linux Chromium 156 at 1280 × 820, with the right-hand panel and 32 visitors. Lower is better. Day and fallback use the same seed and opening state. Night adds its lighting. This is an observation on a cloud CPU, with neither a device frame-rate claim nor a release threshold.

| View | Median interval | p95 | Over 50 ms |
| --- | ---: | ---: | ---: |
| Roma day | 31.7 ms | 98.8 ms | 11 / 60 |
| Roma night | 29.6 ms | 77.4 ms | 16 / 60 |
| Standard day, fallback | 69.3 ms | 260.4 ms | 45 / 60 |

Input and hit coordinates recovered on return to 1×, but the long intervals need investigation. Other runs with competing browser workers were much noisier. Keep the option confined to Practice. C15 should compare multiple warm and cold runs in both orders on the same hardware, confirm native pinch, check fan targeting after zoom and check repeated returns for retained bitmaps. Preserve the interactive lower benches.
