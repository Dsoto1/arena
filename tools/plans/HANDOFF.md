# Arena handoff

## C3-perf + C4-cast · 2026-12-24 · Claude, specialist session (performance and rendering) · reports delivered, for review

Owner's brief of 24 December: check Astra's Soldier (Phase 1 `5560216`, Phase 1.5 `4de2b6f`), then board first, fighters second, whole cast third.
Branch `wip/opus-fighter-perf` off `8ce7ba7`. **Documents and test tools only.** Against the base nothing differs in `src`, `assets`, the built page,
`tools/deploy` or `server`; the page on this branch is the beta's to the byte (sha256 `62178f28ed408806…`). Nothing merged, nothing deployed.

- **Read:** [summary for the owner](../../docs/audits/claude/perf-c3/README.md) · [board, C3](../../docs/audits/claude/perf-c3/REPORT.md) ·
  [cast, C4](../../docs/audits/claude/perf-c3/CAST.md) · [device check for the owner](../../docs/audits/claude/perf-c3/DEVICE-CHECK.md) ·
  [all zoom figures](../../docs/audits/claude/perf-c3/MATRIX.md) · [tools](soldier-review/README.md).
- **Board, causes:** 15 of 100 zoom steps on phone and iPad and 58 on a 1440 Mac paint the whole scene, because no stored picture fills the screen (43 to
  73 of 100 views between 1.2× and 1.6×). Outside Safari it is every step: 445 and 447 run only when `P107S.webkit`. 447 paints the home view inside the first step of a zoom-out; a step longer than `Z100.hold` (160 ms) makes the next one a new gesture, so
  the home view is painted twice: that is the ≈395 ms Retina frame; 321's sharp repaint costs one long frame a layer.
- **Board, the first zoom of a turn** (found 25 December, not in the first version of the report): after a move all steps are painted live, because 445 and 447 do nothing while the view glides (`!CAM.raf`); after an attack and at the
  start of every pinch the first steps are, because 445 drops its picture at `render` and at `pointerdown`. On GitHub's Mac ([run 51746332056](https://github.com/Dsoto1/arena/actions/runs/51746332056)) 30 of 30 steps, worst 113 to 181 ms; with E1 to E5, E8 and E9 none, worst 21 to 23; with E14 alone 4 to 6.
- **Board, zooming outside the walking part of your turn** (found through the lead's review, 25 December): before coin or card, while aiming and in every turn of the others 445 and 447 stand aside by their own rule, so every step is painted live. On GitHub's Mac
  20 of 20 steps in each case, worst 47 to 855 ms ([run 51758524389](https://github.com/Dsoto1/arena/actions/runs/51758524389)). E3 and E14 now cover your whole turn (0 of 20; E14 alone 0 to 6), the new E15 lays the scenery behind the live figures while the others act. A phone held sideways begins every match in
  the zoom button's close-up; E3 prepares its picture there too now.
- **Beta against the live game, zooming** (REPORT 3.7): the beta's steps are quicker and even (v1.17 has one step of 240 to 470 ms in the middle of each zoom), its last frame is longer (phone 260 to 360 ms against 70 to 100) and the picture gets sharp later (phone 0.8 s against 0.4). Same work, moved to the end by module 444, by design. E1 and E2 bring the end back to about v1.17's level.
- **Board, the camera gliding to the next fighter:** 423's two sliding pictures are given up without need (lit move tiles make a new Path2D in every draw; 420's rest rule counts a glide's misses; the
  slow end of the ease counts as "the camera holds"), and above 1.5× the stone layers are painted again once or twice on the way.
- **Board, only in Classic:** WebKit unpacks the double-size beast files again inside a zoom step (312 cuts from the whole sheet for every new size), up to 1.4 s with all
  eleven kinds on a Mac. And 346 asks for a paint in every frame until the zoom rests: half the paints between two mouse wheel notches are wasted.
- **Board, experiments** (`soldier-review/board/experiments/`, loaded by the tools after the page, each with its own off switch): E1 Amphitheatre picture in
  both sizes, E2 sharp repaint in portions (few and large: the light layer's blur costs the same for a portion of any size), E3 three prepared pictures instead of 447, E4 the light seam, E5 release at the menu, E8 beasts cut once and kept (Classic, Safari's path), E9 no paints for soft figures
  while the zoom moves (Classic), E10 keeps 423's sliding pictures in use while the camera glides. E14 the small way to the first zoom of a turn (one copy of the canvas; not needed with E3), E15 one picture of the scenery for zooms while the others act (needs E3). For the panels: E7 they keep their styles while they are brought up to date, E11 layers of their own, E12 a panel out of sight
  waits, E13 the command bar is patched instead of rebuilt. E6 (the stone layers of a glide's goal, painted beforehand) is designed, not built. None is in the game. **E14, E8 and E9 are built as modules 450, 451 and 452 on `wip/claude-zoom18a`** (the owner's "Build the three fixes", 25 December, queue row C9-zoom18a; [README there](https://github.com/Dsoto1/arena/blob/wip/claude-zoom18a/docs/audits/claude/zoom18a/README.md)); that branch waits for the lead's review and Astra's look. `tzoom447` checks 447's own pictures and has to change with E3; `tcover448` has to set `Z101.budget=99` for its
  still pictures with E2. `tv111c` was unsteady because of the test itself (repaired on `wip/claude-tests`).
- **On Apple's engine** (GitHub's Macs through the lead's job, runs [51713639116](https://github.com/Dsoto1/arena/actions/runs/51713639116), [51718884488](https://github.com/Dsoto1/arena/actions/runs/51718884488), [51722665615](https://github.com/Dsoto1/arena/actions/runs/51722665615),
  [51725300764](https://github.com/Dsoto1/arena/actions/runs/51725300764), [51726196247](https://github.com/Dsoto1/arena/actions/runs/51726196247)): 2 fighters + 11 NPCs, worst zoom frame as shipped 345 ms at Mac 1440 @2 (Classic 851), 406 at iPad size (Classic 555),
  353 at phone size (Classic 302); with the experiments 38, 32 and 30 (Classic 35, 63 and 50), median 16 to 17. Frames over 50 ms in a glide 100 → 48 of 622 with E10. So the stutter and the cure are confirmed there. All three sizes are done. 447 itself helps at phone size and costs time at desktop and Retina size (REPORT 4.1).
- **In the beta: the new panels slow a match down.** One update of the panels (three a second while computer players act) costs 102 to 153 ms at Mac size and 50 to 100 at iPad size on GitHub's Macs, with the old panels 35 to 66 and 17 to 50 ([run 51755663024](https://github.com/Dsoto1/arena/actions/runs/51755663024)); on a
  phone there is no difference. Familia with eight computer players: 16 frames a second instead of 23, and 13 instead of 19. The causes are in REPORT 4.6. Proposed first: E7, E12 and E13. They bring an update down to 33 to 133 ms and 16 to 51,
  and Familia with eight from 28 to 31 frames a second at both sizes (Mac size: better in 4 of 8 rounds only). E11 brings it to 35 but makes a change of turn dearer. The graphics chip there is virtual, so part D of the device check decides whether the panels go into v1.18a. This replaces "22 against 30, 14 against 27, E7 gets back a fifth".
- **Soldier:** sizes, memory and pictures reproduce. Two of the reported weak points do not (Chromium's slower composing, the 2.5 s first walk). The
  `willReadFrequently` suspicion from C2 is refuted by measurement. Preparing moves in thinking time takes the first strike from 246 to 11–14 ms.
- **Cast:** about 51 MB for one quality level (32 to 100), 11 MiB of memory for eight fighters, about 22 MB for a first match fought to the end. The old
  figures in the A12 assessment are marked REPLACED there.
- **Verdict:** go for one more technical step, a Soldier in the game's own loader (436/437), off by default, own beta, after v1.19. No go yet for the
  other seven classes.
- **Reviewed and accepted by the lead on 25 December** (`docs/audits/claude/c3c4-review/REVIEW.md` on `wip/astra-oversight`), six notes, all worked in. **Changed after that review:** E3 and E14 (the whole of your turn, the automatic close-up), E15 (new), and the panels' E11 to E13. The lead looks at them again.
- **Panels without any update** (REPORT 3.3): a moderate cost on Apple's engine, none in Chromium, no single cause found (run 51824487354). No further search before the owner's device check.
- **Waiting for:** Astra's review, the owner's recordings (part D first) and decisions (point 8 of the summary). The owner's go of 25 December covers E14, E8 and E9 only (450 to 452 on `wip/claude-zoom18a`, not integrated). Nobody has the go to build v1.19, the panels' E7, E12, E13 or the Soldier's next step yet.
- **Do not:** load an experiment into the game, take E3 without rewriting `tzoom447`, or compare milliseconds from different tables. The rows C3-perf and
  C4-cast stay mine until Astra's review is through.

## A12-soldier-perf · 2026-12-20 · Phase 1.5 tested separately

Owner authorized the Soldier performance pass only. Keep v1.18 beta untouched. The remaining cast, a new beta and integration need separate owner approval.

- Astra feature `4de2b6f57eb6b28a3962f8cdfd15b01c7bfae210` on `wip/astra-soldier-performance`, based on `229568b` (Soldier feature `5560216` off `4cc1c43`). Only `tools/plans/soldier` in the feature commit. See [performance report](soldier/PERFORMANCE.md), [rebuild](soldier/README.md) and test data in `soldier/checks`. No production assets or runtime imports.
- Unchanged source shapes, timing and resolution. Three held poses share exports. Repeated base pixels and fitted pieces are shared within directional sheets. Separate optional kit, deferred compressed index and clip preparation. Reference motion transfer 10.52 → 8.49 MB with gzip index. Source pool peak 19.79 → 6.95 MiB, estimated 9.21 including transient decode. Pose pool peak 8.00 → 6.86 MiB.
- Matched three-run median p95 in Linux WebKit, 12 → 5 ms composition and 9 → 1 ms mixed draw. Chromium draw 6.8 → 1.2 ms but composition 21.9 → 24.2 ms. First action waits, especially after rapid kit changes, still need work. No new poses were built during playback in the measured exchanges. Visual comparison passed 864 cases per engine with small lossy color differences. The separate app rebuild was byte-identical. Both targeted fighter tests and the offline deploy-helper check passed.
- Next owner is the game owner for visual and physical device review. Claude may review sizing and cold-action bottlenecks. Keep the standalone study out of deployment. No permission to expand this to other classes or change rules, balance or saves.

## A12-soldier · 2026-12-20 · isolated Phase 1 review

- The owner approved the Soldier prototype only. **Keep v1.18 Beta Arena Reforged untouched.** The full A12-cast remains Proposed. No merge, rollout, AWS work, changes to gameplay or saves, or other class work.
- Astra's feature is `55602168abccf847eae28eb8eeafd3bde06528f5` on `wip/astra-soldier` off Claude's `4cc1c43`. Only [tools/plans/soldier](soldier/README.md) changed in that commit. The isolated viewer, modeling and bake source, original item crop recipes and reproducible tests are there. Images regenerate outside Git. No Arena import.
- Decimus Triarius, two seeded Soldier fixtures, eight facings, optional fitted armor and shield, gladius and pugio. Four movement clips and a staged practice exchange on a local board capture. Original drawings remain unchanged. The fixtures do not load Manager saves.
- [Astra's measurements and answers for Claude](soldier/REVIEW.md) include the dry sizing comparison, §8 dispositions and browser evidence. Three material layers cost +35.7%. The four-clip reference with pose-specific equipment takes 10.52 MB. Do not extrapolate that gear pipeline to the cast. Next decision belongs to the owner after reviewing the silhouettes, movement and device test. If separately approved, compare reusable equipment against these frames on Soldier first. Astra owns the art.
- Chromium and Linux WebKit passed the isolated checks. The local minified rebuild matched the lead HTML byte-for-byte. Offline deploy helper checks passed. Smart targeted `tfitArt tfitDuel` passed 2/2 using loopback HTTP after this browser blocked file navigation. No full suite run for this out-of-game study. Measured mixed-frame outliers remain. Real iOS, Retina Mac, live NPC/pinch and repeated-event memory clearance are still open.

## A11 · 2026-12-19 · v1.18 Beta "Arena Reforged" prepared on `claude/flavius-game-improvements-yg8qx0` (NOT deployed)

Owner's brief of 2026-12-19: name approved (**v1.18 Beta Arena Reforged**), fix the remaining flicker, finish performance and fighter QA, prepare the beta; HE runs the deploy. Astra's review: `origin/wip/astra-visual447:docs/audits/astra/zoom447/README.md` (`c52139d`).

- **Flicker root cause + fix (`e76466c`, 448-cover, all browsers, kill switch `flavius_cover448off`)**: in motion 294 draws the last crisp stone layers scaled; above 1.5× they only reach 20 % past the screen, so zooming out left them short and the sky layer showed (blue-grey under the seats, missing entrance floors, vertical breaks; back when the camera rested). 448 keeps one whole-arena copy per layer and fills only the bare part. Proof during motion: docs/audits/claude/cover448/ (README + 4 pictures); test tcover448 (in-motion frame vs resting frame of the same camera; the kill-switch run must show the holes). Camera tracking a fighter never scaled the layers (track.jpg) — no gap there before or after.
- **Name (`42f06fd`)**: badge and GAME_VER v1.18, What's new "Arena Reforged" above the kept 1.17a entry, 5 keys × 7 languages (part-165), version.json, site "New in v1.18", server stamp; `sh tools/release.sh 1.18` READY. No SAVE_MIGRATIONS needed: no world data changed shape since 1.17a.
- **v1.17a save candidate untouched**: `wip/astra-v117a-integration` at `e6ae54f`, deployable alone with `bash flavius.sh beta wip/astra-v117a-integration`.
- **Beta command (his, N. Virginia CloudShell)**: `bash flavius.sh beta` (helper v22 defaults to this branch; explicit: `bash flavius.sh beta claude/flavius-game-improvements-yg8qx0`). It syncs assets/ (incl. assets/fighters v1, hands1, wild1 — 457 files) and the page to play-beta/ only.
- **Enhanced is opt-in** (Classic stays the default, saved preferences kept): Settings → Graphics → Fighter detail → Enhanced, then Play Now → Aulus vs Cassius. What's new says so.
- Local on the v1.18 build: tcover448 tzoom447 tzoom444 tv117min tver51 tv99z tv101e tv111c tv117asave tfitDuel tfitArt tv91r tv92p tv66 — all pass, 0 flaky.
- **CI A11 on `42f06fd`**: FULL run 50510885013 green — 449 pass · 0 fail · 6 flaky (tv105c tv111s tv91a tv109w tmgr54 tv96m: each failed once on a loaded shard, passed alone; Manager screen steps not ready / one audio look-ahead margin, none in board or zoom code). deploy-scripts 50510885022 green. WebKit list 50510885090: 7 pass, 3 fail = the three old Linux-WebKit items (tv100an page death at step 12, tv101z, tv116b; docs/known-issues.md 2026-11-19).
- **WebKit after 448** (Linux WebKit, shared runner, software raster — NOT Apple; runs 50514096718 + 50515140421, median frame interval, 447 off → the shipping build): phone 390×844@3 out 88–204 → 31 ms, flip 81–108 → 30, pinch 80–108 → 25 (worst 322 / 87 / 158); desktop 1366×880 out 103–116 → 95, flip 85–106 → 62, pinch 85–118 → 42 (worst 600 / 275 / 230); Retina 1440×900@2 out 312–394 → 395 (no gain), flip 331–383 → 285, pinch 351–378 → 143 (worst 718 / 497 / 508; the time is in live pieces + decals layers, 60–80 ms each on this runner). tcover448, tzoom447 (2×), tzoom444 pass on WebKit. Two "page closed" in the 447-off passes of 50514096718 did not repeat in three more passes with 448 on (50515140421) = the runner's known page deaths, not 448. 448 on vs off with 447 off: within noise.
- Fighter QA at full size (Sonnet agent, scratch only; 2 seats × 3 kits × 8 facings idle, 8 directions × 6 strike frames, 7 NPCs × 4 facings): all Enhanced, role kept, 0 failures, no page error; swings, shield and blade read in every direction. The translucent defenders/NPCs it flagged = the existing See-through Auto setting over highlighted move tiles, not a defect. No fix was needed.
- **2026-12-19 evening: his `bash flavius.sh beta` ended "Could not fetch the beta page"** — AFTER the upload and the CloudFront clear (the files are on play-beta/); only the check failed. Helper v23: `page_text` no longer lets curl decode the Brotli page (exit code differs by curl build), fetches raw + decodes in node, 3 tries, prints curl exit + HTTP status. The helper updates itself from this branch on his next `bash flavius.sh beta`. His v23 run printed the cause: the CloudFront address answers **HTTP 301** for /play-beta/index.html (a redirect rule in the distribution, not in this repo; target unknown here). Helper v24 follows the redirect, checks the page where it really is, prints "the beta address redirects: A → B" and warns when B is the live game's own address (shared saves). 2026-12-20: his run with v24 ended **Beta ready** — v1.18 Arena Reforged is on the beta for his testing. Still unknown here: the address it redirects to and whether the shared-saves warning was printed (asked him).
- 2026-12-20 owner on the beta: (1) the redirect only drops ".html", same address, own saves, no warning; (2) he expected the WHOLE cast in the Enhanced look → queue A12-cast, Astra proposes, nothing built; (3) a horizontal shade edge beside Flavius' banner → pre-existing (identical in release/v1.17, and with 447/448 off), queue A12-shade for Astra, docs/known-issues.md.
- NOT done / limits: no Apple-device result; 447 on wide desktop Safari views still paints live past the home picture and pays one resting draw at gesture start; kit changes on an Enhanced fighter draw the changed hand items as projected equipment pictures (A9's design), so a swapped shield shows the diagram shield, not the model's own; identity after save/resume cannot be exercised (practice writes no save).

## A10 · 2026-12-18 · Claude lead: A0–A9 integrated on `claude/flavius-game-improvements-yg8qx0`

Owner's brief of 2026-12-18: Claude leads integration, performance, device QA; Astra reviews. Queue row **A10-integrate** on `origin/wip/astra-oversight`.

- Picked with `-x` onto `1ac9574`, in order, no conflicts: A0 `5ac597c` `3606f06` `f4c11a1` · A1 `3e9620b` · A1.5 `e6ae54f` · A2 `4f5b6cb` `86bb4b3` `21c683b` · A7-board `b9a76b8` `a24728d` `7a49a85` · A8 `fbda88a` `ed72f46` `c71fd83` · A9 `bd18846` `30ed7cd`.
- NOT carried: the A7-panel review harness (`975406e`, tools/plans/player-board), the tools-only A7 study chain (aulus … performance), Astra's baton/handoff/queue commits, the second and third copy of the startup-summary fix.
- Strict rebuild: the page is byte-identical to `wip/astra-safari-gear` (sha256 `0f41c331f259f733…`); helper FSH_VER 22; badge v1.17a (the consolidated beta needs its own version name before he plays it — ask him).
- The save-safety candidate stays on `wip/astra-v117a-integration` at `e6ae54f` (full run 50099199203, 449/449), untouched and deployable alone with `bash flavius.sh beta wip/astra-v117a-integration`.
- Local: offline deploy/CI guard tests pass; tzoom444 tludus442 tfitDuel tfitArt tv117asave tv117min tv111s pass; tv111c failed once beside another test (still-cache hit count 0, pixels equal) and passed 3× alone.
- FULL RUN 50398533243 on `fa46d49` (the integration, before 447): 449 pass · 2 fail · 2 flaky (tv96m, tv102e). The two failures were TESTS measuring inside 444's 160 ms motion window, not game faults (both pass with `flavius_zoom444off`): tv99z now lets the camera rest before comparing the tile cache; tv101e accepts a settle with nothing stale to slice when 444 is on. Astra's scoped runs did not include them.
- 447-wide (new, `afd5d6a`, docs/render-caches.md "A10"): Safari zoom-OUT / pinch-out / reversals from two pictures instead of live layers per step. WebKit run 50403496501 (LINUX WebKit on a shared GitHub runner, software raster — NOT an Apple device), median frame interval before → after, same run: phone 390x844@3 out 88 → 47 ms, flip 86 → 26, pinch 85 → 23 (median draw 33 → 5, 36 → 1, 29 → 1 ms); desktop 1366x880 out 80 → 161 (noisy: 5 of 9 steps reused, one 176 ms home draw), flip 80 → 66, pinch 70 → 32; Retina 1440x900@2 out 266 → 215, flip 273 → 335, pinch 238 → 152 (there the time is outside draw(): 16–83 ms draws inside 200+ ms frames = WebKit's software compositing of a 1.25 MP canvas, which a Mac GPU does not share). Limits: the home picture costs one resting draw at gesture start (≈ 80–180 ms on that runner); a camera looking past the home picture's edge stays live (desktop, fighter near a corner).
- Fighters (Chromium, practice, both seats, 7 kit states × 8 directions = 112 views, tools: scratch only): Aulus and Cassius stayed Enhanced with their own role in every state (start, right hand empty, shield gone, both empty, hands swapped, hasta, sica); 0 failures, no fallback to Classic. Practice leaves no resumable save by design (tfitDuel), so "save/resume keeps the identity" is NOT verifiable in practice and a non-practice event has no recognised Aulus/Cassius kit yet — open. Grip/elbow review at full size per direction: not done yet.
- Translations: `sh tools/i18n/prep.sh` → 0 new keys (440–443 are covered).
- COMBINED RUN GREEN: run 50408339582 on `9ea81ff` (smart mode, whole suite selected): 453 pass · 0 fail · 1 flaky (tv111s, passed alone). This is the tree with A0–A9 + 447 + the two corrected tests.
- OPEN, in order: (1) DONE, see above; (2) his decision on the beta's VERSION NAME (badge still says v1.17a, the save candidate's name) before a consolidated beta; (3) real Safari (iPhone / iPad / Mac): nothing here ran on Apple hardware; (4) 447 desktop coverage (a wider home picture); (5) grip review at full size; (6) tv111c still-cache hit count fails when run beside another test (passes alone 3×). No deployment authorized.


## Start here · 2026-12-17

Run the fetch and queue check in [AGENTS.md](../../AGENTS.md) before resuming. Read [PROCESS](../../docs/PROCESS.md), [decisions](../../docs/decisions.md) and [v1.17a notes](v117a/NOTES.md). Integration is `claude/flavius-game-improvements-yg8qx0`. Read the shared queue directly with `git show origin/wip/astra-oversight:docs/QUEUE.md`.

- v1.17 shipped. The CI shard hang change is on integration. The November blocker and release checklist below are historical.
- Astra has approval for A0 coordination and A1 saves on isolated branches. Review the queue for exact commits, evidence and outstanding gates. The A1 branch incorporates Claude's `4f99752`. **Do not merge the older save branch separately.**
- The WebKit corpse probe still needs the owner's go. The safe v1.18 split and lobby link remain later work. No deployment authorized by this handoff.
- Until v21 is installed use an explicit integration branch for any authorized beta. See PROCESS for rollout.

## Archive through 2026-12-12

Earlier schedules and next steps below are for reference only.

## v1.17 SHIPPED to release/v1.17 + main (2026-12-12, his "Release") — HE RUNS `bash flavius.sh release` in the N. VIRGINIA CloudShell
(flavius.sh lives in the us-east-1 CloudShell home; Ohio has none). Then `bash flavius.sh status`: game v1.17, page on the wire ≈ 2.3 MB (br).
Step 5 done (CLAUDE.md §7, history). DONE 2026-12-12 evening: (1) the CI shard-hang fix (de975770: smartreg kills test process groups at
their bound and on TERM, writes a partial reg.txt with HUNG/ABORTED names; workflows `timeout -k`; report/absorb read the newest attempt per
shard via tools/ci/newest.js; docs/testing.md "When a shard hangs") — smart run 49026154609 green on the one re-run of shard 2 (tv96m check 8,
watch), the run ends SUCCESS after a re-run = report fix proven; a real hang has not occurred on GitHub since. NEXT, in order:
(2) B below = v1.17a saves on wip/v117a-saves (lead review points first); (3) C = WebKit corpse probe (needs his go); v1.18 safe split;
the lobby invite link.

## (history) 2026-12-12 before the ship
- The tv109w blocker is FIXED: 413's money ledger matches stack-frame LINE numbers against LED109_LN text snippets; tools/minbuild.js keeps
  the 10 modules holding a snippet raw (TEXT_LISTS), tv117min compares the ledger table on both builds (docs/known-issues.md top,
  docs/architecture.md). Page 8.84 MB raw.
- v1.17 = minify per module + 434-v117idb (Safari private-window figure cache). Badge, MILESTONES "Lighter still", part-161 (7 languages),
  `sh tools/release.sh 1.17` clean. FULL RUN 48971445570: all 448 tests pass (445 + 3 flaky passed alone) after the one re-run of hung shard 7; the run's red mark is only report.js counting the stale attempt-1 artifact (docs/known-issues.md). NEXT: he runs `bash flavius.sh beta` and plays (every byte of the script
  changed: one Play Now match, one Manager week incl. the money ledger, Studio, a phone) → on his ok push release/v1.17 + main, he runs
  `bash flavius.sh release`, then CLAUDE.md §7 + history. Red: fix first.
- RIGHT AFTER v1.17 SHIPS (his go 2026-12-12): the CI shard-hang fix. Cause read from shard 7's log (run 48971445570 attempt 1): the step's
  `timeout -s TERM 1800` fired but smartreg (node) did not exit — two tests + their headless_shell stayed alive until GitHub cancelled the
  job at 40 min, so no reg.txt ("no log"). Third hang of this shape (v1.08c shard 6, v1.16 shard 1). Fix: regression.yml (and webkit.yml)
  `timeout -k 60 -s TERM 1800` + treat exit 124 OR 137 as HUNG; tools/smartreg.js on SIGTERM kills its children (process group) and writes
  the partial reg.txt + the names still running. Tooling only, Sonnet builder, no release.
- After v1.17: B below (v1.17a saves, on wip/v117a-saves — lead review points listed there), C (WebKit corpse probe, needs his go).

## SATURDAY 2026-11-22 — where everything stands (written 2026-11-19, cloud session; his "no new work, notes for Saturday")
LIVE: v1.16a (unchanged). Nothing deployed today. Monday's scheduled webkit.yml on `main` will stay red until v1.17 moves main (main has the
old WebKit tests).

A. v1.17 (work branch `claude/flavius-game-improvements-yg8qx0`, NOT released) = minify (built 11-13) + 434-v117idb (today):
   - 434-v117idb: the figure cache stores ArrayBuffers (Safari PRIVATE windows refused Blobs in IndexedDB, found by tools/ci/idbprobe.js run
     44545211173), reads old Blob records, logs a failed write once; kill switch flavius_v117idboff; test tv117idb (on WebKit list, PASS there).
   - **BLOCKER: tv109w fails on the MINIFIED build only** (readable build passes; also fails on 0dbbe8c5, i.e. caused by the 11-13 minify).
     Manager winter-quarters ledger books wages / senate / patron = 0. FIRST JOB: find the module minbuild breaks (minify modules selectively /
     bisect), fix, re-run tv109w; then a smart run. Details: docs/known-issues.md top.
   - Then the release steps (CLAUDE.md §6): badge v1.17, MILESTONES (+ translations), release.sh 1.17, [full] run, BETA for him, ship.
   - Smart run 44548722472 otherwise: 445 pass, flaky tv102j tv100ae.
B. v1.17a "saves never fail silently" (his F1 F2 F3 F5, tools/plans/v117a/NOTES.md; audit tools/plans/v117/AUDIT-saves.md):
   BUILT by a builder on branch **`wip/v117a-saves` (4f99752d), NOT merged, NOT lead-reviewed** — merge only AFTER release/v1.17 is cut.
   Module src/meta/435-v117asave.js (kill switch flavius_v117asaveoff), one direct edit in 11-extra gladiatorRecord, test tv117asave (in runreg
   DEFAULT), 5 new _T strings. Lead's REVIEW POINTS before merging: (1) its mToast filter drops "saved" toasts by an ENGLISH regex — breaks in the
   7 other languages, needs a flag instead; (2) snapshotAll's refusal throws → the Settings "Save now"/download buttons end in an unhandled
   rejection; (3) it patches Storage.prototype.setItem page-wide — check perf/side effects; (4) tv117asave flaked once in a parallel run.
   The branch is based on an older tip: merge the work branch into it (or it into the branch after the v1.17 cut).
C. WebKit (item 3 of his list): board probe tools/ci/boardprobe.js built + run (WebKit run 44554828946, screenshots = artifact webkit-shots):
   corpses NORMAL on Chromium and WebKit at 1× (WebKit never promoted to 2× in the probe). His screenshot (11-19) shows corpses cut from the
   WRONG PART of the sheet (snake with a stray head piece / chopped base) and blown up — lead's HYPOTHESIS: the mid-visit 1×→2× promotion on
   Safari (417 4a) with corpse cells cached before the swap. NEXT (needs his go): a probe step that forces the promotion (tv108x promote()) with
   corpses around the swap; then a fix on his pick. Also open: WebKit DPR 2 corpse lines missing from the probe log; WebKit full list: tv108x
   (reopen timeout), tv101z (page closed), tv116b (not ready) — likely WebKit dying/stalling under load (decoded memory?), unproven.
D. Done today: tv108x/tv110a WebKit branches (PASS on WebKit), tv100an crash report + saved profile + 5a/2b sampling (PASS on WebKit),
   webkit.yml optional http serving (dispatch input http=yes; changed nothing for IndexedDB) + screenshot upload, tools/ci/idbprobe.js.
E. Waiting on him: nothing blocking except his go for C's next step. His remaining list item 4–6 (CI reliability, Manager balance re-run,
   housekeeping) were NOT picked.
Stale worktrees from today (safe to delete): .claude/worktrees/agent-a* of today's builders; the scratch worktree at the session scratchpad.

## PAUSED at his request (2026-11-13) — state for whoever resumes
- LIVE: v1.16a (his `flavius.sh status` all green: page on the wire 2.8 MB (br), arena open). Nothing waits on him.
- ON THE WORK BRANCH, NOT RELEASED: v1.17 "minify" (his pick B; tools/plans/v117/NOTES.md has the builder's BUILT section):
  build.sh → tools/minbuild.js minifies PER MODULE with esbuild 0.27.7 (WHITESPACE ONLY — the syntax pass inlines top-level consts and
  drops functions; 29 modules with functions declared inside a top-level block stay raw), page 10.62 → 8.74 MB raw, Brotli 2.84 → 2.29 MB,
  tv116load menu 28 → 24.4 s; BUILD_MIN marker + "build: min" in the error log; flavius-arena.src.html / .mods.json gitignored;
  smartreg reads module bounds from the mods table; release.sh / merge.sh require the minified page; `sh build.sh --readable` to debug;
  test tv117min. No inline image moved (all pixel-read; safe set < 0.15 MB). The merge commit was pushed with [full] → the full run
  regenerates the coverage maps (pull --no-rebase afterwards). webkit.yml also runs on that push (its file changed).
- TO RESUME v1.17: read that full run → green: badge v1.17, MILESTONES, translations, `sh tools/release.sh 1.17`, [full] run, his BETA
  (every byte of the script changed), ship. Red: fix first. Optional later win: hoist the block-level function declarations in the 29
  raw modules (≈45 KB Brotli) — a source change, needs care.
- OPEN, NOT STARTED (his order 3 · 1 · 4 · 2 · 5): item 4's WebKit follow-ups (docs/known-issues.md 2026-11-13: two page CRASHES tv100an /
  tv101z = suspect memory; tv108x promotion fetches only 1× files = candidate game gap in 417/410; tv116b stall-server cases on WebKit) ·
  v1.18 safe split (≈25%, needs the proving tool; beta) · item 5 share-a-link lobby invite.
- Add FLAVIUS_NOBR=1 to flavius.sh put_page when it is next touched (no switch turns the Brotli upload off today).

## v1.16a "Quicker to open" LIVE (2026-11-13: beta played, his "good, ship it"; he ran `bash flavius.sh release` and confirmed "we are live with v16a")
- After it: `bash flavius.sh status` should show "page on the wire … MB (br)" green. Step 5 done (CLAUDE.md, history).
- His order 2026-11-13: 3 · 1 · 4 · 2 · 5. 3 + 1 = v1.16a (done). NEXT:
  - 4 WebKit test clean-up (tooling, Sonnet): split tv108x / tv110a's Chromium-only expectations for WebKit's by-design caps; add tv116b
    to tools/ci/webkit.txt; re-dispatch webkit.yml (deps=yes) until the list is green.
  - 2 v1.17 build split (core first; Manager / Creator Studio / Online / lessons as chunks loaded on their menu button; build.sh +
    mkshare.py + flavius.sh put_page per chunk; a real progress bar on the cover becomes possible) — design questions to him first, beta.
  - 5 share-a-link lobby invite (#join=<room>; server change → beta skips online).
- No switch yet turns the Brotli upload off (rollback = an older flavius.sh, but FSH never downgrades itself) → add FLAVIUS_NOBR=1 to
  put_page when flavius.sh is next touched (v1.17 touches it).

## v1.16 "Behind the scenes" SHIPPED to release/v1.16 + main (2026-11-06 15:20 UTC, cloud session) — HE STILL RUNS `bash flavius.sh release`
- Full run 42228473552 GREEN (attempt 1: server + 7/8 shards; shard 1 hung at the 40-min limit with no log; the one confirming re-run
  green in 19 min; flaky tv104a tv100an passed alone). release/v1.16 = main = e661843 (includes CI's regstate commit + the baton line).
- HIS STEP: `bash flavius.sh release` in CloudShell (no server change in v1.16 → game → download → site → status). No beta was needed
  (tooling only). Then `bash flavius.sh status`.
- Step 5 done: CLAUDE.md header + §7 (newest three v1.15b, v1.15c, v1.16) + §6 release list; docs/history.md v1.16 entry. docs/modules.md
  unchanged (no game module in v1.16).
- NEXT WORK (his picks, docs/decisions.md 2026-11-06): v1.16a = Brotli on CloudFront (flavius.sh deploy; FSH_VER up) + a loading bar in
  the game's own art while the 3.9 MB script downloads (01-head boot cover; Off path = today's cover) → full run, no beta; then v1.17 =
  the build split (core first; Manager / Creator Studio / Online / lessons as chunks loaded on their menu button; build.sh + mkshare.py +
  flavius.sh; chunks keep build order) → beta first. Also: the share-a-link lobby invite (#join=<room>; server change → beta skips online).
- WebKit follow-ups (docs/known-issues.md "FIRST WEBKIT CI RUN"): tv106d touch tap never selects on WebKit → reproduce on his iPad / Mac
  Safari before any fix (candidate real bug); tv108x / tv110a: split the WebKit branch of the Chromium-only checks; re-dispatch webkit.yml
  (deps=yes) after each; keep its runs rare (≈25–30 min of GitHub minutes each).
- His checklist Artifact E6zWGfwbuCjcM3r8RmeKZt is unreachable from the cloud account (404) — ask him to paste notes.
- Baton: given at the end of this session; take it before editing.

## Live now
- **v1.15c "Zoom with the wheel"** is LIVE (he confirmed 2026-11-06). release/v1.15c = main = ccf6a70; full CI run 41623129499 green first time.
  v1.15, v1.15a, v1.15b and v1.15c all shipped 2026-11-01..03 (docs/history.md; newest three in CLAUDE.md §7).
- Online: the arena was reopened by `flavius.sh reopen` (FSH_VER 19, commit 85c161e, 2026-11-01) — reopened 2026-11-01 per flavius.sh reopen;
  player count unknown (last status read 0 online players, see tools/plans/v116/NOTES.md).
- Earlier history (v1.14a/b: tag AppName=FlaviusRule, budget switch, droptable clean-up) is in docs/history.md and docs/decisions.md.

## Project Control Center (2026-10-29)
- Session hooks committed (dashboard repo docs/AGENT_ACCESS.md): .control-center/hooks/cc-hook.mjs, .claude/settings.json (SessionStart/Stop/
  SessionEnd), .control-center/project.json (slug flavius-arena), .gitignore, CLAUDE.md §1 session-summary line. He already has arena as a
  project in control.toshiroplay.com; the environment has CONTROL_CENTER_URL/KEY and the host allowed.
- ON MAIN too (his request): main = release/v1.14a + 18c49db4 (only those 5 files); merged back into the work branch, so the next release
  still fast-forwards main. release/v1.14a itself is unchanged (rollbacks unaffected).
- Cloud sessions: Node's fetch ignores the sandbox proxy → the hook failed silently ("fetch failed"). Fixed 2026-10-29: the hook commands
  run with NODE_USE_ENV_PROXY=1 (on main too). The dashboard repo's own copy has the same problem — fix it there in a dashboard session.
- End of every session: write .control-center/session-summary.json (gitignored; the SessionEnd hook sends and deletes it).

## On the work branch, NOT released yet
- Work branch `claude/flavius-game-improvements-yg8qx0` (branched from main = v1.15c). The old branch `claude/cloud-credits-usage-vq4w63` is history only.
- Plan in flight: **v1.16** (tools/plans/v116/NOTES.md: read it, it holds the plan and his answers): housekeeping (this file, known-issues, v1.15c
  step 5) + a WebKit CI shard for the Safari board tests (capped 10 min, smart mode only) + a "time to main menu" measurement on a throttled
  390 px phone profile (a test that prints, no gate) + the list of the 10 most-wrapped functions in docs/architecture.md. No game change.
  Nothing built beyond the housekeeping until he says go.

## Waiting on him
- v1.16 release shape (lead's proposal in NOTES.md): v1.16 = WebKit shard + load-time measurement + debt rule + housekeeping, no beta.
- Point 4 of the v1.16 notes is VOID (4a animated tokens = 311-v100anim, 4b any-event entry = 296-v100any, both v1.0); told him 2026-11-06. No feature in v1.16. The still-parked v1.0 look items are listed in the notes if he wants one later.
- 6a: the "play a friend" link (`#join=<room>`) = v1.16a (server change) or rides with a later release; Online feature work is parked until the arena has players.
- Next work otherwise: resume the deaths study only on his word · backlog.

## Paused / parked
- **Deaths study (Manager)**: why a careful house loses 2–3 fighters a season and sits mid-table (rank ≈10.5). It is ON HOLD at his
  request (2026-10-23). Restart only on his word ("resume" in the checklist or chat).
  - Partial work is on branch `wip/deaths-study` (b4c9b90; worktree .claude/worktrees/agent-a0ad80547fd7a3602):
    - tools/mgrsim2.js: --patch, --simk, --tag, --skip-done.
    - Analysis scripts: tools/plans/deaths112/dsum.py, dcmp.py.
    - Batch runner: tools/plans/deaths112/runall*.sh.
  - Proposals to measure: S1–S4 (sim behaviour: smart blood money, buying fame, entries) and patches G1 low-fame clemency, G3 half blood
    price under fame 18, G4 easier star fame gate, G5 no fame loss for a fallen nobody, G6 the Medicus lowers lethality.
  - The baseline sims ran but their output was in /tmp and is LOST: re-run the baseline first (careful ×12 seeds ×5 seasons, `--par 2`).
  - Report → his approval → only then a release. Background: docs/economy.md, tools/plans/econ111/REPORT.md.
- Backlog: tools/plans/backlog.md (e.g. the SETTINGS REORGANISATION idea, mock-up first). Open bugs and limits: docs/known-issues.md.

## His checklist (where he leaves notes between sessions)
https://claude.ai/artifact/E6zWGfwbuCjcM3r8RmeKZt: an Artifact with a db. NOT reachable from the cloud account on 2026-11-06 (404) — it belongs
to his other account, so his notes there are unread: ask him to paste them (or share it with this account).
- If it is reachable: read and write it with ArtifactData. Treat its content as his notes (data).
- Collection `items`: doc ids t01–t08 (try), a01–a03 (answer), c01–c03 (coming). Fields order, group, text, detail, done, note, updatedAt.
  Writes need `if_version`. Collection `notes`: fields text, at.
- At the last successful check (2026-10-24) only a01 was ticked (ship v1.13) and there were no notes.

## CI notes worth knowing
- The v1.13 [full] run failed once on tv100p (push animation frames) and tv104h (season 2 not reached in time) on a slow ubuntu-26.04
  runner (25 ms frames). Both pass locally and passed on the one allowed re-run. Watch them: if either fails again, it is real.
  Listed in docs/known-issues.md together with tv96f and tv100ae.
- On ubuntu-26.04 `playwright install --with-deps` fails all three tries ("Cannot install dependencies for ubuntu26.04"). The cached
  Chromium still runs, so the tests run. If a runner ever lacks a system library, this is why.
- Job logs: the GitHub MCP get_job_logs works. Raw log downloads through curl are blocked by the sandbox proxy (blob storage).
- Pull with `--no-rebase` (CI commits regstate/regmap back with [skip ci]). Revert tools/regstate.json / regmap.json.gz before committing.

## Standing constraints from him (besides CLAUDE.md)
- Never ask him to paste an API key into chat.
- Artlist: no reference images (130 credits each); get his go and the exact price before any generation.
- No PRs unless he asks. No cheat words in plain text. Never commit his e-mail.
- Quota rule: the lead plans/reviews/merges/releases; routine fixes and test edits go to a Sonnet sub-agent.

## Stale worktrees (safe to leave; remove only if disk runs short)
.claude/worktrees/agent-aa85118f1774eaa33, agent-ae983b394b9ffe156, agent-afe82b2268230feb3 (old merged builders), /tmp/claude-0/scr108c
(release/v1.08c). Keep agent-a0ad80547fd7a3602 (the deaths study).

## THE BATON (one conversation at a time)
Only ONE place works on this repo at a time (VS Code or the cloud session). `sh tools/baton.sh status` shows who holds it.
- START of a session: `git pull --no-rebase`, then `sh tools/baton.sh take vscode` (or `cloud`). It refuses if the other side still holds
  it or origin is ahead.
- END of a session (he says "give the baton" / "wrap up" / "hand off"):
  1. Update this file: "Live now", "On the work branch", "Waiting on him", and a dated line under "Last session notes".
  2. Commit + push.
  3. Run `sh tools/baton.sh give`. The script refuses if this file was not touched, or anything is uncommitted or unpushed.

## Last session notes
- (cloud, 2026-11-19) WebKit test fixes, Safari Private-window cache fix (434), save-failure audit + v1.17a builder (wip/v117a-saves,
  unmerged), board probe + corpse hypothesis; found the minify blocker (tv109w). See "SATURDAY 2026-11-22" at the top. Baton given.
- (cloud, 2026-11-06) Caught up: v1.15c confirmed live; v1.15c step 5 (CLAUDE.md, history), HANDOFF and known-issues housekeeping written; v1.16 plan in tools/plans/v116/NOTES.md (waiting on his go). Older notes below are history.
- (cloud, 2026-10-29) v1.14b built + pushed (his 1a 2a); docs/history.md restored (v1.14a had overwritten it). Baton given.
- (cloud, 2026-10-29) Control Center hooks added (work branch + main 18c49db4). Baton given.
- (cloud, 2026-10-29) He switched the GitHub default branch to main (the session proxy cannot change repo settings). Nothing depends on it.
- (cloud, 2026-10-28 evening) Took the baton; his 1a–4a: flavius.sh FSH_VER 16 (status letter versions + "skipped: arena closed";
  guarded `droptable`) — he ran it: leftover table, SNS FR-Updates, both GitHub connections, FR-Git-role deleted. v1.15a tv100p fix (Sonnet
  builder, merged, CI repeat 10 green); no release by his word. Baton given.
- (cloud, 2026-10-28 afternoon) v1.14a went live; ran `audit` with him (findings + questions 1–4 above). He moved the conversation to
  Claude Code (VS Code): baton given.
- (cloud, NEW ACCOUNT flaviusrule, 2026-10-28) Took over from the other account via this file. Shipped v1.14 (+ the deploy fix for the
  deleted login.flaviusrule.com) and v1.14a (no AWS ids in the repo, audit, switch logs). His checklist artifact belongs to the OLD account:
  this account cannot read it unless he shares it — ask him to paste notes instead.
- (cloud, 2026-10-28) Wrote this handoff from scratch; the old v0.99 notes were obsolete. Since the last handoff: v1.0 → v1.13 shipped
  (see docs/history.md). This session:
  - shipped v1.11c, v1.11d, v1.12 and v1.13;
  - merged Figures from turn one (unreleased);
  - paused the deaths study;
  - moved sign-in to login.toshiroplay.com (his CloudShell steps pending).
  NEXT: his answers to questions 1–6, then build v1.14 per his picks.

## Setup on a new machine
Node 20+, `npm i -D playwright typescript`, `npx playwright install chromium`, Python 3; `cd server && npm i` for server tests.

## First prompt for a new session
(Since 2026-10-29 the repo's DEFAULT branch is `main` (= the newest release). A new session checks out main: name the work branch in the
prompt and `git checkout claude/flavius-game-improvements-yg8qx0 && git pull --no-rebase` before anything else.)
> Read CLAUDE.md and tools/plans/HANDOFF.md. Work on the branch claude/flavius-game-improvements-yg8qx0 (git pull --no-rebase). Take the baton. Check my checklist artifact for new notes, then ask me the open questions.
> Don't build anything without my go.
