# C9-zoom18a: three small fixes for zooming. Cause, fix, proof (2026-12-25, Claude, specialist session)

**Accepted by the lead on 25 December** ([review, section 10](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/claude/c3c4-review/REVIEW.md)); next Astra's look (points 11 and 14 there), then the owner's go. The owner's go: "Build the three fixes" (2026-12-25). Branch `wip/claude-zoom18a`, base `554b3e50`
(the frozen beta page plus documents). **Not integrated, not deployed, not in the beta.** No rule, die, save, artwork or model changes. The board at rest
is meant to look exactly as before; how far that is shown, engine by engine: [Tests](#tests).

| Module | What gets better | Where | Switch |
|---|---|---|---|
| **450-first** (experiment E14) | The first zoom of your turn is laid from a copy of the board, as the later ones are, and not painted in every step: after a move or an attack, and at the start of a pinch, while you may walk | Safari on a Mac, an iPhone and an iPad (406's Safari path; Chrome, Firefox and Edge on an iPhone or iPad were never on it). Your own turn in a local match | `flavius_first450off` |
| **451-cells** (E8) | With Classic figures and beasts on the sand no picture file is unpacked in the middle of a zoom any more: those were its longest frames | The same, with Classic figures | `flavius_cells451off` |
| **452-sharp** (E9) | With Classic figures the board is painted once for each notch of a mouse wheel, no longer twice and more | Every browser, Classic | `flavius_sharp452off` |

Each is one module with its own switch and its own test, and each works without the other two. Set a switch in the browser's local storage
(value `1`) before the page loads, and that part behaves as in the beta.

## 450 · the first zoom of your turn

**Cause.** A zoom in Safari is quick when each step only lays a stored copy of the board, enlarged. 445 does that, but it had no copy when a player
needs it most:
- after a move the view still glides to the fighter while it zooms, and 445 waits for the end of the glide;
- every `render()` and every touch of the screen made it forget what the canvas shows, so the first steps after an attack, and of every pinch, were painted in full;
- before coin or card and while you aim it stands aside (left so, below).

A glide only moves the view, and neither a `render()` nor a finger changes the canvas. Report: [3.5, 3.6, 4.2 and 6.2](https://github.com/Dsoto1/arena/blob/wip/opus-fighter-perf/docs/audits/claude/perf-c3/REPORT.md).

**Fix.** One copy of the canvas when a zoom begins, whatever happened before, laid where the view is. While the view still glides the resting frame waits, so the
sharp picture is made once, where the view ends.

**What ends the copy.** Every `render()`, and any change of the turn, the phase, the chosen action, the log, the dice, a place, a state or a hit point. The next step is
painted, the one after it takes a new copy. It stands aside while anything moves on the sand, in the final duel's zone, online, in lessons, replays and
the editor. In computer turns nothing changes.

**Where it stands.** Between 445 and 447 in `build.sh`, and it has to stay there. The experiment stood outside of 447 and had a fault: when the panels were rebuilt in
the middle of a zoom that began close up and then went out, the last steps showed 23 to 32 % of the picture out of place. The module shows 0.6 to 1.8 % there, as
the beta does, and that is softness.

**The wide rule** (coin or card, and aiming) goes beyond what 445 was allowed (A9: "never for aiming or gameplay"). **REPLACED, owner's choice 11 B of 25 December (relayed by Astra in the queue): it is off.** Reason, found by Astra: the white outline of the tile under
the pointer is part of the copy, so while you aimed it stayed on the old tile until the zoom rested. Now every step is painted before coin or card and while aiming, as in the beta. `First450.all=true` brings the wide rule back for a comparison. All figures below for "before coin or card" and "while aiming" were measured
with it on; those moments gain nothing now.

**The outline in the walking phase still stays behind** when the pointer moves in the middle of a zoom, and is right when the zoom rests. The beta does the same there (with 450 switched off 445 lays its own copy): in the test the outline is on the old tile in every step after the pointer moved, with 450 and without. With a finger there is no such outline to follow.

**What it does not do.** Zooming OUT before you walk or while you aim is painted as before. With a fighter at the rim one to three of ten steps are still painted: the view
moves aside faster than the copy grows. During the zoom the picture is a little soft, and
Flavius's box, which the game draws in the whole view only, grows with it until the zoom rests: both as in the beta whenever it lays a copy.

**What it costs.** One canvas, kept from the first zoom of a match to its end: 4 MiB at iPad size, 5 to 8 at Mac 1440 (depending on the resolution the game has chosen). It is let go when the event ends and when the
page is hidden. 445 makes no copy of its own then.

**Before → after.** The built page with the switch set and without it, two pages each, taken in turn. Safari's engine (WebKit 26.6 for Linux), iPad size, Enhanced, two gladiators and all eleven beasts. Each moment ten steps
inwards, at two places on the sand:

| Zoom in | Steps painted in full, of 40 | Middle step | Frames over 50 ms, of 40 | Longest step |
|---|---|---|---|---|
| after a move | 26 → **2** | 84 → **24** ms | 26 → **2** | 148 → 143 ms |
| before coin or card | 40 → **4** | 79 → **22** ms | 36 → **4** | 133 → 139 ms |
| while you aim | 40 → **4** | 80 → **22** ms | 36 → **5** | 124 → 149 ms |
| two fingers, after a touch | 14 → **4** | 27 → **24** ms | 14 → **6** | 133 → 143 ms |

What stays: the steps the copy does not cover are painted, as long as before (none at the first place, one or two of ten at the second). The one long frame in which the picture gets sharp at the end also stays (0.3 to 0.7 s on this machine, with and without). That
frame is a matter for v1.19 (E1 and E2 of the report).

On Apple's own engine only the experiment has run so far (E14, GitHub's Macs, runs [51746332056](https://github.com/Dsoto1/arena/actions/runs/51746332056) and [51758524389](https://github.com/Dsoto1/arena/actions/runs/51758524389)):
after a move 4 to 6 of 30 steps were painted instead of 30, and the longest frame until the picture rests took 203 to 261 ms instead of 443 to 593; before coin or card and while aiming none of 20 at iPad and phone size and 3 to 6 at
Mac size, instead of all 20.

## 451 · Classic: a beast is cut out of its file once

**Cause.** 312 scales a beast from its whole sheet for every size that is new, and a zoom is a row of new sizes. WebKit keeps at most 128 MB of
unpacked pictures and drops one that was not drawn for a second. So a zoom step unpacked the sheets again (8 to 36 MiB each on a Retina screen, 80 and 56
for the two fallen lions), those of all beasts in the same frame. Report: [4.7](https://github.com/Dsoto1/arena/blob/wip/opus-fighter-perf/docs/audits/claude/perf-c3/REPORT.md).

**Fix.** The first cut keeps the beast's cell at the sheet's own size, and every later size is scaled from that copy.

**One exception, found by the lead on Apple's build.** In the first version (`541d4532`) three of 108 compared cells (Zora in three poses) did not come out the same there: about a third of their pixels
differed, some strongly ([run 51801523143](https://github.com/Dsoto1/arena/actions/runs/51801523143)). All three were shrunk by exactly the same factor in width and height. WebKit's source says why (`GraphicsContextCG::drawNativeImage`,
`shouldUseSubimage`): Safari normally cuts the piece out first and scales it alone, and then a copy gives the same picture. With equal factors it scales the whole sheet and shows a part of
it, on a pixel grid that no copy repeats. About 3 of 100 zoom sizes are of this kind. **Now such a size is cut from the file whenever the view rests, as in the beta.** While the view moves the copy
serves, and the resting frame replaces what it made.

**One line outside the module:** the `drawImage` in 312's `bst100CellCanvas` now has a name, `bst100Cut`. 451 replaces that function and nothing else, so
a drawing that already has its scaled copy costs nothing more.

**Better than the experiment** in two points: E8 wrapped the whole function and did its work for every drawing; and when its store was full it threw out the
beast that had been cut first, so one fighting lion (56 poses, about 13 MiB) could push out all the others. Now the one that was not drawn for the longest
time goes first.

**Before → after**, the corrected version (`6b0b3c55`). Safari's engine (WebKit 26.6 for Linux), Mac 1440 @2, Classic, two gladiators and all eleven beasts, both lions fallen. Four pages in turn (on, off, off, on), three rounds each, ten steps a gesture. All
sizes are new in every gesture, as with a hand on a trackpad. Two figures are the two pages:

| | Without 451 | With 451 |
|---|---|---|
| Longest step, zoom in | 943 · 998 ms | **246 · 311** ms |
| Longest step, zoom out | 649 · 675 ms | **176 · 186** ms |
| Longest step, pinch out | 959 · 1238 ms | **210 · 181** ms |
| Longest frame until sharp, after the zoom in | 387 · 521 ms | 464 · 404 ms (no difference) |
| Beasts cut from their file, three rounds | 363 · 363 | **6 · 6**, all in the resting frame |
| Of these, file unpacked (a drawing of more than 15 ms) | 69 · 75 | **2 · 2** |

The six are one beast whose resting size after a zoom out and a pinch has equal factors: by the exception above it comes from its file there. While the view moves none does (tcells451). The first version, measured in three pairs, gave the same picture, except that its zoom in showed no difference (about 250 ms with and without).
The middle step hardly changes (about 32 ms in, 110 to 135 out and in the pinch). At iPad size the experiment
(E8) took a third off the one frame that shows the sharp picture (973 → 602 ms, WebKit for Linux); on a phone it changed nothing, the files are small there. On Apple's own engine, GitHub's Mac at Mac size, the beta unpacked up to nine
beast files in one zoom step, 667 and 718 ms together, and with the experiments none ([run 51722665615](https://github.com/Dsoto1/arena/actions/runs/51722665615)). The module's own test counted no cut from a file during a zoom there
either, and with the corrected version none of 108 cells differs at rest, and none at 31 sizes with equal factors ([run 51810559677](https://github.com/Dsoto1/arena/actions/runs/51810559677)).

## 452 · Classic: no wasted paint while the zoom moves

**Cause.** 346 sharpens an enlarged Classic figure once, but not while the zoom moves. Every figure it had to leave soft asked for a whole new board in the
next frame, which left it soft again and asked again. Report: 4.8.

**Fix.** While the zoom moves a soft figure asks for nothing. The resting frame that ends every zoom sharpens it. If no paint comes by itself, the
module asks for one, once, when everything is still.

**Better than the experiment:** no wrapper of `draw` (it reads 346's own paint counter), and the figures are sharpened in the resting frame itself instead of one paint later. (On Safari's path a worker does it, 423, and the sharp
figure lands a moment after that frame.) The first version missed that frame when it followed the last notch directly, and waited 90 ms more. The lead's check showed it (`sharp-when.js`); corrected, and tsharp452 holds it.

**Before → after.** Classic, the practice duel with two bears. Eight notches of a mouse wheel, 100 ms apart, four times in and four times out on each side; two pages with the module and two with its switch set, in turn:

| | Paints for eight notches, in · out | Frames over 50 ms, of 32, in · out | Middle step, in · out |
|---|---|---|---|
| Chromium, a PC screen of 1440×900 | 18 · 17 → **8 · 8** | 2 · 4 → 2 · **0** | 33 · 42 → 25 · 41 ms |
| Safari's engine (WebKit for Linux), Mac 1440 @2 | 9 · 11 → 8 · 10 | 10 · 21 → **0 · 4** | 29 · 67 → **18 · 26** ms |
| Chromium, Mac 1440 @2 | 11 · 10 → 8 · 8 | 32 · 32 → 32 · 32 | 106 · 98 → 102 · 97 ms |

In the last row one paint takes 100 ms on this machine, as long as the pause between two notches, so there is hardly time for a wasted one. A faster machine has the time, as in the first row.

**When the figures are sharp again**, in ms after the last of eight notches (the lead's probe; four pages in turn, on, off, off, on; the middle zoom of each page, a notch in every frame / in every fourth; in brackets the zooms behind each number):

| | Without 452 | With 452 |
|---|---|---|
| Chromium, a PC screen (3) | 448 · 442 / 469 · 457 | 461 · 401 / **388 · 393** |
| WebKit for Linux, your own turn as Safari plays it (3) | 687 · 719 / 659 · 669 | 694 · 609 / 647 · 525 |
| WebKit for Linux, every step painted (445 and 447 off), as while the others act (9) | 584 · 585 / 562 · 558 | **535 · 528 / 507 · 501** |

In these three rows it is level or sooner, by about 50 ms where nine zooms stand behind a number. The spread is wide (single zooms from 350 to 1,200 ms), so the rows with three zooms show a direction, no more. **In one setup it came later:** Chromium made to take Safari's path, 554 to 619 ms with 452 against 509 to 577 without (three zooms a number). No player has that setup, but it is the same code as Safari's, so Apple's build decides: see "On Apple's own engine".

## On Apple's own engine

The same probes on GitHub's Mac (WebKit 26.0, an M1 as a virtual machine), page of `2a420f01`, the lead's [run 51810754321](https://github.com/Dsoto1/arena/actions/runs/51810754321). Without → with the module, all rounds together. Two pages each; for 450 one page with it, time ran out for the second.

| | Middle step | Longest step | Steps over 50 ms |
|---|---|---|---|
| **450**, iPad size: after a move | 82 → **17** ms | 369 → 188 ms | 38 of 60 → 3 of 30 |
| before coin or card | 52 → **17** | 340 → 173 | 32 of 60 → 4 of 30 |
| while aiming | 48 → **17** | 225 → 186 | 27 of 60 → 4 of 30 |
| two fingers apart | 27 → **18** | 575 → 176 | 17 of 60 → 4 of 30 |
| **451**, Mac 1440 @2, Classic: zoom in | 18 → 21 | 777 → 605 | 14 → 17 of 60 |
| zoom out | 56 → 50 | 1031 → 548 | 31 → 28 of 60 |
| pinch | 54 → 41 | 756 → 553 | 30 → 27 of 60 |
| **452**, Mac 1440 @2, Classic: wheel in | 20 → 19 | 73 → 41 | 4 → **0** of 48 |
| wheel out | 37 → 28 | 350 → 73 | 17 → **5** of 48 |

- **450** is the clear gain here too.
- **451** does what it is for: 127 slow drawings of a file without it, 1 with it. The step gets shorter by less than in WebKit for Linux, and unevenly: one of the two pages without it unpacked almost nothing in its zooms out and had steps of about 200 ms, as with 451. The first page of the run, one with 451, was slow in everything.
  Over all rounds the picture came to rest later with 451 (614 against 451 ms after a zoom out). That is this first page; the other one is level (442 to 514 against 417 to 549 on the page before it).
- **Repeated with the pages in another order** (the lead's [run 51822280743](https://github.com/Dsoto1/arena/actions/runs/51822280743)). 451, longest step: zoom in 972 → 257 ms, out 803 → 257, pinch 788 → 240; slow drawings of a file 235 → 2; the picture rests at the same time with and without it. 450, middle step: after a move 48 → 17 ms, before coin or card 41 → 17, aiming 39 → 17, two fingers 19 → 17.
  Its longest step did not get shorter in this run (117 to 172 ms with it, 121 to 175 without): one painted step a zoom remains.
- **452:** 66 and 86 paints → 48 and 63. **The figures are not sharp sooner there** (`6b0b3c55`, the lead's [run 51814598444](https://github.com/Dsoto1/arena/actions/runs/51814598444), medians of two pages, as a player has it): a notch in every frame 490 and 640 ms with 452 against 508 and 481 without; a notch in every fourth 551 and 617 against 461 and 470, about 0.1 s later. The sharpening starts earlier (0.18 s after the last notch instead of 0.36 to 0.44) but does not finish earlier. The spread is wide; the lead sets no condition.

## Tests

| What | Where | Result |
|---|---|---|
| Own tests: `tfirst450`, `tcells451`, `tsharp452` | Chromium and WebKit for Linux | pass |
| 30 that reach the correction of 451 (at `2a420f01`): the three own tests, the zoom tests, every test that touches beasts, corpses or Safari's path, the minified build and the recorded matches | Chromium | pass; `tv111c` at its second try, a known race of the test itself |
| After the correction of 452 (`6b0b3c55`): the three own tests, `tzoom444`, `tv103c`, `tv117min` | Chromium; the three own tests in WebKit for Linux too | pass |
| `tcells451` and `tsharp452`, first version (`541d4532`) | **Apple's build** (GitHub's Mac, the lead's [run 51798975134](https://github.com/Dsoto1/arena/actions/runs/51798975134)) | every count holds, **the pixel check of each failed**: 451 for the reason above, corrected since; 452 with one pixel of 493,696 by 1 of 255, which the page without 452 shows against itself too ([run 51801523143](https://github.com/Dsoto1/arena/actions/runs/51801523143)), so the test allows for it now |
| `tfirst450`, `tcells451`, `tsharp452`, `tzoom444`, `tzoom447`, `tcover448` at `2a420f01` (450 and 451 as they are now) | **Apple's build**, the lead's [run 51808997119](https://github.com/Dsoto1/arena/actions/runs/51808997119) | pass |
| The three own tests, `tzoom444`, `tzoom447` at `6b0b3c55` | **Apple's build**, the lead's [run 51813198647](https://github.com/Dsoto1/arena/actions/runs/51813198647) | pass |
| The zoom tests of v1.18: `tzoom444`, `tzoom447`, `tcover448`, `tv111c` | Chromium; 447 and 448 in WebKit too | pass |
| 33 more that reach the changed code: beasts, figures, board layers, zoom, Safari's path, phones, the minified build, the rules in Node (`tnode101`) and the recorded matches (`treplay101`) | Chromium | pass; of all 40 none failed, none was flaky |
| The picture at rest after the first zoom, against the next full drawing of the same view, every pixel (`rest-look.cjs`) | iPad, Mac and phone size, Enhanced and Classic, 36 zooms | 35 without a different pixel, one (Classic, iPad) with 140 pixels by 1 of 255 |
| Every step of a zoom against a resting frame of the same view, whole pictures, looking for a shift (`near-place.cjs`, `FULL=1`) | the same three sizes, 66 steps, half of them with the panels rebuilt in the middle | no step out of place by a pixel |
| `render()` calls inside a zoom of your own turn, six turns played with a moving pointer | Mac and iPad size, 192 steps each | one each. So ending the copy with every `render()` costs nothing |
| The page merged with `449-shade`, at `6b0b3c55` | Chromium | tfirst450, tshade449, tcells451, tsharp452, tcover448, tzoom447, tv117min pass |

`rest-look.cjs` and `near-place.cjs` are on the report branch (`wip/opus-fighter-perf`, `tools/plans/soldier-review/board/`); they take any built page as their argument.

What the own tests hold:
- **tfirst450:** after a real move, after a `render()`, at the rim, and with `First450.all=true` before the coin and while aiming, at most three of nine steps are painted (without 450 all nine after a move). Every step shows what a resting
  frame shows. A line in the log, a wound, a beast's wound, a net and a `render()` each end the copy: the next step is painted, the one after it laid again. Nothing is laid while the match is busy, when you
  zoom out, and, by default, before the coin and while aiming; there the outline follows a pointer that moves in mid-zoom, read from the pixels (the check fails with `First450.all=true`). The canvas is let go. The order in `build.sh`.
- **tcells451:** no beast is cut from a file during a zoom (81 cuts without 451). 129 cells compared, 21 of them at sizes with equal factors: no different pixel in WebKit for Linux. Such a size comes from the copy while the view moves and from the file at rest. 12 MiB is never passed, and a walking lion pushes out only its own old poses. `Cells451.clear()` gives all of it back.
- **tsharp452:** eight notches of the wheel paint the board 8 times in Chromium (20 without 452) and, on a machine that does nothing else, 10 times in WebKit (27). The first resting frame leaves no figure waiting, and at rest no pixel of 492,800 differs in either.
- All three: the match itself stays the same (places, hit points, dice), and with the switch set the old behaviour is back.

## The walking-only version

Page of the commit "450: walking only". `tfirst450` passes in Chromium and WebKit for Linux; `tzoom444`, `tzoom447`, `tcover448`, `tcells451`, `tsharp452`, `tv100z`, `tv101f`, `tv103c`, `tv111c`, `tv111s`, `tv117min` and `treplay101` (recorded matches) pass in Chromium.
`tv107s` fails in its part "a suggested tile … the pulse ring shows". On 26 December it fails here in the same way on the page before this change (4 of 4) and on the frozen beta's page, so it does not come from this branch; the cause is not looked into. On 25 December it passed.
Not run on Apple's build yet.

## Not checked

- **No player's iPhone, iPad or Mac has shown it yet.** The times here come from WebKit for Linux on a machine without a graphics chip. They compare before with after; they do not say
  how long a step takes on a real device. The counts (steps painted, paints, cuts from a file) hold everywhere. The probe below runs on the lead's Mac job too.
- The whole regression run. That belongs to the integration.
- Firefox (452 is the only one of the three that is active there).

## Repeat it

```bash
PW_BROWSER=webkit PART=450 SCREEN=ipad node tools/ci/zoom18a.js
```

`PART` is the module, `SCREEN` is `ipad`, `retina` or `phone`. The probe opens the built page four times (module on, off, off, on) and prints every zoom and a
summary. In Chromium 450 and 451 run on the Safari path, 452 on the browser's own. For the lead's Mac job there are names without settings: `../ci/zoom18a-450`, `../ci/zoom18a-451`, `../ci/zoom18a-452`.

## To integrate

`sh tools/ci/merge.sh wip/claude-zoom18a` on the integration branch, one smart run, then the next beta when the owner says so.

**One thing to watch.** `450-first` has to stand between `445-webkit` and `447-wide` in `build.sh`. `449-shade` is added at the same place, so `build.sh` conflicts, and
`merge.sh` then puts every new module at the end of the list, behind 447. Move 450 back by hand. tfirst450 checks the order before anything else and fails when it is wrong.
Rehearsed on 25 December in a scratch copy: the base, then `wip/claude-shade` (`5feaf73c`), then this branch. Conflicts besides the usual two (`BATON`, `HANDOFF.md`): `build.sh` and
`docs/modules.md`, keep both sides. With 450 back in its place the merged page passes
tfirst450, tshade449, tcells451, tsharp452, tcover448 and tzoom447.
