# C3-perf: the board on the v1.18 page. What is slow, why, and what helps

Claude (Opus), 24 December 2026. For the owner, Claude (lead) and Astra. Branch `wip/opus-fighter-perf`. The page measured is the one the
beta was built from (`42f06fd`). The game, the beta and the live site are unchanged: every experiment is a separate script, loaded after the
game by the test tools.

**No number here comes from an iPhone, iPad or Mac.** Section 2 says what that means. The owner's own check is in
[DEVICE-CHECK.md](DEVICE-CHECK.md).

## 1. In short

1. **Zooming stutters because about a third of the steps paint the whole scene again.** The game keeps pictures of the board for zooming, but in
   31 to 35 of 100 views they do not fill the screen. Between 1.2× and 1.6× it is 43 to 73 of 100.
2. **That can be removed.** With my experiments no step paints the scene any more. Worst zoom-out frame in WebKit: iPad size 378 → 46 ms, Mac
   size 173 → 60. On GitHub's machine, with another WebKit version: 581 → 104 and 874 → 146.
3. **The stall at the start of a zoom-out** is the game painting the whole home view inside the first step. The experiment paints it earlier,
   while nothing happens.
4. **The ≈395 ms frame on Retina** is two full paints in one step. A slow step makes the game believe that a new gesture has begun, and it
   paints the home view a second time on top.
5. **Not solved: the camera gliding to the next fighter while zoomed in.** Every frame of the glide paints the scene, about 100 ms a frame in
   WebKit at iPad and Mac size. This is the largest open item on the board.
6. **New, and it may concern the beta: the redesigned panels of v1.18.** In a match of eight computer-played fighters, WebKit on Linux runs v1.18
   at one fifth (iPad size) to two fifths (Mac size) of v1.17's frame rate. The shadows of the new panels cause it. Apple's Safari paints
   shadows with other code, so it may be harmless there. A two-minute comparison on the Mac will tell (DEVICE-CHECK, part D).
7. **Memory**: the board's pictures take 127 MiB at rest at iPad size and 236 MiB while zooming, and stay in memory at the menu after a match. An
   experiment gives them back (146 → 13 MiB).
8. **The number of fighters does not matter for zooming.** Two, four or eight with all eleven NPC kinds give the same times.

## 2. How this was measured, and what it cannot say

| | |
|---|---|
| Page | `flavius-arena.html` of `42f06fd`, sha256 `62178f28ed408806…`, byte for byte the beta's page |
| Machine | 4 cores (Xeon 2.1 GHz), 16 GB, **no graphics chip**. One browser at a time |
| Browsers | Chromium 159 on its own path · Chromium with the game's Safari path switched on (`flavius_v107safariforce=1`) · WebKit 26.6 for Linux. GitHub's runner: WebKit 26.0 |
| Screens | phone 390×844 @3 · iPad 820×1180 @2 · Mac 1440×900 @2 · Mac 2560×1440 @2 |
| Scene | practice duel, Amphitheatre, the owner's turn; 2, 4 or 8 fighters and all 11 NPC kinds; Enhanced and Classic |
| Gestures | wheel 1× → 2.4× in 10 notches, back out, 12 fast reversals, a pinch out |
| Runs | 3 for every figure. "17 / 109 / 131" means median / 95th percentile / worst, in ms |

- **What holds everywhere:** how many steps paint the scene, how much is painted, how much memory the pictures need, what is drawn at rest.
- **What holds only here:** milliseconds. Compare them within a table, not with a device.
- **WebKit on Linux is Safari's engine without Apple's graphics.** It finds what Safari's logic does. It cannot promise Safari's speed. Just
  showing a changed canvas costs it 35 ms at iPad size and 90 ms at 2560 on this machine (`floor.cjs`). No change to the game can go below that.
- In Chromium and WebKit the clock in the page sees only the drawing commands. The pixels are painted later. The per-layer tables
  therefore read one pixel after each layer, which forces the painting to finish there.

## 3. The board as it ships

### 3.1 Zooming (Enhanced, 2 fighters + 11 NPCs)

In brackets: frames over 50 ms. The other fighter counts and Classic are in [MATRIX.md](MATRIX.md).

| | zoom in | zoom out | fast reversals | worst frame while the sharp picture comes back |
|---|---|---|---|---:|
| Chromium, Safari path · phone | 17 / 19 / 19 | 17 / 109 / 131 (9 %) | 17 / 67 / 85 (8 %) | 301 |
| iPad | 17 / 20 / 20 | 17 / 135 / 142 (12 %) | 17 / 142 / 146 (15 %) | 341 |
| Mac 1440 | 17 / 106 / 149 (33 %) | 20 / 116 / 133 (42 %) | 69 / 224 / 226 (77 %) | 272 |
| Mac 2560 | 17 / 145 / 154 (9 %) | 23 / 191 / 196 (18 %) | 25 / 194 / 197 (21 %) | 398 |
| WebKit 26.6 · phone | 18 / 26 / 28 | 23 / 152 / 162 (24 %) | 23 / 90 / 171 (21 %) | 825 |
| iPad | 35 / 48 / 49 | 39 / 252 / 378 (30 %) | 45 / 287 / 423 (38 %) | 598 |
| Mac 1440 | 31 / 182 / 274 (30 %) | 55 / 147 / 173 (55 %) | 116 / 207 / 219 (82 %) | 339 |
| Mac 2560 | 74 / 84 / 87 | 84 / 240 / 342 | 83 / 262 / 267 | 418 |

### 3.2 The camera on its way to the next fighter

The game has no panning by hand. When it is zoomed in, the camera glides to whoever acts, about 26 frames each time. 2 fighters + 11 NPCs, four
glides, median / 95th / worst.

| | at 2.4× | at 1.6× |
|---|---|---|
| Chromium, Safari path · phone | 18 / 65 / 330 | 21 / 62 / 105 |
| iPad | 37 / 189 / 353 | 37 / 142 / 249 |
| Mac 1440 | 64 / 222 / 398 | 67 / 199 / 314 |
| WebKit 26.6 · phone | 47 / 142 / 287 | 59 / 102 / 121 |
| iPad | 98 / 217 / 817 | 103 / 201 / 241 |
| Mac 1440 | 95 / 183 / 269 | 97 / 206 / 254 |

### 3.3 A whole match: eight computer-played fighters, normal speed

Democritus at Pompeii, seed 4242, full arena view. Frames a second (median frame).

| WebKit 26.6, Linux | v1.17 | v1.18 | v1.18, player board as in v1.17 | v1.18, all new panels off | v1.18 without any shadow |
|---|---:|---:|---:|---:|---:|
| iPad | 5.4 (203 ms) | **0.9 to 1.2** (≈1,080) | 2.0 (470) | 4.7 (230) | 3.3 (362) |
| Mac 1440 | 3.1 (328 ms) | **0.9 to 1.3** (≈820) | 2.3 (424) | 2.8 (389) | 5.3 (227) |

In Chromium the same match runs at 48 to 50 frames a second, with and without shadows. Section 4.6 explains the difference.

### 3.4 At rest

Nothing is drawn when nothing moves: 0 board draws a second. No work is needed there.

## 4. Why: the causes, with profiles

Painting time by layer, finished after each layer, wheel out from 2.4×, median of 3 (`raster.cjs`):

| Step | Chromium, Safari path, Mac 1440 | WebKit, Mac 1440 | WebKit, iPad |
|---|---|---|---|
| 1 · 2.18× | **101**: two full paints. Stands 40, walls 23, highlights 10, decals 5, pieces 3 | **236**: stands 82, walls 51, highlights 22, pieces 9, decals 8 | **308**: stands 136, walls 50, highlights 17, rim 13, pieces 10 |
| 2 to 4 | 9 to 17 | 27 to 31 | 32 to 42 |
| 5 · 1.49× | **65**: scene painted | **142**: scene painted | 33 |
| 6 · 1.35× | **85**: scene painted | **145**: scene painted | 21 |
| 7 · 1.23× | **70**: scene painted | **292** (worst 362): scene **and** home view painted | 27 |
| 8 · 1.12× | 10 | **167**: home view painted | 31 |
| 9 · 1× | 50 | 132 | 117 |

**4.1 The stall at the start.** `src/board/447-wide.js` needs a picture of the whole arena to fill the edges while zooming out. It paints that
picture inside the first step that leaves the close-up. That step holds two full paints.

**4.2 The steps in the middle.** The camera keeps the acting fighter in view, so between 1.2× and 1.6× the screen shows scenery that lies outside
the home view. No stored picture has it, and the game paints the scene. `coverage.cjs` tested every tile and zoom: 31 to 35 % of all views,
43 to 73 % between 1.21× and 1.61×. On a tall iPad the home view has more room at the sides, so fewer steps are hit there.

**4.3 The ≈395 ms frame.** A gesture counts as finished 160 ms after its last change (`Z100.hold`, `src/board/294-v100zoomcam.js:23`). When one
step takes longer than that, the next notch looks like a new gesture. 447 then drops its pictures, copies the already soft canvas and paints
the home view again, on top of the step's own paint. Slow machines are punished twice. Here it is step 7 with 292 ms and up to 362. The lead's
≈395 ms came from a slower shared runner where 15 of 27 steps painted the scene.

**4.4 The sharp picture after a zoom.** `src/board/321-v101board.js` repaints one whole layer a frame (up to 24 screens' worth of painting at Mac
size). Each layer is one long frame, 50 to 270 ms. On phones the Amphitheatre picture is put together again as well (300 ms of the 301 to 825).
The new layers overwrite the home view's layers, so the way back has to paint those too.

**4.5 The gliding camera.** `src/ui/86-v66.js:36` moves the camera 18 % closer each frame and draws. Module 423 keeps pictures for a moving camera
and does find them in 22 of 27 frames, but only for the ground and the stands' base. The rest is painted live in every frame:

| One frame of the glide, ms | highlights and tiles | walls | stands | pieces | floor | decals | together |
|---|---:|---:|---:|---:|---:|---:|---:|
| WebKit, iPad | 23 | 19 | 18 | 13 | 12 | 6 | 98 |
| WebKit, Mac 1440 | 22 | 26 | 28 | 12 | 2 | 6 | 105 |
| Chromium, Safari path, iPad | 20 | 6 | 5 | 11 | – | 5 | 51 |

The first frame is the worst (up to 600 ms): the four stone layers get a new reference point and are painted again.

**4.6 The panels around the board.** The panels are rebuilt four to five times a second in a match of computer players. Three things add up:

- **Shadows.** At iPad and Mac size v1.17 has 7 blurred box shadows in a match, v1.18 has 126: 97 in the new player board
  (`src/ui/440-playerboard.js`), the rest in 441 to 443. On a phone it is 6 and 28, because the player board has its own tab there. With both new looks switched off (`flavius_panel440off`, `flavius_ui443off`) v1.18 is
  as fast as v1.17. **Why this may not matter in Safari:** on Linux WebKit blurs every shadow again at every repaint, over the whole box
  (`GraphicsContextSkia::fillRectWithRoundedHole`). Apple's version either stretches a small stored template (`ShadowBlur`, tiled) or lets the
  graphics chip do it (`GraphicsContextCG::canUseShadowBlur`). I read this in WebKit's source. I cannot measure it here.
- **Script and layout.** One rebuild costs 25 → 34 ms in Chromium and 33 → 52 ms in WebKit (v1.17 → v1.18, iPad size, no painting included). This
  holds in Safari too, at Apple's speed.
- **Out of sight.** On an upright iPad the player board starts 1,673 px down in a window of 1,180 px. It is rebuilt and repainted all the same.

## 5. Memory

### 5.1 Canvas memory by cache, in MiB (Safari path, 2 fighters + 11 NPCs)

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

Enhanced fighter pages: 2.7 MiB for four pages (limit 20). NPC pages: 8.8 MiB for eleven (limit 14). Nothing was evicted.

With the five experiments an iPad and a Mac hold about the same, a phone clearly more:

| All canvases, MiB | rest | close-up | back home | highest, in any state |
|---|---:|---:|---:|---:|
| phone, today → experiments | 37 → **55** | 72 → 78 | 63 → 76 | 74 → **93** |
| iPad | 127 → 140 | 224 → 202 | 196 → 199 | 236 → 235 |
| Mac 1440 | 148 → 159 | 274 → 230 | 244 → 229 | 278 → 281 |

The phone's increase is one picture: the large Amphitheatre, kept ready by E1 (16 MiB). If a device check shows that memory is short there, it can be let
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
fighters. On Retina screens the double-size Classic figure sheets add 347 MiB after a match, the single-size ones 87. Browsers may drop decoded files they do
not need. How Safari decides cannot be seen from here.

### 5.4 One match after another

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
pixels or garbage collection. I stopped there. It may exist only in this Linux build. One look at Activity Monitor on the Mac answers it (DEVICE-CHECK, part D).

## 6. Experiments

All of them are single files in `tools/plans/soldier-review/board/experiments/`, each with its own switch. None touches rules, dice, saves or
online play.

### 6.1 Before and after

Enhanced, 3 runs, median / 95th / worst ms, in brackets the share over 50 ms.

| | | as shipped | with E1 to E4 |
|---|---|---|---|
| Chromium, Safari path · phone, 8 + 11 | zoom out | 17 / 104 / 105 (9 %) | **17 / 19 / 20 (0)** |
| | sharp again, worst frame | 260 | **52** |
| iPad, 2 + 11 | zoom out | 17 / 135 / 142 (12 %) | **17 / 21 / 23 (0)** |
| | sharp again | 341 | **110** |
| Mac 1440, 8 + 11 | zoom out | 26 / 157 / 161 (45 %) | **17 / 20 / 23 (0)** |
| | fast reversals | 84 / 216 / 236 (77 %) | **17 / 20 / 21 (0)** |
| Mac 2560, 2 + 11 | zoom out | 23 / 191 / 196 (18 %) | **17 / 21 / 23 (0)** |
| WebKit 26.6 · phone, 8 + 11 | zoom out | 23 / 165 / 176 (21 %) | **17 / 21 / 21 (0)** |
| | sharp again | 616 | **117** |
| iPad, 2 + 11 | zoom out | 39 / 252 / 378 (30 %) | **32 / 44 / 46 (0)** |
| | fast reversals | 45 / 287 / 423 (38 %) | **39 / 48 / 62 (3 %)** |
| Mac 1440, 2 + 11 | zoom in | 31 / 182 / 274 (30 %) | **36 / 45 / 50 (0)** |
| | zoom out | 55 / 147 / 173 (55 %) | **41 / 53 / 60 (9 %)** |
| | fast reversals | 116 / 207 / 219 (82 %) | **45 / 57 / 58 (31 %)** |
| Mac 2560, 2 + 11 | zoom out | 84 / 240 / 342 (97 %) | 75 / 111 / 133 (82 %), the machine's own floor is 89 / 106 |

A second machine confirms it: GitHub's runner, WebKit 26.0, 2 + 11, [run 51630063518](https://github.com/Dsoto1/arena/actions/runs/51630063518) (with an
earlier version of E3):

| | as shipped | with E1 to E5 | steps that painted the scene |
|---|---|---|---|
| phone, zoom out | 30 / 239 / 381 | 29 / 136 / 202 | 6 of 27 → 0 |
| iPad, zoom out | 77 / 553 / 581 | 76 / 92 / 104 | 6 of 27 → 0 |
| Mac 1440, zoom out | 252 / 602 / 874 | 112 / 140 / 146 | 16 of 27 → 0 |
| Mac 1440, fast reversals | 252 / 669 / 695 | 116 / 145 / 146 | 27 of 36 → 0 |

How long until the picture is sharp again after zooming in, and the worst frame on the way (WebKit 26.6, three runs, `settle.cjs`, final E1 to E5):

| | as shipped | with the experiments |
|---|---|---|
| phone | 1613, 1024, 1083 ms · worst 378, 281, 323 | 585, 559, 465 ms · worst 99, 71, 84 |
| iPad | 1737, 853, 1453 ms · worst 499, 173, 396 | 1013, 758, 696 ms · worst 139, 119, 102 |
| Mac 1440 | 1260, 1348, 1192 ms · worst 337, 313, 303 | 1916, 974, 1370 ms · worst 159, 111, 95 |

**What did not get better:** the gliding camera (section 4.5), and the frame rate of a whole match (Chromium, eight fighters: 38 → 40 frames a second in
the full view, 22 → 26 at 1.4×, 19 → 17 at 2×, all within the noise). On the Mac size the first sharp picture takes longer than today, in
smaller portions.

### 6.2 Each proposed change

| | What it does | Gain | Cost and risk | Replaces |
|---|---|---|---|---|
| **E3** `e3-wide.js`, off: `flavius_e3off` | Three pictures made while nothing happens: the arena, the close-up and the scenery round it. A zoom step only copies them | No step paints the scene. Removes 4.1, 4.2 and 4.3 | About 4 screens of memory (iPad 16 MiB, kept; today a zoom-out allocates 22 and fast reversals 51 MiB every time). Largest change, touches the most-wrapped functions. Only on a quiet local turn in the day arena, as 447 today | 447 and 445's copy. 448's four copies could follow (24 to 29 MiB) |
| **E2** `e2-settle.js`, off: `flavius_e2off` | Paints the sharp layers in small portions and shows them in one go. Keeps the home layers while zoomed | Worst frame after a zoom 300 to 500 → 100 to 160 ms. The way back needs no painting | Edges of the portions differ by up to 17 of 255 on about 400 pixels, less than the shipped zoom button's own (21) | 321's layer-a-frame repaint for free zooms |
| **E1** `e1-amph.js`, off: `flavius_e1off` | Keeps the Amphitheatre picture for both sizes | 300 ms less after a zoom on phones | 16 MiB more on a phone, 4 on an iPad (section 5.1). Pixels identical | part of 419 |
| **E4** `e4-seam.js`, off: `flavius_e4off` | Lets two layers meet on a whole pixel | Removes the dark hairline (section 7) | None found. Pixels at rest identical | one line of 448 |
| **E5** `e5-release.js`, off: `flavius_e5off` | Gives the board's pictures back when a menu covers the board or the tab is hidden | iPad 146 → 13 MiB at the menu | One full repaint when the board returns | nothing |

**Tests that must keep passing**: tcover448, tzoom447, tzoom444, tv91r, tv92p, tv99z, tv101e, tv111c, tv66, tv88 (there is no `tv88.js`; I ran m
and r). With all five experiments loaded, on this machine:

- **Nine pass:** tcover448, tzoom444, tv91r, tv92p, tv99z, tv101e, tv66, tv88m, tv88r.
- **tzoom447 fails, as it must.** It checks 447's own pictures, and E3 replaces them. It has to be rewritten together with E3.
- **tv111c is unsteady: it passed 3 of 5 runs**, against 3 of 3 on the untouched page. Its comparison of the pixels always holds. What varies is whether
  423's stored picture is in use at the moment the test looks. On a fixed camera path the pictures are used exactly as often with and without the
  experiments (twelve places, `reuse-path.cjs`). So the rule is unchanged and the moment is not: E2 and E3 finish the zoom in fewer draws, and
  the test looks at another point of the glide. **Open:** the test has to wait for a fixed camera position before v1.19 can rely on it.

### 6.3 Designed, not built

- **E6, the gliding camera.** Hold one picture of everything that stands still, larger than the screen, and slide it by whole pixels. Paint live only what
  moves and the strip that comes into view. Floor on this machine for one copy: 36 ms at iPad size, against about 100 today. It needs care where walls and
  figures overlap, and the Amphitheatre's edges are fixed to the screen. Its own work package.
- **E7, the panels.** Same look, but the blurred shadows as small stored pictures, and no rebuild of a panel that is out of sight. Worth building
  only if part D of the device check shows a difference.

## 7. What you can see: flicker and small faults in the beta

| What | Cause | Fixed by |
|---|---|---|
| An empty podium of Flavius's box appears while zooming and vanishes at rest | 448 paints its copy without the box but with its base (`448-cover.js:45`) | E3 lays plain scenery over it |
| A thin dark vertical line on the sand, left and right, while zooming out | 448's light copy overlaps the light layer by one or two pixels | E4: contrast 9.6 → below the sand's own grain |
| The picture gets softer with every slow notch | 447 copies a canvas that is already soft (4.3) | E3 keeps the sharp copy |
| A gladiator who changes weapon shows a flat picture in the hand | the fitted kit has no drawing for it | C4, see CAST.md |

I found no blank frames and no missing layers in the gestures I recorded.

## 8. What needs no work

The board at rest. The number of fighters and NPCs while zooming. Enhanced against Classic: no measurable difference while zooming. The shipped fighter
and NPC pages: small, within their limits, never evicted.

## 9. Against your targets

| Target | Here |
|---|---|
| 60 frames a second where hardware permits | Chromium: yes while zooming with the experiments, no while the camera glides. Safari: only your devices can say |
| No visible flicker | Two small faults, both fixed in the experiments |
| Fighters within 4 ms (median) | Chromium: yes, 4.3 to 4.9 ms for eight fighters and eleven NPCs together, about 2.6 of it for the fighters (from the difference to two fighters). WebKit without a graphics chip: no, 12 to 19 ms together, 6 to 9 for the fighters. With E3 a zoom step paints no figure at all, so there it no longer matters |
| No frame above 50 ms because of fighters while zooming | Met. The pictures already contain them |
| No loss of quality | At rest E1, E3 and E4 are pixel-identical. E2 see 6.2. While moving, less blur than today |
| Stable memory over many matches | Yes, no climb. E5 lowers it |

## 10. Proposed order for v1.19

1. **First the device check.** It decides between the next points.
2. **E3 and E4 together, as one module.** They remove the stall, the middle steps and both visible faults. This is also the moment to fold
   the zoom modules: today six of them wrap the same functions (294, 321, 330, 445, 447, 448; finding T1 of the health report). E3 makes 447 and 445's copy unnecessary.
3. **E2 with E1.** The sharp picture without long frames.
4. **E5.** Small and separate. First, if a device reloads the page by itself.
5. **E6, the gliding camera**, as its own work package after 2 and 3, because it can use their pictures.
6. **E7, only if part D shows it.** If it does, it should move to the front and into v1.18a.

Every step gets its own switch, its own test and a round on your devices. `tzoom447` checks 447's own pictures, so it has to be rewritten together with E3.

## 11. What cannot be measured here

Safari's real frame times. The graphics chip's part. Apple's memory limit for a tab, and when it reloads the page. Heat and battery saving over a
long session. How shadows perform in Apple's Safari (4.6). Whether the 2.5 GB of section 5.5 exist there.

## 12. Repeat it

Everything is under `tools/plans/soldier-review/board/`; [the tools' README](../../../../tools/plans/soldier-review/README.md) explains each one and
how to get WebKit 26.6.

```sh
sh matrix.sh <out dir>                                    # 3.1: all 72 combinations
node table.cjs <out dir>                                  # …as a table
node raster.cjs <page> retina,ipad 3                      # 4: painting time by layer
PAN=2.4 COUNT=2 node raster.cjs <page> ipad 2             # 4.5: the same for the gliding camera
node coverage.cjs <page>                                  # 4.2: views the stored pictures cannot fill
node pan.cjs <page> phone,ipad,retina 2.4,1.6             # 3.2
node reuse-path.cjs <page>                                # 6.2: are the stored pictures used as often as before?
node page-cost.cjs <page> ipad 1                          # 3.3 and 4.6: the page around the board
node panel-render.cjs <page> ipad                         # 4.6: script and layout of one rebuild
node memory.cjs <page>                                    # 5
node events.cjs <page> ipad 5                             # 5.4
EXP=e1-amph.js,e2-settle.js,e3-wide.js,e4-seam.js node frames.js <page>   # 6.1
```

`PW_BROWSER=webkit` runs any of them in WebKit. Results go stale when the page changes: name the commit with every number.
