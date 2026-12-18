# Aulus and Cassius · Studio fighter studies

A7-model is a visual test for the [poser roadmap](../NOTES.md). It uses the existing Arena Studio model and printed Soldier. No script here loads in the shipping game. The shared queue on `wip/astra-oversight` tracks the study separately from the Studio proposal and the save candidate.

## Fighter performance · A7-performance

[Play the review](#playable-duel--a7-match) after building. Use the sliders button in the upper left to change **Fighter detail** during play. Enhanced is the default. Standard is the smallest download. Ultra preserves every visible source pixel. The same menu lets you restart with [four players](http://127.0.0.1:8041/?players=4) or [eight players](http://127.0.0.1:8041/?players=8). Only a restart discards the match. Each player has separate gear, health and a colored base. The larger lineups repeat the Aulus and Cassius models.

[Performance results and test commands](PERFORMANCE.md) cover startup and match traffic, frame intervals, decoded images and renderer memory. The packer trims each pose around its silhouette. The browser loads both guards at startup and requests movement, attack, block and recovery pages by facing as needed. A delayed page leaves the fighter in guard. The game clock continues and the next draw uses the current pose. The mobile layout offers the same three choices.

## Shared fighters · A7-fighters

[Run the local duel](#playable-duel--a7-match) to see Cassius approach from the left, turn on his lead foot and cut with the gladius. The same rig, footwork, cape solver, impact clock and return to guard drive Aulus with his axe. Both have distinct hand sockets and recovery timing. The blue shoulder mantle has a shorter drop and a silver woven edge. The red cloak has a longer, heavier sweep.

### How the fitted pair works

1. [Fighter profiles](fighters.js) hold stable IDs, Studio gear, armor, colors, grip radius and tilt, shield spacing and recovery times. A profile’s slot selects one half of the measured [contact poses](duel.js). Either player can take the first turn. The strip names use the ID so a weapon cannot select the wrong person.
2. [Build the body](build-human.js) once per fighter using the Studio skeleton, then [attach the matching kit](motion.js) to its bones. Both fighters use the same boots and fitted cuirass. The [gladius fittings](rival.js) use the same tilt as the grip sculpt. Aulus uses the [Vesper and Sol fittings](arms.js).
3. [Movement settings](match-walk.js) specify each weapon’s ready position, sway, carry and hand path. The [shared transitions](match-stride.js) solve foot placement, weight transfer, arm alignment and the return to guard. The shorter sword stays closer to the ribs. Odd-length paths use one extra short step so the planted turn begins on the correct boot. Input and tile costs stay with Arena.
4. Both costumes supply a back panel and five trims to the [cloth solver](match-cape.js). Each clip starts at the fitted anchor. The offline solver keeps the shoulders pinned and approximates clearance at the legs. The client loads the resulting poses.
5. The baker, packager and board use the same clip plan. Each fighter has 69 distinct strips across nine clips and eight facings. The idle strip is shared across clip boundaries. The packer indexes strips by pose ID and rejects missing or cross-fighter pages. The renderer falls back to native art when weapons change or a fighter loses a limb.

Run `node tools/plans/poser/aulus/check-fighters.js` for the board adapter without a browser. Run `node tools/plans/poser/aulus/check-stride.js` for 328 rig samples across both builds with Playwright. The full bake also checks the 72-frame exchange, including the blade edge, wrist limits and shield clearance. The recorder compares health loss with reactions in each seat. An absorbed strike can damage armor while the fighter stays behind the shield.

This study covers one fitted axe and gladius pairing. For another kit, fit its sockets and guard, provide matching attack and defense tracks, and verify contact in both directions before exporting. The prior two-fighter review loaded 14.85 MB of compressed strips up front. Enhanced now starts with 215 KB of fighter data. Physical phone testing and a lineup with more unique kits remain open.

## Aulus on the move · A7-stride

Select **Aulus first** after the duel or use [the Aulus opening](http://127.0.0.1:8041/?lead=aulus). Compare with [the approved A7-stride take](https://github.com/Dsoto1/arena/tree/2cc971c/tools/plans/poser/aulus) using separate output folders.

- **First step and stop.** Watch the red fighter's back leg load just before the move. At the fourth tile his leading heel lands, he lowers his hips and the back foot steps around the planted boot. The opening gives the [push-off](match-stride.js) 280 ms of preparation. In manual play the first glide supplies that time. A 45° turn in the direction of the demonstrated pivot uses eight keys. At other angles the piece uses a straight stop before facing the target. The miniature's base still follows Arena's tile glide.
- **Cape.** [Damped springs](match-cape.js) trail three points on the torso, with gravity and a travel term for the airflow. The pinned yoke, woven back and five corded edges use the same displacement field. The hem lifts in motion and settles behind the feet. The bake keeps cloth behind simplified leg volumes and above the plinth. It cannot detect every intersection with layered armor or fabric. All motion lives in the sprites. The browser runs no cloth solver during a match.
- **Guard.** Compare the long return from the overhead axe with the quicker reset after a shield catch and the slower recovery after losing HP. Aulus shifts weight once and holds still until the next command. There is no idle loop. The native reduced-motion setting bypasses the added transitions.
- **Checks.** Run `node tools/plans/poser/aulus/check-stride.js` for 164 samples per fighter of support, grip, hip travel, yoke attachment and hem clearance without baking. The full bake records `movement.json` and `checks.json` beside the strips. The recorder checks the order of the push-off, all eight walk frames, pivot, attack and recovery. It also checks simultaneous contact, the correct reaction to each damage result, and live controls at handoff.

## Playable duel · A7-match

Use this branch for a disposable local Roma match. The review injects [Studio characters and one event](match-play.js) into a **copy** of the minified game. The center lane has four fewer pillars. Seed 793, a coin choice and a raised shield when offered give a repeatable opening. Native movement costs, targeting, rolls, hit locations, shield uses and armor determine the results. Nothing registers in a player's Studio library. This page keeps browser storage in memory, disables IndexedDB and cross-tab claims, and discards the match on reload. It uses the stock side panels.

Build from the repository root with Playwright Chromium, Node, Python 3 with Pillow 9.1 or newer and WebP support, an OpenMP C++17 compiler and libwebp. Use a fresh output directory when changing the rig. On Linux with only the versioned runtime, substitute `-l:libwebp.so.7` for `-lwebp`.

```sh
BUILD_REQUIRE_MIN=1 sh build.sh
study=tools/plans/poser/aulus
mkdir -p "$study/out"
g++ -std=c++17 -O3 -fopenmp "$study/match-raster.cpp" -lwebp -o "$study/out/match-raster"
node "$study/bake-match.js"
node "$study/pack-match.js"
python3 -m http.server --bind 127.0.0.1 --directory "$study/out/match/site" 8041
```

- [Cassius first](http://127.0.0.1:8041/) is the default. In the unmodified Slow setting he walks three tiles from (7,3) to (7,6). [Aulus first](http://127.0.0.1:8041/?lead=aulus) starts at (7,2) because his paired greaves permit a fourth tile. Each fighter attacks twice. The opening chooses to raise a shield on contact and hands control to the starter on turn five. The review disables automatic see-through. Inspect the log with `AULUS_MATCH.status().log`.
- **Take over** hands off during the opening. [Play from turn one](http://127.0.0.1:8041/?play) skips the demonstration. All seats are human. **Replay** preserves the opener. The other fighter’s button swaps the seats. Each replay reloads the page and discards changes.
- For the two-player recording, the optional `?film` route waits for `AULUS_READY` before the recorder calls `AULUS_BEGIN()`. With the server running, `node tools/plans/poser/aulus/film-match.js` records the silent opening at 1440 × 900 and 30 fps in `out/match/take/Duel.mp4` with its trace in `take.json`. For the reverse order, pass a fresh output directory and the quoted URL `'http://127.0.0.1:8041/?film&lead=aulus'`. Requires FFmpeg with libx264.
- [The baker](bake-match.js) exports posed triangles over loopback for the eight-view renderer. The [board adapter](match-render.js) follows the native glide, actor sorting, camera and facing. Both fighters use 15 attack and block samples and hold the same contact beat. Recovery depends on the fighter and the result.
- The gladius has a matching 60° fist and mount. A raised point, bent elbow and shoulder-led diagonal cut replace the old extended guard. The closest sampled cutting edge on Sol is now 506 mm from the fist, within 0.5 mm of the surface. These measurements use the sparring poses at the designed distance. Board pieces use separate depth-sorted sprites. Off-axis attacks, misses, different ranges and individual body locations do not have bespoke contact solutions. Review the silhouette during play before considering broader adoption.

## Arena sparring · A7-motion

**A7-impact** at [905da2c](https://github.com/Dsoto1/arena/tree/905da2c/tools/plans/poser/aulus) keeps the round guards and the two contact poses from [A7-shield](https://github.com/Dsoto1/arena/tree/fcb6ba3/tools/plans/poser/aulus). The attackers now drive their shoulders forward past the strike as their weapons rebound. The defenders yield at the shoulder, shift their weight back, bend at the knees and rise at different rates. Earlier studies are on `wip/astra-sword` for the cut and `wip/astra-motion` for the thrust.

Use the Studio rig and the fitted Vesper and Sol from A7-grip. This is a staged exchange for visual review. It does not load new art into games, change a combat rule, or rebake the roster.

From the repository root, with Chromium and Playwright installed, run the build and render. The optional final encoder step needs ffmpeg with libx264.

```sh
BUILD_REQUIRE_MIN=1 sh build.sh
study=tools/plans/poser/aulus
node "$study/bake-motion.js" "$study/out/impact"
node "$study/film.js" "$study/out/impact"
python3 -m http.server --bind 127.0.0.1 --directory "$study/out/impact" 8040
```

Open [the local player](http://127.0.0.1:8040/). It starts at normal speed on the 2.4× board. **Sword only** isolates the counterattack. Select **Axe hit** or **Sword hit** to pause at contact. **Axe recoil** and **Sword recoil** jump to the lowest hip positions in the new sequence. Change cameras or switch to **Close** for inspection. Use the arrow keys to step through recovery. Direct links include `#axe-recoil`, `#sword-recoil`, `#strike`, `#block`, `#stance`, `#shield` and `#board` for normal board scale.

The optional **Before** comparison requires a matching sword arc. To reproduce the original A7-impact comparison, use commit `905da2c` for the new side and first bake the shield study in its own checkout at `fcb6ba3`. Set `AULUS_PREVIOUS_DUEL` to the absolute path of that earlier output directory when running the new bake. Leave this variable unset for A7-match because the grip and contact changed. The comparison verifies matching resolution, camera anchors, timing and blade arc before copying the earlier fitted frames. Pause and switch between **Before** and **Revised** to compare the same instant. When paused, a camera or pose change loads only the selected frame. Playback prepares the whole loop.

Pass `--check` to the bake command to run just the numerical checks. Use a separate output directory for `--draft` (512 px). Only use `--resume` to finish an interrupted bake with identical inputs. Start a new directory after changing geometry, poses or resolution.

- **Revised** runs the [independent pose tracks](duel.js) at 30 fps. Vesper strikes at frame 20. At frame 52 the swordsman's right shoulder turns into the diagonal cut as Aulus angles Sol upward. Both figures give on the following frame, then return to guard. A short translucent trail follows the actual blade positions during playback. Pause for a clean view.
- `checks.json` records each `response` from the posed joints. The blue fighter sinks 94 mm and shifts 139 mm away from Vesper over five frames (167 ms). Aulus sinks 96 mm and shifts 104 mm away from the gladius over four frames (133 ms). These distances are in the character rig before miniature scaling. The checks require shoulder follow-through, a yielding guard, weapon separation and a return toward standing. The player uses those same measured frames for both sides of the comparison.
- **Game** uses the existing 120 ms slash and block keys from `AN100L.ROWS`. On these models at this spacing the original slash stopped about 286 mm short with the axe and 282 mm short with the upright gladius. The study synchronizes the keys for comparison and does not simulate live row selection or damage.
- [Stage capture](stage.js) creates a disposable seeded Democritus game, moves the two seats and nearby objects, and records two cell anchors in the board renderer. It then hides the two pieces for the background capture. Two 30° views of the sparring pair render together in one depth buffer per view. The player layers them onto the recorded board. **1×** and **2.4×** use the captured game zooms scaled to fit the screen. **Close** magnifies the scene for inspection.
- [Numerical checks](check-motion.js) sample all 72 poses. See `checks.json` for wrist angles, blade direction, ankle drift, arm clearance and contact. In the last five approach frames the edge must lead the motion across the blade. At impact the edge must face into Sol. The check also casts rays along both corners of the leading edge at intervals of at most 4 mm along the blade. The closest sampled point on the revised gladius is 506 mm from the hilt center and enters the raised detail by 0.5 mm.
- Each fitted shield arm is checked for a bent elbow below its shoulder, a raised wrist, a steady shield angle, grip contact and a centered strap. These limits apply to this exchange with round shields. A tall shield can require a different guard. The mantle check compares fabric vertices against two simplified volumes around the upper arm and forearm.
- Impact checks allow 5 mm of error. Sampling can miss intersections between frames or with other garments. The cape follows the chest without cloth physics.

Use the player to review readability and timing. A playable version would need independent per-fighter sheets, action timing tied to match events, and validation at every facing. Rendering the high-detail pair live on each device is outside this study. Keep generated media out of Git.

## Weapon alignment · A7-grip

Open **Grip** or append `#grip` to the viewer URL. Compare the right hand with the whole axe at the same angle. The 39° view looks nearly into the edge. The camera moves around the mounted weapon. Vesper has the same cutting direction as the stock axe. Sol keeps its handle and forearm strap on the left wrist, with the strap post extended to meet the padded disc.

The full human render records the cutting edge and shield measurements in `report.json` under `body.axe` and `body.shield`. [grip-check.js](grip-check.js) measures the single bit from actual mesh vertices and compares it with the wrist-to-knuckle direction projected across the haft. The default stance must also lead the forearm and face forward. A swing or a raised hand can point elsewhere. The source checks are independent of camera angle and item name.

After changes to rig92, rebuild the token bundle and page, then run the focused regressions.

```sh
node tools/art/rig92/mkgame.js
BUILD_REQUIRE_MIN=1 sh build.sh
node tools/smartreg.js -j 2 tgripRig tgripA7 tv100g tv102e
```

- `tgripRig` checks stock mounts in both slots, the two-hand Labrys and crossbow support positions, mixed kits, bow draw, both axe hands across presets, the study's armaments and deliberately reversed meshes.
- `tgripA7` checks that registered Studio art selects the weapon family, board overrides retain only matching grips, affected caches refresh and custom heavy weapons select a swing. A new item may reuse a shape without inheriting its predecessor's adjustment.
- The measurements cover neutral mounts and fitted stands. Saved manual turns and slides still take precedence. The rig does not lock a second hand to a shaft through arbitrary edited poses or every animation frame. Previously printed sheets need a separate rebake for updated poses.

## Rebuilt human · A7-body

The Studio factory accepts an opt-in adult athletic frame. The same rig92 bones, joint names and weapon mounts drive the new torso, arms, hands, legs and feet. Use the new frame from code with `createToken({body:{frame:'athlete',face2:1,grip:{R:'hilt',L:'bar'}}})`. `handle.R` and `handle.L` inside `body` can set a radius in mm and tilt in degrees. See [build-human.js](build-human.js) for Aulus's axe and shield fit. The profile is a single build. It does not implement the stock body sliders. Existing fighters still request the stock sculpt. Its prebuilt mesh and gear payloads are unchanged.

The [new sculpt](../../../art/rig92/athlete.js) and [hands](../../../art/rig92/hands.js) generate a weighted skin in bind space. The portrait, drape, cuirass, boots and plinth in this directory belong to one fighter. The preview hides the original outfit and trims the head of a cloned mesh. The same skin appears in the equipped and training views. No Studio menu or saved definition is changed.

Run after the normal minified build. The previous study and reference are optional. Omit either variable to hide its tab. For a complete local comparison, first render the previous study with the instructions below, then set `AULUS_PREVIOUS` to its output directory. `AULUS_REFERENCE` points at the original 1586 × 992 Vesper art board in PNG format. The viewer frames its right-hand miniature using CSS. Keep the reference and review private. The offline HTML embeds the entire image.

```sh
export AULUS_PREVIOUS=tools/plans/poser/aulus/out
# Optionally set AULUS_REFERENCE to the local PNG path.
node tools/plans/poser/aulus/render.js /tmp/aulus-human --human
node tools/plans/poser/aulus/check.js /tmp/aulus-human
```

Open `/tmp/aulus-human/review/index.html`. Repack with `node tools/plans/poser/aulus/pack.js /tmp/aulus-human --human` using the same environment. Add `--web` to the pack command to also generate a `web/` folder with on-demand images and an offline download. Use `--quick` on render for a reduced angle and resolution check without a viewer or match. The report includes the full mesh size, normalization error, three pose checks, fit, eight sprite margins and four board comparisons against the printed Soldier. The extra guard and lunge checks catch invalid vertices and skin weights only. They do not certify garment fit in motion.

This is an offline render candidate. Do not generate the high resolution mesh at match start. Test cloth movement and fit in attacks before baking more poses. Evaluate simplification and a separate cached body key before enabling it in the player-facing Studio. The existing body and armor generator still targets the default build.

## Previous Aulus study · A7-model

### Reproduce the first study

With the normal Arena Node, build and Playwright Chromium dependencies, run from the repository root.

```sh
BUILD_REQUIRE_MIN=1 sh build.sh
node tools/plans/poser/aulus/render.js
node tools/plans/poser/aulus/check.js
```

Open `tools/plans/poser/aulus/out/review/index.html` in a browser. It contains the entire comparison and works offline. Drag or use the arrow keys to rotate, then select **On the board** and tap to swap the active piece. Each viewport has a pair of captures at 1× and 2.4×. Generated images and HTML stay out of Git. A positional argument chooses a different output directory. Use an empty destination for each run.

### What the comparison tests

- The shipped `t93Load` API loads the existing Three.js, prebuilt body and gear. The left figure uses the Soldier class kit, stock armed stance, lighting and materials. The right uses the same skeleton, scale, camera framing and arm and foot solvers. It adds a fitted costume, a face sculpt and a separate inspection renderer for shadows. The design explicitly selects an axe mount. The separate Studio regression exercises the actual custom-weapon registration path.
- `api.sheet` renders Aulus at 30° in the eight native directions. The script checks for empty or cropped cells, the two wrist mounts, wrist limits, ankle height and base fit at normal figure scale. See `out/report.json` for pose, margins, dimensions and times. These checks cannot detect every cloth or armor intersection.
- `board.js` opens a second disposable page, stages the pieces in a seeded match and pauses it. It substitutes just the active Soldier's idle artwork at the existing cell draw call. The control is the game’s printed Soldier. Both variants use Light shadows and the game’s normal layer order. The test rejects changes in anchor, no visual change, or any changed pixel outside the fighter area. The 390 px run is a resized Chromium viewport.
- `node tools/plans/poser/aulus/pack.js <output-directory>` rebuilds the offline review after viewer changes without rendering the scene again.

### Limits and next decision

The mantle, armor and facial detail are fitted to one guard pose. The figure is intentionally detailed for offline rendering. The elapsed time in the report measures sheet generation on that machine. It gives no frame-rate or phone performance guarantee. The match uses a visual substitution only. Save records, combat actions, hits, equipment rules, animations, other creators and online play are unchanged.

Review the front, side and back alongside the Soldier and judge the small phone figure first. Before extending the art direction, check a lunge and shield block for intersections, make the drape follow the shoulders and hips, and measure the cost of simplified geometry vs this detailed version. A roster rebake and a production integration need separate decisions.
