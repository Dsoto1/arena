# Known issues — what is still open (his E1a, 2026-10-17)

## 2026-12-24 · health review C2 (review only, nothing changed)
Full report with evidence: `origin/wip/astra-oversight:docs/audits/claude/c2-health/REPORT.md`. Finding ids in brackets.
- **Rollback, HIGH when used [S4]**: after `bash flavius.sh release <older>` the older page REFUSES TO SAVE in every browser that has run the newer one: 109-v761's newer-version guard (`flavius_newestver`, since v0.76) blocks `Store.put`, `saveWorld` and `matchSlotPut` and shows "this copy won't save until you reload"; reloading brings the same page. Confirmed 2026-12-24 with the v1.18 and v1.17 pages on one address (a browser that only ran v1.17 saved normally). Saved data stays intact and readable. The guard is right for stale tabs and stays. The way back from a bad page is the older game under a HIGHER number (a fall-back build), not the rollback command. **Since 2026-12-24 (his 1a):** the fall-back build is prepared on `wip/claude-fallback` (the v1.17 game as v1.18a, not published): one browser profile taken v1.18 → fall-back → a later v1.18 build keeps a match in progress (same log), careers, custom fighters, settings and whole-game backups, with the two negative controls behaving as described here; its full CI run 51631471228 is green (442 pass, 6 flaky, 0 fail). The rollback notes are corrected (docs/backend.md "Rollback", docs/recovery.md, CLAUDE.md §6) and helper v25 (`wip/claude-helper25`, not integrated) warns before a release numbered below the live game. Open until he approves publishing or integrating either. The same applies to going from the v1.17a candidate back to v1.17.
- **Release day, MEDIUM [I1]**: a v1.18 release holds the art three times and needs about 635 MB of CloudShell's 1 GB home (v1.17: about 435 MB). `flavius.sh free_space` stops only below 250 MB. **Measured 2026-12-24** with a real-content rehearsal (`tools/ci/release-rehearsal.sh` on `wip/claude-helper25`): the home peaks at **583 MB with helper v24** and **432 MB with helper v25** (his 2a: checks raised to the measured need, the art uploaded from the checkout); the fall-back build 379 / 295 MB. Helper v25 is built and tested on its branch, not integrated. Until it is, `bash flavius.sh clean` first and keep 650 MB free.
- **Release day, MEDIUM [I2]**: `server/deploy.sh` was rewritten on 2026-12-18 (A2) and has only run against mocks. The server step runs first, so a stop there uploads nothing of the game. No server source file changed since v1.17.
- **Release day, MEDIUM [O2]**: online play cannot be reached from the beta address (sign-in returns only to the live address), so the v1.18 page first meets the real server after release. The Online button on the beta is EXPECTED to fail at sign-in.
- **CI, MEDIUM [R2]**: the weekly WebKit job on `main` failed 7 weeks of 7 (2026-11-09 … 12-21) on the known runner-limit tests (tv101z, tv116b, tv110a, tv100an), and tzoom444 / tzoom447 / tcover448 are not on `tools/ci/webkit.txt` (run by hand on 2026-12-19 only). **Built 2026-12-24 (his 3a) on `wip/claude-tests`, not integrated:** `tools/ci/webkit.txt` = must pass (with the three zoom tests), `tools/ci/webkit-limits.txt` = the four runner-limit tests (reported, never red), one re-run of a must-pass failure, a time budget for the whole loop. Its proof run on that branch: see the queue row C7-tests.
- **CI, LOW [R1]**: `tools/regstate.json` + `tools/regmap.json.gz` date from the v1.17 full run (2026-12-12); the write-back of full run 50510885013 was skipped ("branch advanced"). Modules 435–448 have no coverage map; their tests always run (safe). Needs one full run on a head that stands still. **Built 2026-12-24 on `wip/claude-tests`, not integrated:** the write-back now survives commits that only touch files the push filter ignores (`tools/ci/absorb.js --docs-only`), so document commits during a run no longer lose its state.
- **Saves [S1] · CLOSED 2026-12-24 (his pick 7a)**: `infamis` (this month's Infamis board) is the one shared-store collection not in `SAVE_COLS`, on purpose.
- **Saves, LOW [S3]**: an older page opens a newer save without a question (54-v51 `verAsk`). It cannot damage it (the guard of [S4] refuses the write). Three careers played on v1.18 opened on the v1.17 page without a question or an error. The first release that changes a world's shape needs a notice.
- **Hygiene, LOW [I4]**: `tools/idscan.js` does not look for a bare account number or a CloudFront address (searched by hand: none on this branch or the oversight branch).
- **Not built**: the lobby invite link `#join=<room>` (his approval of 2026-11-06).
- **Tests, MEDIUM [R6] · not a game fault**: in this container's Chromium (158, Playwright 1.63) a page opened from a FILE whose scripts touch `localStorage` at the very start of a document is sometimes attached to a separate, empty store after a reload or a second navigation (7–45 % of tries on a blank page with a start-up script; 0 of 100 over http; 0 of 750 when the first touch waits 2 ms). Test start-up scripts (`addInitScript`, `T.boot`) do exactly that. It failed tv117asave locally (the restore had written and verified its data; the reloaded page saw an empty store). The game's own first storage use comes 36–270 ms into a load: the real standalone page lost nothing in 50 tries, the regular page nothing in 60. 34 test files reload a page after such a script; in the CI history they failed 4.8 % of executions against 1.7 % for the rest. Whether CI's Chromium (Playwright 1.56.1) does it is NOT known. Proposed: serve the page over http in tests (`PW_HTTP` in tools/tests/_browser.js already does it; nine tests already serve themselves). Until then: a save or settings test that fails once and passes alone is checked against this first. **Measured further 2026-12-24** with `tools/ci/lsprobe.js` (on `wip/claude-tests`; 8 cases): from a file the first script saw an empty store in 3–25 % of tries here (also with a real browser profile and in the full headed browser, and without any test script when the page's own first script reads at once); on CI's Chromium 141 (Playwright 1.56.1) 2 of 420 tries; over http 0 everywhere; 0 when nothing reads before 250 ms. The game's own first lines read storage (the boot cover and the language loader in 01-head), so a page opened from a file, which is what the standalone download is, is exposed in principle; the real game page in a real profile did NOT show it in 50 reloads (its first read comes later than a bare page's). Not shown for players; a hardening (a first run that is a reload of a file page reloads once more instead of writing defaults) is a game change for him to approve.
- **Phones, LOW · test tv88p fails in the lead's container, not on CI so far**: `p mgr_night: the window body does not scroll sideways (7)`. Cause found 2026-12-24: on the Manager's night tab the bout pill "Summa rudis ⚖ Flavius himself" does not wrap (`.boutstats .bstat b`, nowrap); the test blocks the web fonts, and with this container's fallback font (Inter; neither Gill Sans nor Segoe UI exists here) the name is 127 px in a 98 px box, which makes the tab 7 px too wide at 390 px. **Identical on the v1.17 page**, so not new in v1.18 and not caused by any work branch. With the game's own font loaded the tab does not scroll sideways (the name still runs 8 px into the pill's padding). A player would need a phone without the web font and with a wide system font to see a 7 px sideways scroll on that one tab. A fix (let that pill wrap or shrink) is a small game change: not made, the beta is frozen; candidate for v1.18a if he wants it.
- **Tests, LOW · tv109w, CAUSE LOCATED 2026-12-24** (was: "likely a test race, the stored button" — that reading was wrong): the Saturnalia, played by the first Begin, can leave rudis / buy-freedom asks (the dice); Begin then refuses with a toast and returns to room 10 (416 `wqBegin`) and the season stays 1. The test now answers the asks (repaired on `wip/claude-tests`, 20 of 20 first tries in CI run 51663731353; tv105c failed for the same reason through `endWeek`). Not a game fault: the refusal is the rule.
- **Online, LOW · a second room setting changed while the first is still being sent is dropped** (found 2026-12-24 while repairing test tonl80; in the game since v0.80, not a v1.18 change): the host's room settings (event, seats, teams, …) go through `onlDo` (112-online), which ignores a call made while a request is running (`if(ONL.busy)return`; the test's failure matched it: seats 6 arrived, teams stayed 2). The select shows the new value until the next redraw; the room keeps the old one. Needs two changes within one round trip (a quick host or a slow connection). A fix (keep the latest change and send it when the first returns) is a small change to the online client: needs his go; candidate for v1.18a.
- **Saves, LOW · a restore started in the first seconds after the page opens can be refused once** (found 2026-12-24 through test tv117asave over http; the save-safety module of the beta, 435-v117asave, working as designed): 3.5 s after the page loads the game fills the regular spectators up to 140, one saved row at a time (`seedEmpireCrowd`, 50-v48). A restore that runs across that is stopped by its own "data changed while I worked" guard: "Restore stopped. Your original saves are unchanged." Nothing is lost and the second try works. Seen in the test (the saved crowd grew from 33 to 39,000 characters between two checks), not reproduced by hand; only a browser whose crowd is not seeded yet (a first visit, or after clearing) is exposed. No fix proposed: a restore that waits for the seeding would be a game change for v1.18a if he wants it. The TEST is repaired on `wip/claude-tests` (it waits for the seeding).
- **Accessibility, LOW · the action bar's Focus placeholder has no spoken name for a moment after each rebuild** (found 2026-12-24 through test tv93a; in the game since v0.98): the disabled icon-only Focus button of the action bar is built with a tooltip only (`b98Btn`, 248-v98bar) and gets its name up to 150 ms later from the accessibility module (220-v93a11y names added buttons on a timer). At rest every button is named (measured: none unnamed in 5 s); around a turn change, when the bar is rebuilt, a screen reader can meet an unnamed disabled button for that moment. A one-attribute fix exists (name it when it is built, as the live Focus button already is): a game change, candidate for v1.18a, needs his go. The TEST is repaired on `wip/claude-tests` (one in-page poll; a button that never gets a name still fails).
- **Board, a lead for the performance work (C3), not a fault** (found 2026-12-24 while repairing test tv111c; Safari path, 420/423): the cached board pictures rest after 3 misses in the last 4 draws (`rg111Hist`, 60 or more board draws, doubling up to 16×), and the draw that BUILDS a screen picture at a still camera counts as a miss like any other. A player who stops the camera right after live play (one miss still in the history) can therefore send the entry to rest exactly when its picture was just built, and the board is drawn live for the next second or more: only slower, the pixels are right. Whether that is felt on a device is not measured. Passed to the specialist session; any change is a game change and needs his go.
- **Board, a lead for the performance work (C3) · the light pass costs more than its own figure says** (found 2026-12-24/25 while measuring the shade fix; in the game since v1.08, not a v1.18 change): 409's header quotes "≈0.4–0.8 ms a re-paint" for the day's light pass and feeds the frame meter from a timer around the canvas calls (`V108.st.dayMs`, `v108Cost('day',ms)`). A canvas only records calls; the painting happens later. Measured with the painting included (the layer read back before and after, `tools/ci/shadecost449x.js` on `wip/claude-shade`): 3 to 10 ms a bake on Chromium here, 4 to 12 ms on WebKit as Apple builds it (GitHub's Mac runner), 9 to 132 ms on the Linux WebKit runners (medians, by screen size and by machine). The pass runs when the light layer is baked (11 times to the menu, 13 by the start of a match, once or twice a zoom gesture on the Safari path), never per frame. Any module's own timer around canvas calls has the same blind spot: check the others before quoting them. Passed to the specialist session.
- **Tests, a lead · the Linux WebKit runner is not a measure of Safari's drawing** (measured 2026-12-25, `tools/ci/canvasunit.js` on `wip/claude-shade`, an empty page): at iPad and Mac Retina size a gradient over a whole canvas costs 3.0 to 3.6 ms on the Linux WebKit runner and 0.13 to 0.25 ms on GitHub's Mac runner (WebKit as Apple builds it, macOS 26, a virtual Apple M1), a block of the kind the shade fix paints 6.3 to 7.9 ms against about 1 ms: 6 to 24 times apart, by operation (less at phone size). In the game page the Linux runner's light pass also jumps between a few fixed costs (about 14, 45 or 82 ms at Mac Retina size), with and without the shade fix; the cause is not found and the Mac runner shows no such steps. So every "Linux WebKit" time on this page is that machine's; counts of draws, cache hits and pixels stay valid. An opt-in Mac job exists on `wip/claude-shade` (`webkit.yml`, input `mac=yes`; free on a public repository; not integrated: his decision). **And Apple's build dithers gradients**: the same gradient painted through two different shapes differs by one step of 255 a channel in about a third of the pixels, as often up as down, the same way every time (`tools/ci/shadepix449.js`, run 51696849356). Invisible; but a test that asserts "cached picture = live picture, byte for byte" can fail there for this reason alone. `tshade449` allows that one step on WebKit/macOS and stays exact elsewhere; the other exact-pixel tests have not been read on the Mac runner with this in mind.
- **Board, the first frame times on WebKit as Apple builds it** (GitHub's Mac runner, a virtual Apple M1; runs 51704189904 and 51708743557 on `wip/claude-shade`, 2026-12-25; `tools/ci/shadeprobe449.js` and test tzoom444): a zoom gesture (ten wheel steps in, twelve out) runs at a median of 17 to 22 ms a frame at phone and desktop size and 17 to 39 ms at Mac Retina size (96 gestures; most read 17 or 18 ms). Every gesture has two or three long frames, the longest mostly 100 to 300 ms (up to 515 ms), while the game's draw calls return within 34 ms: the calls only issue the drawing, so where the rest of a long frame goes (painting what was issued, putting the layers on screen, the virtual machine) is not established. **The first zoom gesture after a page opens is the slow one**: in 18 of 18 pages its 95th-percentile frame was the highest of four gestures (median 262 ms against 98 ms for the later ones; run 51708743557, 72 gestures), whatever was switched on. tcover448, tzoom444, tzoom447 and tv91r pass there and no page was lost in 8 test runs. The Linux WebKit runner reads about 400 ms a frame for the same gesture at Retina size (2026-12-19 section below): that figure is the Linux machine's. A lead for the v1.19 list: on Apple's build the thing to chase is the few long frames of a gesture, the first gesture above all, not its frame rate. His own devices decide (the specialist's device check).
- **Memory, a lead for the performance work (C3)** (measured 2026-12-24, `tools/ci/memwatch449.js` on `wip/claude-shade`): one page of the game reaches 3.6 to 3.8 GB in the Linux WebKit build (3.5 GB of it the page's own memory), with and without the shade fix, twelve tries. Pages are lost on that runner at this level (2 of 12 in that batch) while the machine still has 4 GB or more free and its out-of-memory killer takes nothing: the likely cause is the browser's own limit for one page, not proven. What Safari on a phone does with the same page is not known from this; the specialist's device check asks him for the Activity Monitor figure on his Mac.
- **Tools, LOW [R7]**: tools/mgrsim2.js gave three different careers for one seed (careful, seed 1) under three run conditions (two workers under load; one job with two workers; one worker, twice identical). Its header says "same seed, same run". The game is not affected; find the cause before the balance re-measure compares settings by seed.
- **Local runs 2026-12-24** (page of `42f06fd`, rebuilt byte-identical): three passes of 44 / 21 / 21 tests = 42 / 17 / 20 pass, fails 0 / 0 / 1 (tv117asave, [R6]), passed on re-run tv117asave + tv109w / tv109w + tv95c + tv96m + tv91a / none. Manager soak, 12 careers: 485 weeks, 1,435 bouts, 0 exceptions, 0 stalled weeks, two bankruptcies of the style that spends everything. Rules in Node: 26 matches on 13 events, all completed.

## 2026-12-19 · v1.18 Beta Arena Reforged (lead branch; DEPLOYED to the beta address by him on 2026-12-20 with helper v24, FROZEN while he tests)
- FIXED in the beta: scenery gaps while the zoom moves out of a close-up (448-cover; docs/audits/claude/cover448). The "Version name" line below is settled (v1.18).
- 2026-12-20 · his beta report (Mac Safari, page magnified): **a straight horizontal shade edge across the upper walls and floor** beside Flavius' banner (about 16 % down the board at home zoom). NOT new: pixel-identical in release/v1.17 and with 447/448 off (Chromium, Safari path, 1440×900@2). A shadow drawn with a screen-horizontal edge over iso walls — visual-direction item for Astra (queue A12-shade), not touched in the beta.
- 2026-12-20 · the beta address answers 301 for /play-beta/index.html only because the distribution drops ".html" (same address, own saves) — helper v24 follows it.
- **HIGH · needs his devices**: nothing ran on an iPhone, iPad or Mac Safari. Linux WebKit numbers are a direction, not a result.
- **MEDIUM · 447 on wide desktop Safari**: steps that look past the home picture are painted live; one resting draw at the start of a zoom-out gesture (80–180 ms on the CI runner) can be felt as a short stall.
- **MEDIUM · Retina-size Safari canvases**: on Linux WebKit a 1.25 MP canvas zooms out at ≈400 ms a frame with or without 447 (live pieces + decals layers); pinch and reversals gain. Whether a real Mac behaves like this is unknown.
- **Flaky in full run 50510885013** (all passed alone): tv105c tv111s tv91a tv109w tmgr54 (new on the list) tv96m. Linux WebKit: tzoom447 timed out once on the menu click, passed 2× after; two page deaths in a probe did not repeat.
- **LOW · soft inset on the Safari path**: 447's near picture is slightly softer than the home picture for the first zoom-out steps; continuous, no hole.
- **LOW · Enhanced fighter with a changed kit**: the changed hand item is the projected equipment picture (flat, the diagram's shield back), not the model's sculpted item; body, cloak and helmet stay Enhanced.
- **LOW · board canvases above 3 MP** (measured: only Chrome at 2560×1440 @2x, 3.17 MP; Safari-path Mac Retina 1.2–1.8 MP, iPad 0.5–1.4 MP are covered): 448 keeps no home copies there (memory), so a fast zoom-out can still show a gap.

## 2026-12-18 · after the A0–A9 integration (lead branch, not released)
- **No Apple hardware result exists** for 444/445/447 or the Enhanced fighters: every "WebKit" number is Linux WebKit on a shared runner (software raster). Needs an iPhone, iPad and Mac Safari pass on the beta.
- **447 zoom-out reuse is partial on wide desktop views**: a step whose camera looks past the home picture's edge is painted live as before; the home picture costs one resting draw at gesture start. Retina-size canvases on Linux WebKit spend most of a frame outside draw().
- **Enhanced identity after save/resume is untested**: practice (the only place Aulus and Cassius exist) never writes a resumable save; a non-practice fighter without a recognised kit draws Classic.
- **Tests changed on purpose**: tv99z (rests the camera before the tile-cache comparison), tv101e G20 (a settle with nothing to slice is fine when 444 is on).
- **Flaky here**: tv111c "camera holding: same pixels as live" still-cache hit count 0 when run beside another test (pixels equal; 3× pass alone) — **CAUSE LOCATED 2026-12-24**, in the test's preconditions (the cache's rest rule keeps a history of the last 4 draws, and a running CPU action changes the pieces between draws); repaired on `wip/claude-tests`, see docs/testing.md there. tv96m, tv102e flaky in run 50398533243 (no cause located).
- **Version name**: the lead branch carries the v1.17a badge of the save candidate; the consolidated beta needs its own name before he plays it.

One list of problems not yet fixed, accepted limitations, flaky tests and items waiting on Virgilante. Each line: date · where · status.
Keep it current every release: a fixed item moves to docs/history.md with the release; a new report lands here the day it is seen.
Planned FEATURES are not here (tools/plans/vX.YY/NOTES.md, tools/plans/backlog.md); his decisions are in docs/decisions.md.

## Game — open
- 2026-12-12 · FIXED (was the v1.17 release blocker below): 413-v109wq's money ledger finds the page lines of LED109_LN's text snippets and
  matches STACK-FRAME LINE NUMBERS against them; a minified module is one line, so every snippet in it shared a line and wages were booked
  as "senate". tools/minbuild.js now keeps the 10 modules that hold a snippet raw (TEXT_LISTS → "text matched by LED109_LN": 17-manager
  59-bye 87-v67 100-sica73 108-v76 149-v87fix 150-v87mgr 294-v100ludus 348-v104season 350-v104roster; page 8.74 → 8.84 MB), and tv117min
  compares the ledger's line table between the readable and the minified page. tv109w green on the minified build. Source searched for
  other code that reads stack traces / script text / function text: only 405/406's perf recorder (display), 00b-perf's sweeps (handled
  11-13) and 329's build hash (same text) — no other line-number dependency.
- 2026-11-19 · **(fixed 2026-12-12, see above) v1.17 release blocker — tv109w fails on the MINIFIED build only** (smart run 44548722472; reproduced here; also on 0dbbe8c5,
  before today's work): "wages out and purses in are booked" {senate [1183,0], patron [1100,0], wages [197,0] …} — the Manager winter-quarters
  ledger books 0. The SAME test on `sh build.sh --readable` (flavius-arena.src.html) passes (MISS []). So tools/minbuild.js breaks something
  in the ledger path (47's Ledger / 413-v109wq / the categories) — likely code matching function source text or names (like the 00b-perf
  quote case of 11-13). Next: find the module by minifying modules selectively (minbuild skip list or bisect by halves), fix, re-run tv109w.
  Same run: flaky tv102j, tv100ae (passed alone); everything else 445 pass.
- 2026-11-19 · WebKit full list on v1.17 + 434 (run 44548010390): PASS tv91r tv100p tv100an tv106d tv106f tv110a tv117idb (the Private-window
  cache fix works on WebKit) · FAIL tv108x (its WebKit checks 0/1/3/6 now PASS; then "page not ready" 90 s timeout reopening for the kill-switch
  step), tv101z ("Target page … closed" right after the start = a WebKit page death), tv116b ("not ready ja/zh", "no ready 1440"). All three look
  like WebKit dying / stalling under load, not wrong checks; lead: decoded-memory (see boardprobe MEMORY) — unproven.
- 2026-11-19 · BOARD PROBE (tools/ci/boardprobe.js) — Chromium (local) and WebKit (run 44554828946; screenshots = artifact webkit-shots on that
  run; the first try 44552256669 died on a runner apt flake: libwayland-server missing). Corpses NORMAL on both engines: every beast via 404's d3
  path, dead ≈ living size (bears/wolves/snakes 0.8–0.9 tile); only Tholo 1.5 t / Commodus 1.3 t flagged = their own lying die frames (404 size
  check 1.01). WebKit stayed on 1× sheets the whole probe (Q110 "start: webkit", x2ok false, never promoted); decoded ≈284 MB (Chromium ≈1.5–2 GB
  estimate, 2× on). The WebKit DPR 2 corpse lines are MISSING from the log (only its SHADOW lines printed) — check why. Shadows: ring-luma ratios
  similar on both engines (hero/zora/soldier darkest ~0.55–0.68) — no WebKit-only disc found.
  HIS NEW EVIDENCE (2026-11-19 screenshot, live v1.16a, probably Mac Safari DPR 2, zoomed): snake corpses drawn from the WRONG PART of the
  sheet (a coil with a stray head piece + a vertical strip; a base chopped with a staircase edge) and a corpse blown up ~2 tiles and soft.
  HYPOTHESIS (lead, unproven): a corpse cut/meta from one sheet drawn with the other — Safari starts 1× and PROMOTES to 2× mid-visit (417 4a,
  at the next event start); a corpse cell cached before the swap and drawn after it gives exactly these pictures; Chromium starts 2× and never
  swaps (why it never reproduced). The 10-21 lead ruled out only the bases-toggle swap. NEXT: probe step that forces the 1×→2× promotion
  (tv108x's promote()) with corpses on the board / killed around the swap, comparing each corpse's source rect against its sheet.
- 2026-11-19 · CAUSE FOUND for tv100an 10/12c on WebKit (probe tools/ci/idbprobe.js, run 44545211173): WebKit refuses to store a Blob in
  IndexedDB in an EPHEMERAL session ("UnknownError: Error preparing Blob/File data to be stored in object store"); objects and ArrayBuffers
  store fine, and a persistent profile stores Blobs fine. Playwright's b.newContext() is ephemeral = Safari Private Browsing. Same result over
  http (run 44543221342), so not file://. Real-world effect: in Safari PRIVATE windows 311's figure cache (an100DBPut stores Blobs) never
  saves, silently (tx.onerror → ok), so device-rendered figures are rebuilt every visit; normal Safari windows are fine. Over http also: 5a
  passes (BUS 'hit' draw), expected-close noise gone; new flake 2b walk row (walk 1 < 2, 1 of 2 runs). Waiting on his pick (test + game).
- 2026-11-19 · WebKit dispatch 44536060087 (branch, tests tv108x tv110a tv100an×3): tv108x PASS, tv110a PASS (the WebKit branches work).
  tv100an: NO crash in 3 runs (step 7 passed; 146 MB RSS before it) — the 11-16 crash did not repeat. It fails on: 10 + 12c the IndexedDB
  cache (got:false / cached:false, all 3 runs; devOK:true because WebKit's UA is not HeadlessChrome) — likely IndexedDB on a file:// page in
  Playwright WebKit, not proven for Safari on https; 5a the hit flash (fl:false, 2 of 3: the 170 ms flash vs slow WebKit frames = timing).
  The 'CLOSE' event lines are the test closing its own contexts (noise). Next: his pick on how to treat 10/12c/5a on WebKit.
- 2026-11-19 · WEBKIT 2026-11-16 run: tv108x / tv110a / tv100an failed again. Items (c) and (d) of the 2026-11-06 list below: TEST BRANCHED FOR WEBKIT
  (2026-11-19, tests only, game unchanged). tv108x: the 2× checks first feed Auto its on-time frames AND set Q110.sheets=false (417 q110Sheets swaps
  loaded sheets only when the choice changes between two event starts; before the first event it is null, so the 1× sheets loaded at boot stayed —
  that was the "k 0 / only 1× files" of 2026-11-13; it is by design, a second match on Safari gets the swap); check 1b on WebKit asserts "1× first,
  2× after the swap". tv110a: on WebKit Q110.run is true (its UA is not HeadlessChrome), so real draws fed slow software-raster frames into the
  harness's fake-time feeds (4b {"to":2,"why":"slow frames (100% late)"}); 4/11 now switch the live sampler off there and ASSERT 4b–4d on both
  engines (the 2026-11-13 NOTE-only branch is gone). The 16 Nov failure list matched the pre-split expectations (dpr 2 / x2 at once), i.e. probably an
  older checkout of the tests: re-check on the next webkit.yml dispatch from this branch. Simulated on Chromium with the WebKit branches forced
  (flavius_v107safariforce=1): both pass. OPEN: tv100an step 7 perf dies on WebKit (~75 s in, "Target page, context or browser has been closed";
  2026-11-13 "Page crashed" on a reload) = a web-process crash, not an assertion. The test now logs `EVENT … page CRASH/CLOSE at N s in step "…"`,
  `EVENT browser DISCONNECTED`, `MEM before step 7 (…)` (performance.memory where it exists, browser RSS via ps) and ends with `FAIL page crashed during
  step "7 perf…" (… event at N s; … RSS)` + MISS/ERRS, exit 1. Read those lines in the next WebKit job log: a crash right after the MEM figure that
  keeps growing = memory; a crash at the same second in every run = a draw loop; next try flavius_x2off=1 and running the step alone.
- 2026-11-13 · WEBKIT 9-TEST RUN 43440000712 (after the item-4 expectation split): PASS tv91r tv100p tv106d (the v1.16a tap fix) tv106f
  tv110a (split OK; read its NOTE lines for 4b–4d in the job log when next touched). FAIL 4: (1) tv100an "page.goto: Page crashed" on a
  later reload inside the test (247 s in) and (2) tv101z "page closed" at its first evaluate — tv101z PASSED on 2026-11-06, so these are
  WebKit web-process CRASHES, not assertions: suspect memory on the runner (the same family as the open Safari 2× sheet memory item
  below) → next step: log `ps`/RSS around the crash, run each alone, and try once with flavius_x2off=1; a crash that follows the sheets =
  real Safari memory signal. (3) tv108x: check 0 passes (Auto promotes: x2ok true, want true, state x2:2) but check 1/2 still see k 0
  and only 1× files fetched → either the promotion does not reload sheets already requested (then real Safari never gets 2× for figures
  loaded before the 30 s mark — CANDIDATE GAME GAP in 417/410) or the test must start the event after promoting; read 410 `x108Want`
  users before touching the test. (4) tv116b "not ready ja/es/zh/fr" (en fine): the stalled-http-server cases never reach ready on
  WebKit → test harness (the stall server + WebKit's loader), not the cover. All four: test/infra follow-up, no blind game change.
- 2026-11-13 · v1.16a (396): on WebKit the click after a TOUCH tap carries pointerType 'mouse' (Chromium 'touch'; probe tools/ci/wkprobe.js,
  run 43424100538), so on Safari / iPad the first tap STRUCK instead of selecting. Fixed: the pointerdown before the click decides. tv106d
  green on WebKit (run 43425609837). Still to confirm by him on a real iPad after the release (Linux WebKit ≠ iOS Safari in every detail).
- 2026-11-06 · FIRST WEBKIT CI RUN (webkit.yml dispatch 42228304630, Linux WebKit = Playwright 1.56.1, ubuntu-24.04): pass tv91r tv100p
  tv101z tv106f · fail 4, sorted: (a) tv100an TIMEOUT at 200 s (217 s on Chromium) → bound raised to 400 s, re-check pending (next webkit.yml dispatch); (b) FIXED in v1.16a — (b) tv106d
  5a/5b/5c "first tap selects A": on WebKit AIM106.figs and tmap stay EMPTY (figs 0, tmap 0, lastPT touch) so a touch tap never selects —
  CANDIDATE REAL iPad/Safari bug (the aim overlay never builds there); reproduce on his iPad / Mac Safari with a touch screen before fixing;
  (c) tv108x 1/2/6 expect the 2× sheets at once on a DPR-2 desktop, but on WebKit 417 (v1.10 4a) starts on 1× and promotes after 30 s of
  on-time frames by design → TEST EXPECTATION: test branched for WebKit (2026-11-19; first split 2026-11-13; tv108x feeds Auto the on-time frames first) — WebKit proof = the next webkit.yml dispatch; (d) tv110a 1b/2a/2c/3/4b-4d/6/7 expect Chromium ratios
  (dpr 2 / 1.5) where WebKit is capped at 1.5× / 1× by design (406 W1, 417) and the hysteresis timings differ → TEST EXPECTATION: test branched for WebKit (2026-11-19; first split 2026-11-13; 4b-4d used to only NOTE the
  observed values on WebKit) — WebKit proof = the next webkit.yml dispatch (5a/5b already pass as the WebKit path). None of (c)/(d) is a game bug; (b) is the one to chase.
- 2026-11-01 · tv100bb flaky on the v1.15 full run 41252211297 attempt 1: 9 zoom_p95 (gate) ON 10 ms vs OFF 8.6 ms (allowed 9.6) on a
  GitHub runner; passes locally (9.2/9.9, 9.1/8.5), passed on run 41248555142 and on the one re-run; v1.15 does not touch the bubbles. Watch: if it repeats, it is real.
- 2026-10-23 · v1.13 [full] run 39972104480 attempt 1: tv100p (4b "Fast, your own push still animates": 4 frames in 485 ms) and tv104h
  (B24: season 2 not reached in time) failed on a slow ubuntu-26.04 runner (25 ms frames); both pass locally and passed on the one re-run
  (attempt 2 green). v1.13 touched neither area. Watch — if either fails again it is real. Also on ubuntu-26.04: `playwright install
  --with-deps` fails all 3 tries (cached Chromium still runs).
- 2026-10-22 · v1.09a CI round: three timing tests failed in turn on GitHub and were fixed IN THE TESTS (game unchanged, v1.08c measures
  the same): tv91c (whole-ring pixel count + re-deal small crowds), tv96f (1–2 heavy software-raster draw steps allowed, hard cap 250 ms),
  tv100an (draw while the blows land; the 170 ms flash ran out). Green run 39721994919: 424 pass, flaky tv100ae — watch.
- 2026-10-21 · flaky on the v1.09 [full] run 39680497469 (passed on the alone re-run): tv96f, tv100p — watch; fix if they repeat.
- 2026-10-23 · v1.11c (422-v111set): his live v1.11b Safari report "retoggle all my settings each time … loads differently (shadows, etc)".
  Not reproduced in Chromium on either path: every setting survives a reload and the applied state matches the panel (tv111set). Fixed what
  could cause it: a refused settings write (full quota) now has a cookie copy + a toast; another tab no longer overwrites the choice; the
  panel names Auto's lighting; on WebKit one Lighting-toggle re-bake runs after each match's load (BLIND — confirm on his Safari; if the
  toast appears, his storage is full). Watch tv111s (flaky once under -j 2 load on this branch, passed alone ×3).
- 2026-10-22 · v1.10 (417 5a): FIXED BLIND, confirm on his Safari — 399's l106Build now draws every static shadow layer into a FRESH canvas
  (what the Lighting off/on toggle did); kill switch flavius_l106freshoff=1. If shadows still go missing after load: the next lead is the
  W3 bitmap copies of 399's contact sprite (406, createImageBitmap of a canvas on WebKit).
- 2026-10-22 · v1.10 (417): Safari now starts on 1× sheets (Auto, 4a) and gets 2× only after 30 s of on-time frames at High — the 711 MB
  item below applies only from then on; Q110.x2ok / X108.why in his recording show which.
- 2026-10-21 · OPEN (his v1.08c beta, Safari 26.6, 1.5× fixed, Lighting Light, bases off): figures showed NO shadows after load until he
  switched Lighting off/on. Not new in v1.08c (399/401/409 byte-identical to v1.08b); not reproduced in Chromium with the WebKit path forced
  (8 combos). Lead: the shadow layer canvas reused in place (399 l106Build) drawn empty by WebKit; the toggle forces a fresh one (409 v108Sig).
  Next time: in the console run `L106.layer=null; draw()` — if shadows return, l106Build gets a fresh canvas each build (kill switch).
- 2026-10-21 · v1.08c [full] run 39636433284: shard 6 hung 45 min (job cancelled, no log reachable); the same 53 tests ran clean here.
  Fixed what we could: CI shards now run with REGSLOTS=0 (the slot limit is for shared boxes) and smartreg is bounded at 30 min, printing
  partial results + live processes if it hangs again. Re-run 39646409572: 423/423 pass, 0 flaky.
- 2026-10-21 · corpse leads checked for v1.08c (builder C + lead): the DPR-drop hypothesis is ruled out in Chromium (every cache keys on the
  device scale; tools/bench/dprdrop.js). 410's 1×/2× beast meta mix-up needs the bases setting toggled mid-visit, and the bug was already
  in v1.08 beta 4, BEFORE 410 existed → not the cause. Still unreproduced; his beta console data (CV107.stats, CV107.lastSz, "404:") decides.
- 2026-10-21 · open: Safari has no navigator.deviceMemory, so 410 loads the 2× sheets there (≈711 MB decoded for 16 sheets against 178 MB
  at 1×). Watch for Safari memory trouble on the beta (X108.why, X108.st); `flavius_x2off=1` turns it off.
- 2026-10-21 · CONFIRMED on live v1.08b (his screenshot, Mac Safari 26.6, DPR 2, zoomed, night): bear corpses 2–3 tiles big and blurry; the 404 size guard does not catch it. Suspect the WebKit path (406 W3 bitmap copies / 346 scaled cells / 410 2× beast meta) — fix in progress for v1.08c. Same screenshot: live figures soft when zoomed because Safari's board runs at 1× (406 W1); his 4 recordings (tools/plans/v107/perf/safari-v108b-*): 1.5× zoomed 30.5 fps p95 95 ms vs 1× zoomed 42.9 fps → keep the auto rule; retry 1.5× after v1.08c removes the bs101Off read-back (~28 ms each on Safari).
- 2026-10-20 · v1.08 beta (his screenshot, Safari, night, Lighting Full): round dark DISC shadows under some figures (spearman, small figure, horned helm); not reproduced in Chromium; 409 hardened (torch casts only from 399 shadow cells, paired by identity, others skipped → V108.st.figSkip). Untested path: custom-gear device-rendered shadows. Ask him: discs gone on Lighting Light? custom characters?
- 2026-10-20 · beta 4: "a bear corpse 2–3 tiles big" (his screenshot, Safari 26 / Mac / DPR 2) is NOT reproduced in Chromium — every
  system beast's corpse draws at the living scale (tv107g 5). 404 now checks the cut and the drawn size and falls back to the lying still
  (console warning "404: the … corpse drew at …×"); confirm on his Safari in the next beta.
  STILL OPEN on live v1.08b (his Safari 26.6, DPR 2, zoomed, night; bears). Not reproduced in Chromium even with flavius_v107safariforce=1 (+ dpr 1, +
  x2force; WebKit is not installed here, so the real Safari path is untested). v1.08c hardening (unconfirmed): 404's guard no longer passes a
  corpse it measured nothing for, and holds the body to an absolute size (CV107.maxTiles 2.6 / 3.2 tiles) besides the expected-scale test; flagged
  → the lying still. Needs his Safari's console ("404: …" warnings) or a screenshot with the page's CV107.stats / lastSz.
- 2026-10-18 · tools/art/anim100b/make.js l106 run today bakes DIFFERENT beast shadow sheets than the committed v1.06a ones (moechus/valencia:
  cell 56×18, anchor y 47 vs 58×28, y 11 — the shadow sits above its anchor); the lit sheets come out byte-identical. Check l106.js's shadow
  crop before any beast re-bake (398 kept the committed shadow sheets).
  CLASSIFIED + FIXED IN THE TOOL (v1.08c, tools/art/bakecheck.js): not crop(), not nondeterminism (two runs are identical, the lit sheets and
  the class sheets re-render pixel-identical). l106.js `shadowCell` called `R2.setSize` only when the canvas WIDTH differed; a new renderer's
  canvas is 300×150, so a cell with S = 300 (moechus, valencia) never got sized and rendered into 300×150. Now width AND height are tested;
  `l106 moechus --check` alone matches the committed sheets. No asset changed; the fix reaches the game at the next beast re-bake.
- 2026-10-17 · 3D minis, beasts and crowd look soft/blurry · figures + beasts: 2× sheets on big screens since v1.08b; Safari board still 1× when slow (1.5× trial waiting on his recordings); crowd + City walkers + Studio/online tokens stay 1×.

## Game — accepted limitations
- 2026-10-19 · City Square (402): beasts to the pens are only lion / bear / wolf / viper (the kinds with a 3D figure); a Studio character in
  the square shows its own 3D token WITH its base (222 sheet). (The standalone's flat townsfolk: fixed — his a, crowd100_* now inlined.)
- 2026-10-17 · Recruiting (B72, 378): after an action the options panel stays put; its bottom edge can end a few px below the view when a
  result line grows it. Keeping the foot visible costs a second scroll (the jitter he reported).
- 2026-10-17 · Rivalry Week (383): a house with fewer than 2 fighters who can actually be entered loses 8 fame and the editor seats free
  agents (the printed forfeit rule); before beta 3 the injury sweep swapped in a free agent without the fame loss.
- 2026-10-17 · balance numbers in tools/plans/balance100/REPORT.md predate v1.02–v1.05 (wages, recruiting costs, kit repair, loans, travel) ·
  re-measured with docs/economy.md after v1.05 ships (his E2a).

## Tests + tooling
- 2026-12-12 · CI HANG FIX PROVEN as far as GitHub allows: regression 49026154609 attempt 2 (the one re-run of shard 2) GREEN — pass 94 ·
  flaky 4 (tv95p tv101z tv115z tv87w) · tv96m passed; the run's conclusion is SUCCESS, so report.js counted only the newest attempt of
  shard 2 (the stale-attempt quirk is gone). Not exercised on GitHub: a real hang (no test hung) — the force-kill / partial reg.txt path
  is proven locally only. tv96m check 8 failed twice on attempt 1 and passes elsewhere → WATCH (timing on a slow runner; real if it repeats).
- 2026-12-12 · PROVING RUNS for the shard-hang fix (commit de975770). Regression 49026154609 (smart, 98 tests): every shard finished in
  ≈ 9 min WITH a reg.txt, no HUNG line; pass 94 · flaky 3 (tv101z tv115z tv87w) · FAIL tv96m check 8 "one fighter on a card clears it at
  once" (failed twice in CI incl. its alone re-run; 3/3 pass locally on the same page; no src change since v1.17's full run where it
  passed) → the one confirming re-run of shard 2 requested 21:40 UTC; if it fails again it is real (a timing check in tv96m 8).
  The new runner code caused no failure. WebKit 49026154607 (10 tests, one at a time, no hang): PASS tv100p tv106d tv106f tv108x tv110a
  tv117idb; FAIL tv91r (see job log), tv100an (WebKit page CRASH in step 2 at 54.6 s, 141 MB RSS — the open crash item), tv101z 1e (draw
  cost check, perf on the runner), tv116b (the stalled-server cases never reach ready on WebKit — test harness). Same open WebKit items
  as 2026-11-19; none new from the fix.
- 2026-12-12 · v1.17 [full] run 48971445570: attempt 1 = server + 7 shards green, shard 7 HUNG (cancelled at 40 min; log readable this
  time: the 30-min `timeout -s TERM` fired, smartreg did not exit, two tests + headless_shell alive → no reg.txt). The one confirming
  re-run of shard 7: green in 19 min. Final report: pass 445 · fail 0 · flaky 3 (tv115z tv90w tv91a, passed alone) = all 448 tests; the
  run still ends "failure" ONLY because tools/ci/report.js counts attempt 1's artifact "reg-7-1 no reg.txt" — a report quirk after a
  re-run, not a test. Third hang of this shape → the force-kill fix is queued right after v1.17 (HANDOFF); make report.js ignore an
  attempt's artifact when a later attempt of the same shard has one.
  FOLLOW-UPS DONE 2026-12-12 (tooling only, test-checked locally, real proof = the next CI run): smartreg kills each test's process group at its
  bound (HUNG line), handles TERM itself (partial reg.txt, exit 124), the step uses `timeout -k 60`, report.js/absorb.js take only the newest
  attempt per shard. See docs/testing.md "When a shard hangs".
- 2026-11-06 · v1.16 [full] run 42228473552: shard 1 hung (tests step never ended, smartreg's 1800 s bound did not fire, job cancelled at
  40 min, log unreachable) while the other 7 shards were green (388 pass, flaky tv104a tv100an). Same shape as the v1.08c shard-6 hang
  below. One confirming re-run started 14:37 UTC. If a shard hangs again: the bound inside the step is `timeout -s TERM 1800` — a child
  that ignores TERM (flock / a browser) keeps the step alive; consider `timeout -k 60 -s TERM 1800` so KILL follows.
- 2026-11-06 · CI RUNNERS: `ubuntu-latest` became ubuntu-26.04 and Playwright 1.56.1 refuses to install ANY browser there ("Playwright does
  not support chromium/webkit on ubuntu26.04-x64"); every run since 2026-10-23 lived off the actions cache `pw-1.56.1-chromium`, and when that
  expired (2026-11-06, runs 42219587445 / 42220079428) all 96 tests failed with "Executable doesn't exist". Fix 3b808f9: regression.yml,
  webkit.yml and webkit-bench.yml pinned to `ubuntu-24.04`. REPLACES the 2026-10-23 line below ("the cached Chromium still runs"). Revisit
  when Playwright is upgraded past 1.56 (then 26.04 may be supported and the pin can go).
- 2026-10-28 · flaky once in the v1.14 full run (passed alone): tv88m, tv96c, tv105c, tv104h · watch; real if it repeats.
- 2026-10-21 · v1.08c builder A: the flaky set (tv106d tv100z tv104d tv104e tv105o tv95c tv85f tv85r tv76 tv96g tv101c tv98d tv91n tv59
  tv93a) rewritten with tools/tests/_wait.js (seeded worlds + semantic waits); local proof (smartreg -j 2, first try only): 12 of 15 at 20/20,
  tv93a 19/20 → fixed → 20/20 + 8/8, tv95c 17/20 (+18/20) → fixed → 8/8 so far, tv100z 19/20 (the one miss = smartreg's 400 s kill under
  load) + 20/20 · the GitHub `tests`+`repeat 20` dispatch is the release proof (8a); the old per-test entries are folded in here (history: list them at release).
- 2026-10-21 · FIXED (was: found by tv104e) B1's six Keeping-him plates wrapped to 3 rows at 1440 px when a long name widened the roster list
  column (fold 541–567 px < the 560 px container query). 352's query now starts at 500 px; tv104e checks a long first-fighter name. Phones unchanged.
- 2026-10-21 · tv104d's GO helper still sleeps 500 ms after MGR_REDRAW (kept: a blanket MGR_REDRAW→mgrDrawn swap broke tv104e / tv105o
  layout reads — deferred scroll + layout passes after the redraw) · replace per call with a state wait when one is touched.
- 2026-10-21 · a CI FULL run commits tools/regstate.json + tools/regmap.json.gz back to the branch (absorb job, [skip ci]) → `git pull
  --rebase` before the next push from a session.
- 2026-10-18 · tv101z (pre-baked board vs old paint) now runs with Lighting Off: with Full the shadow layer adds ~9.5k px of ≤24-level anti-alias differences between the two paths (none >24) · not a visual bug; revisit if the pre-bake ever draws shadows itself.
- Playwright "Execution context was destroyed" with no navigation = Chromium collected the awaited promise during a heavy sync step
  (tv102e, fixed by deferring t93Open). Other tests that await a long sync WebGL step inside page.evaluate can hit the same · fix the same
  way when one shows up.
- 2026-10-19 · tv95p now budgets MAIN-THREAD image decodes (≤25/s) + a 90/s all-thread guard: 401 moved most decodes to worker threads, which the old all-thread count still charged.
- 2026-10-19 · tv105x and tv100l had checks that passed by chance (a fighter's name in an unrelated task; a digit somewhere in the banner) · narrowed.
- tonl100a timed out at 100 s once when run by hand (passes in CI).
- (fixed in v1.08c) tools/i18n/prep.sh wrapped code (Error text, shader, console concat, CSS/font/HTML fragments, SFX credits, home names,
  recorder keys): wrap.js now skips them and test ti18nwrap guards it. A NEW false-wrap shape → add a rule or an `i18n:skip-begin` /
  `i18n:skip-end` comment pair (or a DATA_TABLES / DEV_LITERALS entry in wrap.js for a file you must not edit) plus a case in ti18nwrap.
- CI runners moved to ubuntu-26.04 (2026-10-23): `playwright install --with-deps` (1.56.1) cannot install its system deps there ("Cannot install dependencies for ubuntu26.04-x64"), so tests run with the runner's own fonts (wider text than here). Layout tests near a wrap edge can fail only on CI (tv105z, fixed in 388). Pinning `runs-on: ubuntu-24.04` or a newer Playwright would restore the old fonts.
- A commit that only touches tools/deploy (e.g. release.sh's advert shot) starts no regression run · dispatch the full run by hand.

- 2026-10-23 · Ranked check (v1.12, docs/backend.md "v1.12 Ranked check"): the opening is FIELD-checked against the room, not rebuilt (a forger can
  still change what those fields leave out, e.g. the market or the chest — full rebuild = backlog); the 60 s fallback needs a request (a re-sent
  report, hello, match.get or any lobby list) to fire; a replay that differs from EVERY report (≥ 2 humans agreeing) is still the result and
  strikes them all (his R1a) — a rules bug in the bundle would look like that, so read `AUDIT judge_bad` with 2+ minority accounts first.
- 2026-10-23 · AWS account Lambda limit: a new account runs 10 at once, so the verifier's reserved 3 is skipped (deploy.sh prints a note) until
  AWS grants the raise flavius.sh asks for (`bash flavius.sh quota` shows where it stands).

## Waiting on him
- 2026-12-24: his device pass on the v1.18 beta (iPhone, iPad, Mac Safari), including the older Safari items fixed blind (shadows after load, settings re-toggle, first tap on iPad, corpse from the wrong part of its sheet, private-window figure cache). His decisions on A12-cast, A12-shade and the approvals listed in the C2 report.
- CLOSED 2026-10-20 · Safari board sharpness (406 W1): built = cap 1.5× → 1× when slow; ANSWERED 2026-10-20 (4b): try 1.5× after the v1.08b sharper sheets, measure on his Mac. Figures fuzzy (his note 2026-10-20) → v1.08b. Safari CONFIRMED on his Mac 2026-10-20 (v1.07, Slow): 52.6 / 55 fps, p50 17 ms (was 4.5 fps); the auto-drop went to 1× (tools/plans/v107/perf/safari-v107-*).
