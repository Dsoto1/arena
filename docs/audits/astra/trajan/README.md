# Trajan Falto and Cato Quirinus

28 December 2026 · A12-cast-five · Venatore · Fourth printed fighter of five

[Watch the exchange](duel.mp4) · [Two tiles](strike.jpg) · [One tile](short.jpg) · [Cato’s reply](counter.jpg) · [Eight directions](facings.jpg)

![Trajan extends the hasta on the Practice board](poster.jpg)

## What to look for

- **0:00 to 0:06** · From the side, watch the set of the rear elbow, the forward drive and how close the trailing ferrule comes to the hand. The longest thrust crosses two diagonal spaces. The second take shows Cato closing the exchange with his wooden rudis at one tile.
- **0:06 to 0:12** · The 45° camera shows two thrusts in succession. Trajan keeps his right elbow bent against a nearby opponent, with a longer section of shaft behind him. The guarding fist stays inside his shoulder line. Look for the narrow light on the point as the spear goes forward.
- **0:12 to 0:18** · The rear three-quarter camera makes it easier to see the point moving up the board and the hand coming back after impact. It also shows how the shaft overlaps Trajan’s body during Cato’s response.

These are six independent takes on the staged Ultra Practice board. Each cut resets the pieces for a legal attack. Cato can hit from the adjacent space only. The recording controls the impact beat and calls the game’s existing animation and chest damage paths. It plays 30 samples per second at 24 fps for inspection. The separate browser tests call the full attack logic for a two-tile thrust and a four-tile throw.

## Art and movement

The [printed Venatore token](../../../../tools/art/ptokens81/venatore_figure.webp) informed the purple crest, cheek plates, leather straps and silver trim. Trajan carries the hasta in his game-defined right hand. His empty hand protects the chest and draws in on extension. Zora still belongs to his existing ability.

The [sculpt](../../../../tools/plans/cast-five/trajan.js) supplies the finger binding, the right-hand mount and the elbow track for each of 69 keys. Eight rendered facings share the same attack page per direction, with key 52 for full extension and 53 for the short jab. The [spear](../../../../tools/plans/cast-five/hasta.js) uses the hand as a pivot. The shaft, socket, leaf point and rear ferrule span a constant 2.92 model metres. The grip slides to suit the range. The [board code](../../../../tools/plans/cast-five/hasta-board.js) aims using the actual displacement, including the eight off-axis destinations between straight and diagonal.

A single projection draws both the point and its light. The generic thrust streak and the matching red line are suppressed on this path. The end of the thrust is an upper-body visual marker at 1.17 m with a 14 cm inset toward Trajan. It does not select a hit location or change the result. Pieces still overlap in board draw order. Cato’s forearm can hide the tip on contact. His existing hit flash is separate. The frame just before contact shows the attachment most clearly. The short jab is steep from behind at 135°.

The right-hand spear uses the same renderer if the off hand changes. A borrowed spear or a left-hand spear uses the regular equipment art. Empty hands, Classic, throws and other fighters retain their own rendering paths. Stock Trajan uses six precomputed grip values per pose so the starting kit needs no new grip request.

## Verification

[Capture geometry](capture.json) · [Browser and equipment checks](checks.json) · [Seven fitted seats](measurements.json) · [Mixed-roster cache](mixed.json)

- The capture has 432 frames, four thrusts and two counters. All 15 attack indices appeared in each take, with no new page misses during the six warm captures. All 32 lit spear frames put the grip between the endpoints. The measured contacts and 18 lit wooden sword frames matched the expected projection to within 0.001 canvas pixels.
- Chromium 156 and Linux Playwright WebKit 26.5 each tested all 24 offsets with the printed kit and again with a shield. Each engine intercepted the actual painted vertices and flash centres in 144 lit frames. The largest measured difference was 0.000027 canvas pixels, before rasterization. Each also checked 96 unlit samples, 32 obstructed paths, eight out-of-range cases, effects off, reduced motion, the real thrust and throw, and 20 hand changes.
- The final viewer passed 136 combinations per engine, including token comparisons, endpoint visibility, shared scale, contact seeking, frame stepping and widths down to 320 CSS pixels.
- The first real-attack assertion after a shield swap sampled a cold stock page in Chromium. It saw the fallback guard with no detached light. The test now waits for the requested page before advancing its simulated clock. The game remains nonblocking. Under slow loading, a strike can begin on a fallback pose. An initial WebKit test run reached the real thrust before its outer time limit expired while launching the throw scenario. The repeat completed without the outer limit.
- Both the original and staged builds passed minified syntax checks. All four selected HTTP regressions passed on the staged game, covering Practice and saves, gear and NPCs, the fitted cast and legacy attack rows. Tests used one regression worker alongside the concurrent capture and browser runs. The deployment helper passed its offline mock. No full release suite was run.
- These checks use Linux browsers. Page-cache numbers exclude the rest of the board, GPU, browser and decoder overhead. No physical Mac, iPhone or iPad Safari measurement is implied.

## Cost and release

Trajan adds **12,929,737 bytes in 137 files**. Starting gear occupies 10,281,308 bytes for all three levels. The changed-hand set adds 2,648,429 bytes, including its transforms. The first two files are the selected manifest and the resting page. This excludes shared page code, unrelated images, headers and transport compression.

| Tier | Trajan opening bytes | Eight-seat opening, fighter bytes | Decoded idle pairs | Largest motion page | Room for another idle pair |
|---|---:|---:|---:|---:|---:|
| Standard | 63,030 | 734,751 | 7,006,020 | 2,471,232 | 1,008,508 |
| Enhanced | 90,869 | 1,127,281 | 9,731,516 | 3,231,904 | 8,008,100 |
| Ultra | 90,251 | 1,166,253 | 13,031,588 | 5,452,144 | 19,265,004 |

The printed roster had seven fitted seats and one native seat. Across both engines and three tiers, both zoom sweeps completed without a new fighter image request or missed page. The first movement by Varinius recorded 1 to 5 fallbacks while stride pages came in. A second idle pair the size of Trajan’s would leave only 35,612 bytes at Standard if the largest motion page stays the same. Recheck with the actual last fighter.

A separate Standard run put Aulus in the eighth seat. Both engines swept 65 motion pages. At a peak of 10,446,024 bytes, each released only the inactive Decimus guard and restored it with one request. Neither zoom sweep needed another fighter page. All 2,304 combinations across nine possible eight-seat rosters passed the synthetic guard test. Its peak was 10,481,432 of 10,485,760 bytes. None of the tier limits changed.

The four staged cast packs total **56,523,946 bytes**. Applied together to integration at `9a5a4bb3a2`, the projected asset tree is 265,901,532 bytes, **45,700,572 over the 210 MiB packaging guard**. These figures describe the release tree, separate from what one player downloads or holds in memory. Keep the present detail levels. Resolve distribution with the integration lead before publishing all four.

## Handoff

[Feature cb51e9abaf](https://github.com/Dsoto1/arena/commit/cb51e9abafcb74d1cecbd0f9d002b3e176838800) on `wip/astra-cast-five` follows the Cato guard change `2727468e78`. [Reproduction steps](../../../../tools/plans/cast-five/README.md). Keep the Practice controls, captures and fixture-only validation changes out of shipping code. Retain both passes of the spear painter wherever a stock Trajan sprite is shown. Check the first cold attack and the mixed roster on physical Safari. Repeat the cache calculation with Damnatio.

The owner permits beta updates when needed. This is an isolated visual handoff. The shipping page, assets, printed token, hand-drawn equipment, rules, balance, save code and deployments remain unchanged.
