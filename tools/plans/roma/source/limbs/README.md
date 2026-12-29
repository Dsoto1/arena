# Roma condition poses

These are offline rig bakes for Aulus (side 0) and Cassius (side 1). They use the original duel projection, stitched garments, metal finishes and real weapon sockets. The route from game state to an allowed move stays in the game.

## Reproduce

Use a trusted Flavius rig checkout at 02126c571045a21212c4cf39231195e6131af1a2, Node 24, @napi-rs/canvas 0.1.100, sharp 0.35.5 and g++ for C++17. The actor models come from tools/plans/poser/aulus. This directory includes the isolated limb-mask utility and the adapted Roma raster and animation sources.

```sh
bash build.sh /path/to/flavius /path/to/empty/output
```

An optional third argument selects a clip prefix. For example, `1-13-` selects Cassius with both legs and the left arm absent. Completed JSON manifests are checkpoints. Use a fresh output directory when changing the source. Run `node /path/to/check.cjs` in the output directory to verify the expected 985 sprite files in 146 tracks. Each file in frames starts with side, mask and clip name. The offline packer consumes this directory.

## Tracks

The mask uses bits 1 and 2 for the left and right arm, then 4 and 8 for the left and right leg. The limb utility filters the original skin triangles and hides the attached branch of the rig. Bound fabric covers each cut. Actual missing feet are absent from the feet array. A single planted boot shifts under the pelvis, with a distinct crouch, hop and landing cycle. Losing both legs lowers the pelvis and gives the torso a short seated movement. The cloth and ground pass hold the costume above the sand.

* The living tracks use four idle, five move and four taunt samples. Strikes have eleven frames and meet contact at index 5. The nine-frame block peaks at 4. Only use tracks the rules allow.
* The eight-frame collapse lands supine. Hold frame 7 until cleanup. No live tracks exist after both arms are lost. The fallen variant preserves both hands after the shield breaks.
* Aulus mask 1 throws, with the last held grip and tip at release index 4. His empty-hand follow-through exposes the wrist marker palm. Continue with bareIdle, bareMove, bareHit or bareDodge.
* Cassius mask 13 has high and ordinary attacks, hit and dodge tracks. Contact points are projected from the active weapon or shield. Each frame stores its own coordinates in standing heights relative to the tile anchor.

The bake keeps the offhand and weapon sockets independent, checks surviving equipment mounts and rig limits, and leaves combat eligibility and collision results to the match engine.

## Pack for the browser

Run the packer after every track passes the offline checks.

```sh
node pack.cjs /path/to/complete/output /path/to/roma/limbs
```

This writes 33 WebP and JSON pairs. The viewer can load a single fighter and mask independently. The shared fallen pair contains the two broken-shield endings.

To regenerate the standalone Vesper projectile, use the same rig, dependencies and raster executable. Run in the build output with absolute paths.

```sh
T=/path/to/flavius/tools/plans/poser/aulus RASTER="$PWD/raster" node /path/to/roma/source/limbs/axe.cjs
```

Keep the generated axe.webp and use the grip and blade anchors in axe.json. The tracker is the owner's printed mosaic from the supplied Magnus Edition, p. 13.
