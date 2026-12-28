## Strapped shields · block study

The two originals and the two alternatives are re-renders at 228 px/m from the pinned Aulus source, keeping the same gear, straps and camera. Only the left-arm hold at one block key per fighter changes in memory. Neither alternate is a game-ready animation. The point of this comparison is the silhouette of the braced arm. A complete change would have to re-solve contact against the attacking blade, blend the surrounding keys, recheck the mantle and refresh any affected changed-hand pages.

The full 69-key audit of the originals is separate. For these four poses only, the solver checked both mounts, wrist limits, anatomical elbows, the brace post, the strap center and the forearm parallel to the shield. The shield faces forward in all four poses. Positive shell scores indicate clearance from the nominal backing plane and outer disc radius for sampled vertices. They exclude fitted hardware on the left wrist. Cassius's left bracer trim extends into the inside of the disc by up to 9 mm in the current pose and 8.8 mm in the proposed one. The outer face remains intact. Refit that edge under the strap before producing new shipping artwork. The Aulus mantle check follows the original left shoulder fold. Cassius uses the hanging cape panels. These bounding checks do not measure the opponent.

To reproduce in the existing Playwright environment, set S to the absolute path of tools/plans/poser/aulus on studio revision 35522d40f4. Include assets/three93.js, assets/tok93.js and src/board/311-v100anim.js at that revision under the same root, since bake-motion.js imports them. Set F to the current repository root. Use a fresh scratch directory, OUT. On Linux with the runtime library only, substitute -l:libwebp.so.7 for -lwebp.

```sh
mkdir -p "$OUT"
g++ -std=c++17 -O3 -fopenmp "$S/match-raster.cpp" -lwebp -o "$OUT/match-raster"
node rounds.cjs "$S" "$OUT/match-raster" "$OUT"
node compare.cjs "$F/assets" "$OUT"
```
