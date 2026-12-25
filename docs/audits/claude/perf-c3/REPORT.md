# C3-perf: the board on the v1.18 page. What is slow, why, and what helps

Claude (Opus), 24 and 25 December 2026. For the owner, Claude (lead) and Astra. Branch `wip/opus-fighter-perf`. The page measured is the one the
beta was built from (`42f06fd`). The game, the beta and the live site are unchanged: every experiment is a separate script, loaded after the
game by the test tools.

**No number here comes from an iPhone, iPad or Mac.** Section 2 says what that means. The owner's own check is in
[DEVICE-CHECK.md](DEVICE-CHECK.md).

## 1. In short

1. **Zooming stutters because some steps paint the whole scene again**: on the Safari path 15 of 100 steps on a phone or iPad and up to 58 of 100
   on a 1440 Mac, on Chrome's own path every step. The game keeps pictures of the board for zooming in Safari, but in 31 to 35 of 100 views
   they do not fill the screen.
2. **That can be removed.** With my experiments no step paints the scene any more. Worst zoom-out frame in WebKit: iPad size 189 → 37 ms, Mac
   size 216 → 47, and in Classic 295 → 55 and 785 → 57. On GitHub's slower machine, with another WebKit version: 624 → 88 and 874 → 176 (Enhanced).
3. **The stall at the start of a zoom-out** is the game painting the whole home view inside the first step, and at iPad size WebKit unpacking the Amphitheatre's
   picture files again. The experiments paint it earlier, while nothing happens, and keep it.
4. **The ≈395 ms frame on Retina** is two full paints in one step. A slow step makes the game believe that a new gesture has begun, and it
   paints the home view a second time on top.
5. **In Classic, beasts make it worse on a Mac.** Their large picture files are unpacked inside a zoom step. With all eleven kinds in the arena WebKit stopped for
   0.7 to 1.4 s, with Enhanced figures for 0.4 at most. Experiment E8 removes it: worst frame of a pinch 1242 → 176 ms, with all six experiments 50.
6. **Not solved: the camera gliding to the next fighter while zoomed in.** Every frame of the glide paints the scene, about 100 ms a frame in
   WebKit at iPad and Mac size. This is the largest open item on the board.
7. **New, and it may concern the beta: the redesigned panels of v1.18.** In a match of eight computer-played fighters, WebKit on Linux runs v1.18
   at one fifth (iPad size) to two fifths (Mac size) of v1.17's frame rate. The shadows of the new panels cause it. Apple's Safari paints
   shadows with other code, so it may be harmless there. A two-minute comparison on the Mac will tell (DEVICE-CHECK, part D).
8. **Memory**: the board's pictures take 127 MiB at rest at iPad size and 236 MiB while zooming, and stay in memory at the menu after a match. An
   experiment gives them back (146 → 13 MiB).
9. **The number of fighters hardly matters for zooming.** Two, four or eight, each with all eleven NPC kinds, give the same times. The stands and
   walls are the work, not the figures.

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
- **WebKit on Linux is Safari's engine without Apple's graphics.** It draws with another library (Skia, Apple's versions use Core Graphics). It finds what
  Safari's logic does. It cannot promise Safari's speed. Just
  showing a changed canvas costs it about 35 ms at iPad size and 75 to 100 ms at 2560 on this machine (`floor.cjs`). No change to the game can go below that.
- In Chromium and WebKit the clock in the page sees only the drawing commands. The pixels are painted later. The per-layer tables
  therefore read one pixel after each layer, which forces the painting to finish there.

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

**4.7 Picture files unpacked in the middle of a gesture.** WebKit unpacks a picture file when it is drawn. It keeps at most 128 MB of unpacked files and
may drop any that was not drawn for one second ([the limit](https://github.com/WebKit/WebKit/blob/main/Source/WebKit/Shared/CacheModel.cpp), [the rule](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/loader/cache/MemoryCache.cpp)). The board has more than that (5.3), so files are unpacked again
and again. `unpack.cjs` names each one:

- **The Amphitheatre, Classic and Enhanced.** Five files of 16 MiB each, 210 to 280 ms together, in the first step of a zoom out or a reversal, or when the picture
  gets sharp. The home view's own picture is put together from them (419).
- **Beasts in Classic on a large screen.** From 900 px width on, with quality High (Auto chooses it at once in Chrome, in Safari after 30 smooth seconds), the beasts
  come from files of double size: 8 to 36 MiB each, 199 for all eleven kinds. `src/board/312-v100beasts.js:111` cuts the beast from the whole file again for
  every new zoom size. Leo costs 130 to 170 ms, the smallest 40. With all eleven in the arena one step took 880 ms. The part that is drawn is 3 MiB
  in all. iPads and phones use files a quarter that size. There nine of them are unpacked in the frame that shows the sharp picture after zooming in, about 280 ms together.

| Worst frame, WebKit, Mac 1440, 2 fighters + 11 NPCs, three rounds in turn | Classic | Enhanced |
|---|---|---|
| zoom in | 708, 980, 969 | 297, 329, 387 |
| zoom out | 863, 821, 741 | 210, 231, 283 |
| pinch out | 1359, 1025, 698 | 189, 235, 212 |

Enhanced is spared, because its beast pages are small and stay unpacked (438). The limit is in the part of WebKit that Apple's Safari shares, so I expect the same
on your devices, only shorter, because they unpack faster. I cannot measure that here. In Chromium it happens once, at the end of the first zoom in
(450 to 730 ms), and not again.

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
experiments. I stopped there. It may exist only in these Linux builds. One look at Activity Monitor on the Mac answers it (DEVICE-CHECK, part D).

### 5.6 WebKit for Linux crashes now and then, and why

GitHub's WebKit 26.0 stopped in the middle of 6 of 16 zoom measurements of the shipped page at Mac size, after 113 to 247 seconds ("Target page, context or browser
has been closed"). Here WebKit 26.6 did it three times in one night, each time at iPad size: twice with the shipped page and once with the experiments, there while the scene was being set up,
before the first zoom. So the experiments do not prevent it, although none of five measurements with them stopped on GitHub.

**It is not memory.** The page process stood level at 4.5 to 5 GB with 10 GB free. The kernel logs name the place three times. Twice
([run 51676271274](https://github.com/Dsoto1/arena/actions/runs/51676271274)) the page stopped at a safety check in Skia's list of graphics textures
(`GrResourceCache`). Once, here, a **worker** thread crashed while it released such a texture (`GrGLTexture::onRelease`). The other two stops here left no trace in the kernel log. These names are my reading of the machine
code, because the files carry none. The code matches Skia's source step for step.

**The game's part in it, a suspicion:** 423 sharpens figures in a worker (`src/board/423-v111csafari.js:266`). It hands a picture of a canvas over, and the worker draws
and releases it. That is allowed, and the Linux version seems not to be ready for it. My test did not decide it: on another GitHub machine the page ran through four times
with the worker and four times without ([run 51684463438](https://github.com/Dsoto1/arena/actions/runs/51684463438)). To try again: `ci/closed-ship.js` and
`ci/closed-nowk.js` in turn, until a machine turns up on which the first one stops.

**It cannot happen this way on your devices.** Only the Linux versions of WebKit draw with Skia. Apple's draw with Core Graphics
([WebKit's own setting](https://github.com/WebKit/WebKit/blob/main/Source/WTF/wtf/PlatformUse.h)). For the lead: this may be the open item "WebKit page
crashes" in `docs/known-issues.md` (`tv100an`, `tv101z`), where memory is the suspect.

## 6. Experiments

All seven are single files in `tools/plans/soldier-review/board/experiments/`, each with its own switch. None touches rules, dice, saves or
online play.

### 6.1 Before and after

As shipped → **with E1 to E5 and E8**. Three runs each, median / 95th / worst ms, in brackets the share over 50 ms. Both halves of a row were measured one after the other,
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

No step paints the scene any more, in any browser: 0 of 123 instead of 18 to 123. On Mac 2560 in WebKit this machine needs 75 to 100 ms just to show a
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

**A mistake of mine that the second machine found.** The first version of E2 cut the layers into very small portions. Every portion also costs a fixed amount:
the light layer has a wide blur that the browser computes again for each one (16 portions take four times as long as one). On GitHub's machine that
meant 5 to 8 s until sharp, worse than today. Now the light is painted in at most four portions, the other layers in at most eight. The table above is the
corrected version.

**What did not get better:** the gliding camera (section 4.5), and the frame rate of a whole match. Eight computer players in Chromium at 2×, where the
camera moves most, three rounds of 25 seconds, as shipped and with the experiments in turn: iPad 26, 32, 24 → 29, 30, 29 frames a second, Mac 1440 23, 27,
21 → 27, 26, 26. In the full view and at 1.4× they are equal too. (Runs of 12 seconds scatter by a quarter either way. I first read a loss into two of them.)

### 6.2 Each proposed change

| | What it does | Gain | Cost and risk | Replaces |
|---|---|---|---|---|
| **E3** `e3-wide.js`, off: `flavius_e3off` | Three pictures made while nothing happens: the arena, the close-up and the scenery round it. A zoom step only copies them | No step paints the scene. Removes 4.1, 4.2 and 4.3 | About 4 screens of memory (iPad 16 MiB, kept; today a zoom-out allocates 22 and fast reversals 51 MiB every time). Largest change, touches the most-wrapped functions. Only on a quiet local turn in the day arena, as 447 today | 447 and 445's copy. 448's four copies could follow (24 to 29 MiB) |
| **E2** `e2-settle.js`, off: `flavius_e2off` | Paints the sharp layers in small portions and shows them in one go. Keeps the home layers while zoomed | The sharp picture comes in about half the time, without a long freeze. The way back needs no painting | At the edges of the portions the resting picture differs by up to 23 of 255 in Chromium and 33 in WebKit, by more than 8 on 11 to 844 pixels (under 0.1 %). The shipped zoom button does the same (up to 21) | 321's layer-a-frame repaint for free zooms |
| **E1** `e1-amph.js`, off: `flavius_e1off` | Keeps the Amphitheatre picture for both sizes | 300 ms less after a zoom on phones, and its files are no longer unpacked inside a step (210 to 280 ms at iPad size) | 16 MiB more on a phone, 4 on an iPad (section 5.1). Pixels identical | part of 419 |
| **E4** `e4-seam.js`, off: `flavius_e4off` | Lets two layers meet on a whole pixel | Removes the dark hairline (section 7) | None found. Pixels at rest identical | one line of 448 |
| **E8** `e8-cells.js`, off: `flavius_e8off` | Keeps each beast that was drawn once, cut out at full size, and scales from that copy | Classic on a Mac: no file is unpacked in a zoom any more. Worst frame 1012 → 273 (in), 785 → 173 (out), 1242 → 176 (pinch). At iPad size only the wait for the sharp picture gets shorter (973 → 602), on a phone nothing changes | 12 MiB at most, 3 for one picture of every kind. Safari's path only: there the pixels are identical at rest. In Chromium outlines would differ by up to 54 of 255 | one line of 312 |
| **E9** `e9-sharp.js`, off: `flavius_e9off` | A figure that must wait for its sharpening no longer asks for a paint while the zoom moves | Classic, every browser: half the paints between two notches of a mouse wheel, one and a half times the pictures in the zoom button's zoom (4.8). Nothing in a continuous gesture | nothing; the figures are sharpened by the same paints as before | the request in `346-v103board.js:56` |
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

The board at rest. The number of fighters while zooming. Enhanced against Classic without beasts: no measurable difference while zooming (with beasts: 4.7). The shipped
fighter and NPC pages: small, within their limits, never evicted.

## 9. Against your targets

| Target | Here |
|---|---|
| 60 frames a second where hardware permits | Chromium: yes while zooming with the experiments, no while the camera glides. Safari: only your devices can say |
| No visible flicker | Two small faults, both fixed in the experiments |
| Fighters within 4 ms (median) | Chromium: yes, 4.3 to 4.9 ms for eight fighters and eleven NPCs together, about 2.6 of it for the fighters (from the difference to two fighters). WebKit without a graphics chip: no, 12 to 19 ms together, 6 to 9 for the fighters. With E3 a zoom step paints no figure at all, so there it no longer matters |
| No frame above 50 ms because of fighters while zooming | Enhanced: met. The pictures already contain them. Classic with beasts on a Mac: no, up to 1.4 s as shipped (4.7). E8 removes that |
| No loss of quality | At rest E1, E3 and E4 are pixel-identical. E2 see 6.2. While moving, less blur than today |
| Stable memory over many matches | Yes, no climb. E5 lowers it |

## 10. Proposed order for v1.19

1. **First the device check.** It decides between the next points.
2. **E3 and E4 together, as one module.** They remove the stall, the middle steps and both visible faults. This is also the moment to fold
   the zoom modules: today six of them wrap the same functions (294, 321, 330, 445, 447, 448; finding T1 of the health report). E3 makes 447 and 445's copy unnecessary.
3. **E2 with E1.** The sharp picture without long frames.
4. **E8 and E9.** Small, separate, no change to any pixel, and they help Classic, which is the default. They could also go into v1.18a.
5. **E5.** Small and separate too. First, if a device reloads the page by itself.
6. **E6, the gliding camera**, as its own work package after 2 and 3, because it can use their pictures.
7. **E7, only if part D shows it.** If it does, it should move to the front and into v1.18a.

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
ALL=1 COUNT=2 node raster.cjs <page> ipad,retina 3        # 4: all four gestures
node unpack.cjs <page> retina classic 3                   # 4.7: files unpacked inside a gesture (WebKit)
PATHX=own node paints.cjs <page> desktop,retina classic 3  # 4.8: how often the board paints, and who asks for it
node pan.cjs <page> phone,ipad,retina 2.4,1.6             # 3.2
node reuse-path.cjs <page>                                # 6.2: are the stored pictures used as often as before?
node page-cost.cjs <page> ipad 1                          # 3.3 and 4.6: the page around the board
node panel-render.cjs <page> ipad                         # 4.6: script and layout of one rebuild
node memory.cjs <page>                                    # 5
node events.cjs <page> ipad 5                             # 5.4
node ci/closed.js <page>                                  # 5.6: memory and last words of a browser that stops
node settle.cjs <page> phone,ipad,retina                  # 6.1: how long until sharp (ci/settle.js on GitHub)
EXP=e1-amph.js,e2-settle.js,e3-wide.js,e4-seam.js,e5-release.js,e8-cells.js node frames.js <page>   # 6.1
EXP=e8-cells.js DETAIL=classic NPCS=1 node parity.cjs <page> retina        # 6.2: every pixel at rest
```

`PW_BROWSER=webkit` runs any of them in WebKit. Results go stale when the page changes: name the commit with every number.
