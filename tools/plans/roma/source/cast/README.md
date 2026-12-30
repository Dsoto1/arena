# Rebuilding the injured cast

This directory is an offline tool for the Roma review page. Use the existing checkout at the recorded game revision and the pinned modeling worktrees in [the rig notes](rig/README.md). The served page reads the final WebPs, their coordinates and the five match recordings. No studio code, native binaries or game simulation are needed to play the recordings.

## Reproduce

Use Node 24 with Sharp, @napi-rs/canvas, the standard game test dependencies and g++ with C++17. From this directory set T, P and C as described in the rig notes. Use a fresh output folder when changing art or poses. Each JSON page is a checkpoint.

```sh
node engine/generate.cjs /path/to/built/game ../../../cast --check
node --test rig/manager.test.cjs
node rig/manager.cjs --check
bash build.sh /path/to/fresh/art
node ../../check-cast-art.cjs /path/to/fresh/art
```

The atlas generator uses the silhouette, skeleton, hand attachments and clothing of each source actor. It resolves body weight before projecting attack tips, shield grips, wounds and planted feet. Each frame is trimmed on alpha, then packed with a two-pixel margin. The packer decodes each WebP and verifies the entire alpha plane. The native bridge to the Roma rasterizer is for trusted studio meshes only. Its temporary build products stay local.

## Treated and fresh injuries

The [recordings](engine/README.md) carry missing limbs into the event. Mask bits 1, 2, 4 and 8 represent the left arm, right arm, left leg and right leg. The gold band and linen identify an injury that was treated before entry. On each resolved game state the set of treated limbs is intersected with the current missing limbs. If a regrown limb is lost again it receives a new wound. The four live losses in the recordings use a mixed sheet for exactly that combination, including an unchanged gold band on the other side of Publius's body. The additional Aulus closing page uses the same dressing source.

In the study all missing limbs are treated as pre-existing. A two-arm loss supplies only the collapse. In the recordings, life, damage, result and drop ownership come from the engine. The decision to stop fighting never comes from the sprite. The viewer samples the new mask on impact and keeps the player tracker on the tile when the fall ends.

For generated bouts the planner selects the fitted sculpt, palette, weapon and shield from each recorded seat, emits only the used variants and writes `manager-seats.json`. The index maps actual state changes to available sheets. This keeps arbitrary names and palette parameters out of runtime art lookup. Replacing the sample requires a newly verified recording, its generated pages and index, and the new approved recording hash in the viewer.

## Scope

These are five two-player CPU replays on one custom Roma layout with 32 game spectators. Facing, height and reach are authored for those opponents. A close fork grip and a high gladius path are alternate tracks. This is a visual test for class starting gear and the recorded gear changes. The generator does not yet translate every creator accessory, alternate armor set, swapped hand or arbitrary match layout. An unsupported fit stops the build. For the real game the lead would need a bounded page selection strategy, live equipment and orientation handling, all legal actions and event-driven loading after resolved damage. The recording index is unsuitable as a live match controller.

No code in this folder is required in the game or deployment bundle. No saved gladiator, release manifest or player data is written.
