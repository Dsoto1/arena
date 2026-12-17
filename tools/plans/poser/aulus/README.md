# Aulus · single-fighter study

A7-model is a visual test for the [poser roadmap](../NOTES.md). It uses the existing Arena Studio model and printed Soldier. No script here loads in the shipping game. The shared queue on `wip/astra-oversight` tracks the study separately from the Studio proposal and the save candidate.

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
