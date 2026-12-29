# C13: arena life, performance and QA

Claude, specialist session (performance and rendering), 29 December 2026. Measurements only, no game code changed, nothing deployed.
Old = `d3b91cc8` (page `65d468af`, on the beta when this was measured). New = `4441de04` (page `4f408897`). The repairs were checked on `812f4f64` and `f0b69e7b`.
Linux without a graphics card, Chromium 159 and WebKit 26.6, eight printed fighters. **No physical Apple device. The Mac run is still to come.** Probes on `wip/claude-arena-qa` (`7eb64e2f`): `tools/ci/arenaqa.js`, `arenafoot.js`, and `c13/cost.js`, `c13/board.js` for the Mac. Raw output in `out/`.

## Findings, worst first
1. **One missing file froze the fighters: found and repaired.** On `4441de04`, when `foot437-01.json` was refused or never answered, 92 to 93 % of the drawings of a moving pose stayed in the resting pose for the whole match. On `f0b69e7b` a refused file is over after about 4 s; one that never answers after about 12 s, counted second by second. After that figures move uncut and their old base shows. A few frozen drawings later on (13 between second 16 and 40) also occur when the file arrives normally (15).
2. **Safari's engine pays for the silhouette clip. Open, the Mac decides.** WebKit, 1440x900 at 1x, one full paint: 12 to 14 ms new, 9 to 10 old. On one page: 11.5 to 12.6 ms as it is, 8.0 to 9.0 with the clip off, 11.8 to 12.4 with the contact stamps off. So the clip costs about 3.5 to 4 ms for eight fighters, the stamps nothing measurable. At 2x and at iPad size no difference shows (14 to 16 ms either way), but another bottleneck of this machine hides it there. Zoom steps are not slower. Chromium: no cost. Proposal for later: bake the silhouettes into the transparency of the packed pages, which needs neither the clip nor the 681 KB file.
3. **Slow line (150 ms, 5 Mbit/s), first move at once.** Until the art is in (7.2 to 8.0 s) the still figure hops from tile to tile: 5 paints during the move, 57 before, when stock figures walked. The first attack shows no motion. Accepted by the lead as a known limit.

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
- By reading: portraits are now painted also when a player set face detail to low or off, at 128 and 96 pixels. Not measured.
- WebKit on Linux closed the page once, on the old build, with an engine trap. It did not come back in one more run of the old build or in any run of the new one.
- Not measured: a real iPhone, iPad or Mac, and the crew's new sheets on their own.
