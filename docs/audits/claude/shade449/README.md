# 449-shade — the straight shadow edge beside Flavius's banner: cause, fix, proof (2026-12-24, Claude, lead)

For Astra's review and the owner's look. Answers A12-shade (the owner's report of 2026-12-20, "a band, shadow or darker part?") along
Astra's direction in the queue ("A12 shade direction"). Branch `wip/claude-shade`, base `029d8a6a` (the frozen beta page plus documents).
**Not integrated, not deployed, not in the beta.**

**In short.** The edge is gone and the shade follows the stonework. Three art choices are left for Astra (pilaster break, feather
width, whether the seats above the gallery keep their darkening). One bake of the light layer costs half a millisecond to one
millisecond more. Checked on Chromium, on the Linux build of Safari's engine and on WebKit as Apple builds it (a GitHub Mac runner);
**no iPhone, iPad or Safari on a Mac has seen it.** The first version of this note gave a cost figure that was wrong (too low): the
correction, the real figures and what was done about them are under "Cost".

**Cause.** 409's depth pass "the far stands darker with distance" (`v108Static` item 5, v1.08) fills a rectangle that STARTS on one
screen row — the far stands' highest corner − 0.3 tile widths — at 22 %, fading to nothing at the board's middle. In v1.08 only sky lay
above that row. v1.11's surround (419) put the two galleries, the landing and Flavius's box there, so the start of the fill showed as a
straight edge across all of them (on the deployed Retina view about y=137 of 855; the row moves 13 px with the board's turn). Proof: with
that one strength set to 0 in a running page and the layers re-baked, the edge is gone; nothing else changes. The fill is baked into
192's light layer (drawn over the stands and their spectators, under the banner, the pole, the corner pillars and the pieces) and into
189's night grade. No art file is involved.

**Fix.** `src/board/449-shade.js`, one module, a wrapper of `v108Static`: 409 runs with that item silent, then the same colour and the same
fall-off are painted cut to the masonry. The surround's measures come from its own source (tools/art/amph111/scene.js), checked against
the baked picture at 3–4× by overlays (lip, cornice, wall foot, pilasters, gallery ends, landing). One guard in 409 itself: its item 5 is
skipped while its strength is 0, instead of being painted invisibly.

| Astra's direction | Built |
|---|---|
| Anchor shade to each gallery lip in arena coordinates | Beside the central opening everything below the lip (the front edge of the parapet coping, v 0.37 at height 2.03) is shaded: wall, walkway, the game's far stands. Above the old row the fill keeps that row's strength, so the wall is shaded right up to the lip |
| Break it at the projecting piers | Pilaster fronts get half the shade (`SHADE449K.pier` 0.5). See `pier.jpg`: fully clear reads as a pale patch at 2.4× because the art draws no line on a pilaster's far edge. The pilaster behind each hanging wall banner is left alone (a clear strip cut the banner in two) |
| Let the two angled runs end independently at the central opening | Each run ends on its own gallery's end (a vertical line on screen: the galleries are cut parallel to the diagonal) and at its corner tower |
| Keep the open landing brighter | Inside the opening only the game's far benches keep their shade. Landing, corner floor, box and banner are never darkened |
| Retain a small grounded shadow at the banner support and darker arch recesses | The banner's own ground shadow and the art's shadows are untouched (the banner is drawn after the light layer). Arch recesses inside the shaded wall stay the darkest thing on it |
| Keep lettering and portrait clear | Untouched: drawn after the light layer |
| Contact firm at the stone, feather only the projected edge on the floor, 0.08–0.12 tile widths | Firm at the lip, the gallery ends and the bench ends. The one edge that crosses a floor (the walkway meeting the landing below each gallery end) runs out into the landing over 0.10 TW in 6 slices (`feather`, `steps`) |
| No full-canvas blur or new per-frame filter | None. One clip (the one 409's own item has) and one gradient, at bake time only. What a bake costs: "Cost" below |
| Same geometry in live, cached and home-scale layers | By construction: it is part of the one function that paints the light layer for every scale (192, 294, 448) and the night grade |

**What else changes in the look (Astra, owner: please judge).**
- The seats above the gallery lips, the top galleries and the corner towers are no longer darkened. They were, but only below the old
  row: that was the same band, across the seating. `SHADE449K.rows = 1` puts the v1.08 darkening back on them, above the old row too
  (`rows.jpg`); then the lip is no edge and only the opening changes.
- The arcaded walls are shaded up to the lip (before: only below the old row). `map.jpg` shows both: green = brighter than the beta,
  red = darker.
- Benches, walkways and everything below the old row beside the opening: the same pixels as before (the test checks it; on
  Apple's WebKit build the same within one step of 255, because that engine dithers gradients: "Checked").

**Pictures** (Chromium; desktop 1440×900 @2 on the forced Safari path unless said):
- `home.jpg` — home zoom, old above new.
- `close.jpg` — 2.4× on the far corner in a crowded arena, old above new.
- `turns.jpg` — the three other turns of the board, old | new (the old row sits 13 px lower at turn 0).
- `phone.jpg` — 390×844 phone, old | new.
- `tiers-night.jpg` — a three-tier arena on Chromium's own path, by day and by night, old | new.
- `motion.jpg` — two frames caught while the zoom moves (448's home copies in use) and the frame at rest: the shade stays on the same stone.
- `map.jpg` — what changed, at 1.3×.
- `pier.jpg` — the pilaster break at 1, 0.5 (built), 0 and the old look, at 2.4×.
- `rows.jpg` — rows 0 (built), rows 1, old.

The pictures were made with the first build (`e39aad44`). The paint was rewritten twice since for cost (below) and the light layer was
compared with the first build's in one page, pixel by pixel: it differs only in the two one-pixel columns at the opening's edges
(by up to 14 of 255 in strength at Mac Retina size, 3 on the phone layer) and by 1–3 of 255 on a few scattered edge pixels. The first
build smoothed that edge twice (a clip and a fill on the same line), which left the edge pixel too light and a faint one-pixel light
line where the benches' shade crosses it (strengths 51, 34, 44 across the edge; now 51, 46, 44). Nothing a picture at these sizes
shows, so they were not re-shot.

**Cost.** The light layer is painted when it is baked, never per frame: 11 bakes while the game loads to the menu, 13 by the start of
a match, then one or two per zoom gesture on the Safari path (counted on Linux WebKit: every gesture of the probe baked it once or
twice). So the question is what ONE bake costs more with the fix.

*Correction.* The first version of this note said "about 0.1–1.5 ms a bake". That was the module's own timer, which measures how long
the canvas calls take to ISSUE. A canvas only records calls; the painting happens later and was not in the figure. Measured with the
painting included (`tools/ci/shadecost449.js`: one page, the layer read back before and after the pass, the module switched on and off
alternately, 12–24 passes a mode), the first build cost 4 to 11 ms a bake. The paint was rewritten twice:

| One light bake, fix on minus fix off. Chromium on this machine (drawn by the processor, no graphics chip) | first build `e39aad44` | `a09f8122` | now `668a41a6` |
|---|---|---|---|
| phone layer 582×476 | +4.1 ms | +1.1 ms | **+0.5 ms** |
| iPad size, layer 1179×882 | +10.9 ms | +1.3 ms | **+0.6 ms** |
| Mac Retina size, layer 1455×855 | +10.4 ms | +1.7 ms | **+1.1 ms** |

(Median of the pair-by-pair differences. The whole light pass takes 3 to 10 ms there, so the fix now adds roughly a tenth.)
What changed: the first build clipped to each shape and filled a large rectangle through a stack of clips, setting the off-sand clip
again for each of 15 fills (`a09f8122`: one off-sand clip, each shape filled as its own path); then the last clip-inside-a-clip went
(`668a41a6`: the shapes are cut to their side in numbers, so the paint has the one clip 409's own item has).

*Linux WebKit, GitHub's machine* (the Linux build of Safari's engine; no graphics chip). Three probes, and the answer is not the
one hoped for:

- **The light pass moves in steps there.** From one bake to the next it does not cost a little more or less: it costs one of a
  few fixed amounts, with the fix and without. At Mac Retina size about 14, 45 or 82 ms; at iPad size anything from 8 to 74 ms
  without the fix. `shadecost449x` prints every pass in order. What a step is has not been found. It is not the drawing: on an
  empty page on the same machine (`canvasunit`, run 51692522587) a gradient over the whole canvas costs 3 ms a megapixel, and a
  block of the kind 449 paints costs 3 ms at phone size and 6 to 8 ms at the large sizes.
- **With the fix the pass sits a step higher more often.** 409's own pass and the three paints in ONE page, taking turns, 12
  rounds a size (`shadecost449x`, run 51687650971; the probe ran twice, both medians given; the second iPad page did not start):

  | The light pass, painted, median ms. Linux WebKit | 409 alone | first paint | second paint | third paint (built) |
  |---|---|---|---|---|
  | phone layer 582×476 | 12 · 19 | 23 · 22 | 23 · 22 | 25 · 24 |
  | iPad size, layer 1179×882 | 47 | 56 | 57 | 71 |
  | Mac Retina size, layer 1455×857 | 38 · 45 | 50 · 76 | 84 · 49 | 73 · 82 |

  Against 409 alone in the same round the built paint is +12 to +13 ms at phone size, +10 at iPad size and +37 to +50 at Mac Retina
  size. The on/off probe before it (run 51680291996) read +11, then +20 to +22, then +4 to +6. Earlier runs of the first two paints on
  other machines of the same kind read +5 to +9 (first) and +1 to +15 (second).
- **The two rewrites did not help on this machine.** They made the paint ten times cheaper on Chromium; here the third paint is
  the slowest of the three: slower than the second in 21 of 24 rounds at phone size (by 2 ms), in 9 of 12 at iPad size (by 7 ms)
  and in 18 of 24 at Mac Retina size (by 7 and by 33 ms).

So on this machine the fix costs about +10 ms a bake at phone size and +10 to +50 ms at the large sizes: several times what
its drawing costs on the same machine on an empty page. The reason is not understood, and the unchanged pass has the same steps.

*409's own cost figure has the same fault as mine had.* Its header says "≈0.4–0.8 ms a re-paint" for the light pass, from its own
timer around the calls (`V108.st.dayMs`). Painted, the unchanged pass is 3 to 10 ms on Chromium here and roughly 10 to 130 ms on the
Linux WebKit machines, by size and by machine. In the game since v1.08, not a v1.18 change; passed to the performance work (C3) with the probes.

*macOS WebKit, GitHub's Mac runner* (WebKit as Apple builds it, with Apple's drawing code; a virtual Apple M1, 3 processors,
7 GB; macOS 26 in run 51693540928, macOS 15 in the later ones). The first measurement of this project on Apple's code, and it reads like Chromium, not like
the Linux machine:

- On an empty page (`canvasunit`), at iPad and Mac Retina size, a gradient over the whole canvas costs 0.13 to 0.25 ms (Linux
  WebKit machine: 3.0 to 3.6 ms), a gradient through a polygon clip 0.25 to 0.4 ms (4.5 to 5.3 ms) and a block of the kind 449
  paints about 1 ms (6.3 to 7.9 ms): 6 to 24 times faster, by operation. At phone size the gap is smaller (the block 0.9 ms
  against 2.6 to 3.0 ms). The likely reason (not verified on the runner): Apple's build draws canvases with the graphics chip, and the Linux machine has none.
- The light pass, painted, 409 alone and the three paints in one page (`shadecost449x`, the probe ran twice, both medians):

  | The light pass, painted, median ms. macOS WebKit | 409 alone | first paint | second paint | third paint (built) |
  |---|---|---|---|---|
  | phone layer 582×476 | 5 · 6 | 6 · 7 | 5 · 7 | **4 · 6** |
  | iPad size, layer 1179×882 | 4 · 7 | 5 · 6 | 5 · 7 | **4 · 6** |
  | Mac Retina size, layer 1455×857 | 7 · 12 | 7 · 13 | 8 · 9 | **7 · 13** |

  Against 409 alone in the same round the built paint is +0, +0 and +1 ms, then +0, −1 and +1 ms; the on/off probe (24 pairs a
  size) reads 0, +1 and +1 ms. WebKit's clock ticks in whole milliseconds, so "nothing to one millisecond" is all it can say.
  Round by round the built paint is 1 ms cheaper than the second in four of the six set-ups, level in one and 3 ms dearer in
  one (Mac Retina size, second probe: slower in 6 of 12 rounds, no clear direction). No steps: the pass stays between 4 and 13 ms.

**So the fix costs about half a millisecond to one millisecond a bake where the drawing is what costs (Chromium, Apple's WebKit
build), and the Linux WebKit figure is that machine's, not Safari's.** The third paint stays: it is exact at the opening's edges,
the cheapest on Chromium and not measurably different from the second on Apple's build. The second is kept as text (`tools/ci/shade449old/paint2.txt`) and `shadecost449x` ranks the three in
one page on any engine.

*A zoom gesture on the Mac runner* (`shadeprobe449`, run 51704189904: ten wheel steps in, a rest, twelve out; the fix on and
off, twice each, taking turns; at phone, desktop and Mac Retina size, with 447's wide-zoom pictures on and off). The median frame
is 17 to 18 ms in 17 of the 24 gestures, with the fix and without (the other seven 19 to 39 ms, six of them at Mac Retina size).
Every gesture has two or three long frames, with the fix and without (the longest 160 to 280 ms in 22 gestures). What they
are is not established; they are the board's, not this module's (known issues on the integration branch, for the performance work). The whole draw of a forced re-bake has medians of 17 to
26 ms with the fix and 17.5 to 22 ms without: 1 ms apart on average over the six set-ups.
The first gesture of a page is slower than the later ones, and in that run the first gesture was always one WITH the fix. So
the probe got a switch for which goes first (`shadeprobe449o`) and both orders ran on the Mac runner (run 51708743557, macOS 26:
18 pages, 72 gestures):

- Measured by a gesture's 95th-percentile frame (about its third-longest), the first gesture is the slowest of its four in
  18 of 18 pages, whichever goes first: 274 ms (median of six pages) when the fix goes first, 254 ms (twelve pages) when it
  does not. The page warming up, not the fix.
- The gestures after the first, with the fix (30) and without (24): median frame 17 ms and 17 ms; 95th-percentile frame 100 ms
  and 94 ms; longest frame 152 ms and 162 ms. By size, 95th-percentile frame with and without: phone 60 and 66 ms, desktop 102
  and 99 ms, Mac Retina 127 and 120 ms. No difference one can measure.

*Not measured:* an iPhone, an iPad, or Safari itself on his Mac. The Mac runner is a virtual machine with Apple's WebKit build,
not Safari on his devices, and a phone has another graphics chip and far less memory. His look at the built page stays the check
that counts.

**Checked.**
- New test `tshade449` (desktop and 390 px phone on the Safari path; every turn of the board; day and night): the old pass
  starts its shade on one row across the whole picture (896 of 896 px; 388 of 388 on the phone) — the new one has no straight start of
  shade anywhere (longest run 16–21 px: where diagonal edges cross a row); nothing is shaded on the board's axis (old: 21–34 rows of the
  landing); the walls are shaded up to the lip and nothing above it; the far benches keep exactly their pixels (within one step of 255 on
  Apple's WebKit build, below); past the feather the landing
  is clear; the kill-switch page bakes byte for byte what 409 alone bakes; with the surround off 449 stays out; the real canvas gets
  brighter on the landing below the old row (92.6 → 107.9) and does not change above it.
- **Chromium, GitHub's machines** (run 51680853258 on the final commit `668a41a6`; 51673331653 on `a09f8122` before it, the same
  result): 23 named tests pass, none fails, none needs a second try —
  tshade449 tv91r tv92p (draw cost, the light layer still cached) tv66 tv86 tv87l tv88p tv88h tv88m tv108l tv108c tv108x tv106l tv111am
  tv111c tzoom444 tzoom447 tcover448 tv117min tver51 treplay101 tnode101 trng92. (tv88p fails on this local machine on the untouched beta page too: the Manager's night
  tab is 7 px too wide with the machine's fallback font; it passes on GitHub. Not caused by this branch; in docs/known-issues.md on the
  integration branch.)
- **Linux WebKit, GitHub's machine** (the Linux build of Safari's engine; software drawing). Over the day: tshade449 passes in
  6 of 7 tries (the one failure: the Play Now menu's button did not appear within 30 s, in a batch where that machine lost or hung
  four other pages; the test never reached the board); tv108x 2 of 2; tzoom444 1 of 1; tzoom447 4 of 5 (the one failure, on the first build: the test's own pass with the
  wide-zoom pictures switched OFF read the camera before it was home again; not investigated; the shade does not touch the camera);
  tv91r 3 of 4 (the one failure was a lost page, next point).
- **Lost pages on that WebKit machine.** `tcover448` opens three pages one after another in one browser. On this WebKit build a
  page is sometimes lost while it loads or starts the practice match ("Target crashed", or the page closing). The first two runs with
  the fix lost it both times, which pointed at this module, so it was studied:
  - Controlled, one job, the same built page, the module switched by its kill switch, alternating: first build 2 lost of 12 with
    the fix, 1 of 12 without (runs 51657181892, 51661638965); third paint 2 of 6 with (one page lost, one hung at the menu), 1 of 6
    without (run 51680291996), then 1 of 6 with, 1 of 6 without (run 51687650971). Together **5 of 24 with the fix, 3 of 24 without.**
  - Every try of the day, controlled or not: with the fix 10 of 34 (first build 6 of 19, second paint 1 of 3, third paint 3 of 12),
    without 4 of 31. A one-sided exact test gives p = 0.09 for all tries and p = 0.35 for the alternating ones: not a difference
    one can claim, and not one that can be ruled out by counting.
  - **Memory, measured in the last batch** (`memwatch449`: the memory of the page's own process read from the machine four times
    a second while the test runs). One page of this game reaches **3.6 to 3.8 GB** in this WebKit build: 3.72 to 3.82 GB with the
    fix (mean 3.76), 3.68 to 3.83 GB without (mean 3.74), six tries each. The two pages lost in that batch, one each way, were lost
    at 3.72 and 3.68 GB, no higher than the pages that survived. The machine had 4 GB or more free every time and its own
    out-of-memory killer took nothing. Up to three page processes were alive at once (10 of the machine's 15 GB), because the
    process of a closed page often lingers.
  - Stress: 2,344 forced re-bakes of the light layer with the fix on and 2,147 with it off, at phone and Mac Retina size,
    lost no page (runs 51665575269, 51668915461, 51678559787).
  **Reading:** the fix does not change how much memory a page needs (it allocates no canvas and no picture, and the measurement
  shows none). Pages of this game are lost on this machine with and without it, at about 3.7 GB a page; why a page is lost is not
  established (the machine did not run out; the browser's own limit for one page is the likely cause, not a proven one). The
  counts lean against the fix without reaching significance. It says nothing about Safari on Apple hardware either way. **The
  3.7 GB a page is a finding of its own for the performance work**, whatever Safari does with the same page.
- **macOS WebKit, GitHub's Mac runner** (run 51693540928): the three cost probes ran to the end (figures under "Cost"). `tshade449`
  ran once: its checks 1 to 4 passed at desktop size, turn 0 (the old pass starts on one row, the new one nowhere; nothing shaded
  on the axis; the walls shaded up to the lip and nothing above it), then it stopped at check 5: one far bench inside the opening
  (pixel 531,158) did not keep EXACTLY its four bytes, which it does on Chromium and on Linux WebKit.
  **Cause: that engine dithers gradients.** `shadepix449` on the same machine (run 51696849356, twice, the same numbers): baking
  the same thing twice gives the same picture, pixel for pixel; but where 409's bake and 449's both shade, the strengths differ
  by exactly −1, 0 or +1 of 255: of the 1,574 bench pixels inside the opening 1,116 are identical, 233 one lower and 225 one
  higher, none further off; beside the opening 3,572 identical, 660 lower, 627 higher; the same thirds over the whole shaded
  area. As often up as down, everywhere, and only by one: that is what dithering looks like (fine noise laid over a gradient
  so that it shows no bands), laid differently when the same gradient is painted through another shape. On Chromium the same comparison
  gives 0 for every bench pixel. Nothing a picture can show (one step of 255 in a 15 % shade). The test now allows that one
  step on WebKit/macOS and stays byte-exact on the other engines (`5419bd4f`; Chromium run 51700008025 on that commit: tshade449,
  tcover448, tzoom447, tv91r, tv92p pass, none flaky). **With that allowance the Mac runner
  passes all of it** (run 51704189904, macOS 15): `tshade449` twice (every turn of the board, day and night, desktop and phone
  size, the kill-switch page), `tcover448`, its twin with the fix switched off, `tzoom447`, `tzoom444` and `tv91r`: 8 of 8, no
  page lost.
  *A consequence for the test tooling, beyond this fix:* any test that asserts "the cached picture equals the live one, pixel
  for pixel" can fail on Apple's WebKit build wherever a gradient is painted through two different shapes, for this reason and
  not because of a fault. Read a Mac-runner failure of such a test with that in mind.
- **Not checked:** Safari on an iPhone, iPad or Mac. The owner's look at the built page is the check that counts.

**Open art choices** (constants in `SHADE449K`, no rebuild of anything else needed): `pier` 0.5, `feather` 0.10, `rows` 0, `back` 0
(a soft rim behind the top bench inside the opening; not needed in any picture so far).

**Kill switch.** `localStorage flavius_shade449off=1` (before load) = 409's own pass, pixel for pixel. In a running page:
`SHADE449.set(false)` / `SHADE449.set(true)` for a direct A/B.

**Probes left on the branch** (tools/ci, each prints a report and asserts nothing; the WebKit job runs one with
`tests="../ci/<name>"`, and with `mac=yes` on a Mac runner):
`shadecost449` (what a bake costs, painted, fix on and off) · `shadecost449x` (409 alone and the three paints taking turns in one
page; the two older paints are kept as text in `tools/ci/shade449old/`) · `canvasunit` (what plain canvas drawing costs on a
machine, on an empty page: the yardstick for the two above) · `shadepix449` (449's bake against 409's, in pixel values) ·
`memwatch449` with `covermem449on` / `covermem449off` (the page processes' memory while tcover448 runs; Linux only) ·
`shadestress449`, `…r`, `…p`, `…ro` (hundreds of forced bakes; can a bake lose a page) · `cover449off` (tcover448 with the fix
switched off, for a same-page comparison) · `shadeprobe449` (frame times of a zoom gesture, fix on and off).

**The Mac runner** (`.github/workflows/webkit.yml`, input `mac=yes`, job `webkit-mac`): added on this branch to measure the fix on
WebKit as Apple builds it. It runs only when asked for, uses the committed page, and is free on this public repository. GitHub
does not always have such a machine free: about half of the tries on 2026-12-25 were never picked up, with the label
`macos-latest` and with `macos-15` alike (such a job ends after 15 minutes: start it again). The label is an input
(`mac_runner`). A second start on the same branch cancels one that is still waiting. With the input `at` (a commit, branch or
tag) the job checks out that tree instead, so another branch's probes and page can be measured without that branch carrying
the job (`7248098b`; first used for the specialist's board probes at its commit `2a7acdb4`, at its request in run 51713639116 and later ones; what they showed is in known issues on the integration branch and in the specialist's report).
It is an addition beyond the approved items: the owner decides whether it stays.
