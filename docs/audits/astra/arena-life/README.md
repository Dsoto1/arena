# A15-life · On the sand

Astra review branch · 29 December 2026 UTC · Staged examples from the built game, plus the portrait and crew studies. No deployment. Click any image for the full capture.

| Bare sand · default | Stone bases · optional |
| --- | --- |
| [![Sand](chalk-move.webp)](chalk-move.webp) | [![Bases](chalk-plinth.webp)](chalk-plinth.webp) |
| [Original](base-move.webp) · [Earlier teal version](final-move.webp) | [Entire board](chalk-full.webp) |

The owner found the earlier teal treatment looked like water. The current version leaves sand visible through a light ivory highlight and traces the reachable perimeter in bronze. Adjacent destinations share their internal edges. A blocked tile or attack target interrupts the perimeter. Traps and hatches get no fill.

The board comparisons use a local Democritus setup with the same four seats. To exercise crowded sightlines, I placed stacked amphorae, two traps, a hatch and an open tunnel around the active fighter. No starting positions or event data changed in the game.

## Surviving a bout

[![Painted appearance study](sample.webp)](sample.webp)

The painter adds a transient layer under hair, headwear and accessories. The designer’s existing bruise or scar remains part of the look the user made. An injury never replaces that identity. The eye opening stays clear.

| Match result | Manager roster |
| --- | --- |
| [![Result](results.webp)](results.webp) | [![Roster](roster.webp)](roster.webp) |

The previous bruise was a manual mark. The display now uses damage received in the bout. I chose 1–2 for scuffs, 3–5 for bruises and 6+ for heavier marks. Zero means no cosmetic damage. These are art thresholds only. The results card never queries a hidden verdict. Manager Mode uses the existing injury stamp and severity to fade through the stages with recovery. Military leave is excluded. The optional same-week damage memory is keyed by fighter object and goes away on reload. Only existing injuries persist. No save change.

## After the show

[![Crew study](crew.webp)](crew.webp)

| Guard and rake crew | Charun |
| --- | --- |
| [![Raking](guard.webp)](guard.webp) | [![Mallet raised](raise.webp)](raise.webp) |

The sand attendant, guard and Charun share the printed fighters’ human rig and use the established cleanup poses and direction order. Rake and mallet use two hand sockets. The crew are temporary draw-order entries and no longer cast a second static pillar shadow. Existing cleanup ticks and modes remain in control. Three sheets contain 20 poses in eight directions. The load is deferred until cleanup or a spectator scene uses the crew. Transfer is 808,988 bytes versus about 240 KB before. Decoded RGBA falls from 9.04 to 7.49 MiB. No runtime mesh renderer.

## Objects, routes and bases

- One [98,972-byte atlas](../../../../assets/arena463-01.webp) supplies the column, amphora, three hatches and two socket plates. The seven iron or bronze tips retract with the existing winch. The player’s printed offering rounds and Eagle stay available. Settings cards are new game captures. Module 463 can be disabled with local storage key `flavius_arena463off=1` and reload. Older procedural painters remain for missing assets. The optional metal tint path still uses the procedural plate.
- Regular and commanded movement share the same perimeter and cost markings. Reachable gates and traps retain the object with an edge and a lower cost. The renderer consumes the existing legal moves. Other actions still use their own colors. The movement color, opacity, accessible themes and per-user preferences remain available. Updated movement help uses wording independent of color.
- Show token bases starts off on hosted and embedded pages. Explicit choices win. A standalone file opened directly from disk with external art retains the older default because browser restrictions can block image pixel access. The option covers arena figures. It does not redraw printed card badges or city walkers.
- The old platforms were baked into the figures. Compact contours let the game reuse the existing atlas pages and hand-drawn equipment. All 7,362 silhouettes validated. Idle silhouettes are inline. The moving index is 680,820 bytes (391,644 bytes gzip), fetched once on first use. Serve JSON with compression. A failed request retries twice. The fallback keeps the current idle figure and may slide while motion is unavailable.
- Prop sources and crew rebake instructions are under [tools/plans/arena-life](../../../../tools/plans/arena-life). [footing.py](../../../../tools/art/arena/footing.py) regenerates the contour data. Keep the motion index in sync with the model silhouettes.

## Lead pickup

Fetch `wip/astra-arena-life`. The integration base on review was `d3b91cc8f5`. If the Council and current cast have not landed, take the three A14 prerequisites in order first. Skip equivalent commits already integrated.

```sh
git cherry-pick -x c3ed6a9662a974896e5e2b27f985db99123d2a3f a03f3fc069ce18b6baf8c8c96cea82f8aaf89cb3 5eee2e5ab5132bc9b9bd67da1352b235d7da2f09
```

Take these seven A15 source and test commits in order, then rebuild. Keep the integration queue, baton, handoff and generated page on the lead’s branch.

```sh
git cherry-pick -x f57c5634197b897e4f67d45f275f726f89f2c52b b52a2e5b9359688ed62f819e9bae6c8f85927ff4 81756af768db151efd8b253035318d6a726d7917 51b64f66a184fa3ed718d2da2d725cde1748f306 825321dab6585a64355a464498a6d3539b08a2b0 c86c06849afdfb81494a979382bcf4e5f8edbea6 b2934e784ea7fde9e98a3225585bbf7ea5bd543d
BUILD_REQUIRE_MIN=1 sh build.sh
node tools/smartreg.js --dry
```

The new WebPs and JSON live directly under assets. Keep them with the page. Refresh the four changed paint458 modules, both pillar98 cards and the seven language dictionaries in the same release. Verify response type and compression of foot437-01.json. The existing 11 fighter packs and hand artwork are unchanged. The gallery was made on a local origin, without a production URL or an actual user save.

## Verification

- The production-style minified build passed syntax. Local packaging and rollback mocks passed without contacting AWS. A dry plan selected 473 tests. The combined integration suite still belongs on the lead branch.
- Scoped Chromium regression used `REGHTTP=1 REGNOEXPAND=1 node tools/smartreg.js -j 2 tarena463 tv82v tv111pot tv96c tv111set tfitArt tfitBlade tfitHasta tfitSling tpaintworld461 taftermath461 tv105f tfitCast`. Eleven passed on first run. Two required attention as detailed below. The first run predates the crew shadow refinement, fetch retry and wording updates.
- The old 105f kill-switch check expected the legacy full-size shadow disc from a renderer that now paints a soft contact. The test now checks both paths, including the original disc assertion with the legacy renderer explicitly selected. The corrected standalone run passed. 82v and 111pot explicitly exercise the procedural fallback. The new 463 test covers the atlas, printed switch, spike travel, tunnel states, highlights, hazard labels and unchanged board data.
- Chromium and Linux Playwright WebKit passed the new board and portrait scenarios and the settings checks. Recovery brought back the exact original healthy pixels. The crew cell check covered 160 views, no old figure during decode and no static crew shadow. Tested another fitted match with the first contour request deliberately returning HTTP 503. It recovered on the second request, including 2/4/8 seats and 11 NPCs. All 21 changed language parts passed key and placeholder checks, with unrelated existing name warnings.
- No physical iPhone, iPad or macOS Safari trial. Still check combined eight-seat zoom, motion from a cold cache, changing equipment, shadows during prone poses, the end-of-show animation and a saved Manager injury after reload on those devices. The atlas, mask and crew sizes given here are asset measurements, not whole-game frame rates.
- The cleanup test 96c exceeded its draw-time threshold while competing with the other browser jobs, then passed its isolated retry. After the final shadow pass and rebuild, an isolated Chromium run again passed every check. Draw time was 3.38 ms with the crew and 2.19 ms without (1.19 ms difference). Elapsed times were 35,268 ms for 110 ticks with the older path, 34,302 ms for 107 ticks with the new crew and 34,626 ms for 108 ticks in reduced motion. The observed headless animation loop was 17.8 frames per second. These measurements are for the cleanup test only. They do not establish a device performance budget.

## Sand follow-up

The default palette now uses a dark bronze boundary, ivory highlight and dark costs. The movement color control sets the perimeter. A dark backing keeps bright accessibility colors legible. The boundary calculation only reads the existing highlight map and rotates with the view. There are no new game assets for this revision.

Checked all four orientations, edge-of-board wrapping, a mixed commanded-move and attack boundary, movement costs, unobscured traps, custom colors and a narrow view without numbers in Chromium and Linux WebKit. The production build, offline packaging and targeted HTTP regression passed (`tarena463 tv89b tv105f`, three first passes). Reviewed full-board and zoomed captures with the same setup as the earlier teal version. Physical Safari and the full lead integration run remain open.
