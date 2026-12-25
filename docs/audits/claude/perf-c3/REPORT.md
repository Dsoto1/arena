# C3-perf: the board on the v1.18 page. What is slow, why, and what helps

Claude, specialist session for performance and rendering, 24 and 25 December 2026. For the owner, Claude (lead) and Astra. Branch `wip/opus-fighter-perf`. The page measured is the one the
beta was built from (`42f06fd`). The game, the beta and the live site are unchanged: every experiment is a separate script, loaded after the
game by the test tools.

**No v1.18 number here comes from a device of the owner's.** Section 2.1 compares this machine with one of GitHub's Macs and with the recordings the owner made on his
own Mac in October. His check of v1.18 is in [DEVICE-CHECK.md](DEVICE-CHECK.md).

## 1. In short

1. **Zooming stutters because some steps paint the whole scene again**: on the Safari path 15 of 100 steps on a phone or iPad and up to 58 of 100
   on a 1440 Mac, on Chrome's own path every step. The game keeps pictures of the board for zooming in Safari, but in 31 to 35 of 100 views
   they do not fill the screen.
2. **That can be removed.** With my experiments no step paints the scene any more. Worst zoom-out frame in WebKit: iPad size 189 → 37 ms, Mac
   size 216 → 47, and in Classic 295 → 55 and 785 → 57. **On GitHub's Macs, with WebKit as Apple builds it: Mac size 345 → 38 ms, iPad size 297 → 26, phone size
   285 → 26, in Classic 531 → 25, 537 → 34 and 281 → 35, and a steady 60 frames a second** (section 6.1).
3. **The first zoom of a turn was the worst case, and my first tables missed it.** After a move the view still has to glide to the fighter while it zooms in, and the game uses no stored picture during a glide. So
   every step of that zoom paints the whole scene (3.5). A pinch on a phone or iPad always begins that way too. My experiments cover it now: on GitHub's Mac no step instead of all 30, worst frame 21 to 23 ms instead of 113 to 181, and the longest
   frame while the picture comes to rest 48 to 136 ms instead of 443 to 593. A small fix of its own, E14, removes four of five of these steps and needs none of the others.
   **It is the same before you walk, while you aim, and in every turn of the others:** there no zoom step has a stored picture at all (3.6). E3 and E14 now cover your whole turn, and a new experiment, E15, the others' turns.
4. **The stall at the start of a zoom-out** is the game painting the whole home view inside the first step, and at iPad size WebKit unpacking the Amphitheatre's
   picture files again. The experiments paint it earlier, while nothing happens, and keep it.
5. **The ≈395 ms frame on Retina** is two full paints in one step. A slow step makes the game believe that a new gesture has begun, and it
   paints the home view a second time on top.
6. **In Classic, beasts make it worse on a Mac.** Their large picture files are unpacked inside a zoom step. With all eleven kinds in the arena WebKit stopped for
   0.7 to 1.4 s here and up to 0.85 s on GitHub's Mac (up to nine files in one step, 0.7 s together), with Enhanced figures for 0.4 at most. Experiment E8 removes it: worst frame of a pinch
   1242 → 176 ms, with all experiments 50.
7. **Half solved: the camera gliding to the next fighter while zoomed in.** On GitHub's Mac 19 to 35 ms a frame, with one to three frames of 70 to 270 in each glide (here 50 to 90 and 130 to 550).
   The game gives up its stored pictures for this movement too early, and paints the ground again on the way. E1 removes the longest frame. E10 halves the number of frames over 50 ms (100 → 48 of 622 on
   that Mac). The one or two frames of 190 to 260 ms in which the ground is painted, far zoomed in, stay. This is the largest open item on the board.
8. **New, and it concerns the beta: the redesigned panels of v1.18 cost Apple's engine more than the old ones.** While computer players act, the panels round the board are brought up to date three times a second. On GitHub's
   Macs one such update takes 102 to 153 ms at Mac size and 50 to 100 at iPad size. With the old panels it is 35 to 66 and 17 to 50. On a phone there is no difference. About half of the frame rate of an eight-fighter
   match goes into these updates, in v1.17 too (3.3). Three experiments with the same look bring such an update down to 33 to 133 and 16 to 51 ms, about what the old panels cost (4.6). In a match the menu can start that gave
   28 → 31 frames a second at both sizes, a small gain. These Macs have a virtual graphics chip, so your own may lose much less. Whether you can feel it takes two minutes to find out (DEVICE-CHECK, part D).
9. **Memory**: the board's pictures take 127 MiB at rest at iPad size and 236 MiB while zooming, and stay in memory at the menu after a match. An
   experiment gives them back (146 → 13 MiB).
10. **The number of fighters hardly matters for zooming.** Two, four or eight, each with all eleven NPC kinds, give the same times. The stands and
   walls are the work, not the figures.

## 2. How this was measured, and what it cannot say

| | |
|---|---|
| Page | `flavius-arena.html` of `42f06fd`, sha256 `62178f28ed408806…`, byte for byte the beta's page |
| Machine | 4 cores (Xeon 2.1 GHz), 16 GB, **no graphics chip**. One browser at a time |
| Browsers | Chromium 159 on its own path · Chromium with the game's Safari path switched on (`flavius_v107safariforce=1`) · WebKit 26.6 for Linux. GitHub's runner: WebKit 26.0 |
| Screens | phone 390×844 @3 · iPad 820×1180 @2, both upright · Mac 1440×900 @2 · Mac 2560×1440 @2. The phone on its side, 844×390 @3, is measured separately (3.6) |
| Scene | practice duel, Amphitheatre, the owner's turn; 2, 4 or 8 fighters and all 11 NPC kinds; Enhanced and Classic |
| Gestures | wheel 1× → 2.4× in 10 notches, back out, 12 fast reversals, a pinch out |
| Runs | 3 for every figure. "17 / 109 / 131" means median / 95th percentile / worst, in ms |

- **What holds everywhere:** how many steps paint the scene, how much is painted, how much memory the pictures need, what is drawn at rest.
- **What holds only here:** milliseconds. Compare them within a table, not with a device.
- **WebKit on Linux is Safari's engine without Apple's graphics.** It draws with another library (Skia, Apple's versions use Core Graphics). It finds what
  Safari's logic does. It cannot promise Safari's speed. Just
  showing a changed canvas costs it about 35 ms at iPad size and 75 to 100 ms at 2560 on this machine (`floor.cjs`). No change to the game can go below that.
- **For whoever compares pictures at rest on Chromium's own path:** the same view can have two versions there, in the beta too, and only the pace of the wheel's notches decides between them. In the case I looked
  at (a normal PC screen, 2.14×) they differed by at most 9 of 255, in 45 % of the picture. Once the stone and sand layers are painted anew both are the same, so do that before you compare (`tsharp452` does).
- In Chromium and WebKit the clock in the page sees only the drawing commands. The pixels are painted later. The per-layer tables
  therefore read one pixel after each layer, which forces the painting to finish there.

### 2.1 How far WebKit's times here are from Apple's

Two checks on 25 December. They replace my first guess, "probably several times too high".

**A whole zoom on one of GitHub's Macs.** The lead measured 96 zooms there: ten notches in, twelve out, in WebKit as Apple builds it, on a virtual M1
(runs [51704189904](https://github.com/Dsoto1/arena/actions/runs/51704189904) and [51708743557](https://github.com/Dsoto1/arena/actions/runs/51708743557),
branch `wip/claude-shade`). I ran the same probe on the same page here, 48 zooms. The duel, two fighters, no NPCs. The first zoom of a page is much slower on both machines
and is left out. Medians of the others, with 447 on, as shipped:

| GitHub's Mac / here, ms | phone | desktop 1366×880 @1 | Mac 1440 |
|---|---:|---:|---:|
| Longest frame of a zoom | 164 / 294 | 184 / 327 | 186 / 206 |
| 95 of 100 frames are shorter than | 38 / 76 | 105 / 94 | 132 / 170 |
| From the first notch out until the arena is in full view | 282 / 404 | 507 / 622 | 680 / 996 |

**The long frames are real in Apple's engine too**, two or three in every zoom. This machine takes about as long as the virtual Mac at best, twice as long at worst.

**The owner's own Mac, in October.** He recorded it seven times (Safari 26.6, Apple's graphics chip, a window of 1920×990, versions 1.07 to 1.10, matches and no zooming; the files are in
[v107/perf](../../../../tools/plans/v107/perf) and [v110/perf](../../../../tools/plans/v110/perf)). I replayed the same versions here with the same recorder, window, board
size and lighting, three runs each (`replay-mac.cjs`). The matches are alike, not identical. What one painted board costs, everything in its frame included:

| His recording | Board | his Mac | here | here takes |
|---|---|---:|---:|---:|
| v1.07, paused, the board painted in every frame | 2060×1418 | 120 ms | 130 ms | 1.1 times as long |
| v1.07, match | 2060×1418 | 128 | 207 | 1.6 |
| v1.07, match, lowest density | 1030×709 | 28 | 179 | 6.4 |
| v1.08b, match | 1545×1064 | 33 | 132 | 4.0 |
| v1.08b, match, zoomed to 1.4× | 1545×1064 | 42 | 381 | 9.2 |
| **v1.10, match** | 1545×1064 | 64 | 205 | **3.2** |
| **v1.10, match, lighting off** | 1545×1064 | 65 | 219 | **3.4** |

The two v1.10 rows are the nearest to today's game (same density, same Safari path). A match also holds the panels around the board, which weigh more here than there (4.6).

**With all eleven NPC kinds** GitHub's Mac needs up to 345 ms for one frame of a zoom at Mac size, in Classic up to 851 (6.1). The owner's Mac has a real graphics chip and more processor
cores, so it should be quicker. How much, the device check will show. For iPhone and iPad there is no recording at all.

**Single drawing commands are a poor guide.** At the large board sizes plain gradients and shapes are 6 to 24 times as fast on GitHub's Mac as on GitHub's Linux machine, depending on the
command (the lead's probe, run [51693540928](https://github.com/Dsoto1/arena/actions/runs/51693540928)). A whole zoom is not.

## 3. The board as it ships

### 3.1 Zooming (Enhanced, 2 fighters + 11 NPCs)

In brackets: frames over 50 ms. The other fighter counts and Classic are in [MATRIX.md](MATRIX.md).

| | zoom in | zoom out | fast reversals | pinch out | worst frame while the sharp picture comes back | steps that paint the whole scene |
|---|---|---|---|---|---:|---:|
| Chromium, own path · phone | 30 / 36 / 39 | 32 / 50 / 51 (6 %) | 31 / 52 / 56 (5 %) | 33 / 58 / 71 (12 %) | 293 | 123 of 123 |
| iPad | 85 / 107 / 109 (91 %) | 93 / 102 / 106 (82 %) | 88 / 123 / 126 (92 %) | 92 / 103 / 107 (91 %) | 207 | 123 of 123 |
| Mac 1440 | 104 / 128 / 208 (91 %) | 109 / 129 / 131 (82 %) | 106 / 134 / 178 (92 %) | 115 / 159 / 170 (91 %) | 263 | 123 of 123 |
| Mac 2560 | 193 / 301 / 314 (100 %) | 163 / 258 / 305 (82 %) | 179 / 270 / 275 (92 %) | 198 / 290 / 316 (91 %) | 527 | 123 of 123 |
| Chromium, Safari path · phone | 16 / 19 / 19 | 16 / 109 / 130 (9 %) | 17 / 67 / 85 (8 %) | 17 / 104 / 115 (9 %) | 301 | 18 of 123 |
| iPad | 17 / 20 / 20 | 16 / 135 / 142 (12 %) | 16 / 142 / 146 (15 %) | 17 / 145 / 148 (9 %) | 341 | 18 of 123 |
| Mac 1440 | 17 / 106 / 149 (33 %) | 20 / 116 / 133 (42 %) | 69 / 224 / 226 (77 %) | 23 / 128 / 145 (45 %) | 272 | 71 of 123 |
| Mac 2560 | 17 / 145 / 154 (9 %) | 23 / 191 / 196 (18 %) | 24 / 194 / 197 (21 %) | 24 / 188 / 190 (18 %) | 398 | 23 of 123 |
| WebKit 26.6 · phone | 18 / 26 / 28 | 23 / 152 / 162 (24 %) | 23 / 90 / 171 (21 %) | 24 / 154 / 174 (21 %) | 825 | 18 of 123 |
| iPad | 35 / 48 / 49 | 39 / 252 / 378 (30 %) | 45 / 287 / 423 (38 %) | 45 / 281 / 286 (36 %) | 598 | 18 of 123 |
| Mac 1440 | 31 / 182 / 274 (30 %) | 55 / 147 / 173 (55 %) | 116 / 207 / 219 (82 %) | 60 / 182 / 194 (55 %) | 339 | 69 of 123 |
| Mac 2560 | 74 / 84 / 87 (88 %) | 84 / 240 / 342 (97 %) | 83 / 262 / 267 (92 %) | 80 / 250 / 253 (91 %) | 418 | 18 of 123 |

**Chrome, Edge and Firefox paint the scene in every single step.** The stored pictures of 445 and 447 exist only on the Safari path
(`P107S.webkit`). Elsewhere each step puts the scene together from its layers, which are kept as bitmaps for a graphics chip. This machine has
none, so a normal PC will be faster than the figures above. How much, only a PC can tell. The experiments cover this path too (section 6.1).

**Every zoom in this table starts at rest, in your own turn, while you may walk: nothing has happened since the last one.** That is the kind case. The first zoom after a move is in 3.5. Zooming before you walk, while you
aim and while the others act is in 3.6, and the live game for comparison in 3.7.

### 3.2 The camera on its way to the next fighter

The game has no panning by hand. When it is zoomed in, the camera glides to whoever acts, about 26 frames each time. Measured with 2 fighters + 11 NPCs: the turn goes back
and forth between two fighters 3.5 tiles apart across the screen. As shipped → with E10 (section 6). Six glides a run, two runs in WebKit, one in Chromium. The median is the mean of the
runs, 95th and worst are the highest. In brackets: frames over 50 ms.

| | 1.4×, the zoom button | 1.6× | 2.4× |
|---|---|---|---|
| WebKit 26.6 · phone | 49 / 81 / 167 → 44 / 74 / 142 (42 → 23 %) | 50 / 97 / 123 → 43 / 103 / 111 (43 → 22 %) | 56 / 122 / 173 → 44 / 117 / 126 (61 → 32 %) |
| iPad | 69 / 116 / 521 → 66 / 111 / 551 (97 → 86 %) | 76 / 167 / 217 → 72 / 200 / 260 (99 → 95 %) | 86 / 202 / 231 → 84 / 224 / 241 (all) |
| Mac 1440 | 73 / 112 / 181 → 64 / 110 / 202 (97 → 94 %) | 80 / 167 / 238 → 69 / 154 / 228 (99 → 96 %) | 90 / 211 / 263 → 87 / 214 / 261 (all) |
| Chromium, Safari path · phone | 17 / 32 / 42 → 17 / 33 / 83 | 17 / 58 / 75 → 17 / 59 / 95 (4 → 5 %) | 17 / 58 / 97 → 18 / 79 / 96 (5 → 7 %) |
| iPad | 26 / 53 / 397 → 20 / 56 / 398 (4 → 3 %) | 28 / 76 / 151 → 22 / 102 / 147 (11 → 9 %) | 34 / 167 / 225 → 34 / 263 / 278 (14 → 24 %) |
| Mac 1440 | 29 / 51 / 100 → 19 / 59 / 93 (5 → 5 %) | 40 / 137 / 263 → 22 / 88 / 248 (24 → 15 %) | 38 / 164 / 201 → 26 / 155 / 215 (22 → 10 %) |

This table replaces the one of 24 December, which came from a faulty probe (4.5).

**The same glide on one of GitHub's Macs, Apple's own WebKit** ([run 51718884488](https://github.com/Dsoto1/arena/actions/runs/51718884488)), 3 glides each way, so 77 or 78 frames a figure. Shipped → E10:

| | to the next fighter | and back, move tiles lit |
|---|---:|---:|
| iPad 1.46× | 19 / 56 / 198 → 20 / 55 / 281 (6 → 5 %) | 28 / 51 / 70 → 24 / 54 / 60 (6 → 5 %) |
| iPad 2.4× | 26 / 160 / 239 → 19 / 150 / 195 (17 → 10 %) | 35 / 194 / 269 → 24 / 186 / 203 (23 → 13 %) |
| Mac 1440 1.46× | 27 / 73 / 139 → 17 / 42 / 73 (10 → 4 %) | 30 / 85 / 128 → 24 / 59 / 71 (17 → 6 %) |
| Mac 1440 2.4× | 27 / 154 / 253 → 20 / 101 / 194 (23 → 8 %) | 32 / 78 / 223 → 26 / 83 / 263 (26 → 10 %) |

Frames over 50 ms, all eight cells together: **100 of 622 as shipped, 48 of 622 with E10.** What stays above 100 ms is the stone, painted again once or twice above 1.5× (4.5, cause 2).

### 3.3 A whole match: eight computer-played fighters, normal speed

While a computer player acts, the panels round the board (the player board, the command bar, the list of gladiators, the status line) are brought up to date about three times a second, most often inside that turn and once when it
passes to the next fighter. Democritus at Pompeii, seed 4242, full arena view. (The tool fills eight seats there, the menu allows four. The same with a match the menu can start stands below. The stands were empty in all of them; what spectators cost: 3.6.)

**On GitHub's Macs, with Apple's own WebKit.** All variants took turns inside one match, after a warm-up, in rounds of four seconds. Three runs on two versions of macOS
([51735013341](https://github.com/Dsoto1/arena/actions/runs/51735013341), [51737430015](https://github.com/Dsoto1/arena/actions/runs/51737430015),
[51739465882](https://github.com/Dsoto1/arena/actions/runs/51739465882)): twelve rounds a figure, eight for the old panels and for the phone. Frames a second, median, lowest and highest in brackets:

| | Mac 1440 size | iPad size, upright | phone size |
|---|---:|---:|---:|
| **v1.18 as shipped** | **19** (12 to 37) | **23** (14 to 37) | 36 (23 to 48) |
| half as many updates | 26 (10 to 38) | 30 (17 to 41) | |
| no update at all for these seconds | 51 (28 to 54) | 38 (23 to 57) | 52 (34 to 57) |
| v1.18 with the old panels | 30 (12 to 38) | 28 (19 to 33) | |
| the old panels, no update at all | 53 (27 to 56) | 51 (47 to 56) | |

**About half of the frame rate goes into these updates, with the old panels too.** The rounds of one variant differ by a factor of two to three, so new against old (19 and 30, 23 and 28) is a
tendency here and no more. The next measurement settles it.

**What one update costs.** The same update again and again in a stopped match, the time it takes beyond quiet frames (`panel-step.cjs`), in ms, inside a turn / when the turn passes on. Always the same
two fighters, a soldier and a hero. New and old panels in turn on one machine, each measured twice ([run 51755663024](https://github.com/Dsoto1/arena/actions/runs/51755663024)):

| Apple's WebKit | new panels | old panels |
|---|---:|---:|
| Mac 1440 size | **102 / 153** and **131 / 152** | 35 / 50 and 50 / 66 |
| iPad size | **70 / 100** and **50 / 83** | 33 / 50 and 17 / 34 |
| phone size ([run 51741385578](https://github.com/Dsoto1/arena/actions/runs/51741385578), once) | 18 / 19 | 17 / 18 |

**One update of the new panels costs Apple's engine two to three times as much as one of the old ones at Mac and iPad size. On a phone there is no difference.** (In two earlier runs the fighters were not
always the same ones. They gave 67 to 118 ms at Mac size and 50 to 96 at iPad size, [51741385578](https://github.com/Dsoto1/arena/actions/runs/51741385578) and [51746332056](https://github.com/Dsoto1/arena/actions/runs/51746332056), and I first wrote "two to five times" from them.)
The causes and what helps: 4.6.

*A match the menu can start* (Familia, two teams, eight computer players), new and old panels on the same machine ([run 51744305631](https://github.com/Dsoto1/arena/actions/runs/51744305631), four rounds at Mac size, two at iPad size): as shipped
16 and 13 frames a second, with the old panels 23 and 19. On another machine the shipped panels reached 28 at both sizes in the same match (run 51755663024, eight rounds each, 19 to 36 and 14 to 32), so
only figures of one run can be compared.

**The new panels cost something without any update too.** Familia again, the pages in this order on one Mac: new, old, old, new; four rounds of four seconds each. Frames a second, middle (the rounds). iPad size ([run 51788609780](https://github.com/Dsoto1/arena/actions/runs/51788609780)):

| | new panels | old panels | old panels | new panels |
|---|---:|---:|---:|---:|
| as shipped | **18** (16, 21, 12, 21) | 34 (30, 45, 36, 31) | 38 (36, 43, 35, 39) | **20** (18, 22, 27, 17) |
| with E7, E12 and E13 (4.6) | 34 (25, 41, 37, 32) | | | 26 (27, 25, 23, 32) |
| no update at all | 38 (41, 34, 42, 33) | 52 (53, 47, 58, 50) | 50 (52, 43, 50, 50) | 29 (23, 31, 27, 43) |
| one update costs, ms | 200, with the three 41 | 108 | 72 | 127, with the three 49 |

Mac 1440 size ([run 51791439193](https://github.com/Dsoto1/arena/actions/runs/51791439193)):

| | new panels | old panels | old panels | new panels |
|---|---:|---:|---:|---:|
| as shipped | **28** (25, 30, 40, 14) | 39 (38, 53, 39, 38) | 45 (47, 51, 43, 40) | **33** (26, 43, 39, 21) |
| with E7, E12 and E13 (E12 has nothing to do there) | 30 (28, 43, 27, 31) | | | 34 (39, 33, 35, 30) |
| no update at all | 39 (42, 34, 36, 56) | 54 (54, 53, 59, 44) | 56 (56, 56, 59, 55) | 49 (35, 54, 44, 56) |
| one update costs, ms | 130, with the three 73 | 71 | 68 | 113, with the three 102 |

**So the three experiments bring back most of what was lost at iPad size, and little at Mac size.** At iPad size an update then costs less than with the old panels, and the match reaches nine tenths of what it reaches without any update.
And without any update the new panels are still slower than the old ones, four times out of four: 38 and 29 against 52 and 50 frames, 39 and 49 against 54 and 56. My first table shows it at iPad size (38 against 51) and not at Mac size (51 against 53). In Chromium the difference is not there (`panel-idle.cjs`, Mac size, 25 December: new 58, old 57 frames a second, and no kind of style makes a clear difference), so it belongs to Apple's engine. On GitHub's Mac ([run 51824487354](https://github.com/Dsoto1/arena/actions/runs/51824487354), new, old, old, new) it is there but smaller than in the tables above: 38 and 38 against 50 and 43 frames a second at iPad size, 46 and 41 against 51 and 49 at Mac size. With everything beside the board hidden the new panels' match runs at 54 to 56 instead of 44 to 48. My guess about the log was wrong: stopping it changes nothing. No single kind of style (animations, shadows, filters, gradients, blend modes) stands out; single rounds lie 10 to 30 frames apart. So the cause is still not found. The lead proposes no further search before the owner's device comparison, and I agree. In that block only `render()` stands
still; the log, the captions and the board go on. My first guess, refuted since: a new line in the log makes Apple's engine paint the panels beside it as well (4.6, point 1), and the new ones are dear to paint (point 4).

These figures replace two earlier tables (22 against 30 and 14 against 27 frames a second; E7 "a fifth of the loss"). There every variant was a fresh browser, watched from its first seconds, with
all the work of a first start in it.

**In the other engines.** Chromium runs the match at 42 to 50 frames a second. WebKit on Linux hardly gets anywhere, for a reason of its own (4.6):

| WebKit 26.6, Linux, frames a second (median frame) | v1.17 | v1.18 | v1.18, player board as in v1.17 | v1.18, all new panels off | v1.18 without any shadow |
|---|---:|---:|---:|---:|---:|
| iPad | 5.4 (203 ms) | **0.9 to 1.2** (≈1,080) | 2.0 (470) | 4.7 (230) | 3.3 (362) |
| Mac 1440 | 3.1 (328 ms) | **0.9 to 1.3** (≈820) | 2.3 (424) | 2.8 (389) | 5.3 (227) |

### 3.4 At rest

Nothing is drawn when nothing moves: 0 board draws a second. No work is needed there.

### 3.5 The first zoom of a turn

Zoomed in, the view follows the acting fighter. In the full view it does not, so after a move it still stands where the last zoom left it and has to glide over while it zooms in, about 20 frames.
`first-zoom.cjs` lets the fighter walk with the game's own tile handler, waits two seconds and then turns the wheel ten notches in. "Nothing happened" is the case of 3.1. "After an action": the panels were rebuilt, as after an
attack. Enhanced, 2 fighters + 11 NPCs.

**On GitHub's Mac, with Apple's WebKit** ([run 51746332056](https://github.com/Dsoto1/arena/actions/runs/51746332056)), three zooms a cell: steps painted live out of 30 · worst frame while zooming · longest frame until the picture rests, in ms.

| | | Mac 1440 size | iPad size | phone size |
|---|---|---:|---:|---:|
| nothing happened | as shipped | 5 · 150 · 251 | 6 · 200 · 416 | 6 · 90 · 157 |
|  | with the experiments | 0 · 20 · 80 | 0 · 21 · 75 | 0 · 21 · 44 |
| after an action | as shipped | 13 · 168 · 225 | 11 · 192 · 400 | 13 · 101 · 168 |
|  | E14 alone | 5 · 132 · 217 | 6 · 101 · 230 | 6 · 95 · 158 |
|  | with the experiments | 0 · 18 · 83 | 0 · 38 · 65 | 0 · 24 · 51 |
| **after a move** | as shipped | **30 · 181 · 518** | **30 · 156 · 593** | **30 · 113 · 443** |
|  | E14 alone | 6 · 148 · 218 | 4 · 99 · 261 | 6 · 96 · 203 |
|  | with the experiments | **0 · 21 · 136** | **0 · 23 · 76** | **0 · 21 · 48** |

"The experiments" are E1 to E5, E8 and E9. After a move every step paints the whole scene, and then, while the picture comes to rest, one frame alone takes about half a second. With the experiments no step paints it, at any size. **E14 alone** takes four of five of
those steps away and makes that longest frame less than half as long. What stays with it, and what "nothing happened" shows as well, are the steps of 4.2: from the second zoom on the fighter stands where no stored picture covers the middle of
the zoom.

A pinch with two fingers (`pinch.cjs`, through Chromium's own touch input): 2 of its 10 steps paint the scene, the first always. With E14 or E3 none does. **No Safari has run this one**: WebKit's test tools cannot pinch. On your iPhone and
iPad the device check has to show it (part A).

The same after a move on our machine, as shipped → E14 alone → **the experiments**:

| | Mac 1440 | iPad | phone |
|---|---:|---:|---:|
| WebKit 26.6 for Linux, 30 steps | 30 · 198 · 726 → 6 · 176 · 347 → **0 · 46 · 145** | 30 · 153 · 830 → 4 · 160 · 648 → **0 · 49 · 136** | 30 · 124 · 513 → 6 · 126 · 403 → **0 · 26 · 121** |
| Chromium, Safari path, 40 steps | 40 · 105 · 358 → 10 · 70 · 245 → **0 · 21 · 77** | 40 · 92 · 521 → 9 · 99 · 391 → **0 · 21 · 94** | 40 · 62 · 422 → 11 · 45 · 358 → **0 · 19 · 31** |

On its own path (Chrome, Edge, Firefox) Chromium has no stored pictures, so there every zoom is like that (3.1). E3 helps there too, E14 does not.

### 3.6 Zooming before you walk, while you aim, and while the others act

445 and 447 use their pictures in one part of your turn only: the action phase, while walking is chosen (`445-webkit.js:74`, `447-wide.js:30`). This is a rule of the game's own, so that no old picture is laid over something that
is changing ([render-caches.md](../../../render-caches.md)). At every other moment each step of a zoom paints the whole scene: before you take coin or a card, while you aim, and during every turn of the others. In a match of eight that is most
of the time. My first tables and the first versions of E3 and E14 left these moments out. The lead's review asked about them.

**At a moment in which nothing moves, on GitHub's Mac with Apple's WebKit** ([run 51758524389](https://github.com/Dsoto1/arena/actions/runs/51758524389), `first-zoom.cjs`, 2 fighters + 11 NPCs, two zooms in of ten steps each). Steps painted live out of 20 · worst
frame while zooming · longest frame until the picture rests, in ms.

| | | Mac 1440 size | iPad size | phone size |
|---|---|---:|---:|---:|
| your turn, walking chosen | as shipped | 6 · 216 · 249 | 0 · 37 · 296 | 0 · 19 · 340 |
|  | E14 alone | 6 · 126 · 194 | 0 · 18 · 313 | 0 · 18 · 216 |
|  | with the experiments | **0 · 30 · 83** | **0 · 19 · 92** | **0 · 26 · 46** |
| **before coin or card** | as shipped | **20 · 176 · 242** | **20 · 74 · 248** | **20 · 53 · 203** |
|  | E14 alone | 6 · 164 · 156 | 0 · 19 · 300 | 0 · 32 · 133 |
|  | with the experiments | **0 · 18 · 93** | **0 · 37 · 65** | **0 · 25 · 47** |
| **aiming an attack** | as shipped | **20 · 855 · 520** | **20 · 57 · 578** | **20 · 47 · 319** |
|  | E14 alone | 3 · 107 · 196 | 0 · 22 · 245 | 0 · 20 · 127 |
|  | with the experiments | **0 · 27 · 161** | **0 · 20 · 103** | **0 · 25 · 40** |
| **another player's turn** | as shipped | **20 · 157 · 756** | **20 · 155 · 568** | **20 · 47 · 454** |
|  | E14 alone (does nothing here) | 20 · 72 · 479 | 20 · 87 · 546 | 20 · 37 · 260 |
|  | with the experiments and E15 | **0 · 35 · 100** | **0 · 39 · 107** | **0 · 35 · 62** |

WebKit for Linux gives the same counts. The last row is E15 as it was at `b27cac53`. Now it paints its picture in the first step of the zoom, so that it shows the crowd as it is at that moment. That step is the dear one now. In WebKit for Linux, worst frame while zooming · until the picture rests, as shipped → with the
experiments and the new E15: Mac size 104 · 524 → 88 · 100, iPad size 103 · 629 → 84 · 79, phone size 57 · 410 → 107 · 94. So on a phone the first step got dearer than any shipped step, once in two zooms. Zooming out at these moments (WebKit for Linux, iPad and Mac size), 18 of 20
steps are painted live as shipped, worst frame 116 to 158 ms. With the experiments none is: 60 to 74 ms in your own turn, 70 to 94 in another player's and once 187.

**In a running match** (`match-zoom.cjs`: Familia with eight, normal speed, Chromium on the Safari path). Median / 95th / worst ms, as shipped → **with E1 to E5, E8, E9 and E15**:

| | zoom in | zoom out | longest frame until sharp, middle (worst) |
|---|---|---|---:|
| iPad, your turn | 41 / 93 / 104 → **17 / 21 / 23** | 47 / 130 / 132 → **17 / 20 / 21** | 235 (316) → **54 (145)** |
| iPad, the others act | 56 / 88 / 95 → **29 / 70 / 83** | 58 / 145 / 193 → **35 / 93 / 114** | 329 (442) → **98 (197)** |
| Mac 1440, your turn | 76 / 110 / 151 → **17 / 22 / 24** | 65 / 151 / 162 → **17 / 87 / 87** | 99 (277) → **56 (151)** |
| Mac 1440, the others act | 72 / 134 / 201 → **34 / 102 / 215** | 67 / 120 / 281 → **40 / 77 / 115** | 196 (270) → **109 (171)** |
| phone, your turn | 18 / 40 / 60 → **17 / 19 / 22** | 18 / 99 / 129 → **17 / 19 / 19** | 237 (309) → **30 (83)** |
| phone, the others act | 22 / 42 / 88 → **18 / 38 / 59** | 24 / 56 / 73 → **17 / 46 / 51** | 245 (259) → **78 (153)** |

While the others act, the fighters, the beasts and every effect are still painted live in each step, because they move. E15 only takes the scenery behind them out of it. So the middle frame is about half as long, not down to 17 ms, and the single
longest one at Mac size got no better (201 → 215; in two later rounds with the experiments 112 and 133). In that turn the panels are brought up to date as well (3.3).

**On GitHub's Mac a running match gains less**, because the panels' updates of 3.3 (three a second, about 100 ms each there) fall into the zoom too. iPad size, E15 in its final form ([run 51788609780](https://github.com/Dsoto1/arena/actions/runs/51788609780), WebKit 26.0). Middle / 95th / worst ms, then
the longest frame until sharp, middle (worst):

| | | zoom in | zoom out | until sharp | steps painted live |
|---|---|---|---|---:|---:|
| the others act | as shipped | 67 / 190 / 201 | 85 / 315 / 808 | 344 (962) | 105 of 110 |
| | with the experiments | 51 / 157 / 183 | 58 / 252 / 770 | 218 (314) | 17 of 110 |
| | and the panels' E7, E12, E13 | **46 / 126 / 217** | **56 / 148 / 297** | **165 (260)** | 17 of 132 |
| nobody here plays | as shipped | 90 / 337 / 431 | 104 / 459 / 20,161 | 582 (1,257) | 83 of 88 |
| | with the experiments | 76 / 380 / 411 | 107 / 348 / 426 | 399 (673) | 32 of 88 |

(The 20 seconds are one single stop of that browser. I do not know its cause.) While the others act, the middle step takes a third less with everything loaded and the wait for the sharp picture half as long. In a match nobody here plays, the middle step of a zoom in and that wait get shorter; the slow steps hardly do.

Mac 1440 size ([run 51791439193](https://github.com/Dsoto1/arena/actions/runs/51791439193)):

| | | zoom in | zoom out | until sharp | steps painted live |
|---|---|---|---|---:|---:|
| the others act | as shipped | 79 / 195 / 212 | 86 / 176 / 207 | 224 (388) | 105 of 110 |
| | with the experiments | 97 / 250 / 302 | 66 / 179 / 235 | 194 (268) | 25 of 110 |
| | and the panels' E7, E12, E13 | 67 / 206 / 332 | 106 / 232 / 288 | 228 (494) | 33 of 110 |
| nobody here plays | as shipped | 135 / 251 / 256 | 137 / 605 / 854 | 481 (644) | 84 of 88 |
| | with the experiments | 82 / 423 / 452 | 64 / 339 / 936 | 256 (664) | 38 of 88 |

**At Mac size I read no gain there while the others act.** The scenery is not painted any more in three of four steps, but the figures, the effects and the panels' updates are, and they fill the step. In a match nobody here plays the middle step takes about half as long, and the slowest ones do not get better.
Without E15 the other experiments change nothing in these turns.

**A phone on its side stutters more than an upright one.** The game asks players to turn the phone and then shows every match in the zoom button's close-up, 1.4× (`86-v66.js`). None of my other tables covers that. WebKit 26.6 for Linux, 844×390 @3, 2 fighters + 11 NPCs, three runs, median / 95th / worst ms:

| | zoom in | zoom out | fast reversals | pinch out | longest frame until sharp, after the zoom in | steps that paint the scene |
|---|---|---|---|---|---:|---:|
| as shipped | 30 / 117 / 134 | 48 / 261 / 396 | 63 / 260 / 366 | 45 / 213 / 236 | 492 | 33 of 123 (upright 18) |
| with the experiments | **31 / 68 / 74** | **34 / 54 / 64** | **34 / 48 / 57** | **34 / 44 / 49** | **173** | **0 of 123** |

Zooming out of that automatic close-up: as shipped 2 of 10 steps are painted live, worst frame 78 to 89 ms. With the experiments none, 52 ms, and once 164 in the very first step. E3 needed an addition for it (25 December): it used to prepare its picture of the whole arena only
after a zoom by hand.

**With spectators in the stands.** The matches above had empty stands. A match from the menu seats whoever the city sends. The same probe at iPad size while the others act, two rounds each, taken in turn, with E15 in its final form. Middle / 95th / worst ms, then the longest frame until sharp, middle (worst):

| | | zoom in | zoom out | until sharp |
|---|---|---|---|---:|
| 3 spectators | as shipped | 56 / 97 / 117 · 71 / 121 / 167 | 57 / 100 / 273 · 81 / 170 / 344 | 310 (482) · 383 (569) |
| | with the experiments | **29 / 56 / 85 · 30 / 75 / 105** | **34 / 94 / 152 · 36 / 88 / 179** | **97 (213) · 102 (215)** |
| 26 spectators, a big event | as shipped | 65 / 113 / 134 · 67 / 116 / 172 | 67 / 154 / 263 · 67 / 175 / 274 | 365 (682) · 364 (539) |
| | with the experiments | **34 / 73 / 112 · 33 / 77 / 134** | **29 / 82 / 103 · 32 / 88 / 99** | **177 (251) · 115 (291)** |

The gain is the same as with empty stands. How many people sit there makes no clear difference: the two rounds of one kind lie as far apart as the two kinds.

**A match that nobody here plays**, as when you watch your Manager's gladiators (`WATCH=1`, eight computer players from the start). It has no turn of yours in which E3 could paint the scenery round the board. Since 25 December E3 paints it between the others' moves, as soon as no seat here will act any more. As shipped → with the
experiments, middle / 95th / worst ms, then the longest frame until sharp, middle (worst):

| | zoom in | zoom out | until sharp |
|---|---|---|---:|
| iPad size | 69 / 124 / 193 → **44 / 117 / 157** | 63 / 121 / 266 → **37 / 98 / 119** | 388 (581) → **146** (595) |
| Mac 1440 size | 95 / 168 / 324 → **63 / 124 / 165** | 91 / 176 / 403 → **52 / 114 / 211** | 242 (378) → **131** (422) |

A sixth of the steps at iPad size and an eighth at Mac size are still painted live there: the first one of each zoom in, which paints the picture (11 of 242), those in whose zoom the scenery itself changed, mostly because a beast fell and the marking of its area went (11 to 25; `look-why.cjs`: seven changes in a minute), and at the start of the match those that had to wait for E3's scenery (20 at iPad size, none at Mac size). The table was taken before the last correction to E15 (7, the podium). Later rounds with it, two at iPad size and one at Mac size, had lower middle and 95th values.

**When the scenery changes in the middle of a zoom** (a beast falls, the marking of its area goes), E15 used to leave the rest of that zoom to the live painting. Since 25 December it paints its picture again in that very step, at most four times a second. Before and after in turn, two rounds each, Chromium on the Safari path,
while the others act; zoom in · zoom out:

| | | steps painted live, of 70 · 84 | 95th, ms | worst, ms |
|---|---|---:|---:|---:|
| iPad size | before | 8 · 12 and 12 · 21 | 69 · 62 and 66 · 84 | 82 · 110 and 90 · 132 |
| | now | 10 · **0** and 9 · **0** | 72 · 44 and 62 · 56 | 121 · 68 and 174 · 72 |
| Mac 1440 size | before | 10 · 12 and 12 · 12 | 65 · 63 and 82 · 77 | 89 · 100 and 94 · 135 |
| | now | 8 · **0** and 8 · **0** | 75 · 63 and 59 · 59 | 115 · 96 and 175 · 91 |

No zoom out has a painted stretch any more, and its longest step got shorter. The price is one dear step in a zoom in, 115 to 175 ms: in the first step of a zoom the game still has its stone layers at the home scale, in the middle it has to paint all four again. The middle step and the time until the picture is sharp stay as they were.
Whether that is a good trade on Apple's engine, the Mac job (`mac-match-zoom`) has to say; I would not count it as a gain before that.

**I find no cost of E3 in the others' turns.** In one run on GitHub's Mac the middle step looked slower with E3 and without E15 (89 ms against 64), and the lead asked about it. Three pairs in turn here, iPad size: zooming in 76, 69, 64 as shipped and 63, 59, 65 with E3; zooming out 65, 77, 72 and 67, 59, 55. So I take the 89 for the
scatter between two running matches.

### 3.7 Against the live game (v1.17)

Is zooming in the beta better or worse than in the game your players have now? Both. `match-zoom.cjs` on both pages in turn, two rounds each, Familia with eight, Chromium on the Safari path. Zooming in, in ms: middle step · longest step · longest frame while the picture comes to rest. Two
figures are the two rounds.

| | live game, v1.17 | beta, v1.18 | beta with the experiments |
|---|---:|---:|---:|
| iPad, your turn | 95, 119 · 317, 458 · 158, 207 | 58, 41 · 109, 104 · 416, 316 | 17 · 23 · 145 |
| iPad, the others act | 95, 88 · 470, 469 · 229, 259 | 78, 56 · 157, 95 · 615, 442 | 29 · 83 · 197 |
| Mac 1440, your turn | 119, 132 · 319, 365 · 184, 190 | 63, 76 · 150, 151 · 228, 277 | 17 · 24 · 151 |
| Mac 1440, the others act | 105, 92 · 355, 291 · 272, 221 | 76, 72 · 232, 201 · 329, 270 | 34 · 215 · 171 |
| phone, your turn | 38, 36 · 278, 240 · 76, 68 | 19, 18 · 56, 60 · 358, 309 | 17 · 22 · 83 |
| phone, the others act | 37, 44 · 275, 247 · 101, 94 | 22, 22 · 84, 88 · 360, 259 | 18 · 59 · 153 |
| iPad, your turn, WebKit 26.6 for Linux, one round | 188 · 516 · 427 | 113 · 243 · 581 | 60 · 101 · 194 |

- **v1.17** paints every step, and one step in the middle of each zoom takes 240 to 470 ms: there it paints its sharp layers again.
- **The beta** stretches those layers all the way (module 444) and paints them once, at the end. Its steps are quicker and even. Its last frame, when your fingers have already stopped, is longer than in v1.17, on a phone four times as long.
- It is the same work in another place, by design. The lead found the cause by switching the modules off one at a time ([review, 8.7](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/claude/c3c4-review/REVIEW.md)). My figures agree. With 444 switched off (`flavius_zoom444off=1`) the beta behaves like v1.17 again: longest step 697 ms at iPad size and 321 at Mac size in your turn, longest frame
  afterwards 147 and 288.
- **E1 and E2 are the answer to it:** they paint the sharp picture in portions.

**How long until the picture is sharp again** (`EV=familia settle.cjs`, the same match, your turn; v1.17 and the beta taken in turn). Middle value, lowest to highest in brackets, ms. Chromium on the Safari path: six zooms a value, four with the experiments. WebKit 26.6 for Linux, which is
slow here: four, and three with the experiments and for v1.17 at iPad size (5.6).

| | | live game, v1.17 | beta, v1.18 | beta with the experiments |
|---|---|---:|---:|---:|
| phone, after zooming in | Chromium | 418 (371 to 456) | **817** (716 to 861) | 437 (402 to 651) |
| | WebKit | 594 (437 to 920) | **1506** (1378 to 1607) | 1058 (949 to 1497) |
| iPad, after zooming in | Chromium | 755 (400 to 763) | **982** (727 to 1082) | 670 (493 to 883) |
| | WebKit | 1255 (852 to 1334) | **1614** (1510 to 1929) | 1174 (780 to 2110) |
| phone, after zooming out | Chromium | 423 (121 to 448) | 384 (366 to 419) | 170 (167 to 174) |
| | WebKit | 180 (114 to 305) | **472** (436 to 1931) | 197 (193 to 202) |
| iPad, after zooming out | Chromium | 104 (90 to 115) | **428** (401 to 449) | 180 (172 to 196) |
| | WebKit | 1532 (279 to 2431) | **2553** (1434 to 5063) | 330 (202 to 372) |

**On GitHub's Mac** (iPad size, [run 51788609780](https://github.com/Dsoto1/arena/actions/runs/51788609780), WebKit 26.0; the pages in this order: v1.17, beta, beta, v1.17). Middle / 95th / worst ms, two rounds each:

| | | live game, v1.17 | beta, v1.18 |
|---|---|---:|---:|
| your turn | zoom in | 96 / 320 / 400 · 162 / 617 / 964 | **30 / 184 / 236 · 41 / 218 / 230** |
| | zoom out | 72 / 495 / 656 · 159 / 1,733 / 13,704 | **56 / 343 / 530 · 54 / 312 / 372** |
| | longest frame until sharp, after three zooms in | 241, 275, 183 · 631, 330, 550 | 309, 243, 223 · 279, 240, 234 |
| | after three zooms out | 43, 28, 19 · 80, 478, 19 | 97, 89, 220 · 120, 93, 99 |
| the others act | zoom in | 121 / 667 / 1,948 · 173 / 828 / 884 | **82 / 392 / 990 · 89 / 341 / 493** |
| | zoom out | 135 / 483 / 596 · 135 / 627 / 885 | **101 / 374 / 390 · 68 / 366 / 689** |
| | longest frame until sharp, middle, worst | 425, 477 · 238, 357 | 501, 988 · 246, 1,174 |
| until it is sharp | after zooming in | **426, 678** | 764, 822 |
| | after zooming out | 227, 919 | 320, 296 |

The same at Mac 1440 size ([run 51791439193](https://github.com/Dsoto1/arena/actions/runs/51791439193)):

| | | live game, v1.17 | beta, v1.18 |
|---|---|---:|---:|
| your turn | zoom in | 173 / 459 / 572 · 122 / 325 / 401 | **46 / 229 / 372 · 58 / 261 / 410** |
| | zoom out | 106 / 523 / 582 · 88 / 412 / 414 | **52 / 235 / 264 · 64 / 260 / 419** |
| | longest frame until sharp, after three zooms in | 286, 442, 161 · 249, 319, 153 | 362, 87, 129 · 278, 173, 95 |
| | after three zooms out | 48, 143, 19 · 33, 97, 40 | 103, 111, 143 · 126, 85, 187 |
| the others act | zoom in | 163 / 428 / 495 · 118 / 376 / 528 | **77 / 328 / 451 · 91 / 393 / 669** |
| | zoom out | 136 / 425 / 526 · 119 / 341 / 400 | 92 / 501 / 509 · 155 / 347 / 349 |
| | longest frame until sharp, middle, worst | **270, 434 · 241, 295** | 923, 1,432 · 471, 638 |
| until it is sharp | after zooming in | **472, 513** | 751, 674 |
| | after zooming out | 228, 1,204 | 1,537, 416 |

So it holds on Apple's engine as well: the beta's steps are quicker (the middle step of a zoom in, in your turn, 30 to 58 ms against 96 to 173), and after a zoom in the picture gets sharp later. While the others act at Mac size, the frame in which the zoom comes to rest is two to four times as long as in the live game.
After a zoom out I can read no difference.

So the end of a zoom is worse in the beta than in the live game: on a phone the picture gets sharp two to two and a half times as late, at iPad size after zooming out up to four times. The zoom itself is better. With E1 and E2 it is about as early as in the live game or earlier, and without the stop in the middle.
Two exceptions: after zooming in on a phone in WebKit (1.1 s against 0.6), and after zooming out at iPad size in Chromium (0.18 s against 0.10).

## 4. Why: the causes, with profiles

Painting time by layer, finished after each layer, wheel out from 2.4×, median of 3 (`raster.cjs`), the duel with its two fighters:

| Step | Chromium, Safari path, Mac 1440 | WebKit, Mac 1440 | WebKit, iPad |
|---|---|---|---|
| 1 · 2.18× | **101**: two full paints. Stands 40, walls 23, highlights 10, decals 5, pieces 3 | **236**: stands 82, walls 51, highlights 22, pieces 9, decals 8 | **308**: stands 136, walls 50, highlights 17, rim 13, pieces 10 |
| 2 to 4 | 9 to 17 | 27 to 31 | 32 to 42 |
| 5 · 1.49× | **65**: scene painted | **142**: scene painted | 33 |
| 6 · 1.35× | **85**: scene painted | **145**: scene painted | 21 |
| 7 · 1.23× | **70**: scene painted | **292** (worst 362): scene **and** home view painted | 27 |
| 8 · 1.12× | 10 | **167**: home view painted | 31 |
| 9 · 1× | 50 | 132 | 117 |

The same for all four gestures, two fighters and eleven NPCs, three runs, milliseconds a painting step (phone and 2560 in [MATRIX.md](MATRIX.md)).
Reading a pixel after every layer makes the steps longer, so a few more of them paint here than in 3.1.

| | Gesture | Steps that paint | Median, worst | Stands | Walls | Highlights, tiles, rim | Decals | Figures | The other steps, worst |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Chromium, Safari path · iPad | zoom in | 0 of 30 | – | – | – | – | – | – | 12 |
|  | zoom out | 6 of 27 | 96, 135 | 33 | 18 | 6 | 3 | 3 | 11 |
|  | reversals | 6 of 36 | 134, 141 | 46 | 13 | 22 | 4 | 4 | 11 |
|  | pinch out | 6 of 30 | 127, 152 | 43 | 17 | 7 | 3 | 3 | 12 |
| Chromium, Safari path · Mac 1440 | zoom in | 9 of 30 | 60, 132 | 24 | 22 | 10 | 4 | 4 | 12 |
|  | zoom out | 15 of 27 | 62, 104 | 21 | 22 | 9 | 4 | 4 | 11 |
|  | reversals | 30 of 36 | 59, 147 | 25 | 19 | 12 | 5 | 5 | 5 |
|  | pinch out | 15 of 30 | 62, 100 | 22 | 23 | 9 | 4 | 4 | 13 |
| WebKit · iPad | zoom in | 0 of 30 | – | – | – | – | – | – | 27 |
|  | zoom out | 6 of 27 | 262, 344 | 80 | 52 | 21 | 8 | 15 | 43 |
|  | reversals | 12 of 36 | 189, 708 | 94 | 34 | 60 | 7 | 12 | 66 |
|  | pinch out | 6 of 30 | 280, 770 | 148 | 60 | 19 | 5 | 17 | 46 |
| WebKit · Mac 1440 | zoom in | 9 of 30 | 148, 430 | 76 | 44 | 18 | 7 | 16 | 35 |
|  | zoom out | 20 of 29 | 153, 335 | 61 | 55 | 21 | 7 | 13 | 43 |
|  | reversals | 30 of 36 | 133, 377 | 67 | 43 | 18 | 8 | 15 | 27 |
|  | pinch out | 17 of 30 | 159, 269 | 52 | 56 | 19 | 8 | 12 | 41 |

**Stands and walls take 45 to 85 of 100 in every painting step, the figures 4 to 10.** How much the figures cost at most shows when the stored
pictures are switched off, so that every step paints:

| Every step paints the scene · iPad | Chromium: figures · whole step | WebKit: figures · whole step |
|---|---:|---:|
| 2 fighters | 6 to 10 · 56 to 65 ms | 12 to 16 · 121 to 143 ms |
| 8 fighters | 7 to 11 · 63 to 79 ms | 19 to 25 · 155 to 163 ms |
| 8 fighters and 11 NPCs | 10 to 15 · 69 to 95 ms | 29 to 37 · 198 to 222 ms |

**4.1 The stall at the start.** `src/board/447-wide.js` needs a picture of the whole arena to fill the edges while zooming out. It paints that
picture inside the first step that leaves the close-up. That step holds two full paints. At iPad size it often also unpacks the Amphitheatre's
picture files again, 210 to 280 ms on this machine (4.7).

Apple's engine shows the same. The lead's zooms on GitHub's Mac (2.1) ran with 447 and without it. **On a phone 447 saves time, on a Mac it costs time:**

| With 447 / without, median of 12 zooms, ms | phone | desktop 1366×880 @1 | Mac 1440 |
|---|---:|---:|---:|
| From the first notch out until the arena is in full view | **282** / 434 | 507 / **408** | 680 / **628** |
| Longest frame of a zoom | 164 / **142** | 184 / **142** | 186 / **163** |

At desktop size the way home was slower with 447 in all four rounds, at Mac size in three of four. E3 (section 6) keeps the idea and removes the stall.

*What a painting step costs there* (`raster.cjs`, painted out after every layer, 2 rounds, [run 51722665615](https://github.com/Dsoto1/arena/actions/runs/51722665615)): at Mac size 46 of 82 steps paint the scene, 62 to 152 ms in the
median and up to 328, 70 to 83 % of it stands and walls. At iPad size it is 12 of 82 steps, 179 to 263 ms, up to 298. **A step that copies a stored picture takes 3 to 4 ms.** That is the
whole argument for the experiments, on Safari's own engine.

**4.2 No stored picture for this view, or none for this moment.** *The steps in the middle.* The camera keeps the acting fighter in view, so between 1.2× and 1.6× the screen shows scenery that lies outside
the home view. No stored picture has it, and the game paints the scene. `coverage.cjs` tested every tile and zoom: 31 to 35 % of all views,
43 to 73 % between 1.21× and 1.61×. On a tall iPad the home view has more room at the sides, so fewer steps are hit there.

*And the steps of a turn's first zoom* (3.5). `src/board/445-webkit.js` has no picture when a player needs it most. It does not work while the view glides (`!CAM.raf`), so after a move every step is painted live. It throws its picture
away at every `render()` (`BUS.on('render',clear)`), so the first steps after an attack are live. And it does the same at every touch of the screen (`pointerdown`), so every pinch begins live. None of the three is necessary: when a zoom
begins, the canvas itself shows the right picture, so a copy can always be taken then, and a glide only moves it. That is what E14 does.

*And every moment in which you may not walk* (3.6). 445 and 447 trust a picture only while nothing on the board can change, and they take that to be your own turn while you may walk (`445-webkit.js:74`, `447-wide.js:30`,
`docs/render-caches.md`). In the rest of your own turn nothing changes by itself either, so the pictures can serve there too: E3 and E14 now have the phase and the chosen action in the picture's key. While the others act the
figures do change. But they are 4 to 10 of 100 of a painting step, and the stands and walls that take the rest lie under everything that moves. So a picture of the scenery alone can serve, with the figures drawn live on top: E15.

**4.3 The ≈395 ms frame.** A gesture counts as finished 160 ms after its last change (`Z100.hold`, `src/board/294-v100zoomcam.js:23`). When one
step takes longer than that, the next notch looks like a new gesture. 447 then drops its pictures, copies the already soft canvas and paints
the home view again, on top of the step's own paint. Slow machines are punished twice. Here it is step 7 with 292 ms and up to 362. The lead's
≈395 ms came from a slower shared runner where 15 of 27 steps painted the scene.

**4.4 The sharp picture after a zoom.** `src/board/321-v101board.js` repaints one whole layer a frame (up to 24 screens' worth of painting at Mac
size). Each layer is one long frame, 50 to 270 ms. On phones the Amphitheatre picture is put together again as well (300 ms of the 301 to 825).
The new layers overwrite the home view's layers, so the way back has to paint those too.

**4.5 The gliding camera.** `src/ui/86-v66.js:36` moves the camera 18 % closer each frame and draws, about 26 times. For this movement 423 keeps two pictures and slides them by
whole pixels: a large one of the stands and walls, and one of the floor marks, decals and fixed shadows. (An earlier version of this section said that nearly everything is painted
live. That was a mistake in my probe: it set the camera back in one jump, which the game never does.) What goes wrong, counted with `glide-rest.cjs`:

1. **The first glide after a zoom has one frame of 330 to 550 ms.** The Amphitheatre picture is put together again for the new size, from files that have to be unpacked first. E1
   keeps that picture: 330 → 95 ms at iPad size in Chromium.
2. **On a long way above 1.5× the four stone layers are painted again in the middle of the movement**, once at 1.6×, twice at 2.4×. Up to 1.5×, the zoom button's
   size included, they hold the whole arena. Further in they reach only 20 % past the screen. Each time costs one frame of 130 to 240 ms.
3. **That in turn switches the large picture off.** 420 has a rule for pictures that miss too often (`rg111Hist`): three misses in four frames, and the picture rests for the next 60 to 960
   paints. So from the fifth or sixth frame on, and through the whole next glide, the stands are put together from smaller parts.
4. **On the way back to your own fighter the floor picture is never used.** Your move tiles are lit then. 399 and 401 cut the shadows out along those tiles with a new path object in every
   draw, and 423 compares paths by identity, so the same tiles never look the same.
5. **Near the end the camera moves by less than a pixel a frame.** 423 takes that for "the camera has stopped" and paints a picture of the whole screen, once or twice, for nothing.

E10 removes 3, 4 and 5. One frame of the glide at 1.6× by layer, median in ms, as shipped → with E10. (Reading a pixel after every layer makes these frames longer than in 3.2.)

| | stands | walls | highlights and tiles | pieces | decals and floor | together |
|---|---:|---:|---:|---:|---:|---:|
| WebKit, iPad | 29 → 17 | 21 → 22 | 13 → 10 | 14 → 12 | 7 → 0 | 96 → **67** |
| WebKit, Mac 1440 | 27 → 8 | 24 → 24 | 15 → 13 | 13 → 11 | 8 → 0 | 93 → **66** |
| Chromium, Safari path, iPad | 11 → 3 | 5 → 4 | 7 → 4 | 6 → 5 | 4 → 0 | 35 → **20** |

What is left in WebKit is mostly copying pictures of the whole screen, 15 to 20 ms each on this machine. On GitHub's Mac two such copies still fit into one display frame (`floor.cjs`), so E10
should help there more than here. It does: on GitHub's Mac frames over 50 ms in a glide went from 100 to 48 of 622 (3.2).

**4.6 The panels around the board.** Three times a second the game writes a hidden copy of the panels and carries over what differs (230 and 405). It does that well: 3 to 4 % of the roster's innermost
elements change and about 20 % of the player board's (`panel-same.cjs`). The dear part is the painting that follows.

*Where the time goes.* Apple's own profiler on the running match ([run 51735013341](https://github.com/Dsoto1/arena/actions/runs/51735013341), `mac-sample.cjs`, Mac size, one window of 8 s each, after a
warm-up): the page's main thread is busy half of the time, and most of that is not the game's code. It hands finished layers to the system (476 ms of every second as shipped, 230 with the old
panels) and waits there for its own painting queue (about 380 and 180 ms). The painting queue for its part waits mostly for the graphics chip, which is a virtual one on these machines. The game's
script needs 24 to 48 ms an update.

*Why so much is painted:*

1. **WebKit paints a whole box when more than five places in it have changed**, or when they fill three quarters of it ([the limits](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/graphics/ca/PlatformCALayer.h),
   [the rule](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/graphics/ca/cocoa/PlatformCALayerCocoa.mm)). All panels share the page's own layer. A few numbers changing in different corners are enough for
   everything between them to be painted again.
2. **The command bar is thrown away and built anew at every update.** It is not among the panels that 405 compares. Inside a turn 0 to 7 of its 108 elements really change, and 14 of 47 new bars were
   the same as the one before. v1.17 does this too.
3. **On an upright iPad the player board is brought up to date out of sight.** It begins 1,673 px down in a window of 1,180.
4. **What is painted there has become dear.** At Mac size the player board has 104 shadows (97 of them blurred), 68 elements with gradients and 4 with filters; the old one had 2, 1 and 1. The command
   bar has 26 shadows and 16 shadowed texts instead of 10 and 8. Without shadows, filters, gradients and pictures the same update costs 17 to 32 ms instead of 81 to 118. No single one of them is the culprit: without
   the shadows alone it is 52 to 83.
5. **The player board loses its look for a moment at every update.** While the copy is written the visible panel gives up its id (405). The new styles nearly all hang on that id (`#board …` in 440), the
   old ones mostly did not. In the same moment something makes the browser work out the styles: in Chromium a width that the turn banner asks for (`turnIndFit`), in WebKit the font of a text on the canvas
   (`drawLayers93`). So the board falls back to plain text and gets its look back a moment later. No frame is shown in between, nobody sees it, but all of it counts as changed.
   `panel-parked.cjs` finds it in both engines at every update that writes these panels (25 of 25 and 18 of 18), with a control that forces the case.

*What helps.* Four experiments, each with the same look (6.2). The cost of one update in Apple's engine, inside a turn / when the turn passes on, in ms, the same two fighters throughout, each measured
twice ([run 51755663024](https://github.com/Dsoto1/arena/actions/runs/51755663024)):

| | Mac 1440 size | iPad size, upright |
|---|---:|---:|
| as shipped | 102 / 153 and 131 / 152 | 70 / 100 and 50 / 83 |
| **E7, E12 and E13** (at Mac size nothing is out of sight, so E12 has nothing to do there) | **34 / 104 and 33 / 133** | **34 / 51 and 16 / 35** |
| E11 as well | 15 / 234 and 17 / 200 | 1 / 17 and 1 / 17 |
| *for comparison: the old panels as shipped* | 35 / 50 and 50 / 66 | 33 / 50 and 17 / 34 |

One by one, from two earlier runs with other fighters, so compare within a column only (51741385578 and 51746332056):

| | Mac 1440, first | second | iPad upright, first | second | phone |
|---|---:|---:|---:|---:|---:|
| as shipped | 99 / 118 | 67 / 85 | 81 / 96 | 50 / 79 | 18 / 19 |
| **E7** the panels keep their styles | 68 / 85 | | 81 / 96 | | 18 / 28 |
| **E13** the command bar is patched, not rebuilt (with E7) | 49 / 99 | **17 / 68** | 34 / 68 | 32 / 50 | 1 / 18 |
| **E12** panels out of sight wait | nothing is out of sight | | 48 / 47 | | |
| **E11** the panels get layers of their own, with E7 and E13 | 0 / 166 | 1 / 117 | 0 / 134 | 0 / 114 | |
| all four | | | **0 / 31** | **0 / 30** | 2 / 17 |
| E11 alone | 166 / 217 | | 131 / 165 | | 18 / 30 |

The same in the running match, frames a second (in brackets: rounds in which it was faster than as shipped, side by side in the same match). Democritus from the three runs of 3.3, Familia from run 51755663024:

| | as shipped | E7 | E13 with E7 | E12 | E7, E12, E13 | E7, E11, E13 | all four |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mac 1440 size, Democritus | 19 | 22 (7 of 12) | 24 (9 of 12) | | *the same* | **28** (10 of 12) | |
| Mac 1440 size, Familia | 28 | | 31 (4 of 8) | | *the same* | **35** (8 of 8) | |
| iPad size, Democritus | 23 | 23 (7 of 12) | 29 (8 of 12) | 38 (12 of 12) | | 38 (12 of 12) | **43** (11 of 12) |
| iPad size, Familia | 28 | | | | 31 (6 of 8) | | **35** (6 of 8) |
| phone size, Democritus | 36 | 36 (4 of 8) | | | | | 40 (5 of 8) |

**E12 and E13 are the ones to begin with, E7 is their foundation, E11 is a trade.** With the first three an update inside a turn costs what the old panels cost as shipped. When the turn passes on it is still twice as much at
Mac size. In the match they bring less than the single updates promise: in Familia, the match a player can start, 28 → 31 frames a second at both sizes. At Mac size only four of eight rounds were better, so that is no proof yet.
In Democritus it was 5 at Mac size and 15 at iPad size. E11 brings about 4 more, because an update inside a turn then costs next to nothing. But at Mac size each change of turn gets dearer than it is today (200 to 234 ms instead of about 152): the panels get new layers then. Layers for the six panels only, without the figure, the weapons and the head, do not change that (100 ms at Mac size, 101 at iPad
size, run 51746332056), and E11 alone makes everything worse, because the panels lose their layers together with their styles (point 5). **So E7, E12 and E13 come first, and E11 only if your devices ask for it.**

E13 helps the old panels too: 30 → 41 frames a second at Mac size, 28 → 33 at iPad size (better in 7 of 8 rounds each). So this cost is in the live game as well.

*What Chromium says about E7* (`panel-trace.cjs`, one update):

| | iPad: new panels | with E7 | old panels | Mac 1440: new panels | with E7 | old panels |
|---|---:|---:|---:|---:|---:|---:|
| Objects laid out while the panels have no id | 365 | **15** | 54 | 0 | 0 | 0 |
| Objects laid out in all | 478 | **114** | 352 | 472 | **107** | 292 |
| Layout, ms | 12.7 | **7.3** | 4.7 | 11.5 | **7.0** | 2.9 |
| Style, ms | 25.5 | 23.1 | 16.4 | 17.7 | 15.6 | 13.5 |
| Raster, ms (on other threads) | 30 | 30 | 27 | 83 | 61 | 33 |

Without any updates (`page-cost.cjs`) Chromium runs the match at 57 and 59 frames a second instead of 45, at iPad size. That is the most that can be won there.

**What this cannot say.** The graphics chip of GitHub's Macs is virtual, and the painting waits for it. Your Mac and iPad have real ones and may lose much less. Part D of the device check decides whether you can feel
it at all.

**Why Linux exaggerates.** WebKit on Linux paints all panels again with every frame, touched or not: leaving them alone hardly helps there (1.1 → 1.3 to 1.5 frames a second at iPad size). It also blurs each
shadow over the whole box every time (`GraphicsContextSkia::fillRectWithRoundedHole`). Apple's version either stretches a small stored template (`ShadowBlur`, tiled) or lets the graphics chip do it
(`GraphicsContextCG::canUseShadowBlur`).

**4.7 Picture files unpacked in the middle of a gesture.** WebKit unpacks a picture file when it is drawn. It keeps at most 128 MB of unpacked files and
may drop any that was not drawn for one second ([the limit](https://github.com/WebKit/WebKit/blob/main/Source/WebKit/Shared/CacheModel.cpp), [the rule](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/loader/cache/MemoryCache.cpp)). The board has more than that (5.3), so files are unpacked again
and again. `unpack.cjs` names each one:

- **The Amphitheatre, Classic and Enhanced.** Five files of 16 MiB each, 210 to 280 ms together, in the first step of a zoom out or a reversal, or when the picture
  gets sharp. The home view's own picture is put together from them (419).
- **Beasts in Classic on a large screen.** From 900 px width on, with quality High (Auto chooses it at once in Chrome, in Safari after 30 smooth seconds), the beasts
  come from files of double size: 8 to 36 MiB each, 199 for all eleven kinds. `src/board/312-v100beasts.js:111` cuts the beast from the whole file again for
  every new zoom size. Leo costs 130 to 170 ms, the smallest 40. With all eleven in the arena one step took 880 ms. The part that is drawn is 3 MiB
  in all. iPads and phones use files a quarter that size. There nine of them are unpacked in the frame that shows the sharp picture after zooming in, about 280 ms together.
  A beast that has fallen is cut from its second file (attack, wound and fall), and that one is larger still: 80 MiB for Leo and 56 for Leaena at double size, 20 and 14 on iPads and phones. So a dead
  lion that lies in the arena costs more in a zoom than a living one.

| Worst frame, WebKit, Mac 1440, 2 fighters + 11 NPCs, three rounds in turn | Classic | Enhanced |
|---|---|---|
| zoom in | 708, 980, 969 | 297, 329, 387 |
| zoom out | 863, 821, 741 | 210, 231, 283 |
| pinch out | 1359, 1025, 698 | 189, 235, 212 |

Enhanced is spared, because its beast pages are small and stay unpacked (438). In Chromium it happens once, at the end of the first zoom in
(450 to 730 ms), and not again.

**On Apple's own engine it is the same** ([run 51722665615](https://github.com/Dsoto1/arena/actions/runs/51722665615), `ci/mac-unpack.js`). Classic at Mac size: up to nine beast files in one zoom step, 29 to 158 ms each, **667 and 718 ms
together** in the worst step of the zoom in and of the pinch. That is the 0.85 s frame of section 6.1. Classic at iPad size: ten files in the frame that shows the sharp picture (312 ms together), and
four Amphitheatre files in the first step of a reversal (159 ms). Enhanced on the Mac: none. Classic with the experiments: none. There it happened only the first time for each zoom size, the
second round found the cut pictures ready. A hand on a trackpad does not stop at the same sizes twice.

**4.8 In Classic the board also paints when nothing has changed.** An enlarged Classic figure is sharpened once, but not while the zoom moves. Each figure left soft
asks for one more full paint in the next frame (`src/board/346-v103board.js:56`), which leaves it soft again and asks again, until the zoom rests. This happens in every
browser. `paints.cjs` counts it (Chromium's own path, two or three rounds of three runs, with and without E9 in turn):

| Classic | As shipped | Needed (E9) |
|---|---|---|
| Normal PC screen, mouse wheel, 8 notches 100 ms apart: paints | 13 to 19 | 8 |
| The time these paints take together | 436 to 519 ms | 200 to 265 ms |
| Mac 1440, zoom button, the 1.1 s of its zoom: pictures shown | 8 (6 to 9) | 12 (7 to 13) |
| Mac 1440, trackpad, one event in every frame: paints for 10 steps | 10 | 10 |

In a continuous gesture the extra paint takes the place of the needed one, so nothing is lost there. A faster computer paints more often between two notches than this
one, so it wastes more. With notches 250 ms apart there is no difference: the sharp picture (4.4) is then already being painted in between. Enhanced figures come ready
made and do not ask.

## 5. Memory

### 5.1 Canvas memory by cache, in MiB (Safari path, the duel with its two fighters)

| Cache | phone: rest · close-up | iPad: rest · close-up | Mac 1440: rest · close-up |
|---|---:|---:|---:|
| 330 second set of layers, for the zoom button | 15 · 17 | 54 · 61 | 64 · 71 |
| 208 the four stone layers | 5 · 9 | 20 · 35 | 24 · 42 |
| 423 board pictures while zoomed | 0 · 8 | 0 · 31 | 0 · 38 |
| 448 home copies | 0 · 11 | 0 · 24 | 0 · 29 |
| 235 tiles | 2 · 6 | 8 · 21 | 10 · 25 |
| 420 still-board pictures | 7 · 7 | 19 · 20 | 22 · 23 |
| 419 Amphitheatre | 4 · 4 | 16 · 4 | 16 · 16 |
| 194 wear, 399 shadows, 227 numbers | 3 · 9 | 9 · 26 | 10 · 28 |
| **All canvases** | **37 · 72** | **127 · 224** | **148 · 274** |
| Peak, during fast reversals | 72 | **236** | **278** |
| 447 and 445, made anew for every gesture (gone with E3) | 3 to 8 | 9 to 51 | 32 to 45 |

Eight fighters and all eleven NPCs add 11 to 14 MiB of canvases. Enhanced fighter pages: 2.7 MiB for four pages (limit 20). NPC pages: 8.8 MiB
for eleven (limit 14). Nothing was evicted.

With the five experiments an iPad and a Mac hold about the same, a phone clearly more:

| All canvases, MiB | rest | close-up | back home | highest, in any state |
|---|---:|---:|---:|---:|
| phone, today → experiments | 37 → **55** | 72 → 78 | 63 → 76 | 74 → **93** |
| iPad | 127 → 140 | 224 → 202 | 196 → 199 | 236 → 235 |
| Mac 1440 | 148 → 159 | 274 → 230 | 244 → 229 | 278 → 281 |

E15 came later and adds one canvas for the zooms in the others' turns: 4 MiB at iPad size, 8 at Mac size. The phone's increase is one picture: the large Amphitheatre, kept ready by E1 (16 MiB). If a device check shows that memory is short there, it can be let
go after a while; the next zoom then makes it again, in portions.

### 5.2 Canvases above 3 million pixels

On the Safari path the game caps the density at 1.5, so even a 2560×1440 Mac window stays at 1.78 MP. **Only Chrome, Edge and Firefox on
large high-density screens go above 3 MP.** There 445, 447 and 448 keep nothing, so zooming paints with the older pictures only:

| Chromium, own path | board | rest | close-up | new pictures per gesture |
|---|---|---:|---:|---|
| Mac 1440 @2 | 2.21 MP | 262 | 477 | 57 MiB of canvases, then 31 to 61 MiB of bitmaps |
| Mac 2560 @2 | **3.17 MP** | 333 | **561** | none kept, 31 to 61 MiB of bitmaps |

### 5.3 Picture files

If the browser holds every loaded file decoded: 134 to 147 MiB in a duel (six Amphitheatre sheets of 16 MiB each), 147 to 184 with eight
fighters. On Retina screens the double-size Classic figure sheets add 347 MiB after a match, the single-size ones 87. WebKit keeps 128 MB of it and unpacks the
rest again when it is drawn: 4.7.

### 5.4 One match after another

The practice duel three to five times in a row, each time with a zoom in, reversals and a zoom out (`events.cjs`).

| Canvas and picture memory, MiB | first menu | in the match | menu after 1 | after 3 and more |
|---|---:|---:|---:|---:|
| Chromium, phone, as shipped | 20 | 61 | 59 | 58 |
| with E1 to E5 | 52 | 68 | **5** | **5** |
| WebKit, iPad, as shipped | 55 | 158 | 145 | 156 |
| with E1 to E5 | 59 | 146 | **13** | **13** |

**There is no leak**: memory does not climb from match to match. But the board's pictures stay for as long as the page is open. 420 and 423
release a picture only after hundreds of further board draws, and at the menu there are none.

### 5.5 An open observation

WebKit on this machine needs 2.5 to 3 GB for the page at the main menu, Chromium 0.4 to 0.6 GB. The page's own canvases and pictures explain
0.3 GB. Without scripts it is 0.45 GB, without any picture 1 GB, but no single group of pictures accounts for the rest, nor do the drawing mode, reading
pixels or garbage collection. GitHub's older WebKit (26.0) needs 3 GB after a quarter of a minute and stays at 5 GB while zooming at Mac size, with and without the
experiments. The lead measured 3.6 to 3.8 GB for one page during the cover test on the same kind of machine. I stopped there. It may exist only in these Linux builds. One look at Activity Monitor on the Mac answers it (DEVICE-CHECK, part D).

### 5.6 WebKit for Linux crashes now and then, and why

GitHub's WebKit 26.0 stopped in the middle of 6 of 16 zoom measurements of the shipped page at Mac size, after 113 to 247 seconds ("Target page, context or browser
has been closed"). The lead lost a page in about one try of eight of the cover test there, with and without a change of its own (runs 51657181892, 51661638965). Here WebKit 26.6 did it seven times in three days: five times at iPad size, twice with the shipped page, twice with the experiments (once while the scene was being set up,
before the first zoom) and once with the live game's page (v1.17); and twice on 25 December at Mac size with Classic figures, on pages of `wip/claude-zoom18a` whose module 451 was switched off, which behave as the shipped one. So it is not new in v1.18, and the experiments do not prevent it, although none of five measurements with them stopped on GitHub.

**It is not memory.** The page process stood level at 4.5 to 5 GB with 10 GB free. The kernel logs name the place five times. Twice
([run 51676271274](https://github.com/Dsoto1/arena/actions/runs/51676271274)) the page stopped at a safety check in Skia's list of graphics textures
(`GrResourceCache`). Three times, here, it crashed while it released such a texture (`GrGLTexture::onRelease`), always at the same instruction: once in a **worker** thread and twice, with v1.17's page and with the experiments, outside one. The other stops here left no trace in the kernel log, or I did not look for one (the two of 25 December). These names are my reading of the machine
code, because the files carry none. The code matches Skia's source step for step.

**The game's part in it, a suspicion:** 423 sharpens figures in a worker (`src/board/423-v111csafari.js:266`). It hands a picture of a canvas over, and the worker draws
and releases it. That is allowed, and the Linux version seems not to be ready for it. My test did not decide it: on another GitHub machine the page ran through four times
with the worker and four times without ([run 51684463438](https://github.com/Dsoto1/arena/actions/runs/51684463438)). To try again: `ci/closed-ship.js` and
`ci/closed-nowk.js` in turn, until a machine turns up on which the first one stops.

**It cannot happen this way on your devices.** Only the Linux versions of WebKit draw with Skia. Apple's draw with Core Graphics
([WebKit's own setting](https://github.com/WebKit/WebKit/blob/main/Source/WTF/wtf/PlatformUse.h)). For the lead: this may be the open item "WebKit page
crashes" in `docs/known-issues.md` (`tv100an`, `tv101z`), where memory is the suspect.

## 6. Experiments

All fourteen are single files in `tools/plans/soldier-review/board/experiments/`, each with its own switch. E1 to E5, E8 to E10, E14 and E15 are for the board, E7 and E11 to E13 for the panels round it. E6 is designed only.
None touches rules, dice, saves or online play.

### 6.1 Before and after

**On Apple's own engine.** GitHub's Mac (a virtual M1 with three processor cores, WebKit 26.0 as Apple builds it), 2 fighters + 11 NPCs, three runs, median / 95th / worst ms, in
brackets the share over 50 ms. As shipped → **with E1 to E5, E8 and E9** (runs [51713639116](https://github.com/Dsoto1/arena/actions/runs/51713639116) for the Mac size, [51722665615](https://github.com/Dsoto1/arena/actions/runs/51722665615) for the iPad size, [51726196247](https://github.com/Dsoto1/arena/actions/runs/51726196247) for the phone size):

| | zoom in | zoom out | fast reversals | pinch out | longest frame until sharp, after the zoom in |
|---|---|---|---|---|---:|
| **Phone size**, Enhanced | 17 / 18 / 21 → **16 / 23 / 23** | 17 / 245 / 285 (12 %) → **17 / 21 / 26** | 18 / 150 / 165 (15 %) → **16 / 19 / 30** | 17 / 321 / 353 (9 %) → **16 / 22 / 27** | 235 → **93** |
| Phone size, Classic | 17 / 28 / 113 (3 %) → **17 / 18 / 31** | 17 / 250 / 281 (12 %) → **17 / 18 / 35** | 17 / 131 / 157 (18 %) → **17 / 42 / 50 (3 %)** | 17 / 292 / 302 (12 %) → **16 / 20 / 21** | 352 → **60** |
| **iPad size**, Enhanced | 17 / 77 / 134 (9 %) → **17 / 24 / 32** | 17 / 283 / 297 (12 %) → **17 / 26 / 26** | 17 / 304 / 406 (21 %) → **16 / 20 / 32** | 16 / 336 / 401 (15 %) → **16 / 21 / 23** | 470 → **116** |
| iPad size, Classic | 17 / 31 / 35 → **17 / 24 / 63 (3 %)** | 17 / 366 / 537 (9 %) → **17 / 25 / 34** | 18 / 427 / 472 (26 %) → **17 / 20 / 20** | 17 / 355 / 555 (18 %) → **16 / 22 / 23** | 568 → **115** |
| **Mac 1440 @2**, Enhanced | 20 / 155 / 323 (21 %) → **16 / 25 / 33** | 52 / 204 / 345 (55 %) → **17 / 33 / 38** | 42 / 199 / 200 (36 %) → **16 / 20 / 22** | 29 / 166 / 190 (36 %) → **16 / 23 / 35** | 296 → **81** |
| Mac 1440 @2, Classic | 18 / 135 / 851 (24 %) → **17 / 21 / 21** | 61 / 400 / 531 (61 %) → **17 / 20 / 25** | 49 / 237 / 273 (49 %) → **16 / 20 / 23** | 51 / 293 / 679 (52 %) → **17 / 20 / 35** | 567 → **115** |

**With the experiments the median is a steady 60 frames a second in every gesture, and of 828 frames two take longer than 50 ms** (63 ms at iPad size, just over 50 at phone size, both in Classic).
No step paints the scene any more; as shipped it is 18 of 123 steps at phone size, 21 and 18 at iPad size (Enhanced, Classic), 71 and 70 on the Mac, as here. Showing a changed canvas costs one display frame on that Mac, at every size (16 to 17 ms, `floor.cjs`), where this
Linux machine needs 35 to 100. So the limits my WebKit rows below run into do not exist there.

*Until the picture is sharp again after zooming in* (`settle.cjs`, the duel, three runs, same run as the iPad rows): Mac 0.9 to 1.2 s with a longest frame of 151 to 322 ms → **0.7 to 0.9 s and 46
to 80 ms**; iPad 1.0 to 1.5 s and 184 to 307 ms → **0.7 to 0.9 s and 51 to 65 ms**. In the third run E3 went on painting its next pictures in advance for another 1.3 to 1.7 s, in frames of 25
to 45 ms with a pause between them.

**On this machine.** As shipped → **with E1 to E5 and E8**. Three runs each, median / 95th / worst ms, in brackets the share over 50 ms. Both halves of a row were measured one after the other,
in changing order, because this machine's speed drifts over a day. Compare within a row, not between rows. The pinch is in [MATRIX.md](MATRIX.md). Five of the Enhanced
rows were measured with E9 loaded too. It has nothing to do there (4.8).

**Enhanced**

| | zoom in | zoom out | fast reversals | longest frame until sharp |
|---|---|---|---|---:|
| WebKit 26.6 · phone, 8 + 11 | 20 / 25 / 28 → **20 / 26 / 27** | 26 / 172 / 190 (27 %) → **19 / 26 / 28** | 24 / 93 / 100 (23 %) → **20 / 30 / 32** | 660 → **127** |
| WebKit 26.6 · iPad, 2 + 11 | 24 / 27 / 29 → **24 / 34 / 35** | 30 / 187 / 189 (27 %) → **27 / 36 / 37** | 34 / 214 / 224 (33 %) → **30 / 43 / 47** | 363 → **156** |
| WebKit 26.6 · Mac 1440, 2 + 11 | 39 / 225 / 306 (33 %) → **35 / 43 / 43** | 145 / 212 / 216 (70 %) → **36 / 46 / 47** | 141 / 265 / 303 (87 %) → **41 / 52 / 67 (5 %)** | 455 → **230** |
| WebKit 26.6 · Mac 2560, 2 + 11 | 80 / 103 / 116 (88 %) → **92 / 101 / 118 (91 %)** | 93 / 268 / 300 (94 %) → **93 / 128 / 132 (82 %)** | 90 / 292 / 305 (92 %) → **99 / 113 / 121 (92 %)** | 504 → **257** |
| Chromium, Safari path · phone, 8 + 11 | 17 / 18 / 20 → **17 / 18 / 20** | 17 / 97 / 105 (9 %) → **17 / 19 / 19** | 17 / 58 / 58 (8 %) → **17 / 18 / 18** | 314 → **47** |
| Chromium, Safari path · iPad, 2 + 11 | 17 / 64 / 78 (9 %) → **17 / 21 / 24** | 16 / 147 / 181 (12 %) → **17 / 21 / 22** | 16 / 199 / 207 (15 %) → **17 / 20 / 20** | 376 → **91** |
| Chromium, Safari path · Mac 1440, 8 + 11 | 17 / 108 / 216 (33 %) → **17 / 22 / 25** | 24 / 142 / 152 (45 %) → **17 / 21 / 23** | 63 / 225 / 235 (74 %) → **17 / 20 / 21** | 299 → **138** |
| Chromium, Safari path · Mac 2560, 2 + 11 | 17 / 20 / 21 → **17 / 22 / 26** | 16 / 123 / 154 (18 %) → **17 / 21 / 23** | 16 / 123 / 125 (15 %) → **17 / 20 / 22** | 218 → **147** |
| Chromium, own path · phone, 8 + 11 | 30 / 36 / 36 → **17 / 19 / 21** | 32 / 47 / 50 → **17 / 18 / 20** | 31 / 48 / 67 (3 %) → **17 / 18 / 18** | 251 → **27** |
| Chromium, own path · iPad, 2 + 11 | 85 / 109 / 111 (91 %) → **17 / 22 / 25** | 89 / 108 / 124 (82 %) → **17 / 22 / 22** | 89 / 125 / 127 (92 %) → **17 / 21 / 21** | 212 → **68** |
| Chromium, own path · Mac 1440, 2 + 11 | 149 / 212 / 242 (91 %) → **17 / 32 / 33** | 139 / 195 / 211 (82 %) → **23 / 51 / 59 (6 %)** | 132 / 178 / 211 (92 %) → **17 / 37 / 45** | 394 → **113** |
| Chromium, own path · Mac 2560, 2 + 11 | 157 / 260 / 336 (100 %) → **17 / 29 / 32** | 166 / 255 / 261 (82 %) → **32 / 42 / 44** | 156 / 234 / 266 (92 %) → **28 / 35 / 36** | 508 → **121** |

**Classic**

| | zoom in | zoom out | fast reversals | longest frame until sharp |
|---|---|---|---|---:|
| WebKit 26.6 · phone, 2 + 11 | 19 / 25 / 27 → **21 / 32 / 35** | 26 / 163 / 184 (27 %) → **22 / 31 / 41** | 25 / 100 / 104 (18 %) → **23 / 31 / 31** | 657 → **128** |
| WebKit 26.6 · iPad, 2 + 11 | 35 / 52 / 53 (6 %) → **31 / 43 / 44** | 46 / 263 / 295 (42 %) → **36 / 46 / 55 (3 %)** | 47 / 267 / 279 (36 %) → **35 / 44 / 45** | 973 → **256** |
| WebKit 26.6 · Mac 1440, 2 + 11 | 39 / 441 / 1012 (36 %) → **34 / 42 / 56 (3 %)** | 99 / 389 / 785 (67 %) → **36 / 51 / 57 (6 %)** | 144 / 280 / 334 (85 %) → **36 / 51 / 52 (5 %)** | 496 → **234** |
| Chromium, own path · Mac 1440, 2 + 11 | 174 / 223 / 237 (94 %) → **17 / 24 / 29** | 134 / 223 / 237 (82 %) → **21 / 54 / 56 (6 %)** | 129 / 212 / 216 (92 %) → **22 / 42 / 42** | 584 → **248** |

No step of these gestures paints the scene any more, in any browser: 0 of 123 instead of 18 to 123. (Your own turn, while you may walk. The other moments: 3.6.) On Mac 2560 in WebKit this machine needs 75 to 100 ms just to show a
changed canvas (`floor.cjs`), whatever is drawn. The experiments reach that floor. The longest frame that remains is the one that shows the sharp picture: one full paint.

**A second machine confirms it.** GitHub's runner is slower and has another WebKit (26.0). Two fighters and eleven NPCs, as shipped → **with E1 to E5**,
[run 51670172919](https://github.com/Dsoto1/arena/actions/runs/51670172919):

| | zoom in | zoom out | fast reversals | pinch out |
|---|---|---|---|---|
| phone | 27 / 56 / 71 → **27 / 35 / 41** | 31 / 236 / 240 → **25 / 30 / 42** | 30 / 159 / 236 → **27 / 35 / 78** | 30 / 240 / 423 → **27 / 30 / 32** |
| iPad | 54 / 68 / 72 → **54 / 60 / 64** | 70 / 447 / 624 → **56 / 68 / 88** | 70 / 465 / 503 → **67 / 120 / 120** | 75 / 489 / 498 → **60 / 98 / 102** |
| Mac 1440 | 113 / 617 / 883 → **91 / 131 / 136** | 252 / 602 / 874 → **102 / 119 / 176** | 252 / 669 / 695 → **107 / 128 / 144** | 178 / 618 / 720 → **102 / 149 / 153** |

The shipped Mac figures come from [run 51630063518](https://github.com/Dsoto1/arena/actions/runs/51630063518), because in the later one the browser closed by itself before
the shipped page was done (section 5.6).

**How long until the picture is sharp again after zooming in**, and the longest frame on the way (the duel, three runs, `settle.cjs`):

| | as shipped | with the experiments |
|---|---|---|
| WebKit 26.6 · phone | 1613, 1024, 1083 ms · longest 378, 281, 323 | 646, 767, 445 ms · longest 141, 154, 91 |
| iPad | 1737, 853, 1453 ms · longest 499, 173, 396 | 868, 597, 486 ms · longest 147, 120, 90 |
| Mac 1440 | 1260, 1348, 1192 ms · longest 337, 313, 303 | 983, 589, 629 ms · longest 188, 123, 118 |
| GitHub, WebKit 26.0 · phone | 1493, 1963, 1582 ms · longest 600, 664, 325 | 853, 864, 689 ms · longest 151, 78, 134 |
| iPad | 3636, 2623, 2619 ms · longest 1046, 550, 530 | 1903, 1405, 1126 ms · longest 275, 205, 128 |

After zooming **out** GitHub's machine needs 1.6 to 4.1 s today and 0.1 to 0.2 s with the experiments, because the home view's layers are kept.

**The first zoom of a turn** needed an addition to E2 and E3 on 25 December (commit `d2265789`): 3.5. The tables above are older. They stay valid, because the addition only acts while the view glides.

**A mistake of mine that the second machine found.** The first version of E2 cut the layers into very small portions. Every portion also costs a fixed amount:
the light layer has a wide blur that the browser computes again for each one (16 portions take four times as long as one). On GitHub's machine that
meant 5 to 8 s until sharp, worse than today. Now the light is painted in at most four portions, the other layers in at most eight. The table above is the
corrected version.

**What got only partly better:** the gliding camera (3.2 and 4.5; E10 halves the frames over 50 ms on Apple's engine, and the longest ones stay). **What the zoom experiments hardly change:** the frame rate of a whole match, that is the panels' matter (4.6). Eight computer players in Chromium at 2×, where the
camera moves most, three rounds of 25 seconds, as shipped and with the experiments in turn: iPad 26, 32, 24 → 29, 30, 29 frames a second, Mac 1440 23, 27,
21 → 27, 26, 26. In the full view and at 1.4× they are equal too. (Runs of 12 seconds scatter by a quarter either way. I first read a loss into two of them.)

### 6.2 Each proposed change

| | What it does | Gain | Cost and risk | Replaces |
|---|---|---|---|---|
| **E3** `e3-wide.js`, off: `flavius_e3off` | Three pictures made while nothing happens: the arena, the close-up and the scenery round it. A zoom step only copies them, also while the view glides | No step paints the scene, in the first zoom of a turn neither. Removes 4.1, 4.2 and 4.3 | About 4 screens of memory (iPad 16 MiB, kept; today a zoom-out allocates 22 and fast reversals 51 MiB every time). Largest change, touches the most-wrapped functions. Only in your own turn, in the day arena with stands, not online. (Since 25 December in the whole of that turn; before, as 447, only while you may walk.) In a match nobody here plays it paints the scenery round the board between the others' moves, for E15 | 447 and 445's copy. 448's four copies could follow (24 to 29 MiB) |
| **E2** `e2-settle.js`, off: `flavius_e2off` | Paints the sharp layers in small portions and shows them in one go. Keeps the home layers while zoomed | The sharp picture comes in about half the time, without a long freeze. The way back needs no painting | At the edges of the portions the resting picture differs by up to 37 of 255, by more than 8 on at most 0.12 % of the pixels (2,698 of 2.2 million, Chrome's own path, Classic with all beasts). The shipped zoom button does the same (up to 21). Paints the light layer in its own way, as the lead's 449 (`wip/claude-shade`) does: check them together | 321's layer-a-frame repaint for free zooms |
| **E1** `e1-amph.js`, off: `flavius_e1off` | Keeps the Amphitheatre picture for both sizes | 300 ms less after a zoom on phones, and its files are no longer unpacked inside a step (210 to 280 ms at iPad size) | 16 MiB more on a phone, 4 on an iPad (section 5.1). Pixels identical | part of 419 |
| **E4** `e4-seam.js`, off: `flavius_e4off` | Lets two layers meet on a whole pixel | Removes the dark hairline (section 7) | None found. At rest at most 1 of 255 on 0.01 % of the pixels | one line of 448 |
| **E5** `e5-release.js`, off: `flavius_e5off` | Gives the board's pictures back when a menu covers the board or the tab is hidden | iPad 146 → 13 MiB at the menu | One full repaint when the board returns | nothing |
| **E8** `e8-cells.js`, off: `flavius_e8off` | Keeps each beast that was drawn once, cut out at full size, and scales from that copy | Classic on a Mac: no file is unpacked in a zoom any more. Worst frame 1012 → 273 (in), 785 → 173 (out), 1242 → 176 (pinch). At iPad size only the wait for the sharp picture gets shorter (973 → 602), on a phone nothing changes | 12 MiB at most, 3 for one picture of every kind. It runs on Safari's path only. In WebKit for Linux the pixels at rest are identical. **On Apple's build not at every zoom size** (found by the lead on module 451, [run 51801523143](https://github.com/Dsoto1/arena/actions/runs/51801523143): 3 of 108 cells). Where width and height shrink by exactly the same factor, about 3 sizes in 100, WebKit scales the whole sheet instead of the cell alone, and from a copy a third of the beast's pixels come out a little different. **Module 451 cuts such a size from the file when the view rests**; the experiment does not. On Apple's build none of 108 cells differs with it, and none of 31 such sizes ([run 51810559677](https://github.com/Dsoto1/arena/actions/runs/51810559677)). (Chromium shrinks pictures in another way: forced onto that path it shows outlines that differ by up to 54 of 255. Players never get that combination.) | one line of 312 |
| **E9** `e9-sharp.js`, off: `flavius_e9off` | A figure that must wait for its sharpening no longer asks for a paint while the zoom moves | Classic, every browser: half the paints between two notches of a mouse wheel, one and a half times the pictures in the zoom button's zoom (4.8). Nothing in a continuous gesture | nothing; the figures are sharpened by the same paints as before | the request in `346-v103board.js:56` |
| **E10** `e10-glide.js`, off: `flavius_e10off` | Keeps the two sliding pictures in use while the camera glides: lit tiles get a name, the slow end of a glide is not taken for a stop, a glide's misses do not switch a picture off | On Apple's engine frames over 50 ms 100 → 48 of 622, a fifth to a third off the median frame at 2.4×. Here (3.2): a fifth to nearly a half off the median frame in Chromium at iPad and Mac size, 0 to 20 % in WebKit. Removes causes 3 to 5 of 4.5, not 1 and 2 | Found none. Every pixel of a glide compared with a live drawing (`glide-parity.cjs`): the shipped page differs from it by up to 71 of 255, E10 by the same. Only on Safari's path | nothing. Touches 399 and 401, 420's rest rule and 423, during a glide only |
| **E14** `e14-first.js`, off: `flavius_e14off` | The small way to the first zoom of a turn: one copy of the canvas when a zoom in begins, laid where the view is. In the whole of your own turn (3.6) | After a move 4 to 6 of 30 steps are painted live instead of 30, after an attack 5 or 6 instead of 11 to 13, in a real pinch none of 10 instead of 2. The longest frame while the picture comes to rest after a move: 203 to 261 ms instead of 443 to 593 (GitHub's Mac). The steps of 4.2 stay | One canvas more, kept (iPad 4 MiB, Mac 8), and 445 makes no copy of its own then. Flavius's box stays in the picture until the zoom rests, as with 445's copy today (7). No picture out of place in any frame of a glide, at rest as the shipped page (`rest-look.cjs`). Only on Safari's path. Zooming out it changes nothing (the lead's control: 19, 20, 36 and 36 of 40 steps live, with it and without). **One flaw, found on 25 December while planning the module (`near-place.cjs`):** the experiment lays its picture outside 447. If the panels are rebuilt in the middle of a zoom that began close up, and the same zoom then goes out, 447 lays a picture in the wrong place: 24 to 32 % of the picture for three steps at iPad size, 23 % for one at Mac size, until the zoom rests. The shipped page is right there (under 2 %). The module has to stand inside 447, then it does not happen. **Built so as module 450** with the lead's six conditions (`wip/claude-zoom18a`, C9-zoom18a) | nothing. Not needed any more once E3 is in |
| **E15** `e15-back.js`, off: `flavius_e15off`, needs E3 | For zooms while the others act: one picture of the scenery behind everything that moves (rim, stands, tiles, walls), painted in the first step and laid under the live figures in every step | In a running match the middle step takes half as long: 56 → 29 ms at iPad size, 72 → 34 at Mac size (Chromium, 3.6). The scenery is painted once a zoom instead of in every step | One canvas more (iPad 4 MiB, Mac 8). While the zoom lasts the spectators hold their pose and the scenery is as soft as 445's enlarged picture. It stands aside at night, in the Ludus, without stands, and while a dead spectator is carried off. Checked for being out of date (`back-fresh.cjs`): 509 stored pictures from running matches, every pixel against a fresh one, phone to Mac size, both engines, 3 or 26 spectators, one of them killed in two of the runs. None differs by more than 1 of 255. The check found three gaps on the way, all closed: spectators still walking to their seats, a fan's flag painted before its picture had loaded, and Flavius's podium left in the picture after a spectator had died. Nothing that is drawn in front of a figure today gets behind one: only the four lowest layers are in the picture | nothing |
| **E7** `e7-panels.js`, off: `flavius_e7off` | The panels keep their styles while they are brought up to date | Chromium: 365 → 15 objects laid out for nothing in every update. Apple's engine: an update 99 → 68 ms at Mac size, nothing at iPad size. By itself no clear gain in a match, but E11 and E13 build on it | None found: not one pixel and none of 1,730 computed styles differ, at phone, iPad and Mac size in Chromium, iPad and Mac size in WebKit (`panel-parity.cjs`) | nothing. In the game: the style sheets that name the panels, or a few lines in 405 |
| **E13** `e13-bar.js`, off: `flavius_e13off`, needs E7 | While a computer player acts, the command bar is brought up to date like the other panels: only what differs is carried over | An update costs half (99 → 49 ms at Mac size, 81 → 34 at iPad size). Helps the old panels as well | None found: after every update compared with a freshly built bar, no pixel differs, at four screen sizes in Chromium and three in WebKit (`bar-parity.cjs`), and no element, with one exception the lead found on GitHub's Mac at iPad size: 4 of 1,276 elements, the two focus buttons, differ in the name a screen reader speaks. 220 gives such buttons their name 150 ms after a bar is built. The patched bar keeps it, a freshly built one does not have it yet. On a person's own turn the bar is built as today | the full rebuild of `#actions` in 07-ui, during computer turns |
| **E12** `e12-unseen.js`, off: `flavius_e12off` | While a computer player acts, a panel more than 400 px outside the window waits until it comes near | Upright iPad: an update 81 → 48 ms, the match 23 → 38 frames a second | When you scroll there, the first frame that shows it is up to date (`unseen-check.cjs`, 6 of 6 times in Chromium and in WebKit; 13 of 13 and 10 of 10 with an earlier version). The keyboard's focus moving into it brings it up to date too, and on a person's own turn nothing waits. **The lead's three conditions are in it since 25 December:** (1) A phone held sideways keeps the panels in a drawer (86). Opened during a computer's turn it used to show the gladiator before (the version before: 6 of 6 times). Now opening it brings the panels up to date first: 12 of 12 times with the lead's check, 6 of 6 in Chromium and in WebKit with mine. (2) The line that says whose turn it is, which a screen reader reads out, never waits. (3) All panels that come back at the same moment share one update, two at the most. The price: after a jump from the page's end to its top the first frame takes 37 to 62 ms, without E12 15 to 24 (Chromium, iPad and Mac size). What remains: a screen reader or a page search during a computer's turn can read a board a few seconds old | nothing |
| **E11** `e11-layers.js`, off: `flavius_e11off`, needs E7 and E13 | Each panel, and in the player board the figure, the weapons and the head, gets a layer of its own (`will-change: opacity`) | An update inside a turn costs nothing any more, one that passes the turn on costs more (4.6) | Alone it makes things worse. One colour step of 255 on up to 23,692 pixels at Mac size. Tooltips and hover effects at 30 places: no difference (`hover-parity.cjs`). Memory: 6 to 9 MiB a buffer at Mac and iPad size, 2 to 5 on a phone; an iPhone or iPad short of memory ignores the hint. Only on Safari's path | nothing |

**Pixels at rest** (`parity.cjs`, five views, all eleven NPC kinds): E1, E3, E4 and E5 together differ from the shipped page by at most 1 of 255, on at most 0.04 % of the pixels, in one of the five views (E1 alone by nothing). E8 and
E9 change nothing where a player would meet them, with one exception for E8 on Apple's build (its row above): E9 none at all in Chromium, and in WebKit one pixel of 1.2 million by more than 8, which is what the shipped page shows against
itself there. Every larger difference comes from E2.

**Pictures while the view moves** (`move-look.cjs`: every frame of a zoom against a live picture, both engines, phone to Mac size, 48 zooms): with E1 to E5, E8, E9 and E15 (a second zoom, after a move, before coin or card, while aiming, in another player's turn) and with E14 alone in your own turn, every picture is
in its place. One frame in Chromium at phone size is off by one pixel, on the shipped page too.

**The picture at rest after a zoom is as good as the shipped page's** (`rest-look.cjs`: the first zoom of a turn, the picture on the screen against the next drawing of the same view, both engines). In Chromium the first sharp picture after a move often differs a little from the next drawing: at edges, mostly of the benches, up to 585 pixels by 9 to 23 of 255.
The shipped page does this too: at iPad and Mac size in all 25 zooms after a move, at phone size in 8 of 15. With the experiments it happens every time, in the same places and by the same amounts (pixels as shipped against with them: phone 415, 29, 584 against 415, 29, 585; iPad size 222, 137, 247 against 228, 137, 256; Mac size 176, 2, 187 against 176, 2, 186). I have not looked for the cause.
In WebKit it is never more than 2 of 255, with and without them. E2 leaves more pixels off by 1 or 2. Nobody can see any of it.

(The version of this report before 25 December said "once the view rests, the largest difference is 2 of 255". That came from `move-look.cjs`, which draws a live picture after every step and so fills the stored layers itself. It could not see all of this. On 25 December it did find it once in four glides, with the experiments and on the shipped page: thin edges of the benches, 137 and 245 pixels by at most 15 of 255.)

The same runs show E2's gain. Longest frame while the picture comes to rest after a move, as shipped → with the experiments: Chromium (ten zooms each) phone 250 to 385 → 22 to 33 ms, iPad size 384 to 568 → 54 to 86, Mac size 189 to 330 → 54 to 73; WebKit (five each) phone 422 to 481 → 57 to 102, iPad size 461 to 787 → 83 to 103.

**When the board changes in the middle of a zoom** (`stale-look.cjs`, both engines, iPad size): the board is changed after the third of ten steps. After a line in the match's log, a gladiator's wound, a beast's wound or a net thrown over a beast, the very next step draws the figures afresh, with E14 and with the whole set.
Once the view rests, 0 pixels differ from a live drawing. A change that the key does not know (another colour for a gladiator, without a line) does not end the picture: the next steps still show the old one, and the sharp picture at the end shows the new one. (`stale-look.cjs`, the case `colour`: the seven steps after the change were still laid, and at rest no pixel differed from a live picture.)
**A mistake of mine came out here:** until this check my key read a field the game does not have (`S.log`; the lines are in `S.logLines`) and took a gladiator's hit points for one number, where the game keeps them by body part. So a new line did not end a stored picture, although I had written that it does. Both are corrected.
In your own turn every action writes a line, so nothing slips through any more. The shipped 445 and 447 use neither field.

**Tests that must keep passing**: tcover448, tzoom447, tzoom444, tv91r, tv92p, tv99z, tv101e, tv111c, tv66, tv88 (there is no `tv88.js`; I ran m and r). On this machine, always on the built page with the
experiment files added (`page.sh`):

| Loaded | Pass | Fail |
|---|---|---|
| **E1 to E5, E8 to E10 and E15** in their final form | tzoom444, tv111c, tv99z (one part needs a line, below), tv101e, tv66, tv88m, tv88r, tv91r, tv92p, tv107p, tv107f, tv103c | tzoom447, as it must: it checks 447's own pictures, and E3 replaces them. It has to be rewritten together with E3. tcover448, because of its reference picture (below) |
| **E14 alone** | tzoom444, tzoom447, tcover448, tv111c, tv99z, tv101e, tv66, tv88m, tv88r, tv91r, tv92p | none |
| **E14 on the lead's page with the lighting fix** (`wip/claude-shade`) | tzoom444, tzoom447, tcover448, tv91r, tv92p, tshade449 | none |
| **E7, E11, E12, E13** in their final form | 34 of the 37 tests that touch the panels: tmisc45, ttut, tv53, tv63, tv64, tv66, tv71, tv73, tv75, tv84, tv84u, tv86, tv87x, tv88h, tv88m, tv88r, tv89c, tv89h, tv90b, tv93a, tv93i, tv96a, tv96d, tv98c, tv99g, tv100h, tv100rp, tv100x, tv101e, tv101r, tv102c, tv103a, tv103c, tv107r | tv100fh ("B sim tip after entering"), tv88p and tv95p. All three fail on the untouched page here too, for reasons outside the page (below) |

- **tcover448 needs one more line together with E2.** It failed in 3 of 12 runs of an earlier round and in the one run of the last: up to 4 % of the picture differed where 3 % are allowed. The pictures during the zoom were right. The still picture
  that the test compares them with was not sharp: the game paints one stale layer per sharp draw (`Z101.budget`) and only stretches the others. With a reference that may paint them all, twelve of twelve
  runs give the same 1.9, 2.1 and 1.0 %. The untouched page passed eight of eight.
- **tv99z needs one more line together with E15.** Its fourth part compares two ways of drawing the zoomed ground, the old one and the game's. E15 can lay its picture in both. Then the test compares that picture with itself and fails (2.2 against 2.5 ms, where the old way otherwise takes 24 to 30). Nothing gets slower.
  I saw it with an earlier version of E15 and could repeat it. It passes three of three times now, because E15 has no scenery from E3 in that test and stands aside. In the game that part has to switch E15 off; with it off it passes three of three times too.
- **tv111c** can fail by itself, on the shipped page as well. I count it as the lead has repaired it on `wip/claude-tests`: three of three runs each with E10 and with E14.
- **The three that fail without my files too.** tv88p: this container has no font for some signs and takes another one, wider than the box. tv95p: this kind of machine; it fails here on v1.17's page as well and passes on GitHub. tv100fh: a gap in the test itself. In the guided first week the event is in Verona, the test does
  not pay the way there, and so the tip it waits for never comes.
- **E10 alone:** tv103c, tcover448, tzoom444, tzoom447, tv107p, tv107f, tv92p. **E9 alone:** tv103c, tzoom444, tzoom447, tcover448, tv111c. All pass.
- **The three failures say nothing about the experiments.** tv95p compares how long pictures take to unpack, tv88p finds a Manager window 7 px too wide on a phone, tv100fh misses a tooltip in the simulator. They fail the same way without any experiment.

### 6.3 Designed, not built

- **E6, the gliding camera's long frames.** The next fighter is known before the camera starts. So the stone layers for the place where it will end can be painted beforehand, in portions as E2
  does it, while the current fighter still acts. The glide then changes over to them on the way instead of painting them in the middle. 330 already keeps a second set of layers for the zoom button
  that could serve. With E1 and E10 that would leave no long frame in a glide. Its own work package.

## 7. What you can see: flicker and small faults in the beta

| What | Cause | Fixed by |
|---|---|---|
| An empty podium of Flavius's box appears while zooming and vanishes at rest | 448 paints its copy without the box but with its base (`448-cover.js:45`) | E3 lays plain scenery over it, E15 leaves the step to the game until it can. As long as E3 has no picture of the scenery (the first moments of a match, or while a dead spectator is carried off) the box travels with a zoom in, as with 445's copy today |
| A thin dark vertical line on the sand, left and right, while zooming out | 448's light copy overlaps the light layer by one or two pixels | E4: contrast 9.6 → below the sand's own grain |
| The picture gets softer with every slow notch | 447 copies a canvas that is already soft (4.3) | E3 keeps the sharp copy |
| A gladiator who changes weapon shows a flat picture in the hand | the fitted kit has no drawing for it | C4, see CAST.md |

I found no blank frames and no missing layers in the gestures I recorded.

## 8. What needs no work

The board at rest. The number of fighters while zooming. Enhanced against Classic without beasts: no measurable difference while zooming (with beasts: 4.7). The shipped
fighter and NPC pages: small, within their limits, never evicted.

## 9. Against your targets

| Target | Here |
|---|---|
| 60 frames a second where hardware permits | While zooming, with the experiments: yes in Chromium, and yes in Apple's WebKit on GitHub's Macs (median 16 to 17 ms, two frames of 828 over 50). In the first zoom of a turn: as shipped the worst case, with the experiments yes (3.5). While the others act: closer, not reached (3.6). While the camera glides to the next fighter, and in a match with many computer players: not yet |
| No visible flicker | Two small faults, both fixed in the experiments |
| Fighters within 4 ms (median) | Chromium: yes, 4.3 to 4.9 ms for eight fighters and eleven NPCs together, about 2.6 of it for the fighters (from the difference to two fighters). WebKit without a graphics chip: no, 12 to 19 ms together, 6 to 9 for the fighters. With E3 a zoom step paints no figure at all, so there it no longer matters |
| No frame above 50 ms because of fighters while zooming | Enhanced: met. The pictures already contain them. Classic with beasts on a Mac: no, up to 1.4 s as shipped here and 0.85 s on GitHub's Mac (4.7). E8 removes that |
| No loss of quality | At rest E1 is identical to the pixel. E3 and E4 differ by at most 1 of 255 on at most 0.04 % of the pixels. E2 see 6.2. While moving, less blur than today |
| Stable memory over many matches | Yes, no climb. E5 lowers it |

## 10. Proposed order

1. **First the device check**, part D above all. If your Mac shows what GitHub's Macs show, **the panels move to the front**: they are the only item here that v1.18 made worse than v1.17 without giving something back. (The end of a zoom is worse too, longer and later sharp. That is the price of a smoother zoom, and E1 and E2 take most of it away: 3.7.) E7, E12 and E13 (not E11 at first, see 4.6) would go
   in as one module with a switch for each, after Astra's review (they touch Astra's style sheets, although no pixel changes), and could be in v1.18a. If you feel no difference, they can wait for v1.19: they help v1.17's look as well.
2. **E14, E8 and E9: small, separate, no change at rest.** E14 takes the stutter out of the first zoom of a turn, out of the start of every pinch, and out of zooming before you walk and while you aim. E8 and E9 help Classic, which is the default. **All three are built**, as modules 450, 451 and 452 on `wip/claude-zoom18a` (the owner's go of 25 December), and wait there for the lead's review and Astra's look.
3. **E3, E4 and E15 together, as one module.** They remove the stall, the middle steps and both visible faults, in your turn and, for the scenery, in the others' turns too. This is also the moment to fold
   the zoom modules: today six of them wrap the same functions (294, 321, 330, 445, 447, 448; finding T1 of the health report). E3 makes 447, 445's copy and E14 unnecessary.
4. **E2 with E1.** The sharp picture without long frames.
5. **E5.** Small and separate too. First, if a device reloads the page by itself.
6. **E10, then E6, the gliding camera**, as its own work package after 3 and 4, because it can use their pictures. E1 already takes the longest frame out of the first glide.

3 to 6 are v1.19. Every step gets its own switch, its own test and a round on your devices. `tzoom447` checks 447's own pictures, so it has to be rewritten together with E3.

**Not proposed, because it would be a decision about the look or the pace:** fewer updates of the panels a second, or plainer panels. Half the updates bring 19 → 26 and 23 → 30 frames a second, less than the
experiments that keep everything as it is.

## 11. What cannot be measured here

Safari's frame times on your own devices. GitHub's Macs run Apple's engine, but they are virtual machines, and there is no iPhone or iPad among them. A pinch with two real fingers in any WebKit (3.5). The graphics chip's part, above all in painting the panels (4.6). Apple's
memory limit for a tab, and when it reloads the page. Heat and battery saving over a long session. Whether the 2.5 GB of section 5.5 exist there.

## 12. Repeat it

Everything is under `tools/plans/soldier-review/board/`; [the tools' README](../../../../tools/plans/soldier-review/README.md) explains each one and
how to get WebKit 26.6.

```sh
sh matrix.sh <out dir>                                    # 3.1: all 72 combinations
node table.cjs <out dir>                                  # …as a table
node raster.cjs <page> retina,ipad 3                      # 4: painting time by layer
PAN=2.4 COUNT=2 node raster.cjs <page> ipad 2             # 4.5: the same for the gliding camera
node coverage.cjs <page>                                  # 4.2: views the stored pictures cannot fill
node first-zoom.cjs <page> phone,ipad,retina              # 3.5: the first zoom of a turn (EXP=e14-first.js: with the small fix)
node pinch.cjs <page> phone,ipad                          # 3.5: a pinch with two fingers through the browser's own input (Chromium only)
KINDS=drawn,choice,aim,other node first-zoom.cjs <page> phone,ipad,retina   # 3.6: at four moments that stand still (DIR=out: zooming out)
KINDS=button DIR=out node first-zoom.cjs <page> phoneL    # 3.6: out of the automatic close-up of a phone on its side
OWN=3 node match-zoom.cjs <page> ipad,retina              # 3.6 and 3.7: zooming in a running match (PAGE=<v1.17's page>: the live game; WATCH=1: nobody here plays)
SPECT=40 …                                                # every probe that plays a match: with spectators (auto: as many as the menu gives; none otherwise)
EXP=… node stale-look.cjs <page> ipad                     # 6.2: what a stored picture shows when the board changes in the middle of a zoom
EXP=…,e15-back.js,e3-wide.js node back-fresh.cjs <page> ipad   # 6.2, E15: is the stored scenery ever out of date? (KILL=1: a spectator dies; OUT=<folder>: a picture of every difference)
EXP=e14-first.js node near-place.cjs <page> ipad,retina   # 6.2, E14: is every step in its place when the panels are rebuilt in the middle of a zoom (FULL=1: the whole picture)
EXP=… node rest-look.cjs <page> phone,ipad                # 6.2: the picture at rest after a zoom against the next drawing of the same view (DETAIL=classic; LS='key=1;…': switches)
EXP=… node late-box.cjs <page> phone,ipad                 # 7: Flavius's box, when a zoom begins before E3's picture of the scenery is there
EXP=…,e15-back.js,e3-wide.js node look-why.cjs <page> ipad     # 6.2, E15: how often does its look change in a match, and why
EXP=e14-first.js node move-look.cjs <page> phone,ipad     # 6.2: is every picture of a gliding zoom in its place?
ALL=1 COUNT=2 node raster.cjs <page> ipad,retina 3        # 4: all four gestures
node unpack.cjs <page> retina classic 3                   # 4.7: files unpacked inside a gesture (WebKit)
PATHX=own node paints.cjs <page> desktop,retina classic 3  # 4.8: how often the board paints, and who asks for it
node pan.cjs <page> phone,ipad,retina 1.4,1.6,2.4         # 3.2
node glide-parity.cjs <page> ipad                         # 6.2, E10: every pixel of a glide against the live drawing
node glide-rest.cjs <page> ipad,retina 1.6                # 4.5: which stored picture is used, built or resting in every frame
node reuse-path.cjs <page>                                # 6.2: are the stored pictures used as often as before?
node panel-cost.cjs <page> retina                         # 3.3 and 4.6: a match, the variants in turn (EV=familia: one the menu can start)
node panel-idle.cjs <page> retina                         # 3.3: what do the panels cost while nothing is written into them? (LS='flavius_panel440off=1;flavius_ui443off=1': the old ones)
node panel-step.cjs <page> retina                         # 3.3 and 4.6: one update, again and again, in a stopped match
node mac-sample.cjs <page> retina                         # 4.6: Apple's profiler on a match (a Mac only)
node bar-parity.cjs <page> ipad,retina,phone              # 6.2, E13: every command bar against a freshly built one
node unseen-check.cjs <page> ipad,phoneL                  # 6.2, E12: is a panel up to date in the frame in which it comes into view? (phoneL: in which its drawer opens)
node hover-parity.cjs <page> retina                       # 6.2, E11: tooltips and hover effects with and without it
node page-cost.cjs <page> ipad 1                          # 3.3 and 4.6: the page around the board
node panel-render.cjs <page> ipad                         # 4.6: script and layout of one rebuild
node panel-same.cjs <page> ipad                           # 4.6: how much of a panel an update really changes
node panel-trace.cjs <page> ipad,retina                   # 4.6: style, layout, paint and raster of an update (Chromium)
node panel-parked.cjs <page> ipad                         # 4.6: are the styles worked out while the panels have no id? FORCE=1 is the control
node panel-parity.cjs <page> ipad,retina,phone            # 6.2, E7: every pixel and computed style with and without it
node memory.cjs <page>                                    # 5
node events.cjs <page> ipad 5                             # 5.4
node ci/closed.js <page>                                  # 5.6: memory and last words of a browser that stops
node replay-mac.cjs <folder with v1.07, v1.08b, v1.10>    # 2.1: the owner's October recordings, replayed here
node settle.cjs <page> phone,ipad,retina                  # 6.1: how long until sharp (ci/settle.js on GitHub)
EV=familia node settle.cjs <page> phone,ipad 3            # 3.7: the same in a match, on your turn (runs on v1.17's page too)
EXP=e1-amph.js,e2-settle.js,e3-wide.js,e4-seam.js,e5-release.js,e8-cells.js node frames.js <page>   # 6.1
EXP=e8-cells.js DETAIL=classic NPCS=1 node parity.cjs <page> retina        # 6.2: every pixel at rest (PATHX=own: Chrome's own path)
```

`ci/mac-*.js` holds the same probes for one of GitHub's Macs, each short enough for the time limit there: `mac-retina`, `mac-ipad`, `mac-phone`, `mac-pan`, `mac-unpack`, `mac-settle` (zooming), `mac-move`,
`mac-move-ipad`, `mac-move-phone` (the first zoom of a turn), `mac-turns`, `mac-turns-ipad`, `mac-turns-phone`, `mac-match-zoom`, `mac-match-zoom-ipad` (3.6), `mac-zoom117`, `mac-zoom117-ipad` (3.7), `mac-cost`, `mac-cost-ipad`, `mac-cost-old`, `mac-real`, `mac-real2`, `mac-real2-ipad`, `mac-real3`, `mac-real3-ipad` (a match, 3.3), `mac-step`, `mac-step-ipad`, `mac-step-phone`, `mac-step2`, `mac-step3`, `mac-step3-ipad` (one update), `mac-sample` (the
profiler), `mac-panels` (the first, cold comparison). They need the job from `wip/claude-shade`.

`PW_BROWSER=webkit` runs any of them in WebKit. Results go stale when the page changes: name the commit with every number.
