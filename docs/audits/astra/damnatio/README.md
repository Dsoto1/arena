# Damnatio vs Trajan Falto

A12-cast-five · 28 December 2026 · Fifth printed pack · Astra · `wip/astra-cast-five` · `b9626be61f`

[Watch the exchange](duel.mp4) · [Slow-motion release](closeup.mp4) · [Release](release.jpg) · [Impact](impact.jpg) · [Two-tile counter](counter.jpg) · [Eight directions](facings.jpg)

[![The stone just clear of the sling on the five-tile throw](poster.jpg)](duel.mp4)

## What to watch

Damnatio braces on his back leg and raises the loaded pouch outside his helmet. His free arm guides the throw, then comes back to balance him. The retaining loop stays around his fingers. One cord opens, the stone continues forward and the empty leather swings down across his body. Look for daylight between the pouch and the stone just after release. Trajan should flinch when the stone reaches his chest.

The [original token](../../../../tools/art/ptokens81/damnatio_figure.webp) supplied the dark shoulder wrap and iron collar. I kept the digital starting kit's helmet and belt and gave the free hand a counterbalance pose. The hand-drawn art is unchanged.

The replay uses the Practice board with Ultra art. Each view pairs a sling shot with an independent two-tile spear counter. It cuts between positions. Both pieces use the game's targets and poses, with a scripted chest hit for repeatable contact. This isn't a recording of a continuous match. The final stone test below is a separate attack through the real rules.

| View | Range | Release | First impact frame | Spear contact |
|---|---:|---:|---:|---:|
| Profile | 5 tiles | 12 | 31 | 85 |
| 45° | 3 tiles | 12 | 27 | 85 |
| 135° | 2 tiles | 12 | 24 | 85 |

The nine-second close-up uses the same first 24 images of each throw at eight distinct samples per second. No interpolated poses. Frame numbers start at zero within each view. Captured at 30 samples per second and played at 24 fps for inspection. The six takes total 432 frames and 18 seconds. The viewer counts frames from one across the full film. [Capture checks](capture.json) verify one stone, a continuous launch, a fresh projection of the arc, no early recoil and the spear return in all three views.

## How to integrate

[Reproduce the review](../../../../tools/plans/cast-five/README.md) with the five staged packs. Take the art and display logic from the feature commits only. Keep the review footage, harness and gallery outside shipping assets.

- The [rig](../../../../tools/plans/cast-five/damnatio.js) bakes a hand loop. [Sling geometry](../../../../tools/plans/cast-five/sling.js) reads the current wrist from the same sockets used by held equipment. Draw the cords, leather and stone together on stock and changed equipment. A raw body page alone has no sling.
- [Board animation](../../../../tools/plans/cast-five/sling-board.js) uses one projectile with the board clock. Slow playback releases from key 52 at 400 ms. Flight takes 260 ms plus 70 ms per tile. The shadow, tail and glint use the projected arc. The point of contact is a visual chest landmark, independent of the rolled body location. The thrower's follow-through is independent of distance.
- [Local assembly](../../../../tools/plans/cast-five/sling_stage.py) patches 437, both projectile painters and the board flash. Suppress the duplicate line and spent marker only for that shot. The floating damage readout has a separate queue in 277. It respects the same arrival time. The rules still resolve on their existing schedule. No change to audio, balance, roll, save format, Classic default or the owner's drawings.
- Keep the stock paths for spectators, environmental targets and other fighters. The shooter must be a fitted Damnatio with a loaded sling in the right hand. Verify a first throw before all pages are decoded on hardware. The fallback uses the visible idle mount when the attack page has not arrived. The recorded takes use warm pages.

## Checks

Chromium 156 and Linux WebKit 26.5 each exercised 57 shots. The first 40 cover eight bearings and ranges one through five, eight use oblique targets, eight have the opposite hand carrying a shield and the last uses the game's attack action. Each engine also checked 120 in-range offsets, 112 obstructions, 48 out-of-range offsets, effects off, reduced motion, animation off and an unrelated crowd stone.

The canvas checks intercepted the leather ellipse, stone, trail and light before rasterization. Across 114 cradle samples per browser the largest measured gap was 0.000008 device pixels. The stone had separated 16.67 ms after release in every case. All 114 trail checks and 228 glints per engine matched the moving stone. With one shot left the attack consumed one action and one stone, left an empty sling in hand and produced no duplicate effect. The first board number appeared at 800 ms for that two-tile attack in both engines.

Each engine checked 20 equipment changes for weapon silhouettes and paint routing and 160 viewer combinations with both pieces, eight directions, video stops and frame stepping. Width checks included 320, 390 and 768 CSS pixels. The original and staged minified builds passed. Five targeted regressions passed (tfitDuel, tfitArt, tfitCast, tv101f, tv100h), along with the offline deployment mock. The film and roster checks preceded the last change to the separate board readout and the environmental-target fallback. The final build ran both sling matrices, including the live attack readout check.

[Browser and rig checks](checks.json) · [All eight seats](measurements.json) · [Mixed roster](mixed.json)

## Cost and handoff

Damnatio contributes 137 files, totaling 12,773,202 bytes. Stock art across three tiers accounts for 10,151,958 bytes. Alternate equipment bodies and sockets add 2,621,244 bytes. The opening measurements count distinct fighter files, including preloaded motion. They exclude the arena, other downloads, GPU memory and page-wide frame times.

| Tier | Damnatio manifest + idle | Eight fighters at opening | Increase over seven | Decoded idle pairs | Largest motion page | Bytes left after both |
|---|---:|---:|---:|---:|---:|---:|
| Standard | 63,864 | 920,859 | 186,108 | 7,946,788 | 2,471,232 | 67,740 |
| Enhanced | 91,502 | 1,419,619 | 292,338 | 11,024,028 | 3,231,904 | 6,715,588 |
| Ultra | 90,978 | 1,461,429 | 295,176 | 14,741,292 | 5,452,144 | 17,555,300 |

Eight printed fighters fit the existing 10, 20 and 36 MiB image budgets. The 292,338-byte increase at Enhanced includes 200,836 bytes of preloaded motion. Both zoom sweeps on all tiers completed without new fighter image requests or missed pages. During the first move Varinius used the fallback guard in 0–5 samples. Test that transition under real network and memory pressure.

The separate mixed Standard fixture replaces Tullia and Cato with Aulus and Cassius. Only unused idle variants could be retired, and all visible guards survived. A synthetic rotation across 45 lineups and 256 equipment states each peaked at 10,484,852 of 10,485,760 bytes. Leave cache sizes unchanged and repeat this check whenever page dimensions change.

The five new packs add 69,297,148 bytes. All eight printed packs together occupy 115,018,022 bytes. On integration `9a5a4bb3a2` this projects to 278,674,734 bytes of shipping assets, 58,473,774 over the 210 MiB guard. My recommendation is to version the fighter packs separately and load only the selected quality and equipment pages. Keep the drawings and resolution. The packaging change needs its own integration checks.

Owner visual review comes next. The lead owns combined integration, package sizing and release. Before shipping, check the first cold attack, last stone, missed shot, shield, changed kit, rapid zoom and equipment restore on physical iPhone, iPad and Mac Safari. Linux WebKit cannot establish device performance. This handoff did not deploy or change beta.
