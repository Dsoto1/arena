# Aulus · single-fighter study

A7-model is a visual test for the [poser roadmap](../NOTES.md). It uses the existing Arena Studio model and printed Soldier. No script here loads in the shipping game. The shared queue on `wip/astra-oversight` tracks the study separately from the Studio proposal and the save candidate.

## Reproduce

With the normal Arena Node, build and Playwright Chromium dependencies, run from the repository root.

```sh
BUILD_REQUIRE_MIN=1 sh build.sh
node tools/plans/poser/aulus/render.js
node tools/plans/poser/aulus/check.js
```

Open `tools/plans/poser/aulus/out/review/index.html` in a browser. It contains the entire comparison and works offline. Drag or use the arrow keys to rotate, then select **On the board** and tap to swap the active piece. Each viewport has a pair of captures at 1× and 2.4×. Generated images and HTML stay out of Git. A positional argument chooses a different output directory. Use an empty destination for each run.

## What the comparison tests

- The shipped `t93Load` API loads the existing Three.js, prebuilt body and gear. The left figure uses the Soldier class kit, stock armed stance, lighting and materials. The right uses the same skeleton, scale, camera framing and arm and foot solvers. It adds a fitted costume, a face sculpt and a separate inspection renderer for shadows. The design explicitly selects an axe mount. It does not use the faulty custom-name inference or fix that production path.
- `api.sheet` renders Aulus at 30° in the eight native directions. The script checks for empty or cropped cells, the two wrist mounts, wrist limits, ankle height and base fit at normal figure scale. See `out/report.json` for pose, margins, dimensions and times. These checks cannot detect every cloth or armor intersection.
- `board.js` opens a second disposable page, stages the pieces in a seeded match and pauses it. It substitutes just the active Soldier's idle artwork at the existing cell draw call. The control is the game’s printed Soldier. Both variants use Light shadows and the game’s normal layer order. The test rejects changes in anchor, no visual change, or any changed pixel outside the fighter area. The 390 px run is a resized Chromium viewport.
- `node tools/plans/poser/aulus/pack.js <output-directory>` rebuilds the offline review after viewer changes without rendering the scene again.

## Limits and next decision

The mantle, armor and facial detail are fitted to one guard pose. The figure is intentionally detailed for offline rendering. The elapsed time in the report measures sheet generation on that machine. It gives no frame-rate or phone performance guarantee. The match uses a visual substitution only. Save records, combat actions, hits, equipment rules, animations, other creators and online play are unchanged.

Review the front, side and back alongside the Soldier and judge the small phone figure first. Before extending the art direction, check a lunge and shield block for intersections, make the drape follow the shoulders and hips, and measure the cost of simplified geometry vs this detailed version. A roster rebake and a production integration need separate decisions.
