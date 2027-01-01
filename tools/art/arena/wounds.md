# Rebuilding the fitted injury poses

The live game uses one optional sheet per affected body and condition, with eight headings per pose. Only the requested sheet and its manifest are fetched. For each of the eight printed classes, bits 1, 2, 4 and 8 record a missing left arm, right arm, left leg and right leg respectively. The zero mask continues through 437's existing intact art. A two-arm loss has only a fall. The engine decides who is alive.

Each WebP includes the rig's treated poses and the visible changes to each cuff when rendered with a fresh injury. The player can carry a treated wound into a fight, then lose another limb. The renderer combines those small rectangles while making the cached pose. The current match keeps dressing history in memory only. Loading a saved match treats existing wounds as dressed.

The hand sockets come from the same class's grips1 pack. A seated pose supplies the vertical correction and the remaining left hand gets a jab mount. Generated seats keep the existing sex and class fit, with two silhouette proportions per sex. These proportions transform the whole drawing around the contact point, including the weapon and its effects. No new creator attributes, simulation fields, rules or saves are required.

## Offline inputs

Use the studio paths and dependencies in `tools/plans/roma/source/cast/rig/README.md` at commit `ce2365376a90d4d5919ac20eb8a147c2a1dc0f72`. Set T, C and P to the three pinned studios in those instructions. Set ROMA to the absolute path to that commit's `tools/plans/roma`. Use Node 24 with Sharp, @napi-rs/canvas, Node development headers and g++ with C++17. Browser runtime code uses no studio dependencies.

Start at the game root, using an empty staging folder. The code below prepares the same native renderer used in the A25 cast study.

```sh
set -eu
export JOB="$PWD/tools/art/arena/bake-wounds.cjs"
export OUT="$PWD/assets/fighters/wounds-staged"
export LIMBS="$ROMA/source/limbs"
export D="$ROMA/source/cast"
export T C P
mkdir "$OUT"
work=$(mktemp -d)
(cd "$work" && node "$LIMBS/make-render.cjs")
sh "$D/native/build.sh" "$work"
for id in decimus tullia don varinius thraex cato trajan damnatio
do
  node "$D/session.cjs" "$id"
done
node tools/fighter-packs.js --seal wounds
```

Rebuild the candidate and run `node tools/tests/tfitWounds.js flavius-arena.html`. Review the board with both fresh and dressed injuries. Recheck the throw, spear, shield and recovery tracks after any changes to the hand mounts.
