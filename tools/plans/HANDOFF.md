# Arena handoff

## THIS BRANCH (`wip/claude-shade`, 2026-12-24): the shade edge beside Flavius's banner (A12-shade), built and tested, NOT integrated

His pick 4a of 2026-12-24 ("I build Astra's direction on a separate branch now for v1.18a"). Base `029d8a6a` (the frozen beta page plus documents). **Nothing here is merged, deployed or in the beta.** Integration needs his approval after Astra's review. Everything a reviewer needs, with pictures: [docs/audits/claude/shade449](../../docs/audits/claude/shade449/README.md).

- **Cause** (found by switching it off in a running page: the edge disappears): 409's depth pass "the far stands darker with distance" (`v108Static` item 5, v1.08) fills from ONE screen row down — the far stands' highest corner − 0.3 TW — at 22 %, fading to the board's middle. In v1.08 only sky lay above that row. v1.11's surround (419) put the two galleries, the landing and Flavius's box there, so the start of the fill became a straight edge across all of them (about 16 % down the board at home zoom; the row moves 13 px with the board's turn). The fill is baked into 192's light layer (drawn `source-atop` after the stands and their spectators, before the banner, the pole, the corner pillars and the pieces) and into 189's night grade.
- **Built**: ONE module `src/board/449-shade.js` (in build.sh before 08-setup), a wrapper of `v108Static`: 409 runs with that item silent, then the same colour and fall-off are painted cut to the masonry, per Astra's direction (queue, "A12 shade direction"): below each gallery lip beside the central opening, firm at the stone; each run ends on its gallery's end and at the corner tower; pilasters half out of the shade; inside the opening only the game's far benches; the walkway's shade feathered into the landing over 0.10 TW (6 slices, no blur). Geometry from tools/art/amph111/scene.js (`SHADE449G`), verified against the baked art at 3–4× by overlays. Bake-time only, nothing per frame, no filter, no new picture. Only while the surround is drawn. Kill switch `flavius_shade449off` = 409's own pass, pixel for pixel (the test proves it). `SHADE449.set(on)` flips it in a running page. **One direct edit outside the module**: 409's item 5 is skipped while its strength is 0 (`if(dep&&V108K.farDark>0)`), so the silent item costs nothing.
- **Three commits of the module, and why**: `e39aad44` first build · `a09f8122` the same picture painted a cheaper way · `668a41a6` one clip left (the shapes are cut in numbers). **The first build's cost was understated tenfold**: its note said 0.1–1.5 ms a bake, which was the module's own timer around the canvas CALLS; a canvas only records calls, the painting comes later. With the painting included (`tools/ci/shadecost449.js`: the layer read back before and after the pass, the module on and off alternately in one page) the first build cost +4 to +11 ms a light bake on Chromium; now **+0.5 to +1.1 ms** there and **+0 to +1 ms on WebKit as Apple builds it** (a GitHub Mac runner, run 51693540928: the project's first measurement on Apple's drawing code; the built paint is not measurably different from the second one there). **On the Linux WebKit runner the same fix reads +10 to +50 ms a bake, and that figure is that machine's, not Safari's**: at iPad and Mac Retina size its plain canvas drawing is 6 to 24 times slower than the Mac runner's on an empty page (`canvasunit`), and its light pass jumps between a few fixed costs with and without the fix (cause not found; the review note has the tables). `SHADE449.st.ms` is still that call timer and its comment says so. **Rule this leaves: never quote a canvas cost from a timer around the calls; read a pixel back before and after.** 409's own figure for its light pass ("≈0.4–0.8 ms", `V108.st.dayMs`) has the same blind spot: painted it is 3 to 12 ms (known issues on the integration branch).
- **What changes in the look besides the edge** (for Astra and him): the seats above the gallery lips, the top galleries and the corner towers are no longer darkened (they were, below the old row only — that was the band across the seating). `SHADE449K.rows = 1` puts the darkening back on them, above the old row too. The arcaded walls are now shaded right up to the lip (before: only below the old row). Benches, walkways and everything below the old row beside the opening: unchanged pixels. Against the first build the current paint differs only in the two one-pixel columns at the opening's edges (the first build smoothed that edge twice and left a faint light line there).
- **Three art tweaks left open for Astra** (`SHADE449K`): `pier` 0.5 (1 = pilasters fully clear — reads as a pale patch at 2.4× because the art draws no line on a pilaster's far edge; 0 = no break), `feather` 0.10 TW, `rows` 0. The pilaster behind each hanging wall banner is left out on purpose (a clear strip cut the banner in two). `back` > 0 adds a soft rim behind the top bench inside the opening (off: not needed in any picture so far).
- **Tested**: new `tshade449` (desktop + 390 px phone on the Safari path, every board turn, day and night; the kill-switch page; surround off; the real canvas). Chromium on GitHub: 23 named tests pass on the module's final commit, none fails or needs a second try (run 51680853258). Linux WebKit on GitHub: `tshade449` 6 of 7 over the day (the one failure a menu time-out before any board was drawn), the other Safari-sensitive tests pass apart from lost pages. **Lost pages on that runner were studied because the first two runs pointed at this module**: 5 of 24 with the fix and 3 of 24 without in alternating tries, 10 of 34 and 4 of 31 over the whole day (not a difference one can claim, p = 0.09 to 0.35); the page's memory is the same with and without it (3.6 to 3.8 GB a page, measured), pages are lost at that level either way, and 2,344 forced re-bakes with the fix lost none. **WebKit as Apple builds it** (GitHub Mac runner): the cost probes ran; `tshade449` passed its checks 1 to 4 and stopped at the byte-exact bench check, because that engine DITHERS gradients: the same gradient through another shape differs by one step of 255 a channel in a third of the pixels, as often up as down, the same way every time (`shadepix449`, run 51696849356). Invisible. The test now allows that one step on WebKit/macOS and stays exact elsewhere (`5419bd4f`; Chromium run 51700008025 green on it). **With it the Mac runner passes everything asked of it** (run 51704189904): `tshade449` twice, `tcover448`, its twin with the fix off, `tzoom447`, `tzoom444`, `tv91r`, 8 of 8, no page lost. A zoom gesture there runs at a median of 17 ms a frame with the fix and without, and its long frames are the same either way (`shadeprobe449` and `shadeprobe449o`, both orders, run 51708743557, 72 gestures: 95th-percentile frame 100 ms with, 94 ms without; the first gesture of a page is the slow one in 18 of 18 pages whichever goes first). **No iPhone, iPad or Safari on a Mac has run it.**
- **Probes left in tools/ci** (reports, no assertions; the WebKit job runs one as `tests="../ci/<name>"`): `shadecost449` (a bake's cost, painted, on and off), `shadecost449x` (409 alone and the three paints in one page; the older paints as text in `tools/ci/shade449old/`), `canvasunit` (what plain canvas drawing costs on a machine), `shadepix449` (the two bakes in pixel values), `memwatch449` + `covermem449on|off` (page memory, Linux only), `shadestress449` (+ `r`, `p`, `ro`), `cover449off`, `shadeprobe449`.
- **A Mac runner job, added here** (`.github/workflows/webkit.yml`, dispatch input `mac=yes`, job `webkit-mac`, `macos-latest`): the listed names on WebKit as Apple builds it; only when asked for, the committed page, no build; free on this public repository; GitHub does not always have a machine free: about half of the tries on 2026-12-25 were never picked up, with `macos-latest` and with `macos-15` alike (such a job ends after 15 minutes: start it again); the label is the input `mac_runner`; a second start on the same branch cancels one still waiting. Input `at` (`7248098b`): the job checks out the named commit's tree, so another branch's probes and page run there without that branch carrying the job; first used for the specialist's board probes at `2a7acdb4`, at its request (run 51713639116 and later ones; what they showed is in known issues on the integration branch and in the specialist's report). The Linux job is unchanged when the input is not given. **An addition beyond the approved items: his decision whether it stays.** Not Safari and not a phone.
- **Not done here**: no WebKit-list entry (the list is split on `wip/claude-tests`; add `tshade449` to its must-pass list when both are integrated); no version badge, no MILESTONES entry, no translation (no visible text); regstate/regmap untouched; the nine pictures are from the first build and were not re-shot (the difference is two one-pixel columns).
- **To integrate** (after Astra's review and his approval): `sh tools/ci/merge.sh wip/claude-shade` on the integration branch, one smart CI run, then it rides in v1.18a. If the specialist's experiment E2 (the light layer baked in bands, `wip/opus-fighter-perf`) is ever integrated too, both touch the light layer's bake: check them together.

## C1 · 2026-12-24 · lead: project control re-established, documents only

Owner's brief of 2026-12-24 ([decisions](../../docs/decisions.md), last two lines): one Claude **lead** session (this branch; roadmap, integration, regression, release, coordination), one Claude **specialist** session (rendering, performance, Enhanced fighters; `wip/opus-fighter-perf`), Astra (art, modeling, animation, UX, independent review), the owner approves. **The v1.18 beta is deployed and frozen.** Nothing in `src/`, `assets/`, the built page or `tools/deploy` changed in this session.

- **State**: beta page = `42f06fd` (deployed by him with helper v24 on 2026-12-20). This branch moved by documents only since. `main` = `release/v1.17`.
- **Queue** (`origin/wip/astra-oversight:docs/QUEUE.md`): rows **C1-lead**, **C2-health** (lead), **C3-perf**, **C4-cast** (specialist, claimed by it in `05ca0eee`), each with a "done when" list in the queue's section "C1–C4 assignments". The lead's rows A10-integrate, A10-wide, A10-review, A11-cover, A11-beta now read **Beta**.
- **C2 health report**: `origin/wip/astra-oversight:docs/audits/claude/c2-health/REPORT.md`. Headlines: the build reproduces byte for byte; nothing in the beta build blocks its release; **a rollback is not a clean way back** (the v0.76 newer-version guard makes the older page refuse to save in any browser that ran the newer one, confirmed with both pages, finding S4); three more release-day items to rehearse (CloudShell disk, the rewritten server deploy script, online first exercised after release); the weekly WebKit job is permanently red and does not run the zoom tests; the test browser sometimes shows a page opened from a file an empty store after a reload, which failed the save-safety test locally without a game fault (R6); Astra's Soldier study is draw-only and save-safe but not integrable as built (five gaps). Short lines in [known issues](../../docs/known-issues.md).
- **Local diagnostics of this session live outside the repository** (session scratch). Nothing of them is committed. The report's section 4 gives every command and count.
- **Proposed order after v1.18**: [roadmap](ROADMAP.md), section "After v1.18 · proposed order". Nothing in it is approved.
- **Since A11** (other sessions): Astra built Soldier Phase 1 (`5560216` on `wip/astra-soldier`) and Phase 1.5 (`4de2b6f` on `wip/astra-soldier-performance`), both private studies under `tools/plans/soldier/`, both approved by the owner on 2026-12-20 for those branches only. Their two decision lines existed only on those branches and are now in this branch's decision log. The specialist session opened `wip/opus-fighter-perf` on 2026-12-24 and by 15:37 UTC had pushed board probes and four experiments (E1–E4) under `tools/plans/soldier-review/board/` there: no game file touched, no findings posted to the queue yet.
- **The lead reviews** the C3 and C4 reports when they are posted and folds what is accepted into the roadmap. Nothing from them is picked onto this branch without the owner's approval.

**Branch inventory (2026-12-24).**

| Branch | State | Note |
|---|---|---|
| `claude/flavius-game-improvements-yg8qx0` | Integration | The beta. Documents only while frozen |
| `wip/astra-oversight` | Active | The queue and the audits. Its copies of roadmap, handoff, decisions and known issues are older than this branch's; the queue header links here |
| `wip/opus-fighter-perf` | Active | Specialist, C3 and C4, investigation only |
| `wip/astra-soldier`, `wip/astra-soldier-performance` | Tested, hold | Soldier study, not for integration as built |
| `wip/astra-v117a-integration` | Kept | The separate save-safety candidate at `e6ae54f`, its own rollback path |
| `wip/astra-v117a-saves`, `-infrastructure`, `-board`, `-match-ui`, `-safari-gear` | Integrated | Picked in A10, in the beta |
| `wip/astra-performance` | **Keep** | Study only, but holds studio commit `35522d4` that the Soldier bake needs |
| `wip/astra-aulus`, `-human`, `-grip`, `-motion`, `-sword`, `-shield`, `-impact`, `-match`, `-stride`, `-fighters`, `-panel`, `-visual447` | Study or review | Not carried, Astra's to keep or drop |
| `wip/v117a-saves` | Dead | Draft folded into A1. Do not merge |
| `wip/v115c-zoom`, `wip/strength-study`, `wip/deaths-study`, `wip/v115a-deaths`, `wip/v115b-strength` | Dead | Shipped or superseded in v1.15 |
| `claude/cloud-credits-usage-vq4w63`, `claude/intelligent-galileo-ts0kef` | Dead | An old session branch; unrelated notes from October |

Deleting a branch needs the owner. Nobody deletes another agent's branch.

**Queue rows of other owners that look out of date** (for Astra to confirm, not edited by the lead): A1.5 still reads "Owner beta pending" and A2, A7-board, A8-ui, A8-perf, A9-webkit, A9-kit still read "Tested", while all of them are inside the v1.18 beta. The table heading still says "17 December 2026 · v1.17a awaits the owner's beta".

**Waiting on the owner**: his device pass on the beta (iPhone, iPad, Mac Safari); the decisions in the C2 report's summary table (column "Needs approval"), first of them the fall-back build for release day (S4); A12-cast; A12-shade.

**For Astra**: the v1.17a candidate's rollback notes should be checked against S4 (going from v1.17a back to v1.17 trips the same guard). The lead changed nothing on that branch.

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
