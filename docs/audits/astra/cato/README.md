# Cato Quirinus and Thraex Murmillo

28 December 2026 · A12-cast-five · Veteranus · Third printed fighter of five

[Watch the exchange](duel.mp4) · [Full board at the cut](strike.jpg) · [Full board at the block](block.jpg) · [Eight directions](facings.jpg)

![Cato and Thraex in the Practice Arena](poster.jpg)

## What to watch

Thraex cuts with the sica. Cato absorbs the first hit, draws the rudis back and counters. Thraex raises the green shield. The reverse angle shows Cato’s free hand and recovery. The profile offers the clearest view of the wood meeting the shield. The last view crosses diagonal spaces, so the footwork and blade reach differ.

This is a staged exchange on the actual Practice board at Ultra. A disposable browser session places the printed fighters on adjacent tiles, invokes the normal animation and damage paths with one point at the chest and accepts the shield prompt. Each six-second section uses a new orientation. The recording samples at 30 Hz and plays at 24 fps for inspection. It does not measure live frame rate, AI decisions or balance.

## Art and motion

The reference was the [Veteranus token](../../../../tools/art/ptokens81/veteranus_figure.webp). Cato has a grey beard under a sun helmet, silver shoulder plates, a pale diagonal strap across the brown cuirass, a metal bracer and an ivory skirt. The board figure uses the in-house skeleton, board lighting and stone base. The original equipment art and token stay intact.

The right hand grips a wooden rudis with a rounded end, 733 mm from the fist. The bare left hand guards the chest. When Cato loses equipment, a separate pose raises the right fist. A retained rudis uses a wood-grained overlay with the same endpoint. That shape is scoped to Cato. Other users of the generic rudis retain the 570 mm overlay.

The attack has a long cut for an open target and a shorter cut when a shield stops the blow. The blocked pose uses an existing cell on the attack page. A shared selector reads the same pose for the image and the light, keeping the existing contact time and page count. Full blocks with starting gear use the shorter motion. Partial damage and changed equipment follow the ordinary cut. Changed hands still share one stride length across all directions.

![Guard and contact from eight directions](facings.jpg)

## Checks

The [rig audit](rig.json) covers 69 stock keys, 9 additional diagonal keys and the 69 changed-hand poses. The offline check uses the mounted shield at Thraex’s block frame and samples Cato’s blade against the curved face, rolled edge and boss. It measures the gap along the shield normal. At the held impact, the nearest sample is 1.0 mm from the rim for an edge neighbor and 2.2 mm from the face for a diagonal neighbor at model scale. The opposite hand stays at least 391 mm from the weapon centerline. This checks the held stock contact against this shield only. The individual figures are separate sprites, so draw order still determines which overlapping parts are visible.
[Recorded contacts and weapon checks](capture.json) · [Opening, movement, gear and page costs](measurements.json) · [Standard under mixed-roster pressure](mixed.json)

- Each camera angle includes 15 keys per attack, eight hit keys and 15 block keys. Across 432 frames, all 54 illuminated samples matched the projected tip of the rendered pose within 0.001 canvas pixels. This checks the attachment calculation. Pixel edges can still differ through resampling.
- Chromium 156 and Playwright WebKit 26.5 on Linux each passed 64 stock, 64 changed-hand and 16 shield-stop light checks, plus 20 equipment swaps. The gallery passed all 208 pose, gear and direction combinations on each engine, with playback, stepping and viewport checks down to 320 CSS pixels.
- The printed-only Familia fixture seated six fitted fighters and two native ones. Both engines passed Standard, Enhanced and Ultra, including empty hands, restoration and return to Classic. No additional fighter page requests or misses during either zoom sweep. The first move by Varinius had 5–7 guard fallbacks in Chromium and one in WebKit on each tier. The staged duel used warm pages and had no new misses during capture.
- These are functional and memory checks. Browser allocation outside the page cache, GPU cost, hardware Safari and sustained performance on iPhone or iPad remain unmeasured.

## Memory and packaging

Cato adds **14,514,206 bytes in 137 files**. Starting gear occupies 11,656,063 bytes across three detail levels. Changed equipment adds 2,858,143 bytes, including the hand transforms. The first two files for Cato are the manifest and his idle page. Other animations load on demand.

| Tier | Cato opening bytes | Eight printed seats, distinct fighter bytes at opening | Decoded pages pinned after gear changes | Largest moving page | Cache headroom after both |
|---|---:|---:|---:|---:|---:|
| Standard | 66,028 | 671,721 | 6,033,124 | 2,471,232 | 1,981,404 |
| Enhanced | 97,287 | 1,036,412 | 8,396,796 | 3,231,904 | 9,342,820 |
| Ultra | 98,694 | 1,076,002 | 11,262,596 | 5,452,144 | 21,033,996 |

Those counts exclude unrelated assets, headers and transport compression. If the last two fighters each have Cato’s idle footprint and the largest page stays the same, Standard would have only 27,076 bytes left after admitting that page. Repeat the test with Trajan’s spear before committing to the full set.

### Separate mixed-roster check

The initial targeted run passed three of four. `tfitCast` found that all six printed packs plus both study kits could exceed the 10 MiB Standard cache. Sixteen possible idle pages use 8,104,384 bytes. The largest stride needs another 2,506,992, which puts them 125,616 bytes over the cap.

The staged [cache change](../../../../tools/plans/cast-five/guard_cache.py) releases an unused kit variant only if the last ordinary eviction cannot make space. Every visible guard stays available. A caller without a live roster still gets the original strict error. The [cache test](../../../../tools/plans/cast-five/check-guards.cjs) passed 256 visible kit combinations, rejected unsafe inputs and closed all its stub bitmaps. No textures were reduced.

In the separate Standard pressure test, Aulus and Cassius replace the two native seats in an isolated browser. Every fighter changes hands. A sweep requests the walking, attack, block and recovery pages for both types of gear, with the largest page last. The eight visible guards all remain available. All eight original kits return. An inactive variant can use native art briefly when re-equipped while its original page loads.

| Engine | Sweep pages | Guards retained | Inactive guard released | Requests on restore | Peak bytes |
|---|---:|---:|---|---:|---:|
| Chromium | 65 | 15 | decimus-idle | 1 | 10,470,208 |
| WebKit | 65 | 15 | decimus-idle | 1 | 10,470,208 |

Both zoom sweeps had zero misses and zero new fighter requests. The targeted HTTP run of `tfitArt`, `tfitCast`, `tfitDuel` and `tv101f` passed after this fix. On the final rerun the first three passed directly. `tv101f` sampled one walking pose on its first attempt and passed on the automatic isolated retry. The checkout and staged game both built with minification. The deployment helper passed its offline mock. A full release run remains with the integration lead.

## Handoff

Use the [reproduction steps](../../../../tools/plans/cast-five/README.md). On `wip/astra-cast-five` after the prior tip correction `6e53c4beae`, the Cato commits are as follows.

- [adf9dfe4dd](https://github.com/Dsoto1/arena/commit/adf9dfe4dda970aea02af3c7b6561b8e88dcdc6e) · Cato, hand assets, attack selection, gallery and checks
- [3a7df9a900](https://github.com/Dsoto1/arena/commit/3a7df9a90063da724ff6960b8a88e187f118070e) · Opening shot with space for the backswing
- [2727468e78](https://github.com/Dsoto1/arena/commit/2727468e7893ac6362abe86eb1d02810e41330d6) · Mixed Standard cache pressure and tests

These are tools and review files. No shipping assets, built page, default setting, equipment art, rules, balance or saves changed. The three new packs together add **43,594,209 bytes**. The isolated base reaches 252,954,836 asset bytes. Against integration `027a453572`, the projection is 252,971,795 bytes, **32,770,835 over the 210 MiB guard**.

The owner allows beta updates as needed. The lead needs to choose packaging, integrate the preview changes deliberately and verify the combined release. Keep the preview-only Practice setup and test fixtures out of shipping code. No deployment from this branch. Recheck the cache on Apple devices and run both roster scenarios with each remaining actor. Trajan and Damnatio are next.
