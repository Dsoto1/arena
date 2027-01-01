# A37 · The procession, practice yard and forum

The game uses the same printed fighter rigs for the title and the square. The
title camera sits lower. The parade includes eight stride frames, two guard
frames, a lift and salute, and two hit poses. The eight duel sheets have five
attack poses and a kneel. The normal title plan picks one of seven rivals
because the escort removes Damnatio first. His extra duel sheet is available
for previews. The raised blade glint uses Commodus's projected sword point.

The city uses an eight-direction stride and idle from the same geometry, plus
seven paired cut and guard poses at the training diagonal. The court owns the
two world positions. A wider canvas lets a spear extend beyond the original
SVG margin without moving the feet. The actor sheets have no plinths. The
source kit still supplies the player's custom token. Six townspeople use
the existing pose specs, a separate linen mask and the original seated,
standing and laurel anchor conventions. Module 321 still reverses the four
facings at load time.

## Offline bake

Use Node with @napi-rs/canvas and sharp, C++17 with OpenMP and zlib, and the
following read-only sources from this repository. The renderer writes small
intermediate PNGs into a temporary working directory.

* The Aulus studio is tools/plans/poser/aulus at commit 02126c571045a21212c4cf39231195e6131af1a2
  with its assets/three93.js and assets/tok93.js in that checkout.
* The Soldier study and Tullia/Don rigs are under tools/plans at
  3476648a9540934c4589e6fa5c86e2bcca02c51c.
* The remaining five sculpts, two actor libraries, Glykon cells, cast
  materials, cloth poses and fauna index are read from this working tree.
  Use the matching A37 champion bake directory containing the 416 px
  eight-view WebPs named tholo-idle0.webp, commodus-attack1.webp and so on.

From the game root set AULUS and PLANS to the two paths above, and CHAMPIONS
to the directory containing those three champion sequences.

```sh
set -eu
dir=tools/art/arena/show37
work=$(mktemp -d)
g++ -std=c++17 -O3 -fopenmp -I "$PLANS/soldier" "$dir/render.cpp" -lz -o "$work/render"
ln -s render "$work/render37"
for actor in decimus tullia don varinius thraex cato trajan damnatio
do
  node "$dir/actors.cjs" "$AULUS" "$PLANS" "$work" "$actor"
done
for look in 0 1 2 3 4 5
do
  node "$dir/crowd.cjs" "$AULUS" "$PLANS" "$work" "$look"
done
node "$dir/pack.cjs" "$work" "$CHAMPIONS"
```

The last step replaces the title, city and crowd WebPs and the generated
tables in 282, 313 and 402. Ship those together. The older 3D exporters
target different anatomy and strip layouts. Rebuild the page before running
`node tools/tests/tcast37.js flavius-arena.html` and the tv100mm, tv105g,
tv107c, tv100cr and tv101e regressions. PW_BROWSER=webkit selects WebKit
for tcast37. CAST37_SHOTS can name a scratch directory for the title frames
and square. No bake dependency runs in the browser.
