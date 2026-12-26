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
3. **At Mac size it is E11 that makes the turn change dearer** (234 and 200 ms against 153 and 152 as shipped); E7 with E13 is better than
   shipped in both columns. That supports holding E11 back. *(Corrected on 25 December, 14:00Z: I had written "E13 alone" here and "not
   measured: E7 with E13 as a set at Mac size". The tool's variant "E13 bar patched" is E7 with E13, as its own comment says, so that set was
   the one measured. The set without E11 against the old look in one running match is measured since: section 9.4.)*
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

## 9. Second look: the experiments as they stand at `5d863957` (25 December, 14:00Z)

Reviewed: the specialist's branch at `5d863957` (the commit its message of 12:34Z names; documents, test tools and experiments only, 27 files
since `b27cac53`; the page on it is the beta's byte for byte, sha256 `62178f28ed408806`). **Review only**, as before: nothing is built into the
game by me, nothing is picked onto the integration branch, the beta is untouched. "Accepted" means "accepted into the roadmap as a proposal for
the owner".

**While this review ran, the owner gave the specialist a go** (queue row C9-zoom18a, in the specialist's words: the owner answered "Build the
three fixes"): E14, E8 and E9 as three new modules (450, 451, 452) on a separate branch, `wip/claude-zoom18a`, for the v1.18a list, after this
review. That settles my questions 16 and 19 to him with pick a, and nothing else. So 9.3 is also the verdict module 450 waits for; the
specialist has it since 13:50Z.

### 9.1 Verdict

| Item | Verdict | Before it could be built |
|---|---|---|
| **E14**, the first zoom of a turn | **Accepted as the design for module 450.** Its key is complete as far as I can read and test, and it adds no live step of its own. **One fault, found by the specialist itself after my checks and reproduced by me** (9.3): as an experiment it stands outside 447 and makes 447 lay a picture in the wrong place after a rebuild of the panels in the middle of a zoom | the six conditions in 9.3; Astra's word on the wider rule (point 11) before it is integrated |
| **E7 with E12 and E13**, the panels with the look unchanged | **Accepted as the proposal for the panel fix** (question 9), as one module with switches: look and bar are the same in every comparison I ran. E7 and E13 as they stand; **E12 with three changes first** (9.4). **As a cure it is partial on Apple's build**: most of the gap at iPad size, little at Mac size (9.4) | the three changes; the tests named in 9.4; **before anything is built, the specialist finds what the new look costs while nothing is written into it** |
| **E11**, panels on layers of their own | Stays out, as the specialist proposes itself: it makes a turn change dearer at Mac size | – |
| **E8, E9** | Unchanged since the first review (accepted there). Being built as modules 451 and 452 (C9-zoom18a); that branch gets its own review | – |
| **E3 as changed, with E15** | **Accepted as the design for v1.19** (question 17). The key holds in every check I ran. **E15's gain in a running match is small at iPad size and not readable at Mac size** (9.5), so the order of v1.19 does not count on it yet. The module that is built gets a review of its own | the conditions in 9.5 |
| **The beta against the live game after a zoom** (its 3.7) | **Confirmed on Apple's build** (9.6): the steps of a zoom are much quicker in the beta; the picture is sharp later after a zoom in; at Mac size the frame that ends a zoom while the others act is two to three and a half times as long | the owner is told in this round's report; the cure is v1.19's second step (E2 with E1) |

### 9.2 What I checked, and how

1. **The commit screened** before anything ran: no file of the game, the art, the page, the server, the helper, the game's tests or the workflows
   differs from the beta's commit.
2. **The code read in full:** `e14-first.js`, `e13-bar.js`, `e12-unseen.js`, `e11-layers.js`, `e15-back.js`, and what changed in `e3-wide.js`,
   `e7-panels.js`, `e2-settle.js` and `e5-release.js` since `5861d18d`.
3. **Its claims checked in the game's source:**
   - every field the new key reads exists: `S.logLines` (lines are only ever added, the list is never shortened), the dice's state `RNG.s`, a
     gladiator's hit points as an object by body part (05-flow), `underground`, `netted`, `carrying`, `attacks`, `tamedBy`. `S.log`, which the
     old key read, appears nowhere in the game: the mistake it reported itself was real and is corrected. While a target is chosen `S.mode`
     carries the arm and whether it is a throw (07-ui), so the chosen weapon is in the key too;
   - `draw()` hands over thirteen layers and the first four are rim, stands, tiles, walls (07-ui, line 1584 on). The only module that places a
     layer by another's name puts the bubbles after the pieces (303), so a list without the four keeps its order;
   - every click handler on the command bar hangs on the document or the window (checked in the eight modules that build or change the bar:
     233, 201, 248, 344, 236, 186, 346, 259), so patching the bar in place loses none;
   - of the fifteen modules that look the bar up by its id, none reads its place on the screen inside an update while a computer player acts
     (290's turn clock for online matches runs on its own 200 ms timer; 308's first-hour marks show only in the player's own turn; 122 reads its
     height, which the twin has too);
   - among the seven panels exactly one announces its changes to a screen reader: the turn indicator (`role="status" aria-live="polite"`,
     01-head). That matters for E12 (9.4).
4. **Seventeen runs of its own checks by me** at this commit (Chromium 158 on the Safari path, iPad size unless said; all ended without a page
   error), **and twelve timing runs afterwards on a machine doing nothing else.** Tables in 9.3 to 9.6.
5. **The game's own tests** against pages built from the beta's page with the experiments appended (its `page.sh`), two at a time:

   | Page | Tests | Result |
   |---|---|---|
   | the beta with **all six v1.18a candidates together** (E7, E12, E13, E14, E8, E9) | 43: the three zoom tests of v1.18, tv111c, tv99z, tv101e, tv91r, tv92p, tv66, tv88m, tv88r, tv107p, tv107f and 30 panel tests | **43 of 43** |
   | my shade branch's page (module 449) with the same six | tzoom444, tzoom447, tcover448, tshade449, tv91r, tv92p, tv66, tv88m, tv111c, tv99z | 9 of 10: tv111c failed there ("camera holding: same pixels as live": no hit of the stored screen picture on the counted draw, the pixels right). **Not a candidate's fault, the test's own timing**, see below the table |
   | the beta with the zoom set for v1.19 (E1 to E5, E8 to E10, E15) | 14 | 12 of 14: tzoom447 fails as announced (E3 switches 447 off, the test asks for 447's pictures); tv88m failed once and passed twice alone (a Manager test nothing here reaches; one flaky mark in 48 CI runs). tcover448 passed here |
   | the beta with E7, E12, E13 | tv66, tv88m, tv91r, tv92p, and the three that fail on untouched pages in this container (tv88p, tv95p, tv100fh) | the four pass; the three fail with the one line each that they fail with on the untouched page (known issues) |

   **tv111c.** It failed 4 of 14 early runs on pages with all six candidates and none of 25 on other pages, so I ran it under an equal
   load: two runs at a time, six pages paired round-robin, ten runs a page. It failed on the page without candidates as often as on any
   other: no candidates 1 of 10 · all six 1 · E14 alone 1 · the panel set 0 · E8 and E9 2 · the specialist's built modules 451 and 452
   (`541d4532`) 1. So the candidates are not the cause. **The cause is the test's own, and it had been located and repaired on
   24 December** on `wip/claude-tests` (commits `3f75208f` and `4ff1c005`; that branch's docs/testing.md: 420's rest rule keeps a
   history of the last four draws, and a running computer action changes the pieces between two draws). The repaired test under the
   same load: **20 of 20** (ten runs on the page without candidates, ten with all six). `shot-why.cjs` shows the unrepaired race: 3 of
   70 counted draws without a hit, on either page. *(Corrected at 15:10Z: the first version of this paragraph proposed a new repair. I
   had overlooked the entry in known issues that already names the cause and the repair.)*

6. **Six probes of my own**, now beside this file in [`probes/`](probes) so that the specialist and Astra can run them (they use the
   specialist's tools: `BOARD=<a checkout of wip/opus-fighter-perf>/tools/plans/soldier-review/board node <probe> <that checkout>/flavius-arena.html`):
   `drawer-check.cjs` (the side drawer of a phone held sideways with E12), `more-check.cjs` (which panels wait at the page's end, and that
   nothing in the bar can be clicked while a computer player acts), `turn-check.cjs` (the turn indicator's text with E12 on and off),
   `wake-check.cjs` (what one jump back to the top sets off), `aria-check.cjs` (how long the bar's icon buttons carry their accessible name),
   and `shot-why.cjs` (tv111c's counted draw; it needs only the page).
7. **Two more runs on Apple's build** of the tools it asked for: **R9**, iPad size,
   [run 51788609780](https://github.com/Dsoto1/arena/actions/runs/51788609780), and **R10**, Mac size,
   [run 51791439193](https://github.com/Dsoto1/arena/actions/runs/51791439193). Both macOS 26, WebKit 26.0, Apple M1 (Virtual) ×3, the tree
   `5d863957`, 3 of 3 jobs passed; every line went to the specialist. `macos-15` gave no machine twice (22 and 5 minutes), so both ran on
   `macos-latest`. As always: compare within one run only, and the graphics chip of these machines is virtual.

### 9.3 E14

What it does, as read: when a zoom in begins, one copy of the canvas the player is looking at, laid where the view is for every step it covers;
a step it does not cover goes the shipped way; the sharp picture is made where the view comes to rest. The copy is taken from the canvas
itself, so it cannot be out of date when the zoom begins; the key (turn, phase, chosen action, the log's length, the dice, everyone's place,
state and hit points) only has to notice what changes during the half second of the zoom.

| Check (mine, iPad size) | Result |
|---|---|
| `stale-look.cjs`: the board changes after the third of ten steps | a log line, a wound, a beast's wound, a net: the very next step is painted live, the steps after it from a new copy; at rest 0 pixels differ from a live picture |
| `move-look.cjs`: each step against a live drawing of the same view | 78 frames (no move 10, two moves 24 each, start of the turn 10, aiming 10): **none out of place**; at rest 0 pixels over 8 of 255 |
| `rest-look.cjs`: the picture at rest against the next drawing | 0 pixels in four of six cases; 140 and 137 pixels by up to 13 of 255 in the other two. **The untouched beta page shows the same two and three more** (222 to 247 pixels by up to 15), so this is the shipped game's own, not E14's |
| `first-zoom.cjs`, zooming in, on a quiet machine: steps painted live of 40, two runs a page with the same counts | **as shipped** no move 11 · board just drawn 11 · after a move 40 · start of the turn 40 · aiming 40. **With E14** 10 · 10 · 9 · 8 · 8. Frames over 50 ms inside the zoom: after a move 38 and 39 → 8 and 8, start of the turn 34 and 27 → 7 and 7, aiming 22 and 31 → 5 and 5. The steps E14 leaves live are those the shipped page has without a move as well (from the second zoom on the middle of a zoom lies where no stored picture covers it, its 4.2), so E14 adds none. The frame that ends the zoom is the same both ways (0.3 to 0.6 s here) |
| the same, zooming out | E14 does nothing there, by design (it lays its copy only while the view is inside it). With a control: no move 19 · after a move 20 · start of the turn 36 · aiming 36 of 40, **the same counts with E14 and without.** Zooming out in those moments waits for v1.19 |
| on Apple's build | run 51758524389 (section 8.7): iPad and phone size 0 of 20 at the start of the turn and while aiming, Mac size 6 and 3 |
| `near-place.cjs` (the specialist's, added after my checks at `1ba48337`): a zoom that begins close up, four steps in and seven out, with the panels rebuilt before the fourth step | **the fault, reproduced:** with E14 the last three steps differ strongly from a resting frame of the same view in **32.3, 27.3 and 23.5 %** of the picture at iPad size (the beta 0.6, 0.9, 1.8) and the last step in **23.1 %** at Mac size (the beta 1.7). Undisturbed, E14 and the beta are alike. Right again as soon as the zoom rests |

**The fault.** As an experiment E14 is loaded after every module, so it lays its copy outside 447, and 447's note of what the canvas holds
goes stale. When the panels are rebuilt in the middle of a zoom, 447 drops its picture and takes a new one from the canvas with the old place,
and when the same zoom then goes out it lays that picture there. The specialist found it while planning the module and wrote the probe; none
of my checks had this order of events (in, a rebuild, out), and none of its earlier ones had. It is the reason the next point is a condition
and not a note: a module that lays a stored picture has to stand where the others can see it.

**What module 450 has to have** (sent to the specialist; the first is its own proposal):

1. It stands inside 447, directly before it in `build.sh`, so that 447 sees every step it lays; the near-place case is in its test.
2. Its copy is dropped when the panels are rebuilt (the bus's `render`), as 445 drops its own, and the next step inwards takes a new one. Then
   the key is the second line of defence: a change it does not know costs one live step, not a wrong picture.
3. The wider rule is a named option, on as measured, and the test covers both settings (point 11 for Astra, below).
4. The copy's canvas (iPad 4 MiB, Mac 8) is let go when the event ends and when the page is hidden, as E5 does for the others.
5. The test also holds one case in which it must stand aside (an effect running), the steps after a change of the board (next step live),
   and that no step is laid when zooming out from the home view.
6. Its own switch, its bullet in `docs/modules.md`, and tzoom444, tzoom447, tcover448 and tv111c green with it in its new place.

Notes:

- **Point 11 for Astra.** 445's rule, written by Astra, is "never for aiming or gameplay". E14 keeps "never while something acts" but lays its
  copy for the steps of a zoom at the start of the turn and while a target is being chosen. The targets, rings and numbers are in the copy
  because they were on the canvas; a click goes by the live view, not by the picture. I see no fault in it, but the rule is Astra's to widen.
  `E14.all=false` keeps Astra's rule and still cures the first zoom after a move.
- Its fifth case of `stale-look.cjs` (a helmet taken away without a log line) changes no pixel of the board here ("the change itself: 0"), so
  it shows nothing either way. A change that shows would be a better last case.
- No Safari has run the two-finger pinch (its own point d). That is the owner's device check.

### 9.4 The panels: E7 with E12 and E13

| Check (mine) | Result |
|---|---|
| `panel-parity.cjs`, E7: a picture and every computed style of the panels and the bar, iPad, Mac and phone size | 359 rules in 317 style sheets rewritten, **none failed**; 0 pixels differ, 0 of 1730 elements styled differently |
| `bar-parity.cjs`, E13: the patched bar against one built anew, 12 stops, 90 patches a size | Mac size 0 of 1269 elements, 0 pixels. **iPad size 4 of 1276 elements, 0 pixels**: see below |
| `unseen-check.cjs`, E12, upright iPad | 6 of 6 times up to date in the frame that first shows the player board; current on a person's own turn; current at once when the keyboard's focus moves in |

**The four elements are E13 being better than the shipped bar, not worse.** They are the two focus buttons, an icon without text. Their
accessible name comes from module 220, which names icon-only controls 150 ms after they are added to the page. As it ships the bar is thrown
away three to four times a second while a computer player acts, so the name is there only part of the time: in 20 s of a running match the focus
buttons carried it in 58 to 61 % of my samples, with E13 in 99 to 100 % (`aria-check.cjs`; two rounds each). The report's "no element
differs" now says this (its `2d0440e9`).

**E7** rewrites the style rules once at run time ("#board .x" becomes a rule on a mark that stays on the visible panel). The game adds no rule
through `insertRule` or adopted style sheets; a style sheet whose text is replaced later is swept again before the next update. Built as a
module, its list of rules that could not be rewritten has to be asserted empty by a test, in WebKit too.

**E13** as it stands. It patches the bar only while a computer player acts, and nothing in the bar can be clicked then (13 buttons, none
enabled, in my samples at four sizes); on a person's own turn the bar is written the shipped way. One rule for later modules has to be written
down with it: while a computer player acts, `#actions` inside an update is a hidden twin, so nothing may read the bar's place on the screen
there (nothing does today, 9.2).

**E12, three changes before it is built into anything:**

1. **A phone held sideways.** The side panel there is a drawer moved off the screen by a transform (86-v66), so its panels wait under E12.
   Opened during a computer player's turn it showed **one frame of old content** each of 6 times, with 2 to 38 % of the drawer in view, and
   was current from the next frame (`drawer-check.cjs`). The drawer's button has to bring the panels up to date before it slides, or panels
   in that drawer do not wait.
2. **A live region never waits.** The turn indicator tells a screen reader whose turn it is, and it is one of the panels E12 lets wait. With
   the page scrolled to its end it lies more than 400 px above the window on an upright iPad and at Mac size. In 9 s of a match in which five
   players had the turn its text changed **0 times under E12**, 11 times with E12 off and 15 times as shipped (`turn-check.cjs`; the variants
   take turns in one page, both sizes alike). E12 has to pass over any panel that is, or holds, a live region.
3. **One update for all the panels that come back, not one each.** `wake` runs a whole update for every panel it brings back. One jump from
   the page's end to its top woke two or three panels and set off 2 to 6 updates in the four frames after it; the frame the jump landed in
   took 62 to 186 ms, against 12 to 78 with E12 off (`wake-check.cjs`; iPad and Mac size, eight jumps a size with E12 and four without).
   Mark them all, then update once.

**What the set wins on Apple's build** (R9 and R10, `ci/mac-real3`: Familia with eight, four rounds of 4 s a variant after 12 s; the blocks in
the order new, old, old, new look; frames a second and the cost of one update, both blocks):

| | iPad size | an update | Mac size | an update |
|---|---|---|---|---|
| new look as it ships | 18.3 and 19.9 | 200 and 127 ms | 27.6 and 32.5 | 130 and 113 ms |
| new look with E7, E12, E13 | **34.2 and 25.8** | 41 and 49 ms | **29.7 and 33.7** | 73 and 102 ms |
| new look, no update at all | 37.8 and 28.6 | – | 39.1 and 48.9 | – |
| old look as it ships | 33.9 and 37.5 | 108 and 72 ms | 38.5 and 44.8 | 71 and 68 ms |
| old look, no update at all | 51.7 and 50.2 | – | 53.6 and 55.7 | – |

My reading, which the specialist shares for iPad size:

1. The set takes most of an update's cost away at iPad size, to below what the old look pays, and a part of it at Mac size. E12 has nothing
   to let wait at Mac size while the page is not scrolled (it waited 0 times there), so at that size the gain is E7 and E13 alone.
2. The match gains most of the gap at iPad size (18 to 20 frames a second become 26 to 34, the old look runs at 34 to 38) and **little at Mac
   size** (28 to 33 become 30 to 34, the old look runs at 39 to 45).
3. **With no update at all the new look still runs below the old one**: 37.8 and 28.6 against 51.7 and 50.2 at iPad size, 39.1 and 48.9
   against 53.6 and 55.7 at Mac size; the 95th percentile frame 52 to 95 ms against 24 to 32. All four pairs of blocks lie the same way. So a
   part of what the new look costs on these machines is **standing**: it is paid while the board moves and nothing is written into a panel,
   and no change to the updates can reach it. The specialist's own table shows it at iPad size (its 3.3) and did not show it at Mac size
   before this run. It does not know the cause; its guess is that a new line in the log makes Apple's engine paint the panels beside it too
   (in that block only the panels' update stands still; the log, the captions and the board go on).

So the set is the right fix for what an update costs, and it is not the whole answer. **The next step on the panels is a diagnostic, not a
build:** blocks with no update only, new and old look in turn, and the same with the new panels hidden and with the log and captions stopped.
The specialist writes it when the owner's three fixes are through; I run it on the Mac job. And the caution that stands over all of this: the
graphics chip of GitHub's Macs is virtual; a real Mac or iPad may lose much less. Part D of the owner's device check decides whether there is
anything to cure.

### 9.5 E3 as changed, and E15

| Check (mine, the whole zoom set with E15, iPad size) | Result |
|---|---|
| `stale-look.cjs` | after each of the four changes no step is laid from a picture of the whole board again: live, or stored scenery under live figures |
| `back-fresh.cjs`, 60 s of Familia with eight, the four scenery layers painted again every 0.6 s and compared with the first picture under the same key | 86 comparisons under 6 keys, the longest 24 s after its first picture: **none differs by more than 2 of 255** |
| the same with a spectator killed after 15 s | 12 moments at which E15 stands aside while he is carried off, as it must; 48 comparisons, none differs |
| `move-look.cjs` | 78 frames, 24 of them in a computer player's turn with the view gliding: none out of place; at rest 0 pixels over 8 |
| `rest-look.cjs` | the same pixels as the untouched page (137 to 256 by up to 15) |
| `first-zoom.cjs`, steps painted live of 20 | no move 0 · after a move 0 · start of the turn 0 · aiming 0 · a computer player's turn 2 (the first step of each zoom, where E15 paints its picture) |
| `near-place.cjs` (the case of 9.3) | with the set 447 takes no picture and no step differs strongly in more than 2.0 % of the picture, with the panels rebuilt in the middle or not, at iPad and Mac size: the fault of 9.3 does not arise |

Read with the code: E15's picture is made in the first step of a zoom from the layers the game has at that moment, so it shows the crowd as it
is; its key adds what the sand shows (the tiles' own key without the view), each spectator's sash and flag and whether each flag's picture has
loaded to E3's look; it stands aside in the final duel's zone, at Fast, while a dead spectator is carried off and past 1.05x while Flavius's podium is
still in the picture. E3 now paints its border between the others' moves in a match that nobody here plays, which closes the limit I named in
8.7.

**What it wins in a running match on Apple's build** (R9 and R10, `ci/mac-match-zoom`: zooming while computer players act; a middle step ·
the 95th percentile, in ms):

| | iPad, in | iPad, out | Mac, in | Mac, out |
|---|---|---|---|---|
| as it ships, the player has a seat | 67 · 190 | 85 · 315 | 79 · 195 | 86 · 176 |
| with the zoom set | 51 · 157 | 58 · 252 | 97 · 250 | 66 · 179 |
| with the zoom set and the panel set | 46 · 126 | 56 · 148 | 67 · 206 | 106 · 232 |
| nobody here plays, as it ships | 90 · 337 | 104 · 459 | 135 · 251 | 137 · 605 |
| nobody here plays, with the zoom set | 76 · 380 | 107 · 348 | 82 · 423 | 64 · 339 |

At iPad size a middle step gains a fifth to a third. At Mac size I read no gain with a seat (in one direction better, in the other worse, and
the other way round once the panel set is loaded), and a gain in the middle with none in the tail when nobody plays. The long frames stay at
both sizes. 13 to 36 of 88 to 110 steps were left live because the scenery's key had changed, and 19 more for the podium at Mac size with
nobody playing; no frame was ever without its figures (0 of 228 to 516). On a still board E15 does what run 51758524389 showed (a step from 64
to 38 ms at iPad size, 112 to 73 at Mac size). In a running match the nine layers that stay live, the panels' updates and a key that changes
often take most of that back.

So E15 is accepted as a design and **not yet as a gain**. It costs a picture and a set of rules, and the others' turns are already better in
the beta than in the live game (9.6).

Conditions for the v1.19 module, besides those of the first review:

- While a zoom runs E15 hands the modules below it a list without the four scenery layers. Each of them that stores a picture of what it drew
  (235, 260, 330, 420, 423) must not be able to store one without scenery. The checks above found no such picture, and tv111c passes with the
  set loaded; the built module needs a test that asks exactly this. The fault of 9.3 is the same kind of thing: one module's stored picture,
  another's note about the canvas.
- Before v1.19 counts on E15: the specialist says what changes the key so often in a running match, and shows a gain in `ci/mac-match-zoom`
  at both sizes. If it shows none, v1.19 ships E3 for the player's own turn and leaves the others' turns as they are.
- tzoom447 is rewritten for E3's pictures, tcover448 gets its line for E2, tv99z's fourth part switches E15 off (the specialist's own list).
- What a player sees during a zoom while others act is new: the scenery is soft for the length of the zoom and the crowd holds its pose. That
  is Astra's point 10.

### 9.6 After a zoom the beta's picture gets sharp later than the live game's

The report's 3.7 says it for Chromium and for WebKit on Linux. Measured now on Apple's build (R9, R10: `ci/mac-zoom117`, the pages in the
order live, beta, beta, live), the player's own turn unless said:

| On Apple's build | live game v1.17 | beta |
|---|---|---|
| a step of a zoom in, median · worst, iPad size | 96 · 400 and 162 · 964 ms | **30 · 236 and 41 · 230** |
| the same, Mac size | 173 · 572 and 122 · 401 | **46 · 372 and 58 · 410** |
| a step of a zoom out, median · worst, iPad size | 72 · 656 and 159 · 13704 (one stall of the machine) | 56 · 530 and 54 · 372 |
| the same, Mac size | 106 · 582 and 88 · 414 | 52 · 264 and 64 · 419 |
| **until the picture is sharp after a zoom in**, iPad size | 426 and 678 ms | **764 and 822** |
| the same, Mac size | 472 and 513 | **751 and 674** |
| until it is sharp after a zoom out, iPad size; Mac size | 227 and 919; 228 and 1204 | 320 and 296; 1537 and 416 |
| while the others act: the frame that ends a zoom, median · worst, iPad size | 425 · 477 and 238 · 357 | 501 · 988 and 246 · 1174 |
| the same, Mac size | 270 · 434 and 241 · 295 | **923 · 1432 and 471 · 638** |

And here, on a machine doing nothing else (Chromium on the Safari path; `settle.cjs`, four runs a page; `match-zoom.cjs`):

| Here | live game v1.17 | beta |
|---|---|---|
| until it is sharp after a zoom in, phone size | 248, 411, 264, 428 ms | **675, 752, 621, 948** |
| the same, iPad size | 695, 721, 673, 978 | 1188, 747, 1047, 761 |
| until it is sharp after a zoom out, phone size | 131, 440, 142, 428 | 416, 369, 400, 370 |
| the same, iPad size | 117, 100, 117, 82 | **439, 477, 431, 432** |
| a step of a zoom in, median · 95th · worst, iPad size | 114 · 338 · 384 | 43 · 73 · 102 |
| the frame that ends it, three zooms | 150, 77, 74 | 335, 263, 307 |

My reading. The beta's zoom moves much more smoothly: zooming in, a middle step takes a quarter to a half of the live game's, zooming out a
third to three quarters, and the worst step is shorter or alike. The price is at its end: the picture stays soft for about 0.2 to 0.4 s
longer after a zoom in, and while the others act at Mac size the frame that ends a zoom is two to three and a half times as long (at iPad
size its middle value is alike and its worst two to three times as long). After a zoom out the picture is sharp later at iPad size here, by
a third of a second; at phone size here and on Apple's build I cannot read a difference. This is module 444's design
(hold the pictures while the view moves, sharpen once it rests; section 8.7), not a second fault. E2 with E1 (v1.19, second step) brings the
sharp picture back in portions and about as early as the live game's (its 6.1). **The owner knew of the smoother steps and of the one long
frame at the end; "sharp later" is new for him and is in this round's report.** Part A of his device check is where he sees it.

### 9.7 Notes for the specialist (sent; none asks for work before the owner's three fixes are through)

1. Module 450: the six conditions of 9.3.
2. E12: the three changes of 9.4, before it is built into anything.
3. The panels' standing cost: the diagnostic of 9.4, as one CI name a size. Diagnostics only.
4. E15: what changes its key so often in a running match, and a gain in `ci/mac-match-zoom` at both sizes (9.5).
5. The built v1.19 module needs a test for "no stored picture without scenery" in the modules below it (9.5).
6. `stale-look.cjs`: the fifth case shows no pixel; a better last case.
7. E14's row in the report should say that zooming out is untouched (my control in 9.3).
8. My reading of its tool's variant name in 8.6 was wrong ("E13 bar patched" is E7 with E13); corrected there.

### 9.8 For Astra, three points more (after point 10)

11. **E14, and with it module 450, widens A9-webkit's rule** from "only while the player may walk" to "the player's whole own turn" for the
    steps of a zoom in: the start of the turn (coin or card) and while a target is chosen. The picture is the canvas as it stood when the
    zoom began. Is that acceptable to you while aiming? If not, the option keeps your rule and still cures the first zoom after a move.
    Nothing of 450 is integrated before your answer.
12. **E12 lets a panel wait while it is out of sight** during a computer player's turn (the player board on an upright iPad, the side drawer
    on a phone held sideways). It is brought up to date as it comes into view. With the changes of 9.4 a player should never see old content;
    please look at exactly that on a phone held sideways once it is built.
13. **After a zoom in the beta's picture is sharp about 0.2 to 0.4 s later than the live game's** (9.6). That is the price of A8-perf's smooth
    steps and nothing is asked of you now. v1.19's second step (E2 with E1) brings it back in portions; your look at the portions' edges is
    already asked in section 6.

### 9.9 What this changes in the plan, and in what the owner was told

1. **Questions 16 and 19 are settled** by the owner's go to the specialist (pick a in both). C9-zoom18a builds 450, 451 and 452 on its own
   branch; my review of that branch and Astra's look come before anything is integrated, and integration itself needs his go.
2. **Question 9 stays open and gets a new fact.** The panel fix is reviewed and measured: correct, safe with E12's three changes, and a
   partial cure on GitHub's Macs (most of the gap at iPad size, little at Mac size). My pick stays a: if his own comparison shows the beta
   clearly slower, v1.18 stays in beta until the fix is built, reviewed and measured. He should know with it that at Mac size the fix known
   today may not be enough, and that the diagnostic of 9.4 comes first.
3. **v1.19 (question 17): the order stands.** Two notes with it: E2 with E1 is the cure for "sharp later", so it is the step to pull forward
   if his device check finds the soft moment after a zoom too long; and the order does not count on E15 for the others' turns until it shows
   a gain in a running match.
4. **Corrected in my notes and told to him:** "E13 alone" in 8.6 and in known issues was E7 with E13; the roadmap's "at Mac size … above the
   old look as it ships" does not hold for the proposed set in R10; E15's "64 to 38 ms" holds for a still board, not for a running match; the
   limit "E15 does nothing in a match the player only watches" is closed at `5d863957`.
5. **Nothing changes in v1.18.** The beta is untouched.

## 10. The three modules on `wip/claude-zoom18a` (25 December, 17:20Z)

The owner's "Build the three fixes" (as the specialist reports it in the queue) is built: **450-first** (E14), **451-cells** (E8), **452-sharp**
(E9), each one module with its own switch and its own test. Reviewed at `6b0b3c55` (page `19074137…`), and on the way at `541d4532` (451 and 452
only) and `2a420f01`. Review only: nothing is integrated, nothing deployed, the beta is untouched.

### 10.1 Verdict

- **451 (Classic beasts are cut from their file once): accepted.** The first version changed the picture of a beast at about 3 zoom sizes in 100 on
  Apple's engine (10.3). The specialist corrected it; every compared cell is now the same there.
- **452 (no wasted paint while a Classic zoom moves): accepted.** Counts and picture hold on Apple's engine. The sharp picture may come about
  0.1 s later there after a slow wheel (10.4): noted, not a condition.
- **450 (the first zoom of your turn): accepted as built, all six conditions of 9.3 met,** subject to Astra's answer on point 11 (it also serves
  while aiming and before coin or card; `First450.all=false` takes exactly that back).
- **Before integration:** Astra's look, the owner's go, and 10.7. A device has not shown any of the three yet.

### 10.2 What I checked, and how

1. **The branch.** A clean checkout builds to the committed page byte for byte at `541d4532`, `2a420f01` and `6b0b3c55`. Against the integration
   base `554b3e50` the game changes only in the three modules, one line of `312-v100beasts.js` that got a name (`bst100Cut`, the same `drawImage`
   call as before) and their places in build.sh. No rule, die, save, picture file or server file is touched.
2. **The game's tests here** (Chromium, two at a time): at `541d4532` 28 that reach 451 and 452, 28 pass (tv102e once red beside another test, a
   known flaky one, 2 of 2 alone on that page and on the beta's); at `2a420f01` 33 of 33; at `6b0b3c55` 12 of 12.
3. **The tests on Apple's engine** (GitHub's Mac, WebKit 26.0, the `webkit-mac` job of the shade branch):

   | Commit | Run | Result |
   |---|---|---|
   | `541d4532` | 51798975134 | tzoom444 pass; **tcells451 and tsharp452 fail** in their picture comparison, every count right |
   | `2a420f01` | 51808997119 | tfirst450, tcells451, tsharp452, tzoom444, tzoom447, tcover448: all pass |
   | `6b0b3c55` | 51813198647 | tcells451, tsharp452, tfirst450, tzoom444, tzoom447: all pass |

4. **Before and after on Apple's engine** (the specialist's `tools/ci/zoom18a.js`, one page four times: module on, off, off, on): 10.6.
5. **Diagnostics of my own**, in `probes/`; they read the commit under test from `c9.txt`: `cells-where.js` (which cells differ, where, and by
   which step), `sharp-pairs.js` (four pages in turn, every pair compared), `sharp-when.js` and `sharp-when-full.js` (when the figures are sharp,
   paint by paint; the second with Safari's modules 445 and 447 on, as a player has them), `first-play.js` and `first-play-mac.js` (real turns
   with random zooms, 10.5). Mac runs 51801523143, 51806697077, 51808096435, 51810559677 and, at `6b0b3c55`, 51814598444.

### 10.3 451: the picture on Apple's engine

On the first version 3 of 108 compared cells differed there, all Zora's idle sheet at zoom 1 (232x261 to 80x90): about 31 % of the cell's pixels,
by up to 161 of 255. The copy itself is exact (against the file at the sheet's own size 0 pixels differ), a wider margin or another kind of canvas
does not help, and a copy of the WHOLE sheet gives 0. The three are the only cells of the 108 whose width and height shrink by exactly the same
factor. At every zoom size where that happens (part 4 of the probe): 19 of 31 differ, and 0 of the 50 sizes beside them. WebKit's public source gives
the reason (`Source/WebCore/platform/graphics/cg/GraphicsContextCG.cpp`, `shouldUseSubimage`): with unequal factors, or enlarged, the piece is cut
out first and scaled alone; with equal factors the whole picture is scaled and clipped, so the result follows the whole sheet's pixel grid. WebKit
for Linux scales differently, so the module's own test could not see it there.

**The correction** (`2a420f01`): at rest such a size is cut from the file, as in the beta; while the view moves the copy serves, and the first
drawing at rest throws those copies away. On Apple's engine (run 51810559677): **0 of 108 cells, 0 of the 31 equal-factor sizes and 0 of the 50
beside them differ**, and the same again at `6b0b3c55`. The price is a file cut at rest for about 3 sizes in 100, which is what the beta does at every size.

### 10.4 452: the counts, the picture, and when it is sharp

- **Counts on Apple's engine:** 9 to 11 paints for eight notches of a wheel, 21 to 27 with the switch set. In Chromium 8 against 20.
- **The picture at rest.** The one pixel that failed the first test is not 452's: with stone and sand renewed the shipped page differs from itself by
  the same pixel (`sharp-pairs`, run 51801523143). Between pages whose figures had stopped in the same pose 0 or 1 pixel differs, on either side of
  the switch. In some runs whole pages differ by 5,500 to 18,200 pixels in an area the size of one or two figures, kill switch against kill switch
  as well, and also after a paint of everything: my reading is a beast that stopped in another pose when the probe paused the match. The test now
  allows 20 pixels by 1 of 255 in WebKit and stays at exactly 0 in Chromium. That is right.
- **When the figures are sharp.** On the first version, with Safari's path forced in Chromium, 40 to 60 ms later than the shipped page (medians 580
  to 615 against 515 to 560). `sharp-when` showed why: 346 sees a new size one paint late, so in 444's resting frame the figures looked as if they
  still moved, stayed untouched, and the sharpening began only after the heavy repaint. `6b0b3c55` sharpens in the resting frame itself.
  **On Apple's engine** (run 51814598444, two pages each, medians, with 452 against the kill switch): the sharpening now starts 0.18 s after the
  last notch instead of 0.36 to 0.44 s, **but it does not finish sooner.** As a player has it, a notch a frame: 490 and 640 ms against 508 and 481;
  a notch in four frames: 551 and 617 against 461 and 470, so about 0.1 s later. With 445 and 447 off: 451 and 674 against 549 and 622; 542 and 826
  against 588 and 552. The spread is wide and the steps themselves are smoother (10.6), so I set no condition. v1.19's second step (E2 with E1) is the
  cure for the soft moment as a whole.

### 10.5 450: the code, and a check of its own

**The six conditions of 9.3:** (1) it stands directly before 447 in build.sh, and its test checks the order first and holds the near-place case ·
(2) its copy ends with every `render()`, and the next step inwards takes a new one · (3) `First450.all`, on as measured, both settings in the test ·
(4) the canvas is let go at the event's end, at the next event's start and when the page is hidden · (5) the test holds the busy match, a line in
the log, a wound, a beast's wound, a net and a `render()` (each: the next step painted, the one after laid again) and no laid step when zooming
out · (6) its own switch, its bullet, and tzoom444, tzoom447, tcover448 and tv111c green.

**Read:** the log is never cut, so its length always notices a new line. While the view glides after a move the resting frame waits (it lays the
copy and hands back to 321's step loop with `Z101.stale`), and the glide always ends, so the sharp picture always comes; with 321 switched off the
glide's own last paints make it. 447's painting of the whole arena passes through and is neither a step nor a picture to copy.

**`first-play.js`** plays real turns of the practice duel with two bears and zooms at random all the time: wheel and two fingers, in, out and both in
one gesture, during the glide after a real move, before the coin, while aiming, in the computer's turn, with the panels rebuilt, a line in the log,
another action chosen, the pointer moving or the page hidden in the middle, in both orientations of the screen. It does not use the module's key or
notes: a digest of every plain field of every gladiator and beast, the sand, the marked tiles, phase, action, log and dice travels with each picture
and with every copy of it.

| | With 450 | Its switch set (control) |
|---|---|---|
| Runs: Chromium, Safari's path (4 at iPad size, 4 at Mac size) · Apple's engine (1 and 1) | 8 · 2 | 8 · 2 |
| Own turns · moves · attacks | 39 · 61 · 20 | 41 · 66 · 18 |
| Zooms · steps | 438 · 2,958 | 439 · 2,837 |
| Laid by 450 · by 445 · by 447 | 952 · 2 · 320 | 0 · 345 · 317 |
| Laid by 450 from another state of the match | 63, all of them only the ring under the mouse pointer | |
| Laid steps compared with a fresh paint of the same view | 278, at most 3.1 % strongly different (softness) | |
| Pictures at rest against a paint of everything | 357, 8 differ (all in Chromium) | 357, 8 differ (all in Chromium) |
| Page errors, wrong layer order | 0 | 0 |

Would it notice a fault? Two copies broken on purpose: with the key switched off it reported steps with an old log (2 of 117); with the picture laid
60 pixels off, all 4 compared steps read 0.47 to 0.49.

So: **no laid step showed another state of the match except the ring under a mouse pointer** (it stays where it was until the zoom rests; 445's key
does not hold it either), none was out of place, and odd pictures at rest are as rare with 450 as without it (an area
the size of a figure or two; cause not looked into). Limits: one duel, two bears, my own turns and the computer's; no missio, no items or Mandata on the sand, no final duel (450
stands aside there), never a real device.

### 10.6 Before and after on Apple's engine

Run 51810754321, at `2a420f01` (450 and 451 as they are now; 452 before its last correction). Without → with the module:

| | Middle step, ms | 95th, ms | Worst, ms | Steps over 50 ms |
|---|---|---|---|---|
| **450**, iPad size: after a move | 82 → **17** | 172 → 154 | 369 → 188 | 38 of 60 → 3 of 30 |
| before coin or card | 52 → **17** | 206 → 145 | 340 → 173 | 32 of 60 → 4 of 30 |
| while aiming | 48 → **17** | 217 → 143 | 225 → 186 | 27 of 60 → 4 of 30 |
| two fingers apart | 27 → **18** | 259 → 146 | 575 → 176 | 17 of 60 → 4 of 30 |
| **451**, Mac size, Classic: zoom in | 18 → 21 | 638 → 420 | 777 → 605 | 14 → 17 of 60 |
| zoom out | 56 → 50 | 574 → 294 | 1031 → 548 | 31 → 28 of 60 |
| pinch | 54 → 41 | 592 → 323 | 756 → 553 | 30 → 27 of 60 |
| **452**, Mac size, Classic: wheel in | 20 → 19 | 54 → 32 | 73 → 41 | 4 → 0 of 48 |
| wheel out | 37 → 28 | 101 → 61 | 350 → 73 | 17 → 5 of 48 |

450 is the clear gain. 451 takes the slow reads of a picture file from 127 to 1, and with them the longest stalls; the middle step hardly moves. Over all
pages the view came to rest later with 451 (614 against 451 ms after a zoom out); that comes from the first page of the run, which was slow in
everything, and the later page with 451 is level with its neighbour. 

**Repeated with the pages in another order** (run 51822280743, at `6b0b3c55`; off, on, off and so on, two rounds a page, a page without the module first).
**451**, three pages with it and four without, worst step: zoom in 972 → 257 ms, zoom out 803 → 257, pinch 788 → 240; 95th 647 → 171, 619 → 220,
608 → 224; slow reads of a file 235 → 2. **The view comes to rest at the same time** (median 1066 → 1139, 494 → 483, 508 → 464 ms), so the later rest
in the first run was that cold page. **450**, two pages with it and three without, middle step: after a move 48 → 17 ms, before coin or card 41 → 17,
aiming 39 → 17, two fingers 19 → 17; steps over 50 ms 27, 15, 17 and 15 of 60 → 2, 3, 4 and 4 of 40. The worst step stays alike (117 to 172 ms with it,
121 to 175 without). This machine was faster than the first one; only figures within one run compare.

All of this is one virtual Mac, not a device.

### 10.7 Before integration (nothing of this is done now)

1. **The order in build.sh.** `449-shade` is added at the same place, so build.sh conflicts, and `tools/ci/merge.sh` then puts every new module at the
   end of the list: 450 would land behind 447. tfirst450 fails at once if it does. By hand: … `448-cover 450-first 447-wide 449-shade 451-cells
   452-sharp 08-setup`; docs/modules.md needs both sides. Better: `merge.sh` keeps a new module behind the one it follows on its own branch. That
   belongs to my test tooling branch, once question 10 is answered.
2. **Rehearsed by me** in a scratch copy (nothing pushed): this branch's integration base as of `180a4e48` with the test tooling, helper v25, the shade edge
   and the three modules, in that order by hand. Conflicts only in build.sh, the built page, docs/modules.md, tools/runreg.sh, tools/ci/webkit.txt and the
   hand-off files. It builds, and 28 of the game's tests pass (tshade449, the zoom tests, saves, the recorded matches and the dice among them; tv117asave
   failed once from a file, the known fault [R6] of this container's browser, then 3 of 3 over http and 1 of 1 from the file).
3. **The Safari-engine list.** The three tests are on `tools/ci/webkit.txt` of the branch. If `wip/claude-tests` goes in first, its two lists win and
   the three names go onto its must-pass list.
4. **Astra** answers point 11 and looks at the three (point 14 below). **The owner** gives the go. Then one smart run on the merged tree, and the
   three go into the v1.18a beta with the shade edge, for his iPhone, iPad and Mac.

### 10.8 For Astra, one point more (after point 13)

14. **A Classic beast during a zoom (451).** While the view moves, at about 3 zoom sizes in 100 a beast comes from a copy of its cell and not from
    its file, and on Apple's engine a third of its pixels then differ slightly for one step. The resting frame puts the exact picture back. I expect
    that nobody can see it in motion; please say so if you do.

### 10.9 A side finding: who gets the Safari work at all

406 switches Safari's path on by the browser's name and leaves out Chrome, Firefox and Edge on an iPhone or iPad (`CriOS`, `FxiOS`, `EdgiOS`),
although they run on Apple's engine too. So all of it (406, 412, 417, 420, 422, 423, 428, 445, 447 and now 450 and 451) does nothing for a player
who opens the game in Chrome on an iPhone. No document gives a reason; the pattern is as old as 406 (2026-10-19). Not a fault of this branch. A
question to the owner for v1.19, with a measurement first.

## 11. Point 11 B: 450 only while you may walk (26 December, `997af3e7`)

**Accepted.** On Apple's engine (GitHub's Mac, run 52024867990) tfirst450, tcells451, tsharp452, tzoom444 and tzoom447 pass. In the game one switch changes, `First450.all` from true to false; the rest is comments, the
test and notes. The page rebuilds byte for byte (`e32d1a5eed376f13`). Here in Chromium tfirst450, tzoom444, tzoom447, tcells451 and tsharp452 pass. The test now
moves the pointer in the middle of a zoom and reads from the pixels which tile the outline is on, step by step: before a coin or card and while aiming it follows
(old, old, new, new, new). That is Astra's finding, cured.

**What stays:** while you may walk, the outline stays on the old tile until the zoom rests. The specialist reports the same with 450 off, because 445 lays its copy there:
the beta's behaviour, now from the first zoom after a move on. My own play check (10.1) had seen it: 63 stale steps, all in the hover ring. The orange tiles you may walk to are
right in every step. A cure would paint steps while the pointer moves; a choice for the v1.19 zoom work, not for this module.

**tv107s**, which the specialist found red on the beta's page too, is the test's own fault: a panel refresh after late-loaded portraits clears the tile it placed by hand.
Repaired on the integration branch (`0152b1db`).

**Point 14** stays open. The owner gets a single-file page of `997af3e7` that starts a match with beasts on Classic and swaps 451 on and off with one button.
