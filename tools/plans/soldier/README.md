# Decimus Triarius · Soldier art · Phase 2A

Owner approval covers art for one Soldier class on this isolated branch. All files are offline tools. No registration in a match, release, Manager integration, game storage, production artwork or beta changes. Claude's lead and the owner control integration separately. See [the art handoff](PHASE2A.md) for results and constraints. [Phase 1](REVIEW.md) and [Phase 1.5](PERFORMANCE.md) describe earlier experiments, with different resolution, coverage and poses.

## Review it

- **Lineup** puts Decimus between Aulus and Cassius on the practice floor, with identical tile scale, pose phase and facing. Use the zoom button to alternate between the whole board and the close view. Open `?lineup` to start there or `?lineup&kit=full` for the armor and shield fitting. Both reference fighters use the game's own Ultra sheets. Their weapons and equipment are their own.
- Turn with the arrows or drag. **Walk** pushes off, takes two steps, brakes straight and settles. **Turn** plants into a 45° pivot instead. **Hit** shows a recoil. Pause or drag the timeline to inspect individual poses. Strike and Block share the contact at sample 6. Block equips the scutum. Spar rehearses the exchange against a second Soldier.
- **Lucius** and **Magnus** start from the game's seeded portraits. Changing a feature takes off the helmet to reveal it. Re-equip it at any time. Each Soldier keeps his own kit until you reset him or leave. The printed Decimus keeps his own head. The owner's token artwork appears in the controls. Toggle Scale armor to replace the leather harness with the fitted lorica. The belt remains independent.
- **Performance** measures only the Soldier study. The extra reference pages in Lineup, the browser's image cache, graphics memory and the actual game are outside those numbers. For a comparable test, turn Lineup off. `?off=1` skips the fighter setup. The practice floor is a captured board, with no game or simulation running.

## Rebuild

Use a complete checkout of this topic and the pinned art studio. The studio's calibrated `tok93.js` and `three93.js` must come from the same pinned tree. The game checkout supplies the schedule, metadata, original token sheets, fonts, board and reference atlases. Use Node with Playwright Chromium and WebKit, ImageMagick 6, Python 3.12 with Pillow 10.3 or newer, g++ with OpenMP and zlib. Optional AVIF trial requires Pillow with AVIF encoding.

From the topic root, run

```sh
git worktree add --detach ../soldier-studio 35522d40f4bb61c9ef0827fd9330d970f79cf1c8
study=tools/plans/soldier
scratch=$(mktemp -d)
sh "$study/make-study.sh" ../soldier-studio/tools/plans/poser/aulus "$scratch"
python3 "$study/codec.py" "$scratch"
python3 -m http.server 3603 --bind 127.0.0.1 --directory "$study"
```

In another terminal run

```sh
node tools/plans/soldier/verify.cjs http://127.0.0.1:3603/ chromium
node tools/plans/soldier/verify.cjs http://127.0.0.1:3603/ webkit
```

The complete offline bake can take several minutes. Generated output is intentionally ignored by Git. Do not ship the review viewer, reference copies or private index. For art review, serve only `index.html`, `study.css`, `study.js`, `motion.js`, `measure.js`, `card.webp`, `home.webp`, `sand.webp` and the `art`, `detail`, `fonts`, `thumbs` and `references` directories.

## Files for Claude

1. `bake.js` drives the original rig and checks the production clip list, mount, brace, arm collisions and wrist limits. `portrait.js`, `lorica.js` and `soldier.js` build the model. `mesh.js` and `raster.cpp` render eight projections. `pack.py` uses exact held-frame reuse and shared static pixels. The pose-specific equipment cutouts are the art reference.
2. `handoff.cjs` consumes the bake's socket matrices and writes `art/composed.json` and `art/composed.gz`. Each pose has eight ordered lists of `[part, [page, x, y, width, height, anchorX, anchorY, unit]]`. Every part is positioned relative to the same foot. The unit is pixels per tile. Sockets are world-space transforms from the rig, column-major with the last row omitted, before the eight camera rotations. The composed format is a proposal for Claude. Production 436 does not understand it.
3. `print-proof.py` creates a separate fixed-kit reference in `proof/`. Decimus wears his class kit plus the scutum throughout. The existing 436 validator reads it with the supplied offline profile. No actor is registered. This lossless control is for checking scale, anchors and image fidelity only.
4. `references.js` copies the original Ultra reference pages byte for byte and maps both original fighters by the phase of their own clips. `capture.cjs` obtains two empty board views over loopback. `extract.sh` reads token cells at their native resolution. Neither process edits an original.
5. `parity.cjs` and `compare.py` belong to the historical Phase 1.5 comparison. For that baseline check out `4de2b6f` separately. The current checks are `verify.cjs`, `handoff.cjs` and `print-proof.py`.
