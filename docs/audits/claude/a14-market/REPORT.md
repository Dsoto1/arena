# C11-market-perf · Recruiting with painted portraits, measured independently

Claude, specialist session (performance and rendering) · 28 December 2026 · complete, except for physical Apple devices

Script and names: branch [`wip/claude-a14perf`](https://github.com/Dsoto1/arena/tree/wip/claude-a14perf), `tools/ci/a14perf.js` and `tools/ci/a14/`. Raw output: [`out/`](out/). No game source, asset or page was changed, nothing integrated, nothing deployed.

| Page | Commit | First 16 digits of its SHA-256 |
|---|---|---|
| **before**: A14-world | `30d49c89` | `ebe7e614826ea1f1` |
| **new**: A14-market | `86d78ac1` | `e83384e8d75eff5e` |
| **integration before A14** (section 5 only) | `e1f48448` | `158074a7732658bc` |

Each page ran with its own assets. The integrated page differs from **new** only in one briefing line (`885656ec`) and in custom faces on saved records (`2f92a210`), so the figures apply to it.

## 1. In short

- **The gain is real.** On the first visit all visible portraits are there after 4.0 s instead of 5.4 s on the hosted Mac (mean of four loads, -26 %), and after 3.1 s instead of 4.9 s on Linux WebKit (PC size). At every size and in both engines the slowest load of the new page beat the fastest load of the old one, on the Mac too.
- **The selected recruit's card** is quicker at iPad size on the Mac (1.7 instead of 2.8 s, no overlap) and not shown to be at Mac size (1.9 instead of 2.3 s, loads overlap). Linux WebKit had 1.0 instead of 3.7 s; that figure should not be quoted for Apple computers.
- **Nothing is paid for it in looks:** every compared portrait is identical in look, size and RGBA, in both engines.
- **No loss** in memory, on changing the selection, on leaving while it paints, or in a match afterwards.
- **Two small remarks**, neither a blocker: section 4.
- **Where the evidence comes from:** the match also ran on a hosted Mac. So did every other part. Nothing comes from a physical Apple device or from Safari itself.

**Recommendation:** from the performance side A14-market can stay in the integration. On the hosted Mac no loss in a match is shown, with a wide margin of error. One observation stays open: the whole of A14, not the market step, was about 2 % slower in a match on Chromium.

## 2. How it was measured

Linux, 4 cores of an Intel Xeon at 2.60 GHz, no graphics card; WebKit 26.6 (Playwright build 2359) and Chromium 159. All sizes are **viewport sizes on that machine, not devices**. One browser at a time.
One fresh page load per figure, order old, new, new, old and so on. Same seed, same league; the recruits on the screen were the same in every load. A portrait counts from the moment the element itself reports its painting, the same way on both pages.

Control, old page against itself on WebKit, three loads each: all visible portraits 4864 / 4617 ms, card 3766 / 3607. So about 5 % on a first visit is chance; on a return it was 15 % (179 / 152 ms).
Astra's own test `tmarketpaint` passes on both pages in both engines.

## 3. First visit

Middle of all loads in ms, with the fastest and slowest load.

**All visible portraits**

| Engine and size | Loads | Before | New | Change |
|---|---:|---:|---:|---:|
| WebKit, PC 1440×980 | 5 + 5 | 4889 (4803 to 5160) | 3066 (3040 to 3232) | -37 % |
| WebKit, Mac size 1440×900 @2 | 3 + 3 | 6722 (5734 to 7359) | 3112 (3039 to 3186) | -54 % |
| WebKit, iPad size | 3 + 3 | 6299 (6033 to 6300) | 3493 (3381 to 3912) | -45 % |
| WebKit, iPhone size | 3 + 3 | 3547 (3546 to 3720) | 2265 (2182 to 2310) | -36 % |
| WebKit, PC size, Recruiting as the very first room | 3 + 3 | 8571 (8322 to 8795) | 5208 (4493 to 5761) | -39 % |
| Chromium, PC 1440×980 | 3 + 3 | 2355 (2352 to 2607) | 1648 (1601 to 2026) | -30 % |
| Chromium, iPad size | 3 + 3 | 2807 (2624 to 2841) | 1845 (1843 to 1926) | -34 % |
| Chromium, iPhone size | 3 + 3 | 1597 (1566 to 1617) | 1196 (1146 to 1198) | -25 % |

**Card of the selected recruit** (at iPhone size it is off the screen on the first visit, at iPad size in WebKit too)

| Engine and size | Loads | Before | New | Change |
|---|---:|---:|---:|---:|
| WebKit, PC 1440×980 | 5 + 5 | 3721 (3367 to 4079) | 999 (986 to 1173) | -73 % |
| WebKit, Mac size 1440×900 @2 | 3 + 3 | 4374 (3649 to 4438) | 1074 (1073 to 1286) | -75 % |
| WebKit, PC size, Recruiting as the very first room | 3 + 3 | 4867 (4819 to 5359) | 2548 (2300 to 2864) | -48 % |
| Chromium, PC 1440×980 | 3 + 3 | 749 (709 to 817) | 541 (499 to 590) | -28 % |
| Chromium, iPad size | 3 + 3 | 766 (728 to 776) | 497 (482 to 512) | -35 % |

**The redraw itself** (script that blocks the page)

| Engine and size | Loads | Before | New | Change |
|---|---:|---:|---:|---:|
| WebKit, PC 1440×980 | 5 + 5 | 431 (392 to 448) | 294 (290 to 349) | -32 % |
| WebKit, Mac size 1440×900 @2 | 3 + 3 | 444 (431 to 464) | 312 (307 to 349) | -30 % |
| WebKit, iPad size | 3 + 3 | 446 (428 to 475) | 344 (321 to 385) | -23 % |
| WebKit, iPhone size | 3 + 3 | 423 (414 to 448) | 295 (276 to 320) | -30 % |
| WebKit, PC size, Recruiting as the very first room | 3 + 3 | 639 (632 to 840) | 487 (453 to 587) | -24 % |
| Chromium, PC 1440×980 | 3 + 3 | 262 (256 to 281) | 163 (161 to 193) | -38 % |
| Chromium, iPad size | 3 + 3 | 282 (271 to 283) | 156 (154 to 157) | -45 % |
| Chromium, iPhone size | 3 + 3 | 261 (259 to 274) | 161 (157 to 180) | -38 % |

**The very first portrait**

| Engine and size | Loads | Before | New | Change |
|---|---:|---:|---:|---:|
| WebKit, PC 1440×980 | 5 + 5 | 901 (825 to 931) | 998 (985 to 1166) | +11 % |
| WebKit, Mac size 1440×900 @2 | 3 + 3 | 1053 (1046 to 1094) | 1071 (1065 to 1280) | +2 % |
| WebKit, iPad size | 3 + 3 | 1034 (959 to 1179) | 1190 (1144 to 1382) | +15 % |
| WebKit, iPhone size | 3 + 3 | 1004 (970 to 1015) | 1083 (1026 to 1104) | +8 % |
| WebKit, PC size, Recruiting as the very first room | 3 + 3 | 3001 (2916 to 3441) | 2548 (2300 to 2864) | -15 % |
| Chromium, PC 1440×980 | 3 + 3 | 551 (525 to 614) | 540 (498 to 588) | -2 % |
| Chromium, iPad size | 3 + 3 | 588 (564 to 588) | 496 (482 to 511) | -16 % |
| Chromium, iPhone size | 3 + 3 | 531 (524 to 544) | 538 (532 to 544) | +1 % |

On a **return** to the room all portraits come from the cache on both pages, after 130 to 250 ms. Differences there are within chance.

**Hosted Mac** (virtual Apple M1, macOS 26, WebKit 26.0, Mac size 1440×900 @2, four loads each; run [C47](https://github.com/Dsoto1/arena/actions/runs/52202614203)), mean, with fastest and slowest load:

| First visit | Before | New | |
|---|---:|---:|---|
| All visible portraits | 5366 (5022 to 5773) | 3987 (3613 to 4422) | -26 %, no overlap |
| Card of the selected recruit | 2310 (1753 to 3088) | 1894 (1674 to 2168) | overlap, not shown |
| The very first portrait | 1984 (1532 to 2488) | 1892 (1674 to 2164) | overlap, no difference shown |
| The redraw itself | 437 (338 to 563) | 328 (290 to 374) | overlap, leans quicker |

**Hosted Mac, tablet and phone size** (viewport only; macOS 15 (darwin 24.6.0), so not to be set against the table above; WebKit 26.0, four loads each; run [C48](https://github.com/Dsoto1/arena/actions/runs/52205953658)), mean:

| First visit | Before | New | |
|---|---:|---:|---|
| iPad size, all visible portraits | 6411 (5027 to 7030) | 4232 (3668 to 4727) | -34 %, no overlap |
| iPad size, card of the selected recruit | 2766 (2172 to 3111) | 1714 (1466 to 1883) | -38 %, no overlap |
| iPhone size, all visible portraits | 3414 (3021 to 3936) | 2347 (2070 to 2520) | -31 %, no overlap |

## 4. Pixels, behaviour, memory

- **Pixels:** three leagues of 24 recruits, the whole list scrolled, plus card and roster. Chromium at PC size, WebKit with two leagues at PC and one at iPhone size: 0 differences. The room's HTML is the same too, apart from the bytes of the fallback JPEGs, which WebKit does not encode the same way twice even on one page.
- **The same on the hosted Mac (C47):** 105 entries, 92 different portraits, 0 differ. Selection, scrolling, leaving and closing while it paints: right every time, two loads of the new page and one of the old (the second old one did not fit into the time).
- **Changing the selection**, eight times: right card every time; middle 314 / 326 ms on WebKit, 112 / 110 on Chromium (before / new): no difference.
- **Scrolling** to rows not painted yet, 5 new faces on WebKit: 1088 / 792 ms.
- **Leaving for the roster 0, 250 and 900 ms into the painting, and closing Manager while it paints:** no late portrait lands in the roster, its pixels stay the same, queue, cache and worker are released after 2.0 to 2.3 s, no error. Both engines, both pages.
- **Memory:** page process on Chromium after first visit, ten more visits, whole list and four times opened and closed: 678, 729, 699, 720 MiB before; 695 to 698, 721 to 725, 670, 709 to 712 new. WebKit: no growth on the new page either. Hosted Mac (C48), one pass each: menu 694 before, 760 new; highest value 1178 and 1170; at the end 1178 and 955. One pass shows no loss and proves no gain. Small copies at most 2.28 MiB, 0 after closing.

Remarks:

1. **One face for nobody.** The new page starts the selected recruit's portrait early, also when it is off the screen (phone size, a recruit further down the list selected before). Then one portrait is composed and not shown, once; it stays in the painter's own cache. Cost: one composition in the worker.
2. **The first face can come slightly later on WebKit** (table above: 2 to 15 % when coming from the roster), because the selected recruit now goes first. All the others come much sooner.

## 5. Back in a match

Two pages side by side, always one playing and the other held, stretches of 20 s in the same match with the same dice, until the match ends. Frames a second while computer players act, and a zoom in of eight wheel steps after each stretch. Chromium.

| Compared | New against old | Standard error |
|---|---:|---:|
| **Market step** (`30d49c89` to `86d78ac1`), after leaving Recruiting while it painted | -0.2 % | 1.1 |
| the same, pages opened in the other order | -0.1 % | 0.8 |
| **Whole of A14** (`e1f48448` to `86d78ac1`), Manager not opened | -2.5 % | 0.9 |
| the same, other order | -3.3 % | 1.6 |
| the same, first order again | -1.3 % | 1.9 |
| Control: `e1f48448` against itself | -0.3 % | 0.8 |
| Control: `86d78ac1` against itself | -0.1 % | 0.8 |

- **The market step costs nothing in a match**, and Recruiting leaves nothing running behind.
- **The whole of A14 probably costs about 2 % on Chromium on this machine** (38 frames a second, so under one frame). It is slower in all three comparisons while the controls stay within 0.3 %. The middle zoom step is the same (57 to 60 ms on both).
- **No cause found.** During turns there is not one painted portrait in the page and a panel redraw calls no portrait function. In the same held position a settled redraw takes at most about 1 ms more (19 ms), a log line and a drawing of the board the same. Script in 25 s of match: 1.57 s before, 1.68 new.
  So this stays an observation, not a finding to repair. The Mac figures below are too coarse to show or exclude 2 %.

**Apple's engine, hosted Mac** (virtual Apple M1, macOS 26 (darwin 25.6.0), WebKit 26.0, both pages in one job; run [C46](https://github.com/Dsoto1/arena/actions/runs/52199109459))

| Compared | New against old | Standard error | Middle fps, old / new | Middle zoom step, old / new |
|---|---:|---:|---:|---:|
| Whole of A14, Mac size | +0.6 % | 9.1 | 12.4 / 12.4 | 194 / 142 ms |
| Whole of A14, iPad size | +19.2 % | 9.9 | 18.4 / 21.2 | 112 / 68 ms |
| Market step after leaving Recruiting while it painted, Mac size | +2.4 % | 8.9 | 21.5 / 24.4 | 144 / 114 ms |

**No loss is shown, and none of these is a gain either:** nothing in A14 would make a match quicker, and the machine varies that much from stretch to stretch. A loss of up to about 17 % at Mac size could hide in this spread (two standard errors). The zoom steps are 48 to 56 a page and vary as much.
On Linux WebKit the board runs at 2 frames a second without a graphics card, so that says nothing about a match.

An early version used stretches of 3 s and showed -2 to -5 % everywhere, also for the market step. With short stretches the two matches drift apart: the same page against itself showed +6.8 % (stretches of 1 s). Those figures are discarded.

## 6. Still open

- The 2 % observation of section 5: no cause, and too small for the Mac runs to show or exclude.
- Physical iPhone, iPad and Mac with Safari: not tested by anyone.
