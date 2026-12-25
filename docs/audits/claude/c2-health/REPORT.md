# C2-health · project health review

Claude (lead), 24 December 2026. For the owner, Astra and the specialist session. Queue row: **C2-health**.

**Review only.** No game file, asset, built page, deploy tool, AWS resource, rule or save was changed. Every fix below is a proposal that names
what it replaces and whose approval it needs. Timing and memory measurements are left to C3-perf and C4-cast on purpose.

Reviewed: integration branch `claude/flavius-game-improvements-yg8qx0` at `4cc1c43f`. Its game page was last built at `42f06fd4`, which is the
v1.18 beta the owner is testing.

---

## 1. Summary

1. **The beta build is sound.** Rebuilding from source here gives the committed page byte for byte (section 4). The page that was deployed is the
   page the tests ran on.
2. **I found nothing in the beta build that blocks its release**, once the owner's own device pass is done. No data-loss path in normal
   play, no rule or dice change, no change to online play. One thing around the release does need a decision first: point 4.
3. **The largest unknown is unchanged: no result from Apple hardware exists.** Everything about Safari is a Linux WebKit estimate. Only the owner
   can close that (finding B1).
4. **The rollback command is not a clean way back, and three more release-day risks are new in v1.18.**
   - After a rollback the older page refuses to save in every browser that has run the newer one. This is a guard from v0.76 doing its job,
     and I confirmed it here: a browser that had opened v1.18 once stored nothing on the v1.17 page (S4). The way back from a bad page is a
     higher-numbered build of the older code, and it should be ready before release day.
   - A release now needs about 635 MB in CloudShell while the helper checks for 250 (I1).
   - The server deploy script was rewritten and has only run against mocks (I2).
   - Online play on the new page is first exercised after release (O2).
   None is a defect in the beta. Each has a cheap rehearsal.
5. **The safety net has three holes that are easy to close.** The weekly WebKit job has been red every week on the same known tests, so it
   cannot signal a new Safari regression (R2). The change-aware test selection is running on data from 12 December (R1). And the test browser
   sometimes shows a reloaded page an empty store, which made the save-safety test fail here although the game did everything right (R6).
6. **Astra's Soldier study is compatible in principle and not integrable as built.** It is draw-only, writes no save and touches no rule. Five
   structural gaps stand between the study and the game (section 3.10). None of them is art quality.

### Findings at a glance

Severity: **HIGH** = can hurt a release or a player · **MEDIUM** = should be handled before the release it touches · **LOW** = worth doing, no deadline · **INFO** = checked, sound.

| ID | Area | Severity | Finding | Owner | Next step | Needs approval |
|---|---|---|---|---|---|---|
| B1 | Beta | HIGH | No iPhone, iPad or Mac Safari result for the zoom work or Enhanced fighters | Owner | His device pass on the frozen beta. C3 supplies a check he can run without a new build | No |
| B2 | Beta | MEDIUM | Zoom-out on Retina-size Safari canvases measured ≈400 ms a frame on Linux WebKit | Specialist (C3) | Cause with a profile | No |
| B3 | Beta | MEDIUM | Short stall at the start of a zoom-out on wide desktop Safari (80–180 ms on a CI runner) | Specialist (C3) | Cause with a profile | No |
| B4–B6 | Beta | LOW | Canvases above 3 MP keep no home copies. Soft inset on the first zoom-out steps. A changed hand item draws as the flat equipment picture | Specialist (C3), Astra | Sections 3.1 and 3.10 | No |
| B7 | Beta | LOW | Straight shade edge beside Flavius' banner. Older than the beta | Astra, then lead | Build on an isolated branch after v1.18 | **Yes** (A12-shade) |
| B8 | Beta | LOW | Five older Safari reports were fixed blind or never reproduced and still wait for his confirmation | Owner | One checklist with the device pass | No |
| R1 | Tests | LOW | Regression state and coverage maps date from 12 December. Fourteen newer modules have no map | Lead | One full run whose state is written back | **Yes** (a CI run during the freeze) |
| R2 | Tests | MEDIUM | The weekly WebKit job has failed every week since 9 November on the same tests, and the beta's zoom tests are not on its list | Lead | Split the list into "must pass" and "known runner limits". Add the zoom tests | **Yes** (changes what CI asserts) |
| R3 | Tests | LOW | 1.9 % of recorded test executions failed. Ninety tests carry a recent fail-then-pass mark | Lead | Repair the ten worst, tests only | No |
| R7 | Tests | LOW | The Manager soak tool gave three different careers for one seed under three run conditions | Lead | Find what the outcome depends on before the balance re-measure | No (tooling) |
| R4 | Tests | INFO | 86 % of the page's functions are executed by at least one test. Weakest: lessons, languages, annals | Lead | Add tests where a release touches them | No |
| R6 | Tests | MEDIUM | The test browser sometimes shows a page opened from a file an empty store after a reload. It made the save-safety test fail here. Not a game fault, and no player exposure found | Lead | Serve the page over http in tests, a switch that already exists | **Yes** (changes how every test runs) |
| S1 | Saves | LOW | This month's Infamis board is the one saved collection that backups leave out | Owner | Confirm it is deliberate, or add it | **Yes** (save change) |
| S2 | Saves | INFO | v1.18 adds no collection, no world field and no migration. Three careers played on v1.18 opened on the v1.17 page without a question or an error | n/a | None | No |
| S4 | Saves | HIGH at rollback | After a rollback the older page refuses to save in every browser that has run the newer one (the v0.76 newer-version guard). Tested | Lead | Keep the guard. Have a fall-back build under a higher number ready before release day, and correct the rollback documents | **Yes** |
| S3 | Saves | LOW | An older page opens a newer save without a question. It cannot damage it (S4 refuses the write) but may misread it once a release changes a world's shape | Lead | Add a notice with the first release that changes shape | Later |
| M1 | Manager | INFO | Soak of 12 careers, 485 weeks, 1,435 bouts: no exception, no week that would not end | n/a | None | No |
| O1 | Online | INFO | Shared rules, protocol and dice are unchanged since v1.17 | n/a | None | No |
| O2 | Online | MEDIUM | Online cannot be reached from the beta address, so the new page first meets the real server after release | Owner, lead | Ten-minute two-window check after release, with the fall-back build of S4 at hand | No |
| I1 | Release | MEDIUM | A v1.18 release needs about 635 MB in CloudShell. The helper stops only below 250 MB | Lead | Raise the check and stop copying the art | **Yes** (helper change) |
| I2 | Release | MEDIUM | The rewritten server deploy script meets the real stack for the first time at release | Lead, Astra | Dry run first. Read section 3.6 for what a stop would and would not affect | No |
| I3 | Release | LOW | Art is uploaded without cache lifetimes | Lead | Long lifetimes for versioned art | **Yes** (infrastructure) |
| I4 | Release | LOW | The identifier scan does not catch a bare account number or a CloudFront address | Lead | Two more rules | No (tooling) |
| T1 | Code | MEDIUM | The zoom path is six modules stacked on one function chain | Lead after C3 | Fold into one module with the v1.19 work | **Yes** (own release) |
| T2–T4 | Code | LOW | No list of the 174 kill switches. Planning files that are fully built. Eight dead branches | Lead | Sections 3.7 and 3.8 | **Yes** for branch deletion |
| D1–D5 | Future | MEDIUM | What v1.19 and v1.20 wait for | Lead | Section 3.9 | n/a |
| F1–F5 | Soldier | MEDIUM | Format, memory accounting, generated heads, reusable equipment, rebuildable pipeline | Specialist (C4), Astra | Section 3.10 | Before any phase 2 |

---

## 2. How this was done

- Read the code, the coordination documents on both branches, Astra's two Soldier branches, and the release helper and server scripts.
- Rebuilt the page and compared it with the committed one.
- Ran a targeted set of tests three times on the beta page, a Manager soak of twelve careers, and the rules simulator on all 13 events
  (section 4). Ran the one failure down to its cause with instrumented copies of the test and blank probe pages, all outside the repository.
- Read GitHub Actions history through the API: regression, WebKit, deploy checks.
- A read-only sweep of the backlog and planning files by a sub-agent. I re-checked each claim I repeat here.

Limits. No Apple device, no AWS access, no change to anything that is deployed. Timings that appear here are quoted from earlier documents and
carry their source. New measurements are C3's.

---

## 3. Areas

### 3.1 Outstanding v1.18 beta issues

The beta is `42f06fd4`. The list below is everything known to be open in it. Nothing was added to it by this review.

| ID | Severity | Issue | Evidence | Owner |
|---|---|---|---|---|
| B1 | HIGH | No Apple hardware result for modules 444, 445, 447, 448 or the Enhanced fighters. Linux WebKit on a shared runner is a direction, not a result | `docs/known-issues.md` top section | Owner |
| B2 | MEDIUM | Retina-size Safari canvas: zoom-out ≈400 ms a frame on Linux WebKit at 1.25 MP, with or without 447. Whether a real Mac does this is unknown | same, audit `cover448` | Specialist (C3) |
| B3 | MEDIUM | Wide desktop Safari: one resting draw at the start of a zoom-out gesture, 80–180 ms on the runner, can be felt as a stall | same | Specialist (C3) |
| B4 | LOW | Board canvases above 3 MP (measured only on Chrome at 2560×1440 @2x) keep no home copies, so a fast zoom-out can still show a gap there | same | Specialist (C3) |
| B5 | LOW | On the Safari path the near picture is slightly softer for the first zoom-out steps. Continuous, no hole | same | Specialist (C3), Astra for the look |
| B6 | LOW | An Enhanced fighter whose kit changed shows the changed hand item as the projected equipment picture, not the sculpted item | 446-handgear | Astra, C4 (section 3.10, F4) |
| B7 | LOW | A straight horizontal shade edge across the upper walls beside Flavius' banner. Pixel-identical in v1.17, so not caused by the beta. Astra gave direction on 20 December. Building it was never approved | queue row A12-shade | Astra direction, lead builds after approval |
| B8 | LOW | Older Safari reports that were fixed without a device or never reproduced: shadows missing after load (v1.10), settings to re-toggle (v1.11c), first tap on iPad striking instead of selecting (v1.16a), corpse drawn from the wrong part of its sheet (open, unreproduced), figure cache in private windows (v1.17) | `docs/known-issues.md` "Game, open" | Owner confirms on device |

Not an issue but worth knowing: practice is the only place Aulus and Cassius exist, and practice never writes a resumable save. So "an Enhanced
fighter survives save and resume" has never been exercised. That is correct for the beta and becomes a requirement the day Enhanced fighters
enter a mode that saves (section 3.10).

**Next step.** One device checklist for the owner covering B1 and B8 in a single sitting. C3 owns its content (its "done when" asks for a check
the owner can run on the frozen beta without a new build).

### 3.2 Regression coverage and test reliability

**What exists.** 461 test files, 455 in the default list. One full run is about 262 test-minutes, 25 minutes of wall time on eight runners.
The last full run on the beta commit, 50510885013, ended 449 pass, 0 fail, 6 passed-on-rerun.

**R1 · LOW · the regression state is from 12 December.** `tools/regstate.json` and `tools/regmap.json.gz` on integration were written by the
v1.17 full run. The step that writes them back after full run 50510885013 printed "branch advanced, skipping history from this older commit",
because documents were pushed while the run was in flight. Consequences:
- Modules 435 to 448 have no coverage map. Their seven tests (tcover448, tzoom447, tzoom444, tfitDuel, tfitArt, tv117asave, tludus442) have no
  history and so run every time. That is the safe direction.
- 52 older tests also have no map and always run.
- Nothing is hidden. Smart runs are simply larger than they need to be, and reliability numbers end on 12 December.

Fix: one full run on a head that then stands still until its last job ends. Process note added to `docs/PROCESS.md` today. Longer term the
write-back should tolerate commits that touch documents only. Both are tooling. The run itself needs the owner's go because the beta is frozen
and a run on the integration branch is visible activity there, even though it changes no game file.

**R2 · MEDIUM · the weekly WebKit job is permanently red, and it does not watch the new zoom work.** The list `tools/ci/webkit.txt` holds
ten tests: tv91r tv100p tv100an tv101z tv106d tv106f tv108x tv110a tv116b tv117idb.
- The scheduled run on `main` failed seven weeks out of seven: 9, 16, 23, 30 November and 7, 14, 21 December. The latest, 50815533935: 7 pass,
  3 fail (tv101z, tv110a, tv116b). The week before, 49424646466: 8 pass, 2 fail (tv101z, tv116b).
- The run on the beta commit, 50510885090: 7 pass, 3 fail (tv100an with a page crash, tv101z, tv116b).
- These are the known Linux WebKit runner limits already written up in `docs/known-issues.md`: page deaths under load and a stalled-server
  harness that never reaches ready. A job that is always red cannot tell anyone about a new Safari regression.
- The beta's own Safari-path tests, tzoom444, tzoom447 and tcover448, are not on the list. They ran on WebKit by hand on 19 December
  (run 50515140421, 5 of 5 passed) and nothing runs them there again.
- The scheduled run is on `main`, which is v1.17.

Fix, for approval: two lists. "Must pass" fails the job and gains the three zoom tests. "Known runner limits" runs, reports and never fails
it. A test moves between the lists only with a line in known issues. This replaces the single list introduced in v1.16.

**R3 · LOW · flaky tests.** From the committed state, up to 12 December: 23,933 recorded executions, 445 failures (1.86 %), 169 tests with at
least one failure, 90 tests with a fail-then-pass mark in their last 20 runs. The ten worst by failures over runs:

| Test | Fails / runs | Test | Fails / runs |
|---|---|---|---|
| tv82o | 14 / 65 | tonl80 | 9 / 80 |
| tv91r | 13 / 64 | tv96f | 8 / 41 |
| tv86 | 11 / 64 | tv91n | 7 / 47 |
| tonl83u | 10 / 62 | tv100p | 7 / 35 |
| tonl80r | 9 / 65 | tv105c | 7 / 34 |

Two of these, tv91r and tv100p, are named gates of the visual polish rule. A gate that fails one run in five gets re-run and believed less
each time. Fix: repair the ten, tests only, each change keeping the test's intent. Fits the tooling track.

**R4 · INFO · what the suite reaches.** Matching the coverage maps against the current page: 20,604 of 23,885 functions (86.3 %) are executed by
at least one test. By area, lowest first: lessons 66 %, languages 72 %, annals and notes 77 %, City 82 %, board 83 %, stands 84 %, Studio 84 %,
online 84 %, interface 86 %, gear 87 %, core 89 %, audio 91 %, match rules 91 %, Play Now 93 %, Manager 94 %. The three weakest large modules
are device paths a headless browser cannot enter: the first-hour lesson (26 %), the device-rendered figures (28 %) and the performance recorder
(29 %). Rules and Manager, where a mistake costs a player progress, are the best covered.

**R6 · MEDIUM · the test browser can attach a page to a separate, empty store.** Found while running down the one failure of my local
passes (section 4). In this container's Chromium, when a page opened from a **file** touches `localStorage` at the very start of a document, that document is
sometimes attached to a separate, empty store instead of the real one. What it reads is empty. What it writes is not seen by later loads.
The window is narrow: waiting 2 ms before the first touch was already enough to avoid it. A test start-up script runs exactly in that window.

Measured on blank pages with no game code (table in section 4):
- With a start-up script that touches storage, the second load saw an empty store in 7 to 45 % of tries, depending on the variant. Machine
  load, the kind of profile, the browser build and who starts the reload changed the rate, not the result.
- The data is not erased. In 33 of 39 such cases it was back on the next load, once nothing touched storage early. In the other 6 the keys
  were still missing two loads later: there the first page had been the detached one, so what it wrote never reached the real store.
- Page served over http: 0 of 100. First touch delayed by 2 ms or more: 0 of 750.

What it means:
- **For the game: nothing found.** The failing save test had written and verified its data. The browser then showed the next page another store.
- **For players: no exposure found.** The game's own first use of storage comes 36 to 270 ms into a page load, against 6 to 8 ms for the
  probe page that loses data. The live game is served over https. The real standalone download, opened from a file with no test script, lost nothing in 50 tries,
  and the regular page opened the same way lost nothing in 60.
  All of this is this container's headless Chromium. No other browser was tried.
- **For the suite: a real source of false alarms, at least here.** 34 test files reload a page after a start-up script has touched storage,
  and tests in which the game reloads itself, like the save-safety test, come on top. In the recorded CI history those 34 failed 4.8 % of
  their executions (70 of 1,469) against 1.7 % for all other tests. Five of the twenty most-failing tests are among them (tv82o, tv86,
  tonl83u, tonl84, tonl79). That fits the browser in CI doing the same. It does not prove it: tests that reload are also the more complex ones.

Not known: the cause inside the browser, and whether the older Chromium that CI pins (Playwright 1.56.1) behaves the same.

Fix, for approval: serve the page over http in tests. Nine tests already do, and `tools/tests/_browser.js` has a switch for all of them
(`PW_HTTP`, added in v1.16 for the WebKit job) that rewrites every `file://` page address to a local server. Making it the default replaces
"tests open the game from a file". It needs one full run to show that nothing depends on the file address. A short probe in CI answers the
open question first. Until then, a save or settings test that fails once and passes alone should be checked against this before it is read as
a game fault, and before it is dismissed.

**R5 · LOW · housekeeping.** Eight state entries have no test file any more (tdraft, tv95, tchar, tonl82, tv36, tv97, tv89, tv111gl). One test
file is outside the default list on purpose (`tv101s_old`). CI prints "Node.js 20 is deprecated" for five actions (checkout, setup-node, cache,
upload-artifact, download-artifact at v4), which GitHub already runs on Node 24. They work today. Move them to their current majors in the
tooling track.

### 3.3 Save safety and backward compatibility

**S2 · INFO · v1.18 changes no saved shape.**
- Modules 435 to 448 add no shared-store collection and no world field. Their only new browser keys are nine kill switches. `fighterDetail`
  sits in the existing settings object and defaults to Classic.
- The newest save migration is still the v1.09 one. v1.18 needs none.
- 435 (the v1.17a save-safety work, in the beta) keeps its recovery copy in the existing IndexedDB shelf, not in a new collection.
- The zoom and fighter modules write nothing at all.

**Rollback reads the same data. Tested.** `verAsk` lets a save from an equal or newer version load without a question
(`if(v&&verCmp(v,GAME_VER)>=0)return`). I played three careers on the v1.18 page to seasons 3 and 4, one of them into bankruptcy, and opened
them on the v1.17 page in the same browser profile: all three opened from the careers list without a question, every Manager tab drew, no
page error. The v1.18 page then opened and saved them again (section 4).

**S4 · HIGH at rollback time · after a rollback the older page will not save.** Module 109 has carried a guard since v0.76. Every page writes
the newest version it has run into the browser (`flavius_newestver`). An older page that finds a newer number there, or holds a career saved
by a newer version, refuses to write: the shared store's `put`, the career save and the match save all return without storing. It is meant
for a stale tab left open during an update, and for that it is right. It also fires after a rollback.

Tested here (section 4):
- A browser that had opened v1.18 once and then got the v1.17 page stored nothing. A new career was not saved. A custom fighter was not saved.
- The page shows "v1.18 is open in another tab or was saved there — this copy won't save until you reload". Reloading brings the same page.
- A browser that had only ever run v1.17 saved normally.

So `bash flavius.sh release 1.17` after a v1.18 release would leave every returning player who had opened v1.18 playing without saving,
until a version above 1.18 is released. Nothing already saved is destroyed, and it stays readable. What is played on the rolled-back page is
lost when the tab closes. No rollback document mentions this: not `docs/backend.md`, not `docs/recovery.md`, not the helper's own text.

The guard should stay. The rollback plan is what needs to change:
- The way back from a bad page is forward: the older code released under a higher number. A build stamped v1.18a that carries the v1.17 game
  passes the guard.
- Proposal, for approval: prepare and test that fall-back build on an isolated branch before release day, so going back is one command.
  Say so in `docs/backend.md`, `docs/recovery.md` and the helper's rollback message. This replaces "roll back with
  `bash flavius.sh release 1.17`" as the recovery for a problem in the game page.
- The same holds for the separate v1.17a save-safety candidate: going from v1.17a back to v1.17 would trip the same guard. Astra should check
  that candidate's rollback notes against it. I did not change anything on that branch.

**S3 · LOW · an older page opens a newer save without a question.** The S4 guard refuses the write, so the older page cannot damage that
save. It can still misread it once a release changes a world's shape. Not a v1.18 matter. Proposal for that later release: when a save is
newer than the page, say so before opening it.

**S1 · LOW · one collection is not in backups.** 27 collections are written through the shared store. 26 are in `SAVE_COLS`. The missing one is
`infamis`, the current month's Infamis board. Past months are in `hall/infamisPast`, which is backed up, and 435 excludes the matching browser
key on purpose. No decision about it is on record. Either it is deliberate, since a monthly board that resets has little worth restoring, or it
is an omission. The owner's call. If it is added, that is a save change and waits for a release.

**Checked and sound.**
- Nine store calls use a collection name that is not a literal (four in `37-crlist`, three in `15-custom`, one each in 435 and 307). Read by
  hand: they walk designer collections that are all listed.
- The separate v1.17a save-safety candidate is intact at `e6ae54f` on `wip/astra-v117a-integration`, with its own rollback path.
- Local runs of the save tests: section 4. The save-safety test failed there for a reason outside the game (R6). Its checks of refused
  writes, refused reads, restore, rollback and the recovery copy all passed whenever the browser kept its storage.

### 3.4 Manager mode stability

- The beta changes Manager in one place, the ludus screen (442), which draws and stores nothing new.
- Manager is the best-covered area of the suite (94 % of its functions).
- It is also the most patched: `mgrHTML` is wrapped 73 times and `endWeek` 55 times. Any future change there should start from the wrapper
  table in `docs/architecture.md`.
- Tests that have flaked in Manager recently: tmgr54, tv109w, tv105c, tv104h. All passed alone.
- **M1 · INFO · soak.** Twelve careers, three playing styles, up to three seasons: 485 weeks and 1,435 bouts with no exception and no week
  that would not end. Two houses of the style that spends everything went bankrupt, which is the economy working, not a fault (section 4).

### 3.5 Multiplayer and synchronization

**O1 · INFO · lockstep is untouched.**
- The shared rules file is byte-identical in the client and the server copy (220,567 bytes) and unchanged since v1.17.
- No server source file changed since v1.17. The only server-side differences are the deploy script, one three-line change to the rules bundler
  (it now reads a version badge with a letter suffix) and the version stamp.
- Modules 436 to 448 contain no call to the seeded dice (`rand`, `pickOne`, `rnd`).
- Enhanced fighters stay out of online matches (437 excludes online looks). The practice duel refuses to start online or in a replay.
- Local runs of the online tests against the mock server: section 4.

**O2 · MEDIUM · the first real online session on the new page happens after release.** The beta is described as offline only. In fact the helper
copies the live `online.json` beside the beta page, so the beta knows the live server's address. What keeps it offline is that sign-in returns
only to the live game's address, as the stack template lists it. Two consequences:
- The Online button on the beta is expected to fail at sign-in. Worth one line in the beta notes so it is not reported as a bug.
- Nothing can exercise the v1.18 page against the real server before release. Since the protocol and rules did not change, the risk is small.
  Proposal: a ten-minute check right after release (sign in, one unranked match in two windows, the server chip reads v1.18), with the
  fall-back build of S4 at hand. The plain rollback command is not the answer here, because of S4.

**O3 · LOW · a cosmetic alarm if the server step is skipped.** The page expects server stamp v1.18. The stamp changed only because the deploy
script's text is part of it. If a release ever uploaded the page without the server step, the Online screens would show an amber "server needs
an update" chip while the server code is in fact the same. The helper runs the server step first, so this needs a manual detour to happen.

Open from earlier and still the owner's: the Lambda concurrency raise (`bash flavius.sh quota`), and re-testing two older online reports with
two real windows.

### 3.6 Infrastructure and deployment readiness

What a v1.18 release does, read from `tools/deploy/flavius.sh` (helper v24) and `server/deploy.sh`: clone the release branch, server step if
the server code or the page changed (the page always has, because the Ranked verifier replays with it), game, download, site, status.

**I1 · MEDIUM · disk.** The art grew from 82.0 MB in 724 files (v1.17) to 149.1 MB in 1,181 files. Fighter art is 68 MB of that. During a
release the helper holds the art three times: in the partial clone's objects, in the checkout, and in a staging copy
(`cp -r "$SRC/assets" "$P/play/assets"`). Counted from the script and measured sizes:

| Held during a release | v1.17 | v1.18 |
|---|---|---|
| Clone objects (art, page, site, server) | ≈ 90 MB | ≈ 156 MB |
| Checkout | ≈ 97 MB | ≈ 164 MB |
| Staging copy (page, art, download zip) | ≈ 130 MB | ≈ 197 MB |
| Standalone download being built (64 MB page, 39 MB zip, measured here) | ≈ 103 MB | ≈ 103 MB |
| Server package | ≈ 15 MB | ≈ 15 MB |
| **Peak** | **≈ 435 MB** | **≈ 635 MB** |

CloudShell's home is 1 GB. The helper's check, `free_space`, stops only below 250 MB, and its messages still say "~250 MB" and "~60 MB".
With between 250 and 635 MB free the check passes and the release can stop on a full disk after the server step. The beta holds two copies,
about 320 MB, and went through on 20 December, so his home had at least that.

Fix, for approval (helper change, version 25): raise the check to the measured need, upload the art straight from the checkout instead of
copying it first (saves 149 MB), correct the two messages. This replaces nothing a player sees. Until then: `bash flavius.sh clean` before the
release and read the "free space in your home" line. Every class of Enhanced fighters added later is held three times as well.

The standalone download is 37 MiB zipped. The old 30 MiB ceiling in the comments of `tools/mkshare.py` came from sending the file by hand and
no longer applies, because the helper builds the download in CloudShell. Fighter art is left out of it, so it shows Classic fighters only.

**I2 · MEDIUM · first real run of the rewritten server deploy script.** `server/deploy.sh` changed by 55 lines added and 21 removed on
18 December (queue row A2): it builds the Ranked verifier bundle before any AWS call and refuses unsafe stack states. It is covered by offline
tests against mocks (`tools/ci/server-package.test.sh`, `deploy-status.test.sh`) and by the deploy checks, all green. It has never run against
the real stack.

What a stop there would mean, so nobody is surprised:
- The server step runs first. If it stops, nothing of the game has been uploaded. Players stay on v1.17.
- The Lambda source is unchanged, so a completed server step with a failed game step leaves the same server behaviour with one difference:
  the verifier then holds v1.18 rules, and Ranked matches played on the v1.17 page are skipped by the verifier as "another build", not flagged.
  They stand unverified until the game step is re-run or the release is rolled back.
- `docs/recovery.md` covers the stack states.

Proposal: `DRY=1 bash flavius.sh release` first. It does the clone, the disk check, the standalone build and the plan for real and prints every
AWS write instead of running it. It does not execute `server/deploy.sh` itself, so the real first run still happens at release.

**I3 · LOW · art has no cache lifetime.** `aws s3 sync` uploads `play/assets/` without `--cache-control`, so browsers decide for themselves how
long to keep 149 MB of art. Fighter pages live under versioned folders (`fighters/v1`, `hands1`, `wild1`) and could be kept for a long time.
This is an infrastructure change and touches load time, so it belongs with C3's recommendations and the owner's approval.

**I4 · LOW · the identifier scan has two gaps.** `tools/idscan.js` is clean on integration. It looks for ARNs with an account, pool ids, OAuth
client ids and distribution ids. It does not look for a bare account number or a CloudFront address. I searched both branches for those two by
hand: none. Two more rules would make that automatic.

**Checked and sound.** Deploy checks green on every recent run. Lambda runtime `nodejs24.x` on arm64. The server has no runtime npm dependency.
The helper replaces itself only with a higher version. The beta and release commands leave no AWS identifier in the repository.

**Documents behind the code.** `docs/backend.md` has no entry for helper versions 21 to 24. `docs/PROCESS.md` and `CLAUDE.md` said "helper v21"
and were corrected today on integration.

### 3.7 Technical debt and maintainability

The numbers: 447 modules, 86,911 source lines, 2,446 wrappers on 967 functions, 174 kill switches, 305 browser storage keys, 16 TODO marks.
Most wrapped: `mgrHTML` 73, `endWeek` 55, `modal` 36, `render` 26, `applyBout` 25, `nightHTML` 25, `draw` 24, `gameOver` 23.

**T1 · MEDIUM · the zoom path is a stack of fixes.** Modules 294, 208, 444, 445, 447 and 448 each wrap the same short chain (`ar91Blit` is
wrapped seven times, `ar91Layer` five). Each solved a real problem and each added a layer. Five of the six have their own kill switch, which gives 32
combinations, and the tests cover a handful. The next performance change should fold this into one module with one switch, behaviour-neutral,
as its own beta. That fits v1.19 and should be shaped by what C3 finds, not before.

**T2 · LOW · no list of kill switches.** 174 switches exist in code and in scattered notes. A generated list in the docs (name, module, what it
turns off) would make "which switch do I tell him to try" a lookup. Tooling only.

**T3 · LOW · planning files that are fully built.** `tools/plans/V100-STATUS.md` (every line shipped in v1.0), `tools/plans/regprune.md`
(decided 5 October) and about 290 of the 309 lines of `tools/plans/backlog.md` describe finished work. `tools/plans/PLANNING.md` is about
85 % built. They make the live ideas hard to find (section 3.8). Proposal: archive, keep a short live list. The backlog is the owner's list,
so this waits for his word.

**T4 · LOW · branches.** The full inventory is in the integration handoff (`tools/plans/HANDOFF.md`, section C1). Eight are dead: `wip/v117a-saves` (a draft folded into A1), `wip/v115c-zoom`,
`wip/strength-study`, `wip/deaths-study`, `wip/v115a-deaths`, `wip/v115b-strength` (all shipped or superseded),
`claude/cloud-credits-usage-vq4w63` (an old session) and `claude/intelligent-galileo-ts0kef` (unrelated notes from October). Deleting any
branch needs the owner. **`wip/astra-performance` must be kept**: the Soldier bake depends on a studio commit that exists only there.

**Not debt, a known trade.** The single-file page (8.97 MB, about 2.3 MB on the wire) and the deferred build split are the owner's decisions
of 13 November and 19 December.

### 3.8 Outstanding owner requests

Approved and not built:
- **Lobby invite link `#join=<room>`**, approved 6 November. No code reads a join hash today.

Waiting on the owner:
- The v1.18 device pass and beta notes.
- A12-cast: his decision on the proposal. C4 will revise its numbers first.
- A12-shade: approval to build Astra's direction.
- Outside testers and the feedback button: his "not yet" of 6 November stands.
- The WebKit corpse probe: needs his go.
- Lambda concurrency raise. Balance re-measure after the economy changes.
- Class cards on the live template: needs his blank template and figures.
- Sharper files for the Mandata cards and round tokens, if he still wants them.

Parked by him, no action: online stakes matches and referee replay, Online Ludus, player listings in Flavius' Auction, a Babylon arena, the
safe build split.

Ideas in the backlog that were never approved: Event Designer water, doors, more rounds and other zone sizes; the step-by-step Event Designer
wizard; hot-seat "Guest in Manager bouts" and the later hot-seat list; bonus-AP links and severed-limb drop for armor.

Unclear and worth one question each when he next reviews the backlog: the Play Now header alignment line (the screen was rebuilt in v1.0),
and the leftovers of an October builder round (Forum gladiators on class sheets, boar and crocodile figures, an attack pose for one spawn
strike). None is in known issues.

### 3.9 Dependencies affecting future releases

- **D1 · v1.18 release** waits for: the owner's device pass (B1), his beta notes, the rehearsal (I1, I2), a decision on the fall-back
  build (S4), and his word.
- **D2 · v1.19 board performance** waits for C3, and C3's proof waits for his devices. Without hardware numbers any fix is a guess. That is the
  lesson of the five blind Safari fixes in B8.
- **D3 · v1.20 Soldier in the game** waits for C4, for Astra's art in a format the game ships (section 3.10), and for the release helper to
  have room (I1: every class adds art that is held three times).
- **D4 · toolchain pins.** Playwright 1.56.1 installs its browser on ubuntu-24.04 only. When that runner image retires, Playwright must move,
  and pixel tests can shift with it. CI uses a floating `typescript@5` for the runner's function matching while this container has 6.0.2.
  esbuild is pinned and the build reproduced here, so the minified page is stable across machines today.
- **D5 · outside this repository.** Sign-in uses a hosted address shared with another of the owner's projects since 27 October. A change made
  there can break sign-in here, and nothing in this repository would show it.

### 3.10 Astra's Soldier study: architectural fit

Read at `4de2b6f5` on `wip/astra-soldier-performance`: `tools/plans/soldier/` README, REVIEW, PERFORMANCE, and parts of `study.js` and
`portrait.js`. This section is about structure only. Every timing or memory figure is Astra's own and is C4's to reproduce.

**What fits the game as it is.**
- **It draws and nothing else.** No save is written, no rule is read, no seeded dice are called. Outside `tools/plans/soldier/` the branches
  change only the baton, the handoff and two lines of the decision log. So it is compatible with existing saves by construction, and it cannot
  disturb online lockstep.
- **Equipment is layered per pose** (helmet, shield, gladius, pugio, greaves, tassets, wraps, straps). That is the right answer to the owner's
  requirement of 18 December that a fighter must not fall back to the generic piece because its equipment changed.
- **Skin and tunic are tinted at draw time**, which is how generated gladiators get their 13 skins and their house colours without new art.
- **Off paths exist** (`?off=1`, reduced motion), the 3 MP canvas limit matches 448's, and the compressed index has a plain fallback where
  `DecompressionStream` is missing.

**What stands between the study and the game.**

| ID | Gap | Why it matters | Who |
|---|---|---|---|
| F1 | **Two formats.** The study has a private index (`cells[frame][dir][part]`, its own page table). The game ships a manifest with a validator and fixed limits (436: 10, 20 and 36 MiB by tier, 14 MiB for beasts). Astra's own note says not to copy the study into a release | One loader and one validator, or every later bug exists twice | Specialist maps it (C4), lead integrates |
| F2 | **Two memory models.** The study keeps a source pool and a composed-pose pool, sized for two fighters sparring. The game keeps one page cache by tier, plus 448's home copies and the beasts' share | Eight fighters and eleven beast kinds must fit one budget on a phone. The composed poses are the new cost and are counted nowhere in the game today | Specialist sizes it (C4) |
| F3 | **One whole head per identity.** The study bakes three heads. A generated gladiator's look (`gladPortrait`) has four structural traits, beard, long hair, scar and war paint, so 16 head shapes, with skin and hair as colours | Manager creates hundreds of gladiators. Heads must be assembled from trait layers, read from the saved look without calling the function that changes it | Art request to Astra, engineering in C4 |
| F4 | **Equipment fitted to one kit.** Eight parts, drawn per pose for the Soldier's own kit. The game has 61 items plus whatever players make in the Studio. Astra's review already says not to scale pose-specific gear sheets across the cast | Needs reusable rigid views per item. 446's projected flat item stays the fallback for custom items, which is finding B6 | Astra direction, C4 estimate |
| F5 | **The art cannot be rebuilt by anyone else yet.** The bake needs the studio at a commit that exists only on the unmerged `wip/astra-performance`, plus tools CI does not have (a C++ rasteriser with OpenMP, ImageMagick 6, Pillow). Generated images are not in Git | Nobody can verify or regenerate the art, and a deleted branch would strand it. Shipping means committing the images, which grows the repository and the release disk (I1) | Astra, lead |

Smaller points:
- **Clip coverage.** The study animates four clips in 35 frame ids. The shipping fighters carry 69 poses in five page groups (idle, stride,
  attack, block, recover). What a Soldier still lacks for a full match should be listed by Astra and C4 before any phase 2 is sized.
- **Where it hangs.** It has to sit behind the existing `fighterDetail` setting and the existing `flavius_fittedoff` switch. Classic stays the
  default. No new setting.
- **A lead for the specialist, not measured by me.** The motion set's source canvases are created with `willReadFrequently`. In Chromium that
  keeps a canvas on the CPU. Astra's own figures show Chromium compose getting slower (21.9 to 24.2 ms) while WebKit got faster (12 to 5 ms),
  which is the pattern that flag would produce. **REFUTED (C4-cast, 25 December):** measured with and without the flag in five fresh browsers each,
  no difference; and Chromium's slowdown itself did not reproduce on the specialist's machine (its `CAST.md`, sections 4 and 5).
- **First use.** Astra reports 434 to 554 ms before a first strike and 2.47 s for a first WebKit walk after rapid kit changes. Those need a
  warm-up at match load. C4 owns the numbers. **C4's numbers (25 December):** first strike 250 ms unprepared and 11 to 14 ms once prepared in thinking
  time; the 2.47 s walk did not reproduce (0.46 s).

**Verdict.** Sound direction, compatible with saves, rules and online. Not integrable as built. Phase 2 should not be sized until C4 has
answered F1 to F5, and it should not start in the game before the board is fast enough to carry it (v1.19).

---

## 4. Local runs

All on the page built from `4cc1c43f`, in this container (4 CPUs, Chromium, two tests at a time).

**Build.** `BUILD_REQUIRE_MIN=1 sh build.sh` ended `SYNTAX_OK`. 447 modules, 8.97 MB. The page's SHA-256 before and after is the same and equals
the page committed at `42f06fd4` (starts `62178f28ed408806`). Working tree clean afterwards.

**Tests, three passes, two at a time.** Chosen for the areas of this review: the beta's own tests, saves, version handling, rules and
dice, Manager, online against the mock server, and the tests that flaked in the last full run. Regression state was restored after each pass.

| Pass | Tests | Pass | Fail | Passed on the re-run | Note |
|---|---|---|---|---|---|
| 1 | 44 | 42 | 0 | tv117asave, tv109w | Machine otherwise idle |
| 2 | 21 | 17 | 0 | tv109w, tv95c, tv96m, tv91a | |
| 3 | 21 | 20 | 1 (tv117asave, twice) | none | My own diagnostic loop ran beside this pass and loaded the machine |

Passed in every pass they ran in: tcover448, tzoom447, tzoom444, tfitDuel, tfitArt, tludus442, tv117min, tver51, treplay101 (the replay
goldens, so no rule or dice drift), trng92, tnode101, the six Manager tests tmgr45 to tmgr49 and tmgr54, and the seven online tests.

Pass 1 list: tzoom444 tzoom447 tcover448 tfitDuel tfitArt tv117min tv117asave tver51 tb4 tv101c tv102b tv102c tv102h tv104a tv105s tv69 tv84u
tv94m tv95c tnode101 treplay101 trng92 tmgr45 tmgr46 tmgr47 tmgr48 tmgr49 tmgr54 tludus442 tv104h tv105c tv109w tv109a tonl77 tonl78 tonl79
tonl80r tonl98 tonl100bf tonlws77 tv111s tv91a tv96m tv111c. Passes 2 and 3: tv117asave tver51 tv104a tv105s tv95c tmgr54 tludus442 tv104h
tv105c tv109w tv111s tv91a tv96m tv111c tcover448 tzoom447 tzoom444 tfitDuel tonl80r tonl98 treplay101.

**The one failure, tv117asave, is the test harness and not the game (finding R6).** It is the save-safety test, so I ran it down.
- What failed: after a restore the game reloads the page, and the test then found no careers in storage.
- I repeated the restore step 24 times with a log of every write and removal of the careers key. It failed 3 times. In each failure the game
  had written the restored careers and read them back, called no removal, and then the reloaded page started with an empty `localStorage`:
  every key of the first page was gone at the first instant of the second page, before any game code ran.
- The game source contains no `localStorage.clear()` and no property delete. The only code that can remove a saved collection's key is the
  restore itself (a key the snapshot does not have, and its rollback). The log shows it removed nothing.
- A blank page with no game code does the same thing. Forty keys written, page loaded again, keys counted. Chromium 158.0.8127.88
  (Playwright 1.63.0 here):

| Page | What touches storage first, and when | Second load | Runs | Second load saw an empty store |
|---|---|---|---|---|
| file | a test start-up script, writing | page reloads itself | 350 | 80 |
| file | a test start-up script, only reading | page reloads itself | 100 | 37 |
| file | a test start-up script, writing | the test reloads | 100 | 28 |
| file | a test start-up script, writing | the test navigates again | 100 | 41 |
| file | a test start-up script, writing | reload 3 s later | 40 | 18 |
| file | a test start-up script, writing, profile on disk | page reloads itself | 60 | 4 |
| file | a test start-up script, writing, full browser build | page reloads itself | 100 | 36 |
| file | the page's own first script, at once | page reloads itself | 200 | 41 |
| file | the page's own first script, at once, full browser build | page reloads itself | 100 | 11 |
| file | the page's own first script, at once, profile on disk | page reloads itself | 60 | 8 |
| file | the page's own first script, at once (a second probe page) | the test reloads | 250 | 17 |
| file | the page's own first script, after waiting 2, 5, 10, 20, 100 or 500 ms | the test reloads | 750 | **0** |
| file | **nothing before the page has loaded** | page reloads itself | 100 | **0** |
| **http** | a test start-up script, writing | page reloads itself | 100 | **0** |
| the game page, file | the test start-up script, raw writes, no restore code | page reloads itself | 40 | 10 |
| the standalone download, file | only the game's own code, full browser build, fresh and on-disk profiles | the test reloads | 50 | **0** |
| the game page, file | only the game's own code | the test reloads | 60 | **0** |

- Is the data erased? No. 100 more runs with a start-up script: 39 second loads saw an empty store. I then stopped the early touch and
  reloaded twice. In 33 cases all forty keys were back, and a marker written while the store looked empty was not there. In 6 cases the
  keys stayed gone, and in 5 of those the marker stayed. So a document can be attached to a store other than the real one, and what is
  written there is lost.
- When does the game first use storage? Measured on five loads and five reloads each, counted from the start of the page load: the regular
  page 36 to 270 ms, the standalone download 52 to 122 ms. The probe page that loses data: 6 to 8 ms.
- Opening a warm-up page first, or waiting before the first load, did not remove it (4 of 60 to 26 of 100).

So the loss needs a page opened from a file and a script that touches `localStorage` in the first moments of the document. Test start-up
scripts do that. The game does not. Section 3.2, R6, has the consequence for the suite.

**tv109w, passed on the re-run in two passes.** Same step each time: the test presses Begin at the end of winter quarters and the season does
not start within 60 s. The button is looked up, the screen is redrawn, then the stored button is clicked. A click on a node that a late
redraw has replaced does nothing. That is a test race and a candidate for R3. Not proven until the test is repaired.

**The other three** (tv95c, tv96m check 8, tv91a's one-second audio margin) are known timing flakes from the last full run.

**Manager soak** (`tools/mgrsim2.js`, the game's own functions, seeded): 12 careers, three playing styles times four seeds, up to three
seasons each. 485 weeks and 1,435 bouts were played.

| Result | Count |
|---|---|
| Exceptions | 0 |
| Weeks the game refused to end (stall) | 0 |
| Weeks that ended with a bout left unplayed | 0 |
| Careers that reached season 3 | 10 of 12 |
| Careers that ended in the game's own bankruptcy | 2 (both the "spends everything" style, in seasons 1 and 2) |
| Away weeks with no coin for the road | 11, across five careers |

No software fault. The two bankruptcies and the eleven broke away weeks are economy outcomes of a style that spends everything. They belong
to the balance re-measure the owner asked for in October, not to stability.

**Repeatability of the soak tool (R7).** Its header says "same seed, same run". For the careful style with seed 1 I got three different
careers: one in the twelve-career soak above (two workers, machine under load), one in a single run with two workers, and a third, twice and
identical, in two single runs with one worker. I did not find what the outcome depends on. The game is not affected. It matters when the
tool compares two settings by seed, which the balance re-measure does.

**Rollback tests (S2, S4).** Both pages were served from one local http address, so they share storage the way two releases at one web
address do. No start-up script was used. The v1.17 page and art came from `origin/release/v1.17`.

| Check | Result |
|---|---|
| Three careers played on v1.18 (seasons 4, 3 and 3, one bankrupt), stored by the v1.18 page | stored |
| The v1.17 page lists and opens all three through the careers list | yes, no version question |
| Manager tabs drawn on v1.17 for the two living houses | 13 of 13 each. The collapsed house opens without tabs, as on v1.18 |
| Page errors on v1.17 | 0 |
| The stored careers after v1.17 was asked to save them | unchanged. The save was refused by the newer-version guard |
| The v1.18 page opens and saves all three again | yes, 0 errors |
| Control: a browser that has only run v1.17 creates a career and a custom fighter | both saved |
| A browser that ran v1.18 once, then v1.17: the same two writes | neither saved. Bar: "this copy won't save until you reload" |

**Rules in Node** (`node tools/node/sim.js all 7 --reps 2`): 13 events, two seeds each, 26 matches, all completed. Page load 626 ms.

**Other checks.** `node tools/idscan.js`: clean. Store collections against `SAVE_COLS`: 26 of 27 (S1). Coverage maps against the current
page: section 3.2. The standalone download was built once to measure it and deleted.

After everything: `git status` shows only the three documents edited for C1. `tools/regstate.json` and `tools/regmap.json.gz` are untouched.

---

## 5. What this review did not cover

- Performance and memory measurement: C3-perf.
- Reproducing Astra's Soldier figures and re-sizing the cast: C4-cast.
- Anything on Apple hardware, and anything inside AWS.
- A line-by-line read of the 447 modules. Coverage figures show where tests reach, not where the code is right.
- The translations' wording. The language tests check that text fits and resolves, not that it reads well.
