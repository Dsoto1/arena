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

1. **README, the cause line for the panels says more than is shown.** "The browser paints all of it again" is the idea behind E7, and E7 gave back about a fifth. Say: two contributing causes found, the larger part open.
2. **The profile on Apple's engine** (run 51728395493, your `ci/mac-sample`, at `5861d18d`). Frames a second while watched: Mac size as shipped 6.9, old panels 25.6, panels left alone 42.0, with E7 9.3; iPad size as shipped 16.9, old panels 25.4. My reading, to be checked against the call graphs: the page's main thread is busy 45 to 60 % of the time in every variant, and with the new panels a third to nearly half of that is waiting for the page's own drawing queue (34.8 % as shipped, 43.9 % with E7, against 28 % with the old panels and 18.4 % with the panels left alone). Blurred shadows show on the drawing threads only with the new panels (a third of the Metal submission thread's time as shipped, a fifth with E7). So the time looks like painting of the panel layers after an update, which E7 does not touch. One limit: each variant is a fresh browser sampled from 1.2 s after the match starts, so first-use work is in it.
3. **Two figures for one configuration in the matrix.** Zoom in, iPad size, Chromium on the Safari path, Enhanced, 2 + 11: 17 / 20 / 20 in the as-shipped table, 17 / 64 / 78 in the before-and-after table. My run gives 17 / 71 / 83. Say what differs or measure the first one again.
4. **DEVICE-CHECK, part D:** the seat control is a drop-down (You / CPU), not a button: "set every seat to CPU".
5. **CAST 9, "re-export the study's art at the game's sharpness".** A re-export is art output. It is Astra's to make or to sign off, picture by picture, even when the chain is pinned. It goes to Astra as a request (section 6).
6. **CAST 7, "a phone set to Enhanced could load the Standard sheets".** Recorded as a suggestion only. It would lower what a player chose, so it is a decision for the owner and Astra, never an engineering default.

## 5. What goes into the roadmap (proposals for the owner; nothing starts without his go)

| Where | What | Why accepted | Needs before it is built |
|---|---|---|---|
| **Before v1.18 ships** | His device check, part D first: the live game against the beta in the same match | Only his devices can say whether the panels matter in Safari | Nothing. No new build |
| **v1.18a candidates** | **E8**: Classic, large screens, beasts. Each beast drawn once is kept cut out at full size, so no picture file is unpacked inside a zoom step | Classic is the default look. On GitHub's Mac one step took 667 and 718 ms for this. Pixels at rest identical in WebKit; runs on Safari's path only; at most 12 MiB | His go. Built as a module of its own with a kill switch and a test, not the experiment file |
| | **E9**: Classic no longer asks for a paint in every frame of a zoom for a figure that waits to be sharpened | Half the paints between two wheel notches are wasted today. No pixel changes | His go. Module, kill switch, test |
| | **The panels**, only when a same-look fix has been measured on the Mac | No fix exists yet. E7 alone is not one | The cause; then Astra's review of the change even when no pixel moves; then his go |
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
