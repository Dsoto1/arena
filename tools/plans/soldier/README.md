# Soldier · Phase 1.5 · 20 December 2026

**Owner scope** — Isolated Soldier study and the Phase 1.5 performance pass only. The original hand-drawn cards, avatar, weapon and armor artwork remain the owner's originals. Astra owns the models, fitted details and pose review. Claude leads any future integration. Nothing here is loaded by Arena. No beta, game branch, AWS, rule, balance, save, release or whole-cast work is authorized by this study.

See [Phase 1.5 results](PERFORMANCE.md) for the current measurements. [Phase 1 review](REVIEW.md) records the original baseline and cost notes for Claude.

## Try it

Pick Decimus Triarius, Lucius or Magnus. Drag the board or press the arrows for any of eight angles. Use the zoom control for detail. Switch between the gladius and pugio, or toggle the six pieces using the owner's token art. The class card opens from the header.

- Decimus starts as in `src/gear/103-v74.js` with the Centurian helm, Belt II and leather harness, forearm wraps, tassets and a gladius. The left hand starts empty. Greaves and the red shield are optional. The miniature on the printed card supplied the shield silhouette. Block equips the shield and keeps it on until removed or reset.
- Spar stages a short strike against the next Soldier and stays in the paired view. Strike repeats it. Block reverses the roles. A partner uses a demonstration kit. Walk returns to one figure and rehearses the step forward and back. Idle stops the rehearsal. No autoplay. Reduced Motion suppresses travel and contact sparks.
- Each preview kit is independent for this visit. Reset restores the class equipment. Two synthetic IDs feed the game's own `gladPortrait` at export. Lucius has a silver beard, Magnus has close dark curls and a scar. The selection does not read Manager data. No save migration, RNG changes or persistence writes.
- Performance shows distinct requested fighter images, source and composite cache peaks, and JS sample times. Run the optional 2/4/8 test to draw cached Soldiers at changing scales. It reuses three identities with different kits. The figures are drawn at the board's canvas resolution and fitted inside a small test panel. This is an isolated comparison. It excludes game logic, live arena layers, NPCs, GPU completion, system memory and actual pinch gestures. `?off=1` skips fighter setup and assets.

## How to reproduce

Use the game checkout on this topic, the original studio at `35522d40f4bb61c9ef0827fd9330d970f79cf1c8`, Node with Playwright Chromium and WebKit, ImageMagick 6, Python with Pillow ≥10.3, and g++ with OpenMP and zlib. The studio's `assets/tok93.js` carries the calibrated handle and brace metadata. Keep its source with its own engine. Using the lead's runtime token script for this bake loses the handle metadata.

The source and test reports are tracked. Per the project's image policy the generated pictures and atlases stay out of Git. Use a complete checkout including `tools/perf95/serve.js`, `tools/tests`, `tools/plans/mock98/fonts` and assets. Run from the isolated topic root.

```sh
git worktree add --detach ../soldier-studio 35522d40f4bb61c9ef0827fd9330d970f79cf1c8
study=tools/plans/soldier
scratch=$(mktemp -d)
sh "$study/make-study.sh" ../soldier-studio/tools/plans/poser/aulus "$scratch"
python3 "$study/compare.py" "$scratch"
python3 -m http.server 3061 --bind 127.0.0.1 --directory "$study"
```

Test against this loopback server in a second terminal. The optional timing script exercises gear changes, walking, two strikes and a block.

```sh
node tools/plans/soldier/verify.cjs http://127.0.0.1:3061/ chromium
node tools/plans/soldier/verify.cjs http://127.0.0.1:3061/ webkit
node tools/plans/soldier/latency.cjs http://127.0.0.1:3061/ webkit
```

- `capture.cjs` launches the local game in an isolated browser context, blocks outside requests and captures a clean 2040 × 1400 practice floor. `extract.sh` records the source cells, crops and transparency masks for the gear controls. The class card is a byte copy.
- `bake.js` poses the existing athlete rig in Chromium. `soldier.js` and `portrait.js` provide the fitted art. The rig checks elbow anatomy, the existing clash limit, wrist limits, mounting pivots and angles, shield direction and brace on all 35 distinct frames. The rectangular board is aligned to the projected vertical within the shield plane. Samples are the Cassius gladius track with contact at index 6. The pugio shares that grip and track.
- `mesh.js` serializes skinned geometry. `raster.cpp` renders eight projections per pose. The base, skin and tunic share a depth buffer. Each removable piece is depth tested against that surface. The exporter counts occlusion between pairs of overlapping pieces. `pack.py` minimizes overlap errors when ordering the optional layers, and compensates edge alpha at resize. A single order cannot resolve interwoven pieces perfectly. Optional gear does not cast permanent shadows on the skin. Inspect raised forearms, straps, shield edges and the far hand during turns.
- The test uses pose-specific equipment cutouts as the visual reference, so the fist can cover a hilt. It does **not** validate substituting sixteen pre-rendered views per rigid item, fitting different body families or arbitrary custom drawings. The eight captured socket transforms per pose are offline diagnostics. Only recipe and game inputs need to be retained.
- `study.js` assembles a cache entry per set, pose, direction, identity and kit. It reserves page bytes before decode, cancels superseded changes and prepares a clip before playing. Zoom reuses the composed sprites. The detailed views are for fitting still figures. Motion uses smaller pages, so some softening is visible at close zoom. The floor is a still of the real board. The rehearsal is independent of the match engine.
- This is a private study format with signed offsets, separate inspection pages, and a standalone loader. It is incompatible with the shipping manifest. Do not copy these pages into a release or add their loader to the game.

## Measurements and recommendation

See [the performance comparison and Claude handoff](PERFORMANCE.md). Approval to build any further phase remains with the owner.
