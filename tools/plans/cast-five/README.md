# A12-cast-five · All eight printed fighters

**Fifth handoff · 28 December 2026** · [Damnatio and Trajan](../../../docs/audits/astra/damnatio/README.md) · [Replay](../../../docs/audits/astra/damnatio/duel.mp4) · [Eight directions](../../../docs/audits/astra/damnatio/facings.jpg)

The [Damnatio sculpt](damnatio.js) carries the finger loop. [Sling geometry](sling.js) adds leather, braid, pouch and stone in the same camera as the other figures. [The staged board](sling-board.js) owns one stone for a fitted right-hand sling. It follows the visible hand, opens the loose cord and casts from the last seated position at key 52. From there, the stone, highlight, trail and shadow all use one path, reprojected on the current board. The board flash and the damage readout from 277 wait for arrival. The range and ammo still come from the game.

[Staging](sling_stage.py) changes local copies of 437, 55, 323 and 11 only. The original queue advances the throw. Both native projectile painters recognize this entry so neither launches an extra stone. The original stone path remains for spectator throws, environmental targets, other weapons and native figures. The game does the roll and decrements ammo once. Disabled animation and reduced motion retain the existing behavior.

## Reproduce the full roster and final exchange

From the repository root, point the offline bake below at the role ID `damnatio` if rebuilding the art. The committed packs suffice to stage the review.

```sh
PLAN="$PWD/tools/plans/cast-five"
RUN="$(mktemp -d)"
python3 -B "$PLAN/preview.py" "$RUN/game" varinius thraex cato trajan damnatio --practice
(
  cd "$RUN/game" || exit 1
  BUILD_REQUIRE_MIN=1 sh build.sh
  export DAMNATIO=1
  node "$PLAN/check-guards.cjs"
  for engine in chromium webkit; do
    node "$PLAN/proof/check-sling.cjs" "$engine"
    node "$PLAN/cast-eight.cjs" "$engine"
    MIXED=1 node "$PLAN/cast-eight.cjs" "$engine" standard
    node "$PLAN/cast-hands.cjs" "$engine"
  done
  REGHTTP=1 REGNOEXPAND=1 node tools/smartreg.js -j 2 tfitDuel tfitArt tfitCast tv101f tv100h
  node "$PLAN/proof/sling-duel.cjs" "$RUN/takes"
  python3 -B "$PLAN/proof/review-sling.py" "$RUN/takes"
  bash "$PLAN/proof/encode.sh" "$RUN/takes" 2 1 3
  node "$PLAN/proof/sling-facings.cjs" "$RUN/facings.jpg"
)
python3 -B "$PLAN/proof/damnatio-gallery.py" "$RUN/game" "$RUN/review"
```

The gallery builder uses the committed recording and stills. Serve the review folder over local HTTP. Run `node "$PLAN/proof/check-damnatio.cjs" "$URL" chromium` and repeat with `webkit`. For the original Trajan and Cato check, omit Damnatio from that build and unset `DAMNATIO`.

## Fourth handoff record

**Fourth handoff · 28 December 2026** · [Trajan and Cato](../../../docs/audits/astra/trajan/README.md) · [Replay](../../../docs/audits/astra/trajan/duel.mp4) · [Eight directions](../../../docs/audits/astra/trajan/facings.jpg)

Trajan Falto keeps the printed Venatore silhouette, including the violet crest, silver galea and leather harness. The baked hand contains the leather grip. The [spear](hasta.js) uses that grip's transform as the pivot of a rigid, 2.92 m shaft and point. It can reach beyond a sprite page. Its total length is fixed while the grip shifts down the shaft. [Board staging](hasta-board.js) uses the actual isometric displacement between combatants so off-axis thrusts do not snap to the nearest radial direction. The aimed height and near-side inset are common visual landmarks, independent of the location roll. Two tiles use cell 52. The one-tile jab uses a bent elbow in 53 on the same page. A separate key for close range costs no new page.

Right-hand hasta, including a changed off hand, is the only path with this painter. Other weapons use 446. A throw keeps the regular projectile, line and weapon removal. The melee glint comes from the exact point used to draw the spearhead. Only the line for the matching fitted attack is consumed. Cold pages still show the correct idle guard without a detached glint. When previewing a raw strip or building a portrait, remember that the hand binding alone is baked. Include the spear pass as in [facings.cjs](proof/facings.cjs).

## Reproduce the fourth handoff

Use a fresh scratch directory. The staging script reads the original game and the four packs in this folder. It does not modify the checkout. To regenerate the art itself, use the existing sculpt, render and pack commands below with the actor ID `trajan`. The right-hand transforms for both paths are generated in the same pass. No separate tip table is needed.

```sh
PLAN="$PWD/tools/plans/cast-five"
RUN="$(mktemp -d)"
python3 -B "$PLAN/preview.py" "$RUN/game" varinius thraex cato trajan --practice
(
  cd "$RUN/game" || exit 1
  BUILD_REQUIRE_MIN=1 sh build.sh
  export TRAJAN=1
  node "$PLAN/check-guards.cjs"
  for engine in chromium webkit; do
    node "$PLAN/cast-hands.cjs" "$engine"
    node "$PLAN/proof/check-hasta.cjs" "$engine"
    node "$PLAN/cast-eight.cjs" "$engine"
    MIXED=1 node "$PLAN/cast-eight.cjs" "$engine" standard
  done
  node "$PLAN/proof/hasta-duel.cjs" "$RUN/takes"
  python3 -B "$PLAN/proof/review-hasta.py" "$RUN/takes"
  bash "$PLAN/proof/encode.sh" "$RUN/takes" 2 1 3
  node "$PLAN/proof/facings.cjs" "$RUN/facings.jpg"
)
python3 -B "$PLAN/proof/trajan-gallery.py" "$RUN/game" "$RUN/review"
```

Serve the review folder privately over loopback HTTP. Run `node "$PLAN/proof/check-trajan.cjs" "$URL" chromium` and repeat with `webkit`. The gallery builder uses the committed audit media. The proof captures use the real Practice scene and animation clock with independent, scripted attacks. The check also resolves separate unscripted dice through doAttack. Damnatio was still a study at that handoff.

## Third handoff record

**Third handoff · 28 December 2026** · [Cato and Thraex on the board](../../../docs/audits/astra/cato/README.md) · [Replay](../../../docs/audits/astra/cato/duel.mp4) · [Eight directions](../../../docs/audits/astra/cato/facings.jpg)

Cato now has a full Veteranus pack, a separate unarmed guard and a checked stroke against a shield. His extended attack uses keys 52 and 53. His shorter stroke reuses key 54 on the same page when the outcome is a full block. The image and effect both use `strikeCell`. At attack index 8 the stock motion goes directly to recovery. The equipment overlay has its own hand poses. This staging branch keeps the printed figures outside shipping assets. At this point Trajan and Damnatio remained studies.

## Second handoff record

**Second handoff · 28 December 2026** · [Duel, pose checks and current costs](../../../docs/audits/astra/thraex/README.md) · [Eight angles](../../../docs/audits/astra/thraex/facings.jpg) · [Shield study](../../../docs/audits/astra/thraex/round-blocks.jpg)

Both fighters now have full packs for isolated review. The active Hero kit is a sica and green Thracian shield. The original study used the earlier scutum entry. See [103-v74](../../../src/gear/103-v74.js) and [123-v81art](../../../src/gear/123-v81art.js) for the later digital overrides. The preview applies role-specific hand artwork and registers the two profiles only in a scratch game. Three studies remained at that handoff. The earlier pair can still be staged without Cato.

## First handoff record

The lineup and measurements below document the first sculpt pass. For an exact reproduction of those earlier assets use the [first revision](https://github.com/Dsoto1/arena/tree/74982505bb18e284ea692d21876cd4a235d51c5e/tools/plans/cast-five).

28 December 2026 · Base `e41b5e1869` · Art and tests `d862ced79aa9825f54da9dd41de57460436e8d28`

**First handoff for visual review.** Only Varinius has a complete game-format pack. All files are staged here outside the shipping asset tree. The integration branch, generated game page, default detail, owner's drawings and current beta are unchanged. This work covers printed fighters only.

![Five new models at the same scale with the printed tokens below](../../../docs/audits/astra/cast-five/lineup.jpg)

| Printed fighter | Model and starting kit | State |
|---|---|---|
| Varinius Gracchi · Royalty | Horned blue and gold helmet, gilt scales, blue pleats, short right-hand pugio, left hand free | Full pack and local board test |
| Thraex Murmillo · Hero | Grille, green crest and curved scutum at the braced left wrist, right-hand sica | Study. Check the profile of the blade and shield clearance in motion next |
| Cato Quirinus · Veteranus | Silver shoulders, sun helmet, beard, ivory cloth and wooden rudis | Study. Check shoulders through the guard transition |
| Trajan Falto · Venatore | Purple and silver, hunter's harness and long hasta | Study. Check spear clearance and two-tile contact. Zora stays separate |
| Damnatio | Neck ring, dark leg wraps and stone sling, with the digital starting helmet and belt | Study. Review the sling arc and release before baking |

The original references are in [ptokens81](../../art/ptokens81). Starting equipment follows [02-data](../../../src/core/02-data.js) with the existing [digital adjustments](../../../src/match/315-v100bal.js). The models use the in-house skeleton, original base, lighting, joint lengths and timing. The rig checks cover all 69 keys for each fighter. For the four studies only guard, block and contact have both stock and empty-hand renders from all eight directions. The sheet below uses those keys at game projection. The larger lineup uses a separate high-resolution render.

![Guard, block and contact in class order](../../../docs/audits/astra/cast-five/poses.jpg)

## Varinius on the board

[Opening view](../../../docs/audits/astra/cast-five/table.jpg) · [Close view](../../../docs/audits/astra/cast-five/board.jpg) · Local Practice with Aulus at Ultra. The right panel is the original equipment art.

![Varinius and Aulus in a local duel](../../../docs/audits/astra/cast-five/board.jpg)

## Size and integration decision

**13,919,306 bytes in 137 files** for Varinius. The three starting kits total 11,099,076 bytes. Changed hands add 2,820,230 bytes including their manifest and sockets. The 132 WebP pages cover 2,208 cells across the four sets. The normal encoder keeps WebP quality 88 and alpha quality 100. No budget or quality settings changed.

| Detail | Full stock bytes | Manifest + idle | Eight-seat baseline | With Varinius | Added at opening |
|---|---:|---:|---:|---:|---:|
| Standard · 52 px/m | 2,454,828 | 66,758 | 342,254 | 538,480 | 196,226 |
| Enhanced · 78 px/m | 4,144,144 | 96,494 | 533,048 | 841,204 | 308,156 |
| Ultra · 104 px/m | 4,500,104 | 97,224 | 550,964 | 874,798 | 323,834 |

Opening counts distinct fitted fighter file bytes for one seeded match, excluding headers, transport compression, beasts and other game assets. Varinius also warmed the attack and recovery pages in direction 4 in this opening. Placement can change this cost. The first stride needed a separate request. Classic requested zero fitted files.

The existing assets occupy **209,360,627 bytes**. Copying only this pack into a disposable build brings the total to **223,279,933**, exceeding the helper's 210 MiB allowance by **3,078,973 bytes**. The lead should check the actual storage and fetch requirements before selecting a packaging strategy. Keep the full-quality masters and measure each fighter separately. Never copy the studies or evidence into game assets. Any integration needs owner approval and is outside the next beta.

## Eight-seat test

The local Familia match seats all eight printed classes in Roma, seed 437, at 1024 × 768. Four have new models here (Decimus, Tullia, Don, Varinius). The remaining four use their existing game figures. The baseline has three fitted seats. [Raw results](../../../docs/audits/astra/cast-five/measurements.json) include Chromium baselines for all tiers, a WebKit Standard baseline and the six staged runs.

| Tier | Decoded page peak / limit (bytes) | Stress evictions | First walk misses, Chromium / WebKit | Zoom misses / requests in both sweeps |
|---|---:|---:|---:|---:|
| Standard | 10,456,144 / 10,485,760 | 34 | 5 / 1 | 0 / 0 |
| Enhanced | 20,874,356 / 20,971,520 | 29 | 4 / 3 | 0 / 0 |
| Ultra | 37,704,948 / 37,748,736 | 23 | 9 / 3 | 0 / 0 |

- Linux Chromium 156 and WebKit 26.5 passed all three tiers. Opening and return zoom preserved game state and requested no extra fighter pages. The legal coin choice and three-tile move completed. While the stride loaded, some draws briefly used idle. Miss counts are draw attempts, not elapsed time.
- A deliberate simultaneous hand removal fell back to native figures until the empty-hand pages arrived. After the stock and changed-hand stress sweep all four restored their kits, and returning to Classic disposed the cache. No page errors or failed requests. The peaks measure decoded fighter pages only. Physical Safari, GPU memory, real network latency and the full release suite remain untested.
- Standard has the least headroom. Its pinned pages require 4,043,944 bytes and its largest additional page needs 2,471,232. Four more idle pairs exactly the size of Varinius's would leave only **155,256 bytes** after admitting that page. Thraex's shield or Trajan's spear could change this. Repeat the seated test after each pack and gate the complete set on a real eight-fitted-seat run.
- [Pose checks](../../../docs/audits/astra/cast-five/pose-checks.json) record wrist flexion and deviation, clash depth and tip position. The bake checks elbow anatomy, mounts, wrist limits and tip clearance. These checks supplement the visual pass.
- The unchanged checkout rebuilt byte for byte with required minification. Smart regression dry run selected 116 tests on the base. The offline deploy-helper mock passed there. In the disposable build, targeted HTTP tests `tfitArt`, `tfitDuel` and `tfitCast` passed on the first try. The staging script adjusts the two hard-coded cast counts for the extra role. No deployment was run.

## Reproduce the earlier sculpts locally

From the repository root with Node, Playwright browsers, esbuild, Python and Pillow available. Node must be able to resolve dependencies from the scratch tree as well. The preview script requires a new directory outside this checkout. It copies game code there, adds the selected profile and optional local Practice choice and adapts count assertions. Its patches are for isolated review only.

```sh
PLAN="$PWD/tools/plans/cast-five"
RUN=$(mktemp -d)
python3 -B "$PLAN/pack.py" varinius
python3 -B "$PLAN/pack.py" thraex
python3 -B "$PLAN/pack.py" cato
python3 -B "$PLAN/preview.py" "$RUN/play" varinius thraex cato --practice
export CATO=1
(
  cd "$RUN/play" || exit 1
  BUILD_REQUIRE_MIN=1 sh build.sh
  node "$PLAN/cast-eight.cjs" chromium
  node "$PLAN/cast-eight.cjs" webkit
  node "$PLAN/cast-hands.cjs" chromium
  node "$PLAN/cast-hands.cjs" webkit
  node "$PLAN/proof/check-tips.cjs" chromium
  node "$PLAN/proof/check-tips.cjs" webkit
  REGHTTP=1 REGNOEXPAND=1 node tools/smartreg.js -j 2 tfitDuel tfitArt tfitCast tv101f
)
```

For the art tools only, use the pinned studio and prior cast sources below. The bake used Pillow 13.0.0 with libwebp 1.6.0, g++ with OpenMP, zlib, and Playwright Chromium. No compiler or studio code is required in the game.

```sh
git fetch origin wip/astra-performance wip/astra-cast-2b
mkdir -p "$RUN/atelier" "$RUN/studies"
git archive 35522d40f4bb61c9ef0827fd9330d970f79cf1c8 src/board/311-v100anim.js tools/plans/poser/aulus assets/three93.js assets/tok93.js | tar -x -C "$RUN/atelier"
git archive a417c1a559522d42654dd65857d8d5f44f013ac6 tools/plans/soldier/mesh.js tools/plans/soldier/portrait.js tools/plans/soldier/lorica.js tools/plans/soldier/raster.cpp tools/plans/cast2b/rig.js | tar -x -C "$RUN/studies"
S="$RUN/atelier/tools/plans/poser/aulus"
B="$RUN/studies/tools/plans"
g++ -std=c++17 -O3 -fopenmp -I "$B/soldier" "$PLAN/render.cpp" -lz -o "$RUN/render"
node "$PLAN/bake.cjs" "$S" "$B" "$RUN" varinius all
python3 -B "$PLAN/pack.py" varinius "$RUN"
node "$PLAN/bake.cjs" "$S" "$B" "$RUN" thraex all
python3 -B "$PLAN/pack.py" thraex "$RUN"
node "$PLAN/check-shield.cjs" "$S" "$B" "$PLAN"
node "$PLAN/bake.cjs" "$S" "$B" "$RUN" cato all
python3 -B "$PLAN/pack.py" cato "$RUN"
node "$PLAN/check-cato.cjs" "$S" "$B" "$PLAN"
for id in trajan damnatio; do
  node "$PLAN/bake.cjs" "$S" "$B" "$RUN" "$id" study
done
for id in varinius thraex cato trajan damnatio; do
  node "$PLAN/bake.cjs" "$S" "$B" "$RUN" "$id" detail
done
node "$PLAN/review.cjs" "$RUN" "$RUN/review"
```

Use `check` in place of `study` for just the 69 rig checks. The packer compares existing files and refuses to replace differing bytes. Validate each future actor against 436 before any local game test. The lead will need to extend the production packer's own class and budget checks if integration is approved.

## Replay and private pose viewer

Start with the scratch game above. The script uses isolated browser contexts on loopback. Do not aim it at a hosted game. The two existing subjects on the board are given repeatable adjacent positions and a staged one-point hit and block. The capture samples the live board at 30 Hz. The encoder plays back at 24 fps. See [the review](../../../docs/audits/astra/cato/README.md) for the resulting video and limitations.

```sh
(
  cd "$RUN/play" || exit 1
  SIDES=3,7,2 node "$PLAN/proof/duel.cjs" "$RUN/frames"
)
python3 -B "$PLAN/proof/review.py" "$RUN/frames"
bash "$PLAN/proof/encode.sh" "$RUN/frames" 3 7 2
node "$PLAN/proof/facings.cjs" "$RUN/facings.jpg"
node "$PLAN/proof/facings.cjs" "$RUN/rounds.jpg" --round
python3 -B "$PLAN/proof/cato-gallery.py" "$RUN/play" "$RUN/review-site"
python3 -m http.server 5873 --bind 127.0.0.1 --directory "$RUN/review-site"
```

The gallery copies the checked-in recording and stills. In another shell from the repository root, run `node tools/plans/cast-five/proof/check-cato.cjs http://127.0.0.1:5873/` for playback, frame selection, 208 equipment and facing combinations, canvas edge checks and mobile width. The other shield holders have a [separate pose study](proof/ROUND-STUDY.md).

For stock Thraex and Cato the nine keys in `diagonal.json` add a deeper reach when the opponent occupies a diagonally adjacent space. The renderer samples the full rig twice for these keys. The packer takes the four even facings from that longer step. No extra game pages or hand matrices are added. `bake.cjs` with mode `all` produces both sets. Mode `diagonal` rebuilds the nine additional stock strips. Keep the shared changed-hand pass on its original path so equipment still sits in the palms from every side.

To reproduce the earlier Varinius duel, omit Cato from the staged roster, unset `CATO` and use `proof/gallery.py` and `proof/check-gallery.cjs`. The gallery builders copy the corresponding handoff media from the repository.

## Weapon trail correction

The local builder inserts [blade-trail.js](blade-trail.js) and the stock tip data into the staged 437 and adds a point projection to 446. Animation, the trail and the shield response use the same pose clock. A recorded contact can be held by the game. The trail fades while the blade holds. For changed hands, projection takes place after the painter's edge-on correction. The sica, pugio and rudis have this coverage. Other attacks keep the original effect.

After changing a weapon, its grip, pose or step distance, regenerate its millimetre coordinates alongside the art. Mode `tips` is sufficient when the WebP pages already match the rig. The full bake also writes these tables.

```sh
for role in thraex varinius cato; do
  node "$PLAN/bake.cjs" "$S" "$B" "$RUN" "$role" tips
  cmp "$RUN/$role/strips/tips.json" "$PLAN/$role-tips.json"
done
(
  cd "$RUN/play" || exit 1
  node "$PLAN/proof/check-tips.cjs" chromium
  node "$PLAN/proof/check-tips.cjs" webkit
  REGHTTP=1 REGNOEXPAND=1 node tools/smartreg.js -j 2 tfitDuel tfitArt tfitCast tv101f
)
```

The test checks the canvas position of the glint against opaque stock pixels and the actual vector transforms for held weapons. The earlier guard, attack and block tests still apply. The frame review also checks each illuminated sample against the rig data for that facing. For the earlier Thraex and Varinius comparison, unset `CATO` and record the profile with `SIDES=2` on both the pre-correction revision `2bf40e3112` and this revision in their respective scratch games. Pass the two capture directories and a new MP4 path to `bash "$PLAN/proof/effects.sh"`. The script uses FFmpeg with drawtext.

## Standard with the two study fighters and all six printed packs

The original aggregate validation failed with Cato. Keeping all 16 guard pages while loading the largest stride took 125,616 bytes more than Standard permits. The printed-only match fits. [guard_cache.py](guard_cache.py) adds a pressure response to the isolated preview for a mixed roster. No tier limit, art resolution or quality changed. The full on-disk library still needs a separate release packaging decision.

Only a Standard roster including both types and at least six printed roles opts in. Keep the original strict check for callers without a live roster. Verify that all guard pages can load together and that the largest possible visible set of eight, one incoming guard and the largest motion page fit. Under pressure, evict ordinary movement pages first. Wait for other decodes. If one page still cannot fit, release an idle variant only when no player uses it. Equip that variant again and the cache requests its original image. A cold request can briefly use native art.

Run these checks from the local scratch game. The first uses real page sizes and stub images to cycle through all 256 combinations. The mixed browser fixture substitutes Aulus and Cassius for the final two seats after the Classic event opens. It then drops all eight kits, requests movement pages, verifies all visible guards, restores the starting kits and checks zoom again. This is a separate pressure test from the normal printed lineup.

```sh
node "$PLAN/check-guards.cjs"
CATO=1 MIXED=1 node "$PLAN/cast-eight.cjs" chromium standard
CATO=1 MIXED=1 node "$PLAN/cast-eight.cjs" webkit standard
```
