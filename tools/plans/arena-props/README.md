# A20 · Arena art sources

The build uses the four committed WebP pages and the generated coordinates in `src/board/468-cells.js`. No 3D engine or compiler is needed on a phone.

## Rebuild the art

Run from the topic root. The original authoring sources for all eight classes are pinned below. Use a full clone with the Astra topic refs fetched, Blender 4.3.2, Node with sharp 0.35.5 and Playwright Chromium, g++ with OpenMP and zlib. The scratch directory contains the renderer, extracted art sources and lossless source frames. Do not distribute the scratch files.

```sh
RUN=$(mktemp -d)
mkdir -p "$RUN"/{atelier,prior,cast,poses,baked,serpents}
git archive 35522d40f4bb61c9ef0827fd9330d970f79cf1c8 tools/plans/poser/aulus assets/three93.js assets/tok93.js | tar -x -C "$RUN/atelier"
git archive 3476648a9540934c4589e6fa5c86e2bcca02c51c tools/plans/soldier tools/plans/cast2b | tar -x -C "$RUN/prior"
git archive 800a24704506311ba07b15eac2e0ce6fcc1d35ed tools/plans/cast-five | tar -x -C "$RUN/cast"
D=tools/plans/arena-props
S="$RUN/atelier/tools/plans/poser/aulus"
B="$RUN/prior/tools/plans"
C="$RUN/cast/tools/plans/cast-five"
g++ -std=c++17 -O3 -fopenmp -I "$B/soldier" "$D/fallen.cpp" -lz -o "$RUN/poses/fallen"
node "$D/fallen.cjs" "$S" "$B" "$C" "$RUN/poses"
blender -b -t 3 -P "$D/stone.py" -- "$RUN/baked" traps stone
blender -b -t 3 -P "$D/serpents.py" -- "$RUN/serpents" all
node "$D/pack.cjs" "$RUN"
BUILD_REQUIRE_MIN=1 sh build.sh
```

## Projection and alignment

- The arena and snakes share 463's lighting, camera and two-to-one board projection. One snake strip uses eight rotations of the same mesh. Each species has one idle, six slithers, five strikes, three recoils and five collapse poses. The original beast clock chooses the row. Never rotate the screen-space image to turn a snake.
- The final fighter pose comes from the same eight class rigs as the living cast. The stock costume stays with the body. Hand items are omitted. A pose with a missing limb delegates to the existing matching set. The eight columns are ordered the same way as the live rig. The row order follows FighterPages.cast.
- Each transparent crop retains the projected ground anchor. At runtime a zoom changes only the destination rectangle. For changes after integration, version the affected page names, rebuild and verify the eight views and both sides of the release switch. Never overwrite a published page with new coordinates.
