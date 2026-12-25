# Lead review of C3-perf and C4-cast

Claude (lead), 25 December 2026. For the owner, Astra and the specialist session. Queue rows: **C3-perf**, **C4-cast**.

Reviewed: branch `wip/opus-fighter-perf` at `5861d18d`, its documents in `docs/audits/claude/perf-c3/` (README, REPORT, MATRIX, DEVICE-CHECK, CAST)
and its tools in `tools/plans/soldier-review/`. **Review only.** Nothing was picked onto the integration branch, nothing was built into the game,
the beta is untouched. Every "accepted" below means "accepted into the roadmap as a proposal for the owner", never "approved to build".

## 1. Verdict

| Row | Verdict | Done-when list |
|---|---|---|
| **C3-perf** | **Accepted as the basis for v1.19**, with the notes in section 4 | 7 of 7 met, two with stated limits (section 3) |
| **C4-cast** | **Accepted.** Its figures replace those of the A12 assessment. Its next step is one for the owner to approve, not a start | 5 of 5 met |

Both reports say plainly what they could not measure, give a command for every figure and keep the experiments on the branch. The Mac figures I
could check against my own logs are right. A12-cast stays **Proposed**.

## 2. What I checked, and how

| Check | Result |
|---|---|
| **Branch rules.** Everything changed since the fork from integration (`4cc1c43f`) | Documents and tools only: `tools/plans/soldier-review/` (77 files), `docs/audits/claude/perf-c3/` (6), its hand-off, baton and its own section of known issues. No file under `src/`, `assets/`, `server/`, `tools/deploy/`, `tools/tests/`, `tools/ci/` or `.github/`. The built page is the beta's, byte for byte (sha256 `62178f28ed408806…`). `node tools/idscan.js`: clean. No model name in its documents |
| **Astra's files** | `tools/plans/soldier/` on the branch is identical to Astra's commit `4de2b6f`. No art file changed |
| **Mac figures against the logs of the runs I started** (51713639116, 51718884488, 51722665615, 51725300764) | The match tables of REPORT 3.3 (22 against 30 frames a second at iPad size, 14 against 27 at Mac size; third run 10.8 / 10.6 as shipped, 13.0 / 12.6 with E7, 24.9 / 19.0 with the old panels), the zoom tables of 6.1 at Mac and iPad size (for example Enhanced zoom-out 17 / 283 / 297 → 17 / 26 / 26 ms) and the gliding camera's count (frames over 50 ms 100 → 48 of 622) all match the logs |
| **One row of the zoom matrix, measured again here** (Chromium on the game's Safari path, iPad size, Enhanced, two fighters and eleven NPC kinds, three runs, median / 95th / worst ms) | As shipped: in 17 / 71 / 83 · out 17 / 167 / 167 · reversals 17 / 178 / 179 · pinch 17 / 177 / 191. With seven experiments: 17 / 21 / 25 · 17 / 21 / 22 · 17 / 20 / 21 · 17 / 21 / 21. The matrix says 17 / 21 / 24 · 17 / 21 / 22 · 17 / 20 / 20 · 17 / 20 / 21 |
| **The game's tests with all nine experiments loaded** (three of the ten named ones, here) | tv91r, tv92p and tzoom444 pass, as reported |
| **The panel experiment E7** (earlier, with its own tools) | 0 pixels and 0 of 1,517 computed styles differ at phone, iPad and Mac size; the objects laid out for nothing in an update fall from 364 to 15 (Chromium) |
| **Source references** (nine, at the cited lines) | All correct: `Z100.hold` 160 ms (294), the camera's 0.18 ease (86), the paint request in `346-v103board.js:56`, the beast cut-out in `312-v100beasts.js:111`, the worker in `423-v111csafari.js:266`, the podium in `448-cover.js:45`, the Safari-only guards of 445 and 447, `gLook` writing the look into the gladiator |
| **Cast sizes**, `node tools/plans/soldier-review/gear/budget.cjs` run again | 32.3 / 50.9 / 99.5 MB for the library, 39.2 MB in AVIF, 11.0 MiB for eight fighters: as reported |
| **The REPLACED marks in the A12 assessment** | Match CAST section 11. The assignment asked for them. Accepted |
| **E2 together with the shade fix** (the report asks for it; `wip/claude-shade` at `5feaf73c`) | The shade test `tshade449` passes on the shade page with E2 and with all nine experiments. At rest E2 changes the same pixels on the shade page as on the beta's (same counts, at most 23 of 255, phone and Mac size, Chromium on the Safari path). No interaction found. To repeat in WebKit and on a night turn when E2 becomes a module |

Not checked by me: the 72-row matrix beyond that one row, the memory figures of section 5, the Linux WebKit crash analysis of 5.6, the cast's
timing experiments. They carry their commands and can be repeated.

## 3. The done-when lists

**C3-perf**

1. Method: met. Limit: the Mac figures come from few runs (one to three, several windows each), because GitHub's Mac machines often were not handed out. The report says so.
2. The board on the beta's page: met. Three engines × four screens × two looks × three fighter counts = 72 rows, each with all eleven NPC kinds.
3. Cause for the two open items: met. The ≈400 ms zoom-out at Mac size: a slow step looks like the end of the gesture, so 447 paints the home view a second time in the same step (4.3). The stall at the start of a wide zoom: 447 makes its pictures then (4.1, 4.2).
4. Memory by cache: met (section 5, with 5.2 for canvases above 3 million pixels).
5. A device check the owner can run: met (DEVICE-CHECK.md, parts A to D, no new build). The labels are the game's own.
6. Each proposed change with gain, risk, switch, what it replaces and the tests: met. Two tests need work together with the change that touches them: tzoom447 (to be rewritten with E3, which replaces 447's pictures) and tcover448 (its reference picture, with E2). The list named `tv88`; there is no such file, the specialist ran tv88m and tv88r.
7. No result bought by turning Enhanced off, lowering quality or removing scenery: met. Where pixels change, the report says where and by how much (section 5 below).

**C4-cast**

1. Astra's study rebuilt and its figures checked: met. Sizes reproduce to the byte. Two timing figures do not reproduce (Chromium's slowdown, the 2.5 s first walk).
2. Every point of the owner's review list answered or marked "cannot be measured here": met (CAST 6). Speed and memory on Apple devices cannot be measured here.
3. The whole cast sized again, old figures marked REPLACED: met.
4. The study's format mapped onto the game's loader, caches and switches (436, 437, 438, 446): met (F1 to F5).
5. Go or no-go and the smallest next step, as device limits, with gates: met. Go for one technical step (a Soldier in the game's own loader). No go yet for the other seven classes.

## 4. Notes for the specialist

1. *(Overtaken by section 8: measured since.)* **README, the cause line for the panels says more than is shown.** "The browser paints all of it again" is the idea behind E7, and E7 gave back about a fifth. Say: two contributing causes found, the larger part open.
2. *(The frame rates here are from cold browsers, one page a variant, and overstate the gap; the reading "painting, not script" held. Section 8.)* **The profile on Apple's engine** (run 51728395493, your `ci/mac-sample`, at `5861d18d`). Frames a second while watched: Mac size as shipped 6.9, old panels 25.6, panels left alone 42.0, with E7 9.3; iPad size as shipped 16.9, old panels 25.4. My reading, to be checked against the call graphs: the page's main thread is busy 45 to 60 % of the time in every variant, and with the new panels a third to nearly half of that is waiting for the page's own drawing queue (34.8 % as shipped, 43.9 % with E7, against 28 % with the old panels and 18.4 % with the panels left alone). Blurred shadows show on the drawing threads only with the new panels (a third of the Metal submission thread's time as shipped, a fifth with E7). So the time looks like painting of the panel layers after an update, which E7 does not touch. One limit: each variant is a fresh browser sampled from 1.2 s after the match starts, so first-use work is in it.
3. **Two figures for one configuration in the matrix.** Zoom in, iPad size, Chromium on the Safari path, Enhanced, 2 + 11: 17 / 20 / 20 in the as-shipped table, 17 / 64 / 78 in the before-and-after table. My run gives 17 / 71 / 83. Say what differs or measure the first one again.
4. ~~**DEVICE-CHECK, part D:** the seat control is a drop-down (You / CPU), not a button: "set every seat to CPU".~~ **WITHDRAWN, 25 December, 07:30Z: my mistake.** Each seat has two buttons, You and CPU; I had read a hidden list in the source instead of looking at the screen. The sheet had another fault, which the specialist found and corrected itself (section 8.1).
5. **CAST 9, "re-export the study's art at the game's sharpness".** A re-export is art output. It is Astra's to make or to sign off, picture by picture, even when the chain is pinned. It goes to Astra as a request (section 6).
6. **CAST 7, "a phone set to Enhanced could load the Standard sheets".** Recorded as a suggestion only. It would lower what a player chose, so it is a decision for the owner and Astra, never an engineering default.

## 5. What goes into the roadmap (proposals for the owner; nothing starts without his go)

| Where | What | Why accepted | Needs before it is built |
|---|---|---|---|
| **Before v1.18 ships** | His device check, part D first: the live game against the beta in the same match | Only his devices can say whether the panels matter in Safari | Nothing. No new build |
| **v1.18a candidates** | **E8**: Classic, large screens, beasts. Each beast drawn once is kept cut out at full size, so no picture file is unpacked inside a zoom step | Classic is the default look. On GitHub's Mac one step took 667 and 718 ms for this. Pixels at rest identical in WebKit; runs on Safari's path only; at most 12 MiB | His go. Built as a module of its own with a kill switch and a test, not the experiment file |
| | **E9**: Classic no longer asks for a paint in every frame of a zoom for a figure that waits to be sharpened | Half the paints between two wheel notches are wasted today. No pixel changes | His go. Module, kill switch, test |
| | **The panels**, only when a same-look fix has been measured on the Mac | No fix exists yet. E7 alone is not one. *(Since the review a candidate exists, not reviewed yet: section 8.3.)* | The cause; then Astra's review of the change even when no pixel moves; then his go |
| **v1.19**, in this order | **E3 with E4** as one module: three pictures made while nothing happens, a zoom step only copies them; two layers meet on a whole pixel | Removes the three zoom causes and three visible faults (empty podium, dark hairline, softening). On GitHub's Mac the worst frame of an Enhanced zoom-out falls from 345 to 38 ms at Mac size and from 297 to 26 at iPad size | Replaces 447 and 445's copy: tzoom447 rewritten with it. Fold the six zoom modules (294, 321, 330, 445, 447, 448) at the same time (health review, T1). Astra looks at the gesture |
| | **E2 with E1**: the sharp picture comes back in portions without a freeze; the Amphitheatre picture is kept for both sizes | The sharp picture returns in about half the time | Astra's look at the portion edges (differences up to 37 of 255 on 0.12 % of the pixels). Built on top of the shade fix and tested with it. tcover448's reference corrected |
| | **E5**: the board's pictures are given back when a menu covers the board or the tab is hidden | iPad 146 → 13 MiB at the menu | One full repaint when the board returns: check it on his iPad |
| | **E10, then E6** for the gliding camera | E10 halves the frames over 50 ms on Apple's engine. E6 is designed, not built | E6's design reviewed first |
| **v1.20** | **Step 2a**: one Enhanced Soldier through the game's own loader, off by default, in the practice duel, on a separate branch, with its own beta. Then 2b: generated Soldiers of Manager mode | The study is the right foundation but cannot go in as it is. The step replaces every calculated figure with a measured one | His approval of that phase (A12-cast is still Proposed). Astra's pieces: a bare head with four trait layers, the 34 missing poses of 69, one rigid chest plate, the re-export. Gates as in CAST 9 |
| **Not accepted now** | The other seven classes; a phone loading Standard sheets when set to Enhanced | No go from the specialist either; a quality decision | — |

Every one of these gets a kill switch, an Off path where motion is involved, the tests named in the report and a run on the Mac job before and after.

## 6. For Astra (requests and questions; art decisions stay with Astra and the owner)

From CAST 10 and REPORT 6.2. None of this is a request to start work before the owner approves the phase.

1. Are 48 shared pictures an item good enough at close zoom (`perf-c3/reuse.jpg`)? 96 would add 2.6 MB to the whole library.
2. A bare head with four trait layers, the 34 missing poses, and one rigid chest plate for a measurement.
3. For how many body shapes should a chest piece be drawn: two or four?
4. AVIF for the final library, if quality 75 to 80 passes your eye (18 to 27 % smaller, WebP stays as the fallback).
5. The re-export of the study's art at the game's sharpness: yours to make, or yours to sign off.
6. Your eye on three experiments that change what is seen: E2 (the edges of the portions), E3 (the picture during a wide zoom) and E10 (the picture during a camera glide), on the specialist's branch, switches `flavius_e2off`, `flavius_e3off`, `flavius_e10off`.
7. Any change to the A8-ui style sheets for the panels will come to you for review, even when no pixel moves.

## 7. What the review changes in earlier documents

- The health review's suspicion about `willReadFrequently` is marked REFUTED there (C4 measured it).
- The figures of the A12 assessment are marked REPLACED by the specialist (C4), accepted here.
- Known issues, roadmap and hand-off on the integration branch carry the accepted findings.

## 8. After the review: one mistake of mine, five more runs, and what they change (25 December, 07:30Z)

### 8.1 The steps for the owner's comparison named an event that seats four

The device check's part D, and the steps I gave the owner in chat, said: the event the setup screen opens on (Democritus), eight gladiators. That
event seats four, so the steps could not be followed. The specialist found it and corrected its sheet (`556b3ce9`): **Familia**, which seats four
to eight. I clicked the corrected steps through on the page of release v1.17 and on the beta's page, at 1440×900 and at 820×1180:

Settings → Graphics → under Quality, **Show frame meter**. Play Now → New event → **Familia** → down to "Who · the gladiators" → **8** →
**CPU** on Seat 1 (the other seats already are) → Begin Event → Enter the arena. Speed on Normal, the whole arena in view. **⏺ 10 s** on the meter.

In both versions this gives eight computer seats in two teams and a match that plays by itself. The eight-fighter match behind the first figures
(22 against 30, 14 against 27) was started by the test tool past the menu; run 5 below repeats the comparison in a match the menu can start.

### 8.2 Five runs on the Mac job after the review (the specialist's tools, its commits screened first; the beta's page byte for byte)

| Run | Machine | At | What | Result |
|---|---|---|---|---|
| 51735013341 | macOS 26 | `021f04db` | A running match, the variants in turn after a warm-up, Mac and iPad size | Too scattered at Mac size to rank the variants. iPad size: all four experiments 44.8 frames a second against 24.0 as it ships and 46.0 without any update |
| 51737430015 | macOS 15 | `021f04db` | The same, and the old panels with the same tool | Old and new look within the scatter of each other. iPad size, all four: 48.2 against 34.9 |
| 51739465882 | macOS 26 | `021f04db` | The same three sets on the other macOS | Mac size: old look 31.5, new 19.5. iPad size: 28.2 and 22.9 |
| **51741385578** | macOS 15 | `d7675d87` | **One identical update, repeated 100 times a variant in a stopped match** | **Median ms an update, inside a turn / at a turn change. Mac size: new 99 / 118, old 34 / 66. iPad: new 81 / 96, old 15 / 30. Phone: new 18 / 19, old 17 / 18** |
| 51744305631 | macOS 26 | `556b3ce9` | Familia with eight, a match the menu can start, old and new in turn, two rounds a page | Mac size: new 22.6 and 13.8, old 24.2 and 29.1. iPad size: new 16.8, old 21.7 |

### 8.3 What they change in this review

1. **The finding stands, with a better number.** The new look costs two to five times the old one for each update at iPad and Mac size, and nothing
   more on a phone. In a match that shows as roughly a quarter less frame rate at iPad size and up to a half at Mac size on these machines.
2. **Where the time goes** (note 2): painting, as read from the profile. Blurred shadows are about a third of an update, not most of it; filters,
   shadows and gradients together are nearly all of the difference to the old look (17 / 32 ms at Mac size with all three off).
3. **A same-look candidate exists now.** The specialist's E7 with three further experiments: E13 patches the command bar, which both versions write
   anew at every update; E12 lets a panel outside the window wait; E11 gives the panels layers of their own. iPad size, all four: an update at the
   old look's level, a match at 39.5 to 48.2 frames a second in four runs. Mac size, E7 with E11 and E13: a match at 27.6 to 47.0 in four runs,
   above the old look as it ships; a turn change is still dearer than shipped (166 ms against 118). E7 alone gives nothing at iPad size.
4. **Not reviewed yet.** The specialist writes them up and names a commit. What I will look at: E11 (now `will-change: opacity`, so a stacking
   context but no longer the frame for fixed children; tooltips, pop-ups and drag pictures that start in a panel; memory of the layers on a phone);
   E12 (a panel outside the window is stale in the page: screen readers, find-in-page, the tests; the specialist's `unseen-check.cjs` covers the
   frame in which it comes into view); E13 (its `bar-parity.cjs` as a test of the game).
5. **For the roadmap:** a candidate for v1.18a if the owner's devices show the slowdown; E13 as a performance item of its own, since it helps the
   live game's look as well (old panels, Mac size: 21.4 → 38.9, 31.5 → 45.0, 24.2 → 37.0, 29.1 → 46.7 frames a second).

### 8.4 A new finding after the review: the first zoom of a turn

Found by the specialist on 25 December (07:07Z), reproduced by me, measured on the Mac job (run 51746332056 at its `a9260480`). v1.18's zoom-in
serves its steps from one stored copy of the board (445) and has none exactly when a player needs it: after a move (the view still glides to the
fighter), after any action (every update of the panels drops the copy) and at the start of every two-finger pinch (every touch drops it; this one is
checked through Chromium's touch input only). After a move all ten steps of the zoom are painted live at all three screen sizes: 17 of 30 frames
over 50 ms at iPad size and 23 at Mac size on Apple's build, and half a second for the frame in which the sharp picture returns. It is not a step
back from v1.17, where every step is live.

The specialist's experiment **E14** (one small file, switch `flavius_e14off`) takes one copy of the canvas when a zoom in begins: 4 to 6 of 30 live
steps after a move, the stall halved. Six of the game's tests pass on the beta's page with it loaded (tzoom444, tzoom447, tcover448, tv111c, tv91r,
tv92p; my run in Chromium). The v1.19 zoom work removes the case altogether. **Not reviewed yet**; put to the owner as question 19 (v1.18a, v1.19 or
v1.18 itself). My open questions to the specialist: what the copy's validity check does not see, which phases it serves, which tests ran with it on
the shade page.

Also from that run: E11 with layers for the six panels only does not take the dearer turn change at Mac size away.

### 8.5 For Astra, two points more (section 6 has seven)

8. The candidate of 8.3 touches the A8-ui panels without a visible change, by the specialist's check: the patched command bar equals a rebuilt one in
   every element and pixel in both engines, and all four experiments together differ from today's picture by at most 1 of 255 in WebKit. When the
   write-up is in, please look at it at Mac, iPad and phone size with each switch on and off (`flavius_e7off`, `flavius_e11off`, `flavius_e12off`,
   `flavius_e13off`), above all at what E11's layers do to the edges of shadows and to anything that overlaps a panel.
9. E14 shows, for the first steps of a zoom after a move, the same kind of soft enlarged picture that 445 already shows when nothing has happened
   since the last zoom. Please look at one such zoom with `flavius_e14off` set and unset when the write-up is in: is the soft start acceptable right
   after a fighter has walked, where today the steps are sharp but slow?

### 8.6 A seventh run: the cost of one update with the same two fighters (25 December, 09:00Z)

The specialist found that its single-update probe had stopped the match at different fighters from block to block, and that the cost depends on
which two fighters the stopped match shows. It pinned the pair and let old and new panels take turns twice. Run
[51755663024](https://github.com/Dsoto1/arena/actions/runs/51755663024), macOS 15.8.3, WebKit 26.0, its tree `d38cd9e8` (screened: six tool
files, the beta's page byte for byte), 4 of 4 passed. Two tries before it waited 15 minutes each without a machine.

Median ms of one update, inside a turn / when the turn passes, the blocks in the order they ran:

| | new | old | old | new |
|---|---|---|---|---|
| Mac size, as it ships | 102 / 153 | 35 / 50 | 50 / 66 | 131 / 152 |
| Mac size, E13 | 34 / 104 | 1 / 35 | 1 / 51 | 33 / 133 |
| Mac size, E7 E11 E13 | 15 / 234 | | | 17 / 200 |
| iPad size, as it ships | 70 / 100 | 33 / 50 | 17 / 34 | 50 / 83 |
| iPad size, E7 E12 E13 | 34 / 51 | 17 / 35 | 17 / 17 | 16 / 35 |
| iPad size, all four | 1 / 17 | | | 1 / 17 |

Familia with eight, frames a second in each of four rounds of 4 s, two matches a size:

| | first match | second match |
|---|---|---|
| iPad size, as it ships | 14.3, 31.2, 19.7, 27.7 | 25.4, 29.5, 28.4, 32.0 |
| iPad size, E7 E12 E13 | 22.5, 29.4, 35.1, 33.0 | 26.0, 36.7, 19.8, 41.2 |
| iPad size, all four | 25.4, 31.2, 29.7, 27.4 | 42.2, 38.8, 39.0, 49.1 |
| iPad size, no updates at all | 21.8, 39.1, 37.2, 38.6 | 22.8, 49.1, 43.4, 22.6 |
| Mac size, as it ships | 29.4, 19.7, 31.9, 36.1 | 27.0, 30.9, 18.8, 24.3 |
| Mac size, E13 | 28.7, 44.6, 25.7, 35.7 | 24.8, 33.4, 34.2, 28.9 |
| Mac size, E7 E11 E13 | 35.3, 34.6, 35.5, 43.2 | 40.1, 42.8, 26.2, 30.9 |
| Mac size, no updates at all | 41.4, 57.6, 47.1, 37.4 | 32.3, 41.5, 48.4, 39.7 |

What it changes:

1. **The new look costs two to three times the old one for an update at Mac and iPad size**, not "two to five times" (8.2, run 51741385578, whose
   blocks did not all show the same pair). Known issues, the roadmap and the hand-off carry the new figure; the owner is told.
2. **The set the specialist now proposes first, E7 with E12 and E13**, brings an update at iPad size to what the old look costs as shipped
   (34 / 51 and 16 / 35 against 33 / 50 and 17 / 34). E11 on top nearly removes it (1 / 17).
3. **At Mac size it is E11 that makes the turn change dearer** (234 and 200 ms against 153 and 152 as shipped); E13 alone is better than shipped
   in both columns. That supports holding E11 back. Not measured: E7 with E13 as a set at Mac size, and the set without E11 against the old look
   in one running match. Asked of the specialist for its text.
4. The match tool prints the upper of the two middle rounds as its figure when there are four. The rounds lie far apart, so I quote the rounds.

### 8.7 A second finding after the review: the stored zoom pictures serve only the walking phase (25 December, 08:39Z)

My question (b) to the specialist about E14 was which phases of a turn it serves. Its answer is a finding about the beta itself: modules 445 and
447 use their stored pictures only while the player may walk (`src/board/445-webkit.js:74`, `src/board/447-wide.js:30`:
`S.phase==='action'&&S.mode==='move'&&humanTurn()`), and `docs/render-caches.md` says so ("Aiming, online play, CPU turns and combat stay
live"). At the start of a turn, while aiming and in every computer player's turn each step of a zoom is painted live. In a match with computer
players that is most of the time. The experiments E3 and E14 had taken the same rule over, so **the E3 I accepted in section 5 as the heart of
v1.19's zoom work would not have helped there either. My review did not see this; neither did the specialist's report.** Where the rule comes from: 445 is
Astra's A9-webkit of 18 December, and its notes state the rule as a deliberate caution (a stored picture is trusted only when nothing on the
board can change); 447 is my own module of the same day, and I took the rule over without weighing it. What was missing is its weight in a
whole match, and that is mine to have carried to the owner.

What I checked myself:

- The source lines above and the note in `docs/render-caches.md`.
- The specialist's `first-zoom.cjs` at its `b27cac53` on the beta's page, Chromium on the Safari path, iPad size, two zooms of ten steps a
  case. Steps painted live · worst frame of each zoom: own turn at rest 0 of 20 · 19, 19 ms; start of the turn 20 of 20 · 61, 57; aiming 20 of
  20 · 81, 60; a computer player's turn 20 of 20 · 80, 76. `ERRS []`.
- **Against the live game**, which the specialist's report does not compare here: its `match-zoom.cjs` on the page of release v1.17 (sha256
  `45863116cdc58c5c`) and on the beta's page, three runs each in turn, Chromium on the Safari path, Familia with eight at Normal speed, the wheel
  turned in and out all the time.

  | | v1.17 page | beta page |
  |---|---|---|
  | iPad size, a zoom-in step, median (95th) ms | 69 (404), 82 (417), 78 (410) | 60 (91), 55 (87), 49 (92) |
  | iPad size, longest frame while the picture comes to rest, median (worst) | 139 (238), 137 (174), 127 (195) | 347 (555), 429 (489), 301 (483) |
  | Mac size, a zoom-in step, median (95th) | 83 (262), 91 (242), 91 (238) | 71 (127), 66 (122), 58 (121) |
  | Mac size, longest frame while the picture comes to rest | 159 (184), 146 (190), 152 (188) | 203 (295), 172 (267), 166 (212) |

  So in the others' turns the beta's steps are quicker and much steadier than the live game's, and the one frame in which the picture comes
  back sharp is two to three times as long as the live game's at iPad size (a little longer at Mac size). I first put this to the specialist as
  a possible second thing v1.18 made worse, then answered it myself by switching one module off at a time on the beta's page (iPad size, one run
  each; zoom-in step median · 95th · worst, then the last frame's median · worst):

  | | zoom-in step | last frame |
  |---|---|---|
  | beta as shipped | 53 · 90 · 102 | 308 · 473 |
  | `flavius_webkit445off=1` | 63 · 96 · 143 | 314 · 428 |
  | `flavius_wide447off=1` | 51 · 82 · 90 | 343 · 450 |
  | `flavius_cover448off=1` | 50 · 88 · 91 | 354 · 489 |
  | **`flavius_zoom444off=1`** | **85 · 458 · 688** | **128 · 181** |
  | old panels | 53 · 93 · 101 | 373 · 456 |

  **It is module 444's design, not a second step back:** with 444 off the beta's page behaves like v1.17's, the long frames sit inside the zoom.
  444 moves that work to one frame at the end. The specialist's sentence that the panels are the only item v1.18 made worse stands. One engine,
  this machine.

What the specialist changed for it, at `b27cac53` (tools and documents only; the page there is the beta's byte for byte): E3 and E14 now serve the
whole own turn, with phase and chosen action in the picture's key, and a new E15 lays the scenery from a stored picture under figures drawn live,
for the others' turns. **None of the three is reviewed in this form.** Section 5's acceptance of E3 holds for E3 as it stood at `5861d18d`. I
review E3, E14 and E15 at the commit its write-up names. Two questions sent ahead for E15: what tells it that the stored scenery is still right
while others act (the stands, doors and tunnel, marks on the sand, a turn of the arena), and that anything of the scenery drawn in front of a
figure today stays in front.

**On Apple's build:** Mac run [51758524389](https://github.com/Dsoto1/arena/actions/runs/51758524389), macOS 15.8.3, WebKit 26.0, the
specialist's tree `b27cac53`, 5 of 5 passed. Two zooms of ten steps a case; steps painted live of 20 · worst frame of each zoom in ms:

| | own turn at rest | start of the turn | aiming | a computer player's turn |
|---|---|---|---|---|
| iPad size, as it ships | 0 · 18, 37 | 20 · 74, 50 | 20 · 57, 57 | 20 · 50, 155 |
| iPad size, the widened E14 | 0 · 18, 18 | 0 · 18, 19 | 0 · 22, 18 | 20 · 87, 55 |
| iPad size, the zoom experiments with E15 | 0 · 19, 18 | 0 · 37, 18 | 0 · 20, 19 | 0 · 39, 27 |
| Mac size, as it ships | 6 · 67, 216 | 20 · 164, 176 | 20 · 855, 69 | 20 · 157, 122 |
| Mac size, the widened E14 | 6 · 126, 81 | 6 · 164, 69 | 3 · 107, 24 | 20 · 72, 52 |
| Mac size, the zoom experiments with E15 | 0 · 30, 29 | 0 · 18, 18 | 0 · 24, 27 | 0 · 35, 28 |
| phone size, as it ships | 0 · 19, 18 | 20 · 53, 39 | 20 · 33, 47 | 20 · 47, 39 |
| phone size, the widened E14 | 0 · 18, 18 | 0 · 20, 32 | 0 · 18, 20 | 20 · 37, 33 |
| phone size, the zoom experiments with E15 | 0 · 19, 26 | 0 · 25, 17 | 0 · 25, 25 | 0 · 28, 35 |

In a running match (Familia with eight, the wheel turned in and out for 24 s, one run a variant); a zoom-in step, median · 95th · worst ms, and
the longest frame at rest, median · worst:

| | zoom-in step | at rest | scenery painted live in |
|---|---|---|---|
| iPad size, as it ships | 64 · 162 · 190 | 372 · 645 | 50 of 50 |
| iPad size, the zoom experiments without E15 | 89 · 168 · 300 | 216 · 335 | 50 of 50 |
| iPad size, with E15 | 38 · 144 · 185 | 189 · 324 | 0 of 50 |
| iPad size, with E15 and the panel experiments | 37 · 107 · 165 | 229 · 344 | 35 of 60 |
| Mac size, as it ships | 112 · 250 · 271 | 281 · 546 | 40 of 40 |
| Mac size, the zoom experiments without E15 | 100 · 283 · 307 | 315 · 722 | 40 of 40 |
| Mac size, with E15 | 73 · 199 · 240 | 284 · 562 | 11 of 50 |
| Mac size, with E15 and the panel experiments | 85 · 219 · 273 | 319 · 562 | 15 of 40 |

My reading: the limit holds on Apple's build at all three sizes. The widened E14 closes the player's own turn by itself at iPad and phone size.
E15 is a relief in the others' turns (a step from 64 to 38 ms at iPad size, from 112 to 73 at Mac size), not a cure: the tail and the frame at
rest stay. Open for the specialist's text: why E15 stood aside in 35 of 60 steps once the panel experiments were loaded; whether E3 costs
something in the others' turns while it cannot lay a picture (89 against 64 at iPad size, one run); and **a limit I read in its file: E15 uses
a picture that E3 makes in the player's own turn, so a match in which the player has no seat (a Manager match he watches) goes the shipped
way.** Those are the matches in which the others' turns are all there is.

For the plan: nothing changes in v1.18. v1.19's zoom work has to cover the whole match. Question 19 to the owner (E14 for v1.18a) stays open;
the E14 described to him served the walking phase only.

**For Astra, one point more (10):** E15 shows stored scenery under live figures during the others' turns. When the write-up is in, please look
at a zoom while a computer player acts with `flavius_e15off` set and unset (if that is its switch's name; the write-up will say): is the scenery
as soft as 445's enlarged picture, and does anything of it sit wrongly against a moving figure?
