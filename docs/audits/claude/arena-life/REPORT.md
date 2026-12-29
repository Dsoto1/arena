# C13: arena life, performance and QA

Claude, specialist session (performance and rendering), 29 December 2026. Measurements only, no game code changed, nothing deployed.
Old = `d3b91cc8` (page `65d468af`, on the beta when this was measured). New = `4441de04` (page `4f408897`). The repairs were checked on `812f4f64` and `f0b69e7b`.
Linux without a graphics card, Chromium 159 and WebKit 26.6, eight printed fighters. **No physical Apple device.** Mac figures are the lead session's runs on GitHub's Mac, WebKit 26.0. Probes on `wip/claude-arena-qa` (`1e15143e`): `tools/ci/arenaqa.js`, `arenafoot.js`, `arenacut.js`, `arenadeath.js`, and `c13/cost.js`, `c13/board.js` for the Mac. Raw output in `out/`.

## Findings, worst first
1. **One missing file froze the fighters: found and repaired.** On `4441de04`, when `foot437-01.json` was refused or never answered, 92 to 93 % of the drawings of a moving pose stayed in the resting pose for the whole match. On `f0b69e7b` a refused file is over after about 4 s; one that never answers after about 12 s, counted second by second. After that figures move uncut and their old base shows. A few frozen drawings later on (13 between second 16 and 40) also occur when the file arrives normally (15).
2. **Safari's engine paid for the silhouette clip: repaired.** On `4441de04` the clip cost 3.5 to 4 ms a paint for eight fighters in WebKit at 1x. `4745b6ec` cuts each cell once and keeps it: 9.1 ms with the cache, 13.6 without, old build 11.7. Mac, retina: 6.6 to 8.0 ms with it, 8.3 to 11.1 without, old build 8.3 to 10.4. Same picture but for edge pixels (979 to 3577 differ, at most 111 by more than 24 of 255). Combat no slower, never above 6.0 MiB.
3. **Slow line (150 ms, 5 Mbit/s), first move at once.** Until the art is in (7.2 to 8.0 s) the still figure hops from tile to tile: 5 paints during the move, 57 before, when stock figures walked. The first attack shows no motion. Accepted by the lead as a known limit.

4. **The page can close itself in Safari's engine. One cause repaired, not all of them known.** See the next section.

## Page deaths
Four-minute matches on Linux WebKit, computer turns, hands emptied and restored, zoom. A death while the page closes is not counted.

| | Died |
|---|---|
| `d3b91cc8`, beta before C13, Enhanced | 1 of 4 |
| `4745b6ec`, Enhanced, against `d3b91cc8` | 1 of 4 |
| `4745b6ec`, Enhanced, side by side with the repair | 4 of 12 |
| `879eccae`, the repair, Enhanced | 1 of 12 |
| both, Standard | 0 of 6 each |

- **Not new:** the old build dies too, and nothing shows the new one to be worse. The workers of 412 and 423 are in the live v1.17 as well; 428 is older than C13.
- **Cause on Linux:** a picture made on the page, handed to a worker and drawn there. On an empty page without the game that killed 6 of 6 runs within 31 s; sending pixels or using no worker 0 of 6. One death in the game stopped at the same address (`613a168`). In a match 428 handed over up to 414 frames, 412 up to 174.
- **Repair by the lead (`879eccae`):** workers get plain pixels. 4 of 12 against 1 of 12 points the right way but can still be chance. The remaining death was in another thread, the engine's compositor (`60a0f8a`), so there is at least one more cause.
- **Apple:** the empty page did not die on the Mac (about 30,000 pictures). The Mac lost the new build's page once in 38 openings, the old one 0 in 37, without a crash report. **That one is unexplained.**
- **Cost of the repair:** about 25 ms a read on this machine, 89 to 114 reads in 150 s; the time in frames over 50 ms did not rise (84.1 and 84.9 s, before 87.1). None in the first 20 s with eight printed fighters.
- 230, which makes its picture inside the worker, did not die (0 of 4). `taftermath461`, which lost its page once in the lead's run on `7afab32c`, passed 8 of 8 here.

## No loss
| | Old | New |
|---|---|---|
| Chromium, drawing, 8 tiles marked | 2.3 to 3.1 ms | 2.0 to 2.7 ms |
| Resting pose on the first step, 80 ms and 20 Mbit/s | 224 to 476 ms | 0 to 26 ms |
| The same, 150 ms and 5 Mbit/s, after 4 s of thinking | 1271 ms | 0 ms |
| All eight in their own art, 80 ms and 20 Mbit/s | 2.3 to 2.4 s | 2.1 to 2.2 s |
| Page process after about 240 s of a match, one run each | 1462 MiB | 1378 MiB |
| Recruiting, first portrait, Chromium | 348 to 374 ms | 214 to 223 ms |
| Recruiting, first portrait, WebKit | 664 to 682 ms | 438 to 506 ms |

- **Combat, frames a second, Chromium:** Enhanced against Enhanced +1.5 % (standard error 1.7), with the camera moving +3.5 % (3.4). Old Classic against new Standard, the step existing players take: +1.3 % (1.0) and +6.1 % (4.0). WebKit runs at 3 to 4 frames a second here, so its +2.6 % (7.9) proves little.
- **Zoom and pan:** 0 requests, 0 missing pages, in both engines and all qualities measured.
- **Marked tiles:** 0, 8 or 24 make no measurable difference. The new props switched off: no clear difference.
- **Mixed board** with Aulus and Cassius: the same picture, clip about 3.6 ms in WebKit.
- **Memory:** fighter pages at or under 20.0 MiB, all released in the menu.
- **Aim recorder** (`812f4f64` against `4441de04`, alternating): no measurable cost in Chromium.
- **Recruiting, all 21 portraits:** Chromium 1.0 to 1.1 s (old 1.2), WebKit 1.9 to 2.0 (old 1.9 to 2.1). In WebKit the time in frames over 50 ms rose on the first visit from about 1.0 to 1.7 s; the longest single frame became shorter (278 to 360 ms, old 385 to 457).

## Notes
- The setting Classic becomes Standard on a hosted page, so runs called classic on new builds drew Standard.
- In the cost output, ignore the row "no fighters drawn": the game falls back to other figures.
- Corrected: an earlier version of this report said no page of the new build had closed itself.
- By reading: portraits are now painted also when a player set face detail to low or off, at 128 and 96 pixels. Not measured.
- Not measured: a real iPhone, iPad or Mac, and the crew's new sheets on their own.
