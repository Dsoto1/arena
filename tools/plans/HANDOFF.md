# Arena handoff

## A9 · 18 December 2026 UTC · WebKit zoom and fighter equipment

The owner wants Claude to take a larger share of the remaining work. **Claude leads integration, remaining performance work, device QA and visual review.** Use the shared queue on `origin/wip/astra-oversight`, claim each follow-up and report results there. No AWS, beta, live, gameplay, saved data or authored equipment art changed in this pass. Keep the v1.17a save candidate separate.

Fetch `wip/astra-safari-gear`, built on A8 tip `a361ab8`. After A8's three feature commits (fbda88a, ed72f46, c71fd83) review and cherry-pick with `-x` in order. Regenerate HTML against the lead source list. Leave queue, baton and session commits on their own branches. Carry the decision below to the lead log.

1. [bd18846](https://github.com/Dsoto1/arena/commit/bd1884616251c9d0ce2dd54d05a6368d8e4bbc57) skips the changing-scale pan recorder on WebKit and limits redraw work. Only quiet, fully covered local movement views can reuse the previous complete board. Exposing an edge, combat or aiming uses the live layers. `flavius_webkit445off=1` before load isolates this feature.
2. [30ed7cd](https://github.com/Dsoto1/arena/commit/30ed7cdbd3cebe7c081011ac9652f7345fc46230) keeps Aulus and Cassius across changes of equipment. Serve `assets/fighters/hands1` alongside v1 and wild1. Use the same cache ceiling. A missing alternate guard, missing limb, personal sculpt or remote appearance still has a native path. Classic stays the default. See [board art](../art/arena/README.md#changing-hands) for asset reproduction, costs and limits.

### Local evidence

- WebKit on Linux with the A8 comparison in the same 1366 × 880 practice tab and an offline render running. In two in/out runs each, median frame intervals went from 321/439 ms to 88/105 ms. 24 of 38 paints reused a covered view. Input stopped recording pan images. One pass still had a 1.89 s p95 when new areas came into view. These are timings from a shared host. They are not Mac or phone measurements.
- Final build, same 40-wheel sequence, both fighters Enhanced and no concurrent bake. With 445 off/on/on/off, median frame intervals were 186/61/45/185 ms, p95 793/809/163/429 ms. Median JS draws were 83/8/6/84 ms. Both enabled runs skipped 36 pan recordings and reused 24 views. Pinch, button, return to home, visible center samples, equipment and game-state assertions passed. Occasional long frames remain.
- Strict build, diff check, deploy branch tests, original atlas importer check, 138 strips × 8 faces, hand transforms and 66 alternate pages checked. The pack is about 8 MB on disk. Two extra idle images total about 121 KiB on the wire, the action pages load on demand. Chromium smart runs passed tv111c, tv111s, tfitArt, tzoom444 and tfitDuel. Local file navigation was blocked here, so practice ran through the project's HTTP option. Tested two, four and eight fighters plus eleven NPCs, both empty hands, trades, reversed equipment, shields and previous save recovery. In practice via the real move and throw controls, Aulus retained his profile, empty right hand and Thracian shield after Cassius absorbed two damage. No full integration suite on this branch.

### Claude's next pass

1. **Safari first.** Run `PW_BROWSER=webkit WEBKIT_REPORT=1 node tools/tests/tzoom444.js flavius-arena.html` after a strict build. Compare the switch above on iOS and macOS if available. Check fast reversals into uncovered stands, pinch followed by a tap, trackpad wheel, rotation and highlights at high device pixel ratios, particularly above 3 MP where the temporary copy is intentionally skipped. Record intervals and visible artifacts. Target remaining stalls on newly exposed edges before adding detail or expanding caches.
2. **Visual review.** Try each practice seat with bases and Enhanced, including a throw, pick-up, offhand weapon, last shield use, gear exchange, quality switch and resume. Check all eight directions, particularly long weapons crossing arms. Changed hands use one shared Enhanced body set and projected gear with per-hand depth, keeping each fighter's own motions and costume. A new non-practice player object without a recognizable kit may be unidentifiable. Preserve the owner's equipment drawing and game rules.
3. Run the combined smart regression on the lead branch, verify the actual CI result, record integration hashes and keep the owner's release gate. No permission to publish from this handoff.

## A8 · 18 December 2026 UTC · Arena controls, Manager and board performance

The owner approved integrating the reviewed player board, polishing combat and Manager and prioritizing board performance, especially zoom flicker. This is a review branch. No merge, beta, live deploy or save migration. [Queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) · [Process](../../docs/PROCESS.md).

**Integration order for Claude** — fetch `wip/astra-match-ui`. Its base is A7-panel tip `d354507`. The starting history includes the v1.17a save candidate and A7-board. Keep the owner's save beta separate. When A7-board is accepted, apply `b9a76b8`, `a24728d` and `7a49a85` as described below if still needed. Skip the A7-panel preview harness. After those dependencies, cherry-pick with `-x` in this order.

1. [fbda88a](https://github.com/Dsoto1/arena/commit/fbda88a89d6eda55eec40db01d42ac08b02ebaa5) adds 440–443, the hand-drawn player board frame and token feedback, combat dock, Manager lineup and links to the selected fighter, gear and bout. Keeps original art, equipment decisions, phone swipe row, commands, costs and rules. Includes `tludus442`.
2. [ed72f46](https://github.com/Dsoto1/arena/commit/ed72f46b7f6a16cf1ea4ad53b28c3673cd8007a0) adds camera 444, the desktop fit change, input, canvas and layer reuse, [cache notes](../../docs/render-caches.md) and `tzoom444`. No additional render loop or stored options. Diagnostic switches before load are `flavius_ui443off=1` and `flavius_zoom444off=1`. The latter selects the previous camera and drawing paths.
3. [c71fd83](https://github.com/Dsoto1/arena/commit/c71fd838b1db5317a22951307e243eed974dff51) keeps a motion draw in the same mode through every layer even if its wall time exceeds the camera hold. Includes a zero-duration test for slow frames.

**Final camera comparison** — `ZOOM_REPORT=1` with `tzoom444` in one headless Chromium tab on a shared Linux runner, paused Aulus practice, Enhanced art, 1366 × 880. Alternated previous, new, new, previous. Each pass issued 40 wheel steps through 1–2.4× and back twice with a cold zoom tile cache. Values in ms for the two runs of each path.

| Measure | Previous | A8 |
| --- | --- | --- |
| Median ordinary draw | 10.6 / 7.1 | 6 / 7.7 |
| Median zoom draw | 46.7 / 52.2 | 7.5 / 7 |
| 95th percentile zoom draw | 293.2 / 511.8 | 21.7 / 12.5 |
| Median animation frame interval during zoom | 107.9 / 88.5 | 50.6 / 46.1 |
| Static light layer builds per pass | 38 / 38 | 0 / 0 |

Zooming formerly repainted stone and wear above 2×. The new pass reused the base tile layer for 36 draws per run. The eight-move pinch and release made zero synchronous paints, previously nine. The native Zoom button regained control. Ten sampled views showed no empty centers, the first 0.006 increment shifted the origin 0.8 px and the settled view returned to its initial geometry. These timings exclude final sharpening and cannot predict device frame rates. The separate untimed motion check covers the return to rest.

**Scoped verification.** Required minified build and syntax check, deployment helper test, selector review and regression plan (453 total). On the integrated UI, the first Chromium batch passed `tv98c tv104e tv100l2 tv105a tv94m tv73 tv99g tv100h`. The new `tludus442` passed normal desktop, 390 px high contrast, return navigation and an empty week. The practice page used temporary storage and Enhanced art. A separate seeded Manager run followed Caecilia Corvus from the weekly lineup to her roster, armory and expanded Match Week bout, confirmed the journey, simulated the preceding contests and entered her four-fighter match at armor distribution. The existing away-trip confirmation still costs coin. The links do not bypass it. Preview setup and memory-only storage stay out of the game build.

- `tnode101` passed 15 recorded matches in both rules and screen modes, all 13 printed event simulations and bundle checks during development. Game rules, save schemas and original art were untouched.
- `tv115z` caught a stale automatic scale after clearing manual zoom at 2.4×. Reset the automatic camera to neutral while CAM owns the projection and transfer the current scale only on a deliberate button press. The rerun with `tzoom444` passed both tests without retries. The desktop hint now clears the bottom edge by 15 px at 1440 × 900 and 16 px at 1366 × 880.
- On Linux WebKit the functional test passed but the first pass showed several multi-second draws. A paint could outlive the 160 ms hold and start baking layers mid-frame. With `c71fd83` the same test passed in Chromium and WebKit including the zero-hold check. WebKit went from 8 to 36 flat projections and from 5 static light builds to zero during those 40 steps. Observed WebKit median zoom draw 160 → 93 ms, maximum 3583 → 829 ms under variable shared load. It still had long stalls (median frame interval 240 ms). Linux software rendering does not establish Mac or iPhone results. Keep the earlier `tv101z` WebKit concern open.
- The temporary preview launches practice immediately. A slow boot once left the menu over the first frame, so the preview now dismisses it when practice owns the screen. A real pointer move and right-hand throw then targeted Cassius. The game showed Absorbed 2 and the correct empty hand. The [existing profile rule](../art/arena/README.md) switches Aulus to Classic once the kit changes. Plan an unarmed variant if the owner wants continuous Enhanced art. Do not display an axe he has thrown.

**Next** — Owner reviews the practice and Manager flows. Claude should check rapid reversals and post-gesture sharpness on Mac Safari and a phone, compare a packed night arena and a larger Manager league, and verify localized names, contrast and swipe commands. The timings here cover a small practice match only. Regenerate the minified page, run combined regression on integration and keep the full release run and owner beta gates. No release recommendation from the scoped checks alone.

## A7-panel · 18 December 2026 UTC · player board review

[Shared queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) · [review tools](player-board/README.md) · [975406e](https://github.com/Dsoto1/arena/commit/975406ec16107c4a5b354129b6a4c9bca72c4775) on `wip/astra-panel`, based on `wip/astra-board` at `2ed42ee`.

**Owner direction.** The player board and movable armor come from the owner's tabletop game. The owner drew the avatar and equipment on an iPad. Preserve those originals, token alignment, frequent manual changes and the rules. The design study adds a frame, fighter colors, paired body locations, weapon cards and brief feedback on changes. The sample controls are illustrations. They do not confer actions during a match.

**Review only.** The feature is confined to `tools/plans/player-board/`. The packer makes a local, separate practice build and two matching examples for each equipment state. No edits to the game sources, tracked game page, assets, saves or deploy helper. No release or beta. Keep the earlier A7-board handoff below as a separate item. Do not bring the review harness, storage overrides, generated examples or forced practice defaults into integration.

**Evidence.** Required minified build, selector search, regression planning and offline deploy helper passed. The plan selected 451 tests. Ran three on the original game over HTTP in Chromium with two workers. `tv73`, `tv88g` and `tv100h` passed. Restored runner state. The review checker separately matched 16 equipment states, both original image files and armor transforms, tested pointer and keyboard highlighting, verified reduced motion and transient layer cleanup and checked both views at seven widths from 320 to 1024. The first check exposed missing seat markers on detached samples. The checker also counted a departing copy as equipped. Corrected both and tightened the portrait Fighter drawer after checking a 390 × 844 touch viewport. Live practice covered one real helmet placement and removal on Aulus, ordinary redraws and Cassius via the phone seat picker. No browser errors on the completed run.

**Next.** Owner reviews Original and Revised and tries practice. If approved, Claude and Astra can plan the panel changes on top of the then-current game. Recheck all languages, high contrast, longer weapon names, multiple armor layers, hit tips, real touch devices and WebKit. Profile redraw cost in full matches before adopting the effects. This pass makes no frame rate or full-suite claim.

## A7-board · 18 December 2026 UTC · ready for owner review

Read [AGENTS.md](../../AGENTS.md) and the [shared queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) first. The owner approved the optional board renderer, performance work and NPC pass. This work sits on the v1.17a candidate at `828fc2b` and stays separate from its release. No beta, live deployment or save format change.

**Claude integration order** for `wip/astra-board` after review

1. [b9a76b8](https://github.com/Dsoto1/arena/commit/b9a76b811221834c1968d349606721a94597ab36) adds the fighter pages, importer and image cache.
2. [a24728d](https://github.com/Dsoto1/arena/commit/a24728dc595086d0ef3607723e9f3e7d3891e32f) adds the NPC rigs, baked images and comparison tool.
3. [7a49a85](https://github.com/Dsoto1/arena/commit/7a49a857bcb07d5b22a0c64582c03f5111c765e6) connects these to Arena, Settings and Play Now. It includes both new tests, seven translations, the minified game and [art and performance notes](../art/arena/README.md).

Do not merge the earlier A7 study branches as a prerequisite. Keep the three changes together. Rebuild the generated HTML from the combined source on integration. Recheck the seed, autosave and previous-match protections if 224 or 337 changes on the lead branch. The temporary practice classes exist only for that session. Keep the previous save candidate's beta scope intact.

**Review path** on a served checkout

- Settings → Graphics → Pieces → Fighter detail → Enhanced with token bases enabled. Select Play Now → Aulus vs Cassius. Add two bears is optional. Pick either seat and use ordinary commands. Classic remains the default. Local file mode and the share retain the original art.
- View `tools/art/arena/compare.html` on the same local server to compare the 11 NPCs in eight directions. Step through a strike and inspect contact at normal and high zoom. The body diagram is unchanged. Only two matching hand combinations have new gladiator figures. The new visuals leave rolls, NPC decisions and movement rules with the existing game.

**Local evidence**

- Required minified build, test registration, selector search, smart regression planning, offline deploy helper and standalone script check passed. The plan selected 451 tests. This was a scoped run. The runner metadata was restored.
- `tfitDuel` passed both seats, CPU, optional bears, both exits, unchanged prior saves, seed cache and resuming after reload. `tfitArt` passed Classic with no new art requests, real fitted draws, forced HTTP 503 on a quality switch, missing equipment, bases off, return to Classic and shield decisions. Its separate two, four and eight figure views repeated the two kits alongside all eleven NPCs and kept the same eight fighter pages. The browser checks used Chromium over HTTP.
- `tv101f`, `tv100bs`, `tv107p`, `tv100pn`, `tv94d` and `tv115s` passed. The first run hit blocked local file navigation, missing sparse test helpers and navigation timeouts under load. Repeating with the helpers present and a local HTTP server resolved these. `tv115s` passed on the isolated retry.
- `tv102f` passed mid-CPU and mid-human reloads with matching logs, the hot-seat save, finished-event cleanup, and explicit resume from a new tab. The new tab opened at the menu and retained Back to your match.
- The opening with Aulus and two bears fetched 645,765 bytes of new artwork and reached 1,470,831 bytes through his first axe hit on Ursa. The two cache peaks sum to 14.6 MiB. A cold view can briefly hold on the standing pose. This is a page cost, not a whole-game memory or FPS result.

**Next** · Owner to review the two kits and the cast. Claude to verify WebKit, low-memory phones and a longer mixed roster, then run the combined regression on integration. Preserve the opt-in setting pending a separate decision on defaults and release.

## 17 December 2026 · v1.17a candidate

Start with [AGENTS.md](../../AGENTS.md) and the [authoritative queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md). The owner approved A1.5 and A2. Astra is handling integration while Claude is idle. v1.17 remains the last release. No beta, live site, server or AWS resources were changed by this work.

The candidate is [e6ae54f](https://github.com/Dsoto1/arena/commit/e6ae54f) on `wip/astra-v117a-integration`. Starting from Claude's `1ac9574`, A0 became `5ac597c 3606f06`, A1 became `3e9620b` and the release prep is `e6ae54f`. `f4c11a1` only corrects fractional phase IDs in the Claude startup hint. Do not merge the old work branches, duplicate Claude's original save draft or carry a topic baton into integration.

### Verification

- [Full regression](https://github.com/Dsoto1/arena/actions/runs/50099199203) · All 449 Chromium-suite tests passed on the first attempt, plus the server job. Rechecked all eight exact artifact sets against the planned test matrix with the A2 reporter. In a disposable copy the A2 history writer accepted all 449 records. No state changes were pushed to Claude integration.
- Minified release build and static checks passed. SHA-256 of the page is `cc9bf43443527b649120698fa28713a001f015c2a5db214d16141c0ee02a5242`. Badge, version file, What's New, site box, screenshot and 35 part-163 translations are ready. Existing translation debt remains under the project ceilings. Standalone scripts passed syntax checks and the embedded menu, logo and card opened over localhost with no missing assets.
- On Chromium and Playwright WebKit, all 64 save checks passed. An actual v1.17 career, Studio character and two-seat match survived an in-place upgrade and a fresh-profile backup restore on both engines. The original treasury balance and resumed event matched. The older local Chromium tests that hit this machine's block on file URLs passed with a localhost transport. No physical iPhone test.
- [Hosted WebKit over HTTP](https://github.com/Dsoto1/arena/actions/runs/50099206843) passed 8/11, including save safety and the Private-window IndexedDB test. `tv106d` measured 33 ms vs 31 ms. Its [isolated repeat](https://github.com/Dsoto1/arena/actions/runs/50107722247) passed at 12 ms vs 12 ms. Locally both versions hit the 30 s navigation limit. With extra navigation time in a disposable diagnostic both passed the original hover criteria.
- `tv101z` lost a WebKit page on the runner. Locally it reported extra repaints and slow zoom with pre-baking. `tv116b` timed out during simultaneous startup. The same parallel failure reproduced locally on the released v1.17 page. All five languages passed in a separate serial diagnostic on v1.17a. Both tests were already red on [main](https://github.com/Dsoto1/arena/actions/runs/49424646466). Keep the official gates intact. Isolate the WebKit page exit, cache state and multi-context startup load in A3 after approval.

### Owner beta

Use the explicit branch in CloudShell once checks and owner approval permit. A bare beta still points elsewhere.

```sh
bash flavius.sh beta wip/astra-v117a-integration
```

Verify the fetched branch and v1.17a badge. The beta has separate browser storage and no Online sign-in. In a disposable profile use [the save checklist](v117a/NOTES.md), including physical iPhone export, refresh, recovery and damaged-file refusal. Keep the owner's original backup. Await owner play and explicit release approval before touching main or release branches.

The [A2 handoff](https://github.com/Dsoto1/arena/blob/wip/astra-infrastructure/tools/plans/HANDOFF.md) covers the separate infrastructure branch. The beta candidate carries helper v21. v22 has been tested separately. Confirm the installed helper when rolling it out. The [Studio study](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/astra/STUDIO.md) is a proposal only.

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
