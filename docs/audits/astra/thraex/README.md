# A12-cast-five · Thraex versus Varinius

28 December 2026 · Second handoff for the owner's visual review · [Models and instructions](../../../../tools/plans/cast-five/README.md)

[Practice replay](duel.mp4) · [Full board](strike.jpg) · [Shield block](block.jpg) · [Eight directions](facings.jpg) · [Aulus and Cassius](round-blocks.jpg)

## Weapon light · follow-up

[Watch the earlier and revised effects together at 40% speed](effects.mp4) · [Still frame](tip.jpg) · [Coordinates and checks](tip-checks.json)

![Previous tile arc on the left and the new trail reaching the sica on the right](tip.jpg)

The old effect followed a fixed arc centered near the tile for 192–480 ms. The fitted attack and the weapon moved on a different clock. The local renderer now ends the trail at the tip of the sica on the current frame and keeps the pugio glint on the dagger from guard to point. Thraex's diagonal step uses its own longer reach. The effect follows the actual pose even if the game chooses a different generic attack label. A nearer figure or shield can obscure the point. This change does not alter how the two actors overlap.

The correction covers these two fighters using their own right-hand blades. For a retained weapon after an equipment change, the light follows the final hand projection, including adjustments made to keep thin edges visible. The effect stays off during an idle fallback and when the weapon is removed. Other weapons and Classic retain their existing behavior. The updated isolated page adds 4,303 uncompressed bytes, with no new fighter textures, requests or animation loop.

The recorded Practice exchange includes 51 frames with weapon light and 381 without it. Each visible effect was checked against the rig, facing and common animation clock. Linux Chromium and WebKit each checked 56 stock and 56 changed-equipment placements at Enhanced detail across eight directions. These tests compare the rendered glint with the visible sprite or the held weapon's drawing transform. They also cover FX disabled and cold pose pages. The comparison uses recordings of the same exchange before and after the change. The earlier footwork study below still shows the legacy effect.

![The two fighters in the local Practice arena](poster.jpg)

## What changed

Thraex has a curved right-hand sica, a green Thracian shield and a fur-backed manica. The initial class table lists a scutum. The [v74 change](../../../../src/gear/103-v74.js) equips the smaller Thracian shield and moves the leg padding to the lower legs. [v81](../../../../src/gear/123-v81art.js) gives him the Thracian helm. The green enamel, gold border and silver cheek guards draw on the [original token](../../../../tools/art/ptokens81/hero_figure.webp) and existing drawn equipment. Only the new model and its own accessory rendering use these references.

- The earlier model inherited a round shield's arm position. It folded the forearm back too far for the curved rectangular shield. Some wrist wraps poked through the back. The new grip uses a central bar with both ends mounted to the panel. The elbow sits behind the boss and below the shoulder. It gives on impact, then settles back into the guard.
- Thraex draws the sica up on his right, drives the shoulder through the cut and draws the shield toward his left side to open the blade path. Varinius counters with a short forward thrust. His free left hand covers his chest. His original arm swung down across his belt.
- When Thraex changes equipment, the replacement sheet brings his lead hand in and up. His trailing hand rises off his hip. Both sockets follow the new pose. He can keep the green shield after losing his sword or keep the curved blade after losing the shield. The held item uses the game's vector equipment painter on the changed-hand body. The retained weapon and shield have separate designs from generic items in the scratch build. No extra hand pages are needed for individual combinations.
- The owner’s hand-drawn player board, equipment, avatars and tokens are unchanged. The branch touches art tools, packs and review evidence only. It does not register these fighters in the shipping game. Classic, rules, balance, saves, release helpers and beta remain unchanged.

## Watch the exchange

The 18-second recording shows the same staged exchange three times. The first two views use edge-adjacent spaces. The third uses the longer diagonal. Thraex cuts, Varinius recoils and counters with his pugio, and Thraex raises the shield. Pause at 0.56 and 3.56 seconds, then add 6 or 12 seconds for the other views.

The local Practice game supplies the board, gear, actors, animation clock and damage response. The recorder puts the fighters on neighboring tiles, calls the game's slash and damage functions with a one-point hit, and selects the shield response on the counter. This is a repeatable contact test. It skips turn selection and dice. The three crops sample the board canvas 30 times per second and play at 24 fps for inspection. [Full arena on impact](strike.jpg) and [on the block](block.jpg) show the surrounding UI.

The profile exposed daylight between the sica and Varinius. That matters because a diagonal spans about 41% more distance. The first pass on the left and the revision on the right show the same instant. Thraex advances the front foot 95 mm and drives from the hip. His rear ankle stays planted. The point travels 278 mm farther into Varinius's guard near the collar. Tile coordinates, bases, blade length, effect timing and hit rules stay fixed.

![Original and revised profile at the hit flash](diagonal.jpg)

Only stock Thraex has the longer step. The encoder uses the deeper pose for four of the eight facings, within the existing attack pages. Changed gear still uses the common hand sockets, so a retained sica can fall short on a diagonal. Visible overlap in these views is a visual check, not a collision simulation for every possible opponent.

## Arm and blade checks

The [rig report](shield-checks.json) covers 69 keys for each of Thraex’s two guards plus nine longer steps for his full kit. Flexion is measured from a straight elbow. For instance, 83° of flexion means a 97° angle inside the elbow.

| Thraex | Flexion | Elbow below shoulder | Wrist above elbow |
|---|---:|---:|---:|
| Guard | 91.2° | 263 mm | 100 mm |
| Block | 82.9° | 223 mm | 131 mm |
| Sword contact | 100.4° | 268 mm | 114 mm |

Both posts stay on the same grip axis, 92 mm behind the shield center. The closest sword vertex remained at least 34.8 mm outside the side of the rim measured along the shield's local horizontal axis. No sampled skin or costume vertex crossed the tested shield envelope. This checks Thraex against his own equipment. An opponent's weapon is evaluated separately in the staged combat capture. The changed guard moves the left fist 45 mm inward, 96 mm up and 23 mm back at rest.

![Ready, block, strike and counter from all eight board facings](facings.jpg)

## Other shield holders

[Existing board figures from all sides](rounds.jpg) · [Original rig measurements](rounds.json) · [Proposed pose measurements](round-review.json)

Aulus and Cassius retain their forearm straps and existing round shields. Both grips stay attached across the original 69 keys. Their standard guards are credible. In his overhead block Aulus raises his elbow to within 36 mm of his shoulder. The head and mantle get crowded. Cassius bends his elbow through 131° and the wrist comes too close to his helmet.

The alternatives below lower Aulus's elbow by 90 mm and Cassius's by 44 mm. Cassius's bracer trim still overlaps the backing under the strap by about 9 mm. Both are single-key studies. Before adopting them, refit that trim, retime the surrounding frames and check opponent contact and cape clearance on the board. Neither change has been put into their game packs. See [study setup](../../../../tools/plans/cast-five/proof/ROUND-STUDY.md).

![Existing high blocks and proposed alternatives](round-blocks.jpg)

## Scope and measurements

The code and art for review are on `wip/astra-cast-five`. The first Varinius commit `d862ced79aa9825f54da9dd41de57460436e8d28` supplies the tools. Apply `2317cbe2de445e123f8579c49c97af3e7b7cd9dd` and `e4444c339c4737061b191bad747f0e73210e4924` in that order to reproduce this art. Then apply the weapon light follow-up `6e53c4beae43aa3deb2329fbbd65ce18e2fa1c3c` for the new replay. The lead should review these files in isolation before game integration. The scratch builder applies the relevant changes to 436, 446 and Practice. The production registries and packer still need an integration pass.

| Finished fighter | Stock, three tiers | Changed hands | Total |
|---|---:|---:|---:|
| Thraex | 12,382,589 | 2,828,919 | 15,211,508 |
| Varinius | 11,057,003 | 2,811,492 | 13,868,495 |
| Both | 23,439,592 | 5,640,411 | 29,080,003 |

All sizes above are bytes on disk. Each pack contains 132 WebP pages and five data files. The Enhanced idle page and manifest for Thraex total 101,022 bytes. The game requests more for the other seats and anticipated combat. On the isolated `e41b5e1869` base the assets grow from 209,360,627 to 238,440,630 bytes, **18,239,670 bytes over the existing 210 MiB guard**. The lead needs a packaging decision before any integration. No compression, quality or guard setting was changed for this test.

The [frame trace summary](capture.json) covers 432 samples. Both attacks and Thraex’s block each show all 15 keys in order in each view. Varinius shows all eight hit keys. The attacks reach index 6 at the hit or block. Both fighters return to idle and the warmed replay adds zero cache misses. The first two sequences use the original short-step pages. The new diagonal pass changed only the four even attack pages per tier and their manifests.

[Browser measurements and equipment checks](measurements.json) · [Reproduction steps](../../../../tools/plans/cast-five/README.md#reproduce-the-current-handoff-locally)

The seeded Familia test uses eight printed seats. Five have fitted art, including the two proposed packs. Cato, Trajan and Damnatio still use the game's original figures. The test includes a legal move, an intentional removal of every hand item and a page stress test. It measures decoded fighter pages under the 436 cache limits. Browser memory, GPU allocations and the rest of the arena are outside these numbers.

| Detail | Opening fighter files in bytes | Decoded page limit | Bytes left with all ten idle pages and the largest other page |
|---|---:|---:|---:|
| Standard | 605,693 | 10 MiB | 2,958,568 |
| Enhanced | 939,125 | 20 MiB | 10,701,452 |
| Ultra | 977,308 | 36 MiB | 22,854,268 |

**Standard is the constraint for the next three.** If each new pair of idle pages took Thraex’s 1,011,680 bytes and the largest additional page stayed the same, the full set would exceed the Standard allowance by 76,472 bytes. That is a projection. Measure again after each fighter. Consider tighter idle crops or loading the changed-hand idle page on demand before raising device limits.

The local minified build passed syntax checks. The HTTP regressions `tfitDuel`, `tfitArt`, `tfitCast` and `tv101f` passed with no retries. The scratch copy adjusts two hard-coded cast counts. The gallery verified 200 pose, kit and direction combinations, all eight playback controls and mobile width in Chromium. A guarded frame can briefly replace a cold stride and the original figure can appear while changed-hand pages load. The proof covers the printed pair with their starting equipment. Physical iPhone, iPad and Mac Safari, eight fitted seats, the release suite and hosted builds remain untested here.

These checks ran in Linux Chromium 156 and Playwright WebKit 26.5. Both passed 20 equipment changes. Both zoom sweeps had zero extra page requests or misses at all three detail levels. During the stress test the page cache evicted previous pages while retaining the idle pairs. The developer guard and current defaults remain in place.
