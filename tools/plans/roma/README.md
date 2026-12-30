# Roma · Wounded rivals

## A26-roma · Zoom, touch and cast changes · 30 December 2026

Review `4f3b3babb7` on `wip/astra-roma-match` against A25 at `10ba414713`. This is a standalone viewer of recorded simulator bouts. It does not run in the game client. No beta or production changes.

**Try it.** Open `?cast=4&view=ringside&finish` for Publius and Cornelia or `?cast=3&light=night&view=ringside` for Trajan and Damnatio. The match picker switches between all five recordings. Pinch toward a spectator, lift a finger, pan with the remaining finger, then release and tap a fan. **Test zoom** sweeps the fight and both stands. Its result shows redraws per second, renderer, surface pixels, 95th percentile interval and count above 50 ms. It measures calls to the board renderer, including browser scheduling between them. It cannot measure which frames a screen physically displayed. Leaving the page, changing the drawing surface or losing the graphics context cancels the test.

### What changed

* Pointer positions use one short-lived measurement of the canvas, refreshed when the page scrolls, the viewport moves or a gesture starts. Lifting a finger, adding a third finger, cancellation and loss of capture all re-anchor to the current camera. A pan cannot end in a spectator tap. The bout selector keeps its keyboard controls.
* The camera skips redundant follow updates and the score changes only the text that changed. The view redraws when the clock wraps after the winner’s salute, even with a stationary camera.
* A new bout requests its pose descriptions concurrently, then the compressed sheets concurrently. It still decodes one sheet at a time. A late failure drops the incoming pages and preserves the old match. A graphics reset interrupts the swap. The previous bout remains selected on recovery.
* Rendering resolution, painter order, WebGL buffer strategy, Canvas fallback, artwork, injury rules, equipment and sound are unchanged. An experimental single vertex upload per frame **lost** a paired trial (19.7 to 18.2 redraws/s) and was discarded. No fans, torches or effects were removed.

### Measurements

[Recorded checks](zoom-checks.json) include the before / after / after / before runs and the two broader texture checks. Linux WebKit 26.5, one foreground page at a time. The main comparison used Manager recruits, 32 spectators, a 390 × 844 layout at DPR 2, and the same 760 × 524 backing surface throughout. Each sweep dispatched 120 wheel events around the fighters and both stands while the recording played. Frame intervals are pooled over two runs per version.

| Measure | A25 | A26 |
| --- | ---: | ---: |
| Redraws per second | 20.3 | 19.7 |
| Median interval | 46 ms | 46 ms |
| 95th percentile interval | 88 ms | 81 ms |
| Intervals above 50 ms | 76 / 240 | 75 / 240 |
| Board rectangle reads including test setup | 121, 121 | 34, 37 |
| Switch to Decimus and Tullia with 100 ms added per fetch | 1,100 and 1,010 ms | 657 and 617 ms |

**Interpretation.** In this sample the slow tail shortened, average redraw rate slipped and long stalls were about as frequent. No consistent zoom speedup. The simulator’s seven-request switch averaged 1,055 to 637 ms (40% shorter) with artificial latency and three parallel pose downloads. These are local measurements with a controlled delay. Real network and device results will vary.

### Checks

* WebKit matched A25 exactly across 19 sampled RGBA buffers (7,566,560 pixels), including the two lighting states, near seats, wraps, impact wounds, shield break, spear and sling contact, last arm, seated survivor and final tracker.
* WebKit and Chromium each passed all 208 events in the five recordings plus spectator taps and nine synthetic interruption sequences. Chromium also passed a multi-contact gesture through the browser touch driver. A bad second sheet rolled back cleanly and an interrupted switch survived a WebGL context loss. The automatic replay and results display passed.
* Separate 120-event WebKit sweeps measured 20.9 redraws/s at the phone layout with the recruits and 21.2 at the desktop layout (1280 × 800, DPR 1) with Trajan and Damnatio. Those single runs exercise rotation, switching light and cycling all bouts. They do not replace the paired comparison. No textures were uploaded during zoom or playback. The peak request was 53.38 MiB, returning to 39.81 and 42.15 MiB respectively. This excludes browser storage, decoded sources, driver overhead and framebuffers.
* During development both engines passed 128 study states, 640 motion selections and 3,987 frame references each. The earlier Aulus and Cassius injury study and WebGL recovery also passed. The final pass repeated the actual cast bouts, picture, touch, swap, zoom and memory tests with the original A25 renderer.
* The atlas audit covered 135 sheets. All 22 Manager planner checks passed. The first build shell lacked the project dependency path. The strict build and dry regression selection passed with the workspace esbuild 0.27.7 and TypeScript 5.9.3. The deploy helper ran offline against mocks. The full game regression suite was not run.

Serve the two versions at separate URLs. With Playwright, WebKit, Chromium and sharp available, run from the candidate directory. Use the A25 commands below for the full study, pose and memory checks.

```sh
node check-zoom-pair.cjs "$OLD_ROMA_URL" "$ROMA_URL"
node check-zoom-picture.cjs "$OLD_ROMA_URL" "$ROMA_URL"
node check-zoom-pinch.cjs both "$ROMA_URL"
node check-zoom-swap.cjs "$ROMA_URL"
```

**Open before integration.** Run Test zoom twice on the same physical iPhone, iPad and Mac in Safari for both versions. Record renderer, surface size, redraws, p95 and slow intervals. Check repeated pinches over the front benches, rotation, memory pressure, resuming after switching apps and sustained performance after the device warms. The five bouts cover selected loadouts. The full live equipment matrix and other generated body fits remain outside this test.

## A25-cast · 30 December 2026

Review only, feature `4547bb7551` and phone layout `b1b9d80760` on `wip/astra-roma-match`. Serve this directory over HTTP. The game, beta, AI, combat rules, roster, balance and save formats are unchanged. The [recordings](source/cast/engine/README.md) come from the game simulator. Injuries are deliberately carried in and the seeds are selected for visual checks. The outcomes and all subsequent hits come from the game.

| Address suffix | What to look for |
| --- | --- |
| `?cast=4&view=ringside&finish` | Publius and Cornelia are generated Manager recruits. Watch the last-leg loss on turn 19. Publius lands, keeps his dagger and wins on turn 26. His older wraps remain gold. |
| `?cast=0&view=ringside&finish` | Tullia takes Decimus’s last arm. The wound appears on impact. The body remains with the printed tracker on the sand. |
| `?cast=1&view=ringside` | Don and Varinius. Check the grip in close quarters, the two-tile trident strike and the closing step. |
| `?cast=2&view=ringside` | Thraex and Cato. The Thracian shield stays braced for the third impact, breaks and disappears. |
| `?cast=3&view=ringside&light=night` | Trajan and Damnatio. Watch the stone leave the pouch, the eagle dive and the two-tile thrust. |
| `?roster=0&mask=13` | Switch printed fighters, toggle each limb and inspect legal poses for that kit. The study shows healed, banded injuries. |

Remove `&finish` or press Replay to see a whole bout. The match picker changes opponents. Select **Last leg** or **Last blow** for the decisive exchange. Use **Arena** to see the whole layout and the 32 spectators. **Test zoom** measures local animation timing. With reduced motion, playback starts paused and the short blood spray is suppressed. A mark on the ground and the wound on the fighter still distinguish a new injury. The old Aulus replay now has the same treatment on his final arm.

### Checks and limits

* Three rendering cases apply. A carried loss has a linen wrap with a gold band. A fresh loss has a dark red wound and a brief impact effect. A fighter with HP left in both head and chest and one arm can keep fighting even after losing both legs. The engine resolves elimination. The presentation follows its result.
* Chromium 156 Canvas and Linux WebKit 26.5 WebGL passed all five bouts, 68 turns, 208 events and 960 timeline samples per browser. This includes 62 weapon attacks, three special attacks, three blocks, three sling releases and four new losses. Both engines passed a failed download and retry. Simulation regeneration matched all five recordings byte for byte.
* The study passed all 128 printed combinations on both engines, including 32 collapse-only cases, 640 selectable motions and 3,987 frame references per browser. A failed sheet change kept the previous figure. The earlier A24 replay also passed 1,228 WebKit timeline checks and 32 study states.
* The [Manager planner](source/cast/rig/README.md) passed 22 tests. The two rendered recruits demonstrate their class grips, body selection, skin, hair and clothing colors. Six further female class fits passed 69 pose checks and 16 mask checks each. The shield fit used the full-resolution body and the other five used a coarser test skin. Those additional combinations need visual sign-off. Creator accessories, nonstandard gear swaps and all live match orientations are outside this preview.
* There are 135 cast sheets and coordinate files totaling 26,891,604 bytes. This includes the 128 printed combinations, a broken-shield variant, three additional closing falls and three recruit sheets. The opening code loads only the chosen match. A bout uses 535,033 to 876,949 bytes of those files, excluding its recording, arena, crowd, tracker and optional 27,900-byte Zora. The Aulus closing page is separate.
* On a new selection, keep the current bout until all replacement sheets have loaded, then release the old textures. There is no pose rasterization during play. [Offline source and limitations](source/cast/README.md) explain the build, verified art fits and why a full game integration needs live event handling.

### WebKit zoom

The tests use the headless Linux port with a 120-step wheel sweep while the bout is animating. The measurements count redraw submissions and browser scheduling. They cannot predict native Safari frame rates, Apple GPU limits or total device memory.

| Viewport and starting bout | Redraws/s | 95th percentile | Over 50 ms | Texture peak across swaps | Returned to |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 × 844, DPR 2, Manager | 20.3 | 83 ms | 37/120 | 53.38 MiB | 39.81 MiB |
| 1280 × 800, DPR 1, Trajan | 17.6 | 122 ms | 49/120 | 53.38 MiB | 42.15 MiB |

[Test results](cast-checks.json) record both samples. Both runs include day and night, landscape rotation and all five bouts. GPU texture uploads during the zoom and each bout were zero. Texture storage returned to its starting size after cycling opponents. Slow intervals still occur. Real-device review remains open. Check an iPhone and an iPad with pinch zoom through the end of the Manager bout and rotate with the eagle in flight before considering any release.

```sh
# From tools/plans/roma with this folder served on localhost port 3000
node check-cast-art.cjs
node --test source/cast/rig/manager.test.cjs
node check-cast.cjs webkit http://localhost:3000/
node check-cast.cjs chromium http://localhost:3000/
node check-cast-study.cjs both http://localhost:3000/
node check-cast-perf.cjs webkit 'http://localhost:3000/?cast=4&view=ringside'
WIDTH=1280 HEIGHT=800 DPR=1 node check-cast-perf.cjs webkit 'http://localhost:3000/?cast=3&view=ringside'
```

## Earlier Aulus and Cassius review

A23-roma and A24-limbs · 29 December 2026 · Isolated review, no release pick. The prototype uses the existing game simulator and a separate renderer. Nothing imports this scene into the game.

### Start here

| Address suffix | Controls and scope |
| --- | --- |
| `?lastarm&view=ringside` | Watch an actual **recorded** 19-turn CPU bout with injuries on entry. **Last blow** goes to the decisive hit. Replay starts over. Day, Night, slow motion and frame step are available. |
| `?limbs` | Switch Aulus and Cassius at the top. Toggle the left and right arms and legs independently. Inspect movement, attacks, defense, victory and the fall. This is a pose study. **Vital injury** previews a fall without applying any damage. |
| No suffix | Five verified full-kit CPU duels. **New bout** needs the local simulation worker. The loser now falls and stays on the sand with a tracker until replay. |
| `?exhibition` | Manual attacks, crowd interactions and throws. This mode is choreographed. |

[How the printed rules map to this scene](RULES.md) covers the owner’s 2026 Magnus Edition, the tested injury states, and the renderer changes required before wider use.

**Last arm** uses seed 98 with carry-in masks 1 and 13. Hash `h3342671223` covers 52 events with 32 active spectators. Cassius advances one tile. Aulus throws his axe from the original hand and blade coordinates. His subsequent empty-hand movement and reactions retain the arm. Cassius uses a higher gladius track against the head. The last hit takes Aulus’s right arm from 2 HP to 0. The new fall keeps both legs and neither arm. The winner has one arm and no legs. The game updates the surviving locations, crowd favor, equipment and victor. The viewer visualizes the injuries and marker, without a loot or cleanup interface.

### Costs and checks

* The featured duel loads three pose sheets plus the fall and tracker. Fighter imagery with coordinates drops from 6.70 to 4.86 MB. Original sheets remain as build inputs. The nine repacked sheets together cost 8.11 MB against 6.56 MB for the previous four. They use quality 96 WebP with the same geometry, scale and alpha. RGB is re-encoded. To rebuild, run `node source/pages/pack.cjs . /tmp/roma-pages q96` from this directory. The usage map is specific to the five hashes.
* Injury artwork is separate. The complete set has 146 tracks, 985 pose samples, 865 distinct sprites and 33 independently loadable sheet and manifest pairs totaling 11.52 MB. Each alpha pixel was compared to the offline render. The injury replay loads only three of those pairs plus the axe and tracker, about 1.36 MB. The study keeps a single selected fighter sheet, loading the next one before releasing the previous one. The largest of these sheets is 9.82 MiB decoded. Do not preload the full library.
* WebGL texture storage requested on the first full-kit bout fell from 131.60 to 85.08 MiB, including both lights, the stage, characters and spectators. The five-bout cycle peaked at 105.77 MiB and returned to 85.08 MiB. The opening view uses 10 textures instead of 29. The observed in-bout frames and zoom changes had no texture uploads. The renderer restored the exact requested storage after a forced WebGL context loss. These totals exclude framebuffers, driver overhead, CPU copies, decoding, source blobs and simulation memory.
* WebKit and Chromium both passed the five original bouts (266 events), the injured replay (1,228 timeline samples), 32 study cases, 132 selectable actions and 868 pose samples, plus manual exhibition tests including 64 spectator throws. Chromium also passed a two-finger pinch, one-finger continuation and Fit. The offline rules checks include 56 corpse outcomes and four Elixir and regrowth sequences. None of this constitutes a physical Apple-device test.

Use the commands under **Reproduce the checks** below and add the following from this directory.

```sh
node check-injuries.cjs webkit http://127.0.0.1:3000/
node check-injuries.cjs chromium http://127.0.0.1:3000/
node check-memory.cjs webkit http://127.0.0.1:3000/
```


Two same-host Linux WebKit 26.5 comparisons used the original A22 settings below. Both used a 1152×794 backing surface and 32 active spectators. The repeat reversed test order. Slow frames remain frequent. The first day-board run also regressed. A physical iPhone, iPad and Mac Safari pass is still needed before considering a game integration. [Measurements and texture counts](measurements24.json).

| Order | Version | Ready, s | Day redraws/s | Zoom redraws/s | Zoom p95, ms | Over 50 ms | Night ringside redraws/s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | A22 | 11.38 | 16.6 | 17.6 | 146 | 38 of 120 | 17.3 |
| 2 | A23 + A24 | 11.02 | 12.6 | 18.4 | 123 | 42 of 120 | 19.8 |
| 3 | A23 + A24 | 9.91 | 19.4 | 18.8 | 111 | 41 of 120 | 19.2 |
| 4 | A22 | 11.59 | 17.1 | 16.9 | 154 | 47 of 120 | 17.9 |

### Watch a match

The first bout plays a compact recording made from the game's own simulation. Use **New bout** to run a fresh instance of the built game in a dedicated browser worker. The game completes its decisions before the renderer plays its events. **Replay** returns to the start of that same bout. Playback loops after the winner’s salute. The camera, playback speed and lighting are spectator controls. This is CPU versus CPU with no live player input.

* Tap a fighter or select **Ringside** to follow. Pinch or scroll to zoom, drag to pan, and use Fit to return. Reduced motion starts paused. **Test zoom** runs three sweeps through the fighters and both stands at normal speed. It restores the camera and playback settings when done. The result counts 180 observed animation intervals using the browser clock, including scheduling. It cannot measure display scanout. Record device, OS, browser, light, viewport orientation, average rate, 95th percentile interval and count above 50 ms. Repeat first cold and then warm. Test real pinches separately.
* The 32 active spectators follow actual section memberships and favorites, including neutrals. Names and cheering sections come from the match. The crowd above them is painted scenery. At two fighters the rules allow cheers and prevent new spectator purchases or throws. Tap a spectator to inspect their loyalty. Use **Exhibition** for the separate manual throw and attack study.
* HP and AP total the remaining locations. Defeat comes from the game's alive flag, so a vital injury can end the duel with points elsewhere. A shield disappears after the last blocking motion when the game removes it. The defeated figure falls with the limbs present at the last hit. Day and Night are purely visual.

### Build the isolated worker

Use the trusted local checkout at the recorded integration base. From the repository root, with the normal build dependencies installed, run

```sh
BUILD_REQUIRE_MIN=1 sh build.sh
cd tools/plans/roma
bash build-match.sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Visit http://127.0.0.1:3000/ in a current browser. The included first bout and exhibition work without the generated engine.bin. **New bout** needs the generated local file, gzip DecompressionStream and a same-origin server allowing blob workers. The only runtime network requests are sibling files. The worker reuses the same game script, simulated DOM and clock as tools/node/sim. The worker has no access to the page's localStorage, and no simulated markup is mounted on the real page. Each match uses a private channel. The host terminates the worker, closes the port and revokes the object URL on success or error.

### Match scope

source/engine.js observes the built game's own decisions and results. It validates the two Studio kits and custom duel via the existing budget and event checks. The practice setup follows 439-duel with both seats on normal CPU, Cassius first, clear weather, three approach steps, no NPCs or chest, and 32 spectators. Only these five seeds are offered, all verified to keep the two fighters facing each other with no weapon throws. This is bounded coverage of two kits. General board play, other facings, arbitrary equipment, moving obstacles and more fighters need separate art and testing.

| Seed | Game hash | Winner | Turns | Events |
| --- | --- | --- | ---: | ---: |
| 6 | h2286806110 | Cassius | 11 | 37 |
| 98 | h728555349 | Aulus | 26 | 82 |
| 49 | h4166610097 | Cassius | 11 | 37 |
| 58 | h1016423456 | Cassius | 23 | 73 |
| 42 | h1924168112 | Cassius | 11 | 37 |

Refresh the reviewed seed list if the game changes. The adapter refuses a different result hash. Preserve the underlying game.

### Rendering

The camera transforms board coordinates in one fixed-size WebGL surface. Both terraces, masks, artwork and actor atlases are bound once and reused during zoom. Out-of-view seats, sparks and rails are culled. The viewport uses A21's backing-size policy (up to 1920 pixels wide). The same images and geometry are available through Canvas 2D on unsupported browsers or via `?renderer=canvas`. Storage of the immutable pages costs memory. The first frame includes the cost of preparing the alternate lighting, guards and unshielded poses so first use during combat avoids an upload. Flavius now uses a small baked atlas. CPU turn, log and score changes reuse their text slots. The scene keeps animating through zoom.

Rerun the shield bash and dodge bake from [source/guards](source/guards/README.md) and the empty-hand tracks from [source/bare](source/bare/README.md) with the pinned rig below. Flavius can be baked with `node source/box/bake-box.cjs .`. The 64 guard and 190 unshielded frames passed offline pose checks, including exact retained weapon and foot anchors on corresponding frames. The primary two kits use the earlier 288 samples.

### Earlier art controls

Select **Exhibition** or append `?exhibition` before trying the manual controls below.


* Select **Ringside** to follow the action. Drag to pan, pinch or scroll to zoom and use the fit control to return. **Day** and **Night** switch the lights without restarting the exchange.
* Tap Aulus or Cassius on the board or in the header. Each new cue replaces the next request. The current move finishes first. A repeated attack alternates between an overhead strike and a rising cut.
* Select a spectator on the two red benches or use the arrows. Read their allegiance, lead a cheer, toss a Health Elixir or throw a stone. A throw starts once the recipient reaches the section’s quadrant. Look for the catch above the shield, the recoil and the response from Flavius.
* Space plays or pauses, S cycles speed, period steps 1/30 second, A and C cue attacks, N changes lighting, Z follows the action, Escape fits the arena, arrows select a spectator and R restarts. Reduced motion starts paused and removes the contact shake. Sound effects are optional.

### Inspect the foreground seating

Append `?exhibition&view=stands` to open the south aisle close up, or `?exhibition&view=stands&light=night` to inspect it by torchlight. Fit the arena to return to the whole board.

The near terraces now rise away from the arena rail on both wings. The red rows, six steps in each flight, stone supports and the near spectator positions share the projection in terraces.js. The back row is higher than the front one. Draw the upper bench lip in front of the lower spectators before drawing the back row and its standards. The two base paintings still contain the earlier foreground underneath. Use the assembled scene for thumbnails and captures. The terrace geometry is drawn once at load for each lighting setup.

### Art and action

The original paintings establish the daylight, night illumination and gallery. The upper crowd is fixed. The two active rows on all four sides remain clear of painted spectators. In Exhibition each of the eight sections has four named people with separate poses, timing, hand positions and loyalty. The seated silhouettes are roughly three fifths of the height of a standing fighter. A raised arm can extend above that. The far balustrades and near standards cover the seated figures at the front edge.

The two printed kits use the existing Flavius articulated models. The pose source, offline 3D raster pass and packing scripts are in [source](source/README.md). Each fighter has ten clips with 144 pose samples. The two atlases store 262 distinct images. Tracks include a wind-up, fast weapon travel, a shared contact pose, a brief hold, recoil, a planted recovery and cloth follow-through. The weapon sweep samples the tip and grip. Sparks use the shield contact point, which can be short of a sword's tip. The standing height in stage coordinates is 127. The lighting changes the surrounds, fire, shadows and reflected light on the figures.

### Historical A21 and A22 measurements

Playwright on an isolated Linux host, headless WebKit 26.5 and Chromium 156.0.8078.79, 1280×800 at DPR 1. Both versions use 1152×794 backing pixels and 32 active spectators. Each row is a single run on the same host with other browser runs stopped. The harness waits for a complete scene, warms each phase, then observes 96 callbacks on the board, 120 moving zoom samples across six wheel cycles around the fighters and stands (1× to 3.43× and back), then 96 callbacks at night ringside. Redraws per second use changes in the render marker. Frame intervals include scheduling. Neither measures display scanout.

| Scene and renderer | Day redraws/s | Zoom redraws/s | Zoom p50 / p95 ms | Zoom over 50 ms | Night ringside redraws/s |
| --- | ---: | ---: | ---: | ---: | ---: |
| WebKit A21 exhibition, Canvas | 8.8 | 5.9 | 160 / 237 | 120 of 120 | 14.8 |
| WebKit A22 match, WebGL | 28.5 | 24.2 | 33 / 104 | 16 of 120 | 29.6 |
| Chromium A22 match, Canvas | 59.6 | 52.7 | 17.7 / 26 | 0 of 120 | 50.6 |

A back-to-back repeat gave 6.1 → 28.9 redraws/s during zoom. The 95th percentile went from 216 to 88 ms and intervals over 50 ms fell from 120 to 7 of 120. Cold startup was 8720 → 8764 ms in that pass. See [both samples](measurements.json) for variability. Treat startup as an open cost.

The A21 baseline is the earlier choreography, while A22 shows actual CPU events and updates the panels. This compares two prototypes under the same input. It does not isolate a single change or establish live-game frame rates. A separate intermediate A22 exhibition run gave 24.2 zoom redraws/s in WebKit. The linked scene runs the duel by default. Recheck on actual Apple hardware before taking this renderer further. The Linux run still shows occasional long frames, even after removing large panel shadow blurs and preparing the WebGL textures before playback.

On this host, Chromium's software SwiftShader WebGL path dropped to 12.6 redraws/s during zoom. The automatic Canvas fallback there retained the art and raised that to 52.7. Use `?renderer=gpu` only to investigate the other backend. With WebKit and WebGL, cold loopback startup was 9.87 seconds compared with 12.22 for the earlier scene. This includes local decode, preparation and browser scheduling. The animation test does not include simulating a new duel, a full game HUD, audio or the rest of a full game session.

The earlier A22 static preview requested about 10.37 MB before optional effects (0.10 MB) or engine.bin (3.29 MB). Six sprite sheets for the two fighters, shield attacks, unshielded states, crowd and box contain 115.88 MiB of RGBA8 pixels at full size. Paintings, masks, viewport, decoded copies, GPU storage and simulator memory are extra. This is a real mobile risk. A game integration would need to bound residency by loadout, try device memory pressure and context loss, verify on iPhone, iPad and Mac Safari and test the full game UI and higher player counts.

### Reproduce the checks

After building the local worker and serving the directory, run the following with Playwright browsers and sharp available. For comparable timing, run one command at a time with the machine idle. The tests do not update the live game.

```sh
url=http://127.0.0.1:3000/
node check-pinch.cjs "$url"
for browser in webkit chromium; do
  ALL=1 node check-match.cjs "$browser" "$url"
  node check-picture.cjs "$browser" "$url"
  node check.cjs "$browser" "${url}?exhibition"
  node check-worker.cjs "$browser" . 42
  node measure.cjs "$browser" "$url"
done
```

Chromium touch emulation checks a pinch, a pan with the remaining finger, advancing animation and Fit at 390×844 and DPR 2. The timeline check follows 266 events across five duels, checking seat selection, contacts, defenses, changing equipment, winning state and mobile width. Picture checks verify that the WebGL or Canvas output is visible after paused boot, lighting and camera changes, orientation changes and active motion. The separate exhibition checks cover 64 quadrant throws, alternate blocks, terraces and 50 seconds of animation. Worker checks cover same-origin loading, storage isolation, invalid seeds and forged window messages. The normal build, dry regression selection and offline deployment helper are scoped checks. No full gameplay regression or deployment is implied.


### Asset provenance

* Pinned rig source for the offline bake is `wip/astra-fighters` at `02126c571045a21212c4cf39231195e6131af1a2`. Point `source/build.sh` at a separate checkout of that revision. This prototype branch contains the rendered sheets for playback.
* Run `node source/bake-fans.cjs` from a copy of this directory with the dependencies named in the source notes to regenerate the crowd atlas and metadata in fans.js. Flavius is a separate illustrated figure in box.js.
* The marble pillar, vessel, effects and fonts match the game's assets. See the [Marcellus SC](../../../docs/licenses/marcellus-sc-LICENSE.txt) and [Alegreya Sans](../../../docs/licenses/alegreya-sans-LICENSE.txt) font licenses.
