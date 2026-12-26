# Testing

Two kinds: **Playwright** tests of the built page (`tools/tests/*.js`, one test per file, each takes the page path as argv[2])
and **node** suites of the server (`server/test/*.test.js`). The rules for running them (who may run the full suite, when)
are in CLAUDE.md §5 — read those first.

## The page

```sh
sh build.sh                                # must print SYNTAX_OK
node tools/smartreg.js tv93i tonl92        # named tests only (the normal way while building)
node tools/smartreg.js --dry               # what a change-aware run would pick (prints, never runs, writes nothing)
REGJ=1 node tools/smartreg.js <names>      # one worker (online tests are steadier alone; same as -j 1)
sh tools/runreg.sh                         # the plain full runner (the lead, at release)
```

- `smartreg` tests a snapshot (`.regpage.html`), so you can keep building; it re-runs a failure alone (FLAKY when it then
  passes), and keeps its state in `tools/regstate.json` / `tools/regmap.json.gz` (v1.08c: gzipped; a plain regmap.json is read
  only when there is no .gz). A successful CI FULL run on an unchanged Claude branch commits both back ("regression state from run N [skip ci]", the absorb
  job + tools/ci/absorb.js), so pull before your next push; since 2026-12-24 it also writes back when the branch moved on by files the push filter ignores (docs, plans, site, state files: `absorb.js --docs-only`, history depth 50) and the dispatch input `absorb=yes` allows it on a branch not named claude/**; locally, `git checkout tools/regstate.json tools/regmap.json.gz` before
  a commit.
- **The tested page is the minified one (v1.17).** `sh build.sh` writes `flavius-arena.html` (minified per module, tools/minbuild.js)
  + `flavius-arena.mods.json` (where each module sits in the script). smartreg maps a test's V8 coverage (function start offsets in the
  page's script) to src files through that table, and hashes the MINIFIED text of functions and top levels — so a comment-only edit
  reaches no test. A page without its table, or a table of another build, is never guessed at: smartreg stops with `NO PLAN: … run sh
  build.sh` (tools/ci/plan.js then plans every test). The workflows build before the plan and before the tests, with
  `BUILD_REQUIRE_MIN=1`. Test `tv117min` proves the minified page is the readable one (docs/architecture.md "Build: minified per module").
  A test must not depend on how a function's source is printed (quotes, spaces, local names); global names are never changed.
- `--dry` prints the plan, why a test runs (`changed by: …` names the file), and `FULL because: …` when a plan run would be full
  (no full run recorded, no coverage map, a src file removed, the build order of existing files changed — nothing else). A test not
  run for 7+ days is `stale` (the oldest few join a run); it no longer turns every run into a full one. build.sh and smartreg.js are
  not global deps (a new module reaches the tests through its own top-level shape).
- **Test slots (v1.08c, replaces tools/testslot.sh):** every test process smartreg starts holds one of `REGSLOTS` (default 2) slots
  shared by every smartreg on the box (`flock` on /tmp/flavius-reg-slot-N, held by a tiny holder process; the kernel frees it when
  the runner dies, even by SIGKILL). Over that limit a worker waits ("waiting for a test slot … slot 0: pid P tv… since …") and
  gives up after `REGSLOTWAIT` s (default 1200, exit 75). `REGSLOTS=0` = no limit. Every test also runs under `timeout -s KILL`.
- **CI by name:** Actions → regression → Run workflow with `tests` (names) and `repeat` (N): only those tests, each shard running
  its share N times; the report prints `REPEAT <test> p/N` and fails on any first-try failure (the 20× flaky proof).

## Waits and seeded worlds (tools/tests/_wait.js, v1.08c)

A test never sleeps a fixed time before reading state; it waits for the state, and a wait that times out says which state it waited
for: `WAIT <what> timed out after N ms {dump}` (S phase/turn/busy, SPEED, modal, PACE96, CAM, Z99F/Z100, AIM106 figs/tmap/raf,
V108, A93 sync, MGR tab, the element at the point).

```js
const T=require('./_wait');
await T.boot(pg,{seed:1});        // before goto: webdriver/firstrun init (menu:false leaves that to the test) + in-page __W
await T.turnReady(pg);            // a human turn in action/choice, no window, not busy
await T.boardIdle(pg);            // nothing pending: PACE96 depth/dirty/raf, CAM.raf, Z99F, Z100 settle, V108 torch build, AIM106 rAF
await T.aimReady(pg,['__A','__B'],[pt]);   // the targets recorded in AIM106.figs (+ tmap) after the last drawLayers93, canvas on top at pt
await T.popupSettled(pg);         // no window / ask dialog, the 40 ms a11y93 sync has run
const m=await T.saveMark(pg); …; await T.saveDone(pg,m,'career');   // BUS 'save' since the mark
await T.spritesReady(pg); await T.mgrDrawn(pg,'#mgrBody');
/* inside pg.evaluate: await __W.mgrDrawn(), __W.turnReady(), __W.boardIdle(), __W.frames(2), __W.until(()=>cond,'what',ms) */
```

**Seeded worlds (R1, his 1a — test side only):** with `seed` set, `boot` seeds `Math.random` and wraps `newWorld` once the game
script has run: during the call `Date.now` returns a fixed epoch (world id `c…` and fighter ids fixed), `Math.random` is a fresh
seeded stream and the event dice RNG is put aside → the SAME world every run, whatever ran before. An event started without a seed
gets one from the boot seed. A test that needs a later step deterministic (a week end) seeds `Math.random` itself around it (tv95c,
tv104d). `seed:false` = waits only. A new Manager test boots with a seed; when a seeded world lacks what a test needs, pick the
fighter / house by a property (as tv85f does), never by `[0]` of a random list.
- A new test goes into `tools/tests/` and into the `DEFAULT` list of `tools/runreg.sh`.
- Pass = the test prints `ERRS []` and exits 0. Convention: collect failed expectations in `MISS [...]`, page errors in `ERRS [...]`.
- Tests that need the main menu set `navigator.webdriver=false` and `localStorage flavius_firstrun='shown'` in an init script,
  then wait for `window.FLAVIUS_READY` after `goto` (never a fixed sleep).
- Online tests run against the in-page mock (`localStorage flavius_online77='1'` opens Online); two windows = two players
  (the account id is in sessionStorage). `tonlws*` need `cd server && npm i` (the ws package).
- `ERR92` / `errNew92(mark)` (00c) let a test assert that nothing new was logged.

## Replays: same inputs → same game (tools/replay, v1.01)

The safety net for refactors that must not change the rules (regrouping src/, layers, effects as data, rules in Node).
`tools/replay/golden/*.json.gz` holds 15 recordings: every printed event all-CPU, three with a scripted human in seat 0
(Democritus, Cassian, Gauntlet), and one 2-seat online mock lockstep match. Each recording = the seed + seats/config, 309's replay
record (opening snapshot at the first beginTurn + every human input), and what the match ended with, read by the test-only probe
`src/match/325-v101replay0.js` (on only with `localStorage flavius_replay0=1`): `onlHash` at the start of EVERY turn, the final
`onlHash`, `RNG.s`, turns/round/rotation, winners + reason, each seat's result, the beasts, every log line since the opening.
The online recording keeps the server's input stream and both windows' pre-hash at every input.

```sh
node tools/replay/check.js flavius-arena.html [names…]     # replay all (or some), first divergence per recording
node tools/tests/treplay101.js flavius-arena.html          # the suite test (same thing, ERRS [] on pass)
node tools/replay/record.js flavius-arena.html [names…]    # record MISSING goldens only
node tools/replay/record.js --update flavius-arena.html …  # re-record (overwrites)
```

`REPLAYJ=N` = matches at once (default 3), `ONLINE=0` skips the online one. A failure prints the first turn whose opening hash
differs, the first differing log line (the event), and how far 309's player got. Playback is 309's own `rp100Play`, one fresh
browser context per recording, so state read from outside S (localStorage, Math.random, wall clock) shows up as a divergence.

**When to re-record:** only after a DELIBERATE rule or AI change (new card text, balance, a fixed rule bug) — say so in the
commit. A refactor, a visual change or a perf change must replay unchanged; if it doesn't, the change is wrong, not the golden.
Changing what the probe or `onlHash` reads also needs `--update`.
The online golden also needs `--update` when the lockstep input format changes (v1.01 question port: window answers carry
`kd`/`ds` and their hashes include them); it was recorded with `ONL_N=70` so the stream holds window answers (defend, shield, card).

## The rules in Node: no browser (tools/node, v1.01 D1)

```sh
node tools/node/replay.js [page] [--mode rules|screen|both] [names…]   # every golden (or some) replayed in Node, both modes by default
node tools/node/sim.js <event|all> [seed] [--reps N] [--json]           # headless simEvent(s), t12's CPU seats; prints hash + ms
node tools/node/mkbundle.js [page] [--out dir] [--hash]                 # server/verify/rules.js = the rules of this build
node tools/tests/tnode101.js flavius-arena.html                         # the suite test (plain node, ~1 min)
```

`tnode101` replays all 15 goldens in Node and must meet what Chromium recorded: rules mode (HEADLESS — end hash, RNG.s, results,
per-turn hashes, every online input's pre-hash) and screen mode (+ every log line, the log hash); runs a headless sim of every printed
event; builds the bundle into a temp dir and replays + sims from it. Under smartreg it writes the script's function coverage itself
(`REGCOV`, the same {len, offs} as tools/regcov.js). A Node-only failure with a browser pass means the stub differs from a browser
somewhere the rules can see — find the first differing dice call (wrap `RNG.next` and compare stacks in both, as done for the sort
order) and fix the stub, not the rules. Debug: `NODE_VERBOSE=1` prints page errors as they happen; `NODE_TRACE=file` logs every timer
callback the virtual clock runs.

## The server

```sh
cd server && npm test        # every suite (memory store, fake clock)
node test/v93.test.js        # one suite
```

Suites build the real handler with a memory store and a fake clock (`now: () => T`), connect dev accounts, and send requests
through `$default` exactly like the WebSocket would. `limits: false` turns off the general rate limit.
v93.test.js shows the patterns for authorization, replays (`rid`), races (`Promise.allSettled` on one account), and failure
injection (wrap `db.putRev` / `db.put` to throw like DynamoDB once).

## Translations

`node tools/i18n/check93.js` (keys across every language) and `tools/tests/tv93i.js` (pseudolocalized walk) — see [i18n.md](i18n.md).

## Bake check (v1.08c)

`node tools/art/bakecheck.js` (about 2–5 minutes; `sh build.sh` first) re-renders a small sample with the real bake scripts in their
`--check` mode and compares it with the committed assets: one class move sheet (`anim100/make.js x2 soldier move --check`) and one beast
(`anim100b/make.js l106 moechus --check`). Nothing committed is touched: sheets, encoder output and copies of the META blocks go to
`tools/art/anim100/out/check/` and `tools/art/anim100b/out/check/` (ignored by the repo). Pass = META exactly equal AND pixels within a
tolerance (the encoders are lossy and version-dependent; `BAKE_TOL_MEAN` 1.0, `BAKE_TOL_MAX` 64 per channel; bytes are not the goal,
his 6a). `--twice` renders each sample twice and compares run 1 with run 2 (is the bake deterministic?); `--compare` only compares what
is in out/check; `--versions` only rewrites `tools/art/BAKE_VERSIONS.json` (node, Playwright, Chromium, WebGL renderer, three.js, PIL,
libwebp, numpy, commit). Run it before any re-bake and after a Playwright / Chromium / PIL bump; commit the versions file when it changes.
Result on 2026-10-21 (Playwright 1.56.1, Chromium 141, SwiftShader, PIL 12.3.0 / libwebp 1.6.0): the class sheet and the lit beast sheets
re-render PIXEL-IDENTICAL (max diff 0) and run 1 equals run 2 — the bake is deterministic here. The 2026-10-18 shadow-sheet difference
was NOT `crop()` and not nondeterminism: see the note at the top of `tools/art/anim100b/l106.js` (`shadowCell` sized its renderer only when
the WIDTH differed, and a new renderer's canvas is already 300 wide).

## Visual checks

`node tools/shot_arena.js <page> <width> <out.png>`, or a short Playwright script that screenshots, then look at it. The
visual-polish rule (CLAUDE.md §1) lists the tests every visual change must keep passing.

## When a shard hangs (v1.17 follow-up, tooling only)

Three shard hangs (v1.08c shard 6, v1.16 shard 1, v1.17 shard 7) left no reg.txt, so nobody knew which test stuck. The bounds now:
- **Per test** (smartreg `limitMs`): 400 s, or 1.6 x its recorded time x max(1, J/3) + 60 s when slower; t12 / treplay101 1500 s. `REGTESTMS=<ms>`
  replaces it (testing only). Every test runs in its OWN PROCESS GROUP (spawned detached); at the bound the group gets TERM, KILL 5 s later.
  The test is recorded FAIL with `HUNG <name> after <s> s` in its reg.txt block (exit=124) and re-run alone once like any failure (own browser,
  same bound; passes → FLAKY). A hung run's time is not stored as the test's speed.
- **smartreg itself**: on SIGTERM / SIGINT / SIGHUP it kills all test groups, writes a PARTIAL reg.txt (finished blocks, `ABORTED <name>`
  blocks, a `HUNG/ABORTED: running: … · not started: …` line, `SUMMARY (partial, …)`, no ALLDONE) and exits 124. regstate/regmap are NOT
  written on an abort. Cause of the old non-exit: Playwright's `launchServer` installed its own SIGTERM handler (graceful browser close) that
  swallowed the signal; smartreg now passes `handleSIG*: false`, bounds browser close/launch (15 s / 60 s) and ends with an explicit `process.exit`.
- **CI step**: `timeout -k 60 -s TERM 1800` (exit 124 = TERM took effect, 137 = KILL was needed) prints the partial results and the `HUNG` lines;
  upload-artifact runs `if: always()`. webkit.yml: `setsid -w timeout -k 20 -s TERM 400` per test plus a pkill of leftovers.
- **Report/absorb**: artifacts are `reg-<shard>-<run_attempt>`; tools/ci/newest.js makes report.js and absorb.js read only the highest attempt of
  each shard (a newest attempt with no reg.txt is still "no reg.txt" = failed; an older attempt is ignored).
- **Completeness.** Each artifact must match the planned shard names and repetitions. The report checks exit lines, totals, the completion marker, browser status and (for full runs) the server job. A missing upload, partial run or inconsistent count fails the gate. Only a successful full run on the exact tested Claude commit can update coverage and history. Rerun failed jobs on the same commit to keep the successful shard artifacts.
- Run `node --test tools/ci/regression.test.js` to test report and history handling offline. For deployment and data recovery checks follow [recovery](recovery.md).

Reading a log: `HUNG <t> after N s` = that test passed its bound; `HUNG/ABORTED: running: a b` = those were running when the step's 30 min ran out
(the likely culprits); `not started` = never reached.

## Running on WebKit (v1.16, his 2a)

The open board bugs (docs/known-issues.md) are Safari-only, so the board tests listed in `tools/ci/` can run on Playwright's WebKit. Those tests take their browser from `tools/tests/_browser.js`: `PW_BROWSER=webkit`
makes `chromium.launch()` launch WebKit; unset, it is the same Chromium object as before. Locally: `npx playwright install webkit`, then
`PW_BROWSER=webkit REGSHARE=0 REGSLOTS=0 node tools/smartreg.js -j 2 tv91r` (REGSHARE=0: the shared-browser server is Chromium-only; smartreg
records the run in tools/regstate.json, so restore that file afterwards, never commit it). In CI: `.github/workflows/webkit.yml`, a SEPARATE
workflow (never blocks the Chromium shards): push on claude/** or main touching src/board, src/gear, src/stands, the lists or the workflow; a
manual run (`tests` = names); Mondays 06:00 UTC. A test failing on WebKit but passing on
Chromium is a candidate Safari bug: read the job log, do not edit the test to go green. To put another test on a list, change its
`require('playwright')` line to `require('./_browser')` (only if it has no CDP / Chromium-only calls) and add its name to the right list.

**Two lists (2026-12-24, finding R2; REPLACES the single list of v1.16, which had been red for seven weeks because four tests fail on the shared Linux runner's limits and so could no longer signal a new Safari regression).**
`tools/ci/webkit.txt` = MUST PASS (a failure fails the job); `tools/ci/webkit-limits.txt` = KNOWN RUNNER LIMITS (run once, reported, never fail the job).
Both may carry `#` comment and blank lines. A test moves between them only together with a line in docs/known-issues.md. The loop is
`tools/ci/webkit-run.sh` (offline-testable: `TESTS_DIR`, `PAGE`, `WK_BOUND`, `MUST_LIST`, `LIMITS_LIST`, `WK_LOGDIR`). Rules: a must-pass failure is re-run ONE more time alone
(pass = FLAKY, reported; two failures = FAIL, the job goes red); a test whose file does not exist on the checked-out branch is ABSENT and never fails
(the Monday run is on main, which can be older than the list); with the dispatch input `tests` given, exactly those names run, all as must-pass. Last log line:
`WEBKIT SUMMARY must-pass: pass N · flaky N · fail N · absent N — limits: pass N · fail N · absent N`, plus a table in the job's step summary.
Bounds: 400 s a run and 3600 s for the whole loop (`WK_BUDGET`): a run that could not end inside the budget is not started (a must-pass test then fails as unproven, a limits test reads NOT RUN). Step 68 min, job 85 min; about 40 min in practice.
**Pages opened from a file can boot with an empty store (2026-12-24, finding R6).** In Chromium a document opened from `file://` whose FIRST
script reads `localStorage` within milliseconds of a reload can find the store empty, and that document keeps seeing it empty. A test's
init script (`addInitScript` writing `flavius_firstrun`) is such a first script, so a test that reloads a file page can meet a game that
boots as a first run. Measured with `tools/ci/lsprobe.js` (8 cases; `LSPROBE_N` tries each, exit code always 0): from a file 3 to 25 % of
tries, also in a real browser profile and in the full headed browser; over `http://127.0.0.1` never, and never when nothing reads storage
before 250 ms after load. The real game page opened from a file in a real profile did not show it in 50 reloads (its first read comes
later than a bare page's). `.github/workflows/lsprobe.yml` (`storage-probe`) runs the probe on CI's Playwright. Tests that reload a page
must open it over http (`tools/perf95/serve.js`, or `PW_HTTP` for tests using `_browser.js`).

Probe a question on WebKit without a new test: `gh workflow run webkit.yml -f tests="../ci/wkprobe"` (the name may be a path under tools/tests/; tools/ci/wkprobe.js is the kept probe, its output is in the job log).
Browser-aware expectations: `const WK=process.env.PW_BROWSER==='webkit'` and assert the designed WebKit value (`WK?1.5:2`), skipping or feeding a check with a printed line, never deleting it; the Chromium assertion stays unchanged (pattern: tv101z, tv108x, tv110a).

## Serving the page over http (REGHTTP)
`REGHTTP=1` (read by `tools/regcov.js`, the preload every smartreg test gets) starts ONE static server on `127.0.0.1` (random port, `unref`'d, Range answered 206,
`Cache-Control: no-store`) whose root is the folder of the page argument (`.regpage.html`), and rewrites every `goto` of a page or frame to a `file://` URL inside that root
to the same path on the server (query and hash kept; `about:blank`, `data:`, http(s) and URLs outside the root are left alone). The patch sits on Playwright's Frame
prototype, so it covers `browser.newPage`, `newContext` + `newPage`, `launchPersistentContext` and the shared browser (`REGWS`). Coverage (`REGCOV`) is unaffected.
Why: a page opened from `file://` can boot with an empty store after a reload (finding R6, above), and from a file the board cannot read sprite pixels back, so some cut-outs
stay off; over http the game takes the path players get.
Opt-out: tools/ci/http-off.txt (one test name per line, `#` comments) = tests whose purpose is the file / standalone path; they stay on `file://` whatever `REGHTTP` says.
Tests that serve the page themselves (tools/perf95/serve.js) navigate to http URLs already and are untouched.
One test per mode: `node tools/smartreg.js -j 2 tv91r` and `REGHTTP=1 node tools/smartreg.js -j 2 tv91r`. CI: dispatch input `http=yes` of the regression workflow.
Two things a test must know about the http path (found by the first full run over http, 51646974759: 451 pass, 2 fail, 2 flaky):
- **A route does not reach the game's Worker.** Over http the game reads the fighter and beast sheets with `fetch` inside a Worker (412); neither `page.route`
  nor `context.route` sees those requests (Playwright 1.56 and 1.63, Chromium). A test that blocks sheets by route to stand for the standalone download stays on
  `file://` (tv107a, tv107g in the opt-out list). Pictures loaded by an `<img>` (the city's sheets, tv107c) are blocked in both modes.
- **Markup differs where the page can read pixels.** Over http 230's cut-outs are on, so a picture that is "the sheet, clipped" from a file is "its own cut cell"
  (a `blob:` address) a moment later. Assert the meaning, not the address (tv68: every worn piece's picture is the armor sheet or a cell cut from it).
**The default is still file** (`auto` = no) until one full CI run with `http=yes` is green.

## Flaky-test repairs of 2026-12-24 (what raced, and the rules they leave)

Fifteen tests that failed on a first try in CI and passed alone had a located cause IN THE TEST (thirteen from the record, two more
found by the second full run over http). No game change, no assertion weakened, no retry added. The proof runs are in tools/plans/HANDOFF.md (section "THIS BRANCH").

| Test | What raced | Repair |
|---|---|---|
| tv109w, tv105c | The Saturnalia, played at the first end of the off-season, can leave rudis / buy-freedom asks (the dice). Begin and End week then refuse with a toast (416 `wqBegin`, 380) and the season stays 1 | Answer the asks, then go on |
| tv105k | The roster is dealt by the dice: a drilled rating already at the 99 cap cannot gain (66 `statGain`) | The two fighters start below the cap |
| tv82o | The test edited the shared mock world outside the lock every route takes (112 `mockLocked`); a route of another page could save an older copy over the edit | Every edit under the lock, the other pages synced after it |
| tv96f | Part 2 measured one fighter's Fast move in an all-CPU game; leaving `pause` woke the CPUs, and a CPU's own batch wrote into the counters | Measured on an all-human board that idles; frame waits and batches counted directly |
| tonl89p | The mock counts lookups per wall-clock minute (180 `mockLook89`); a minute boundary inside the loop restarted the count | The page's clock is held still for the loop |
| tonl80 | A room setting is a request run by `onlDo` (112), which drops a change made while the previous one is still running; the test made three, 500 ms apart | Wait for each change to show in the room |
| tv100p | The same-S comparison tripped on `S.musicPick`, the audio's theme choice (Math.random, read by no rule) | Both music keys are left out, like the other display-only keys |
| tmgr54 | The fixture's free agent ignored `payJoinOffer`'s own filter: an injured agent gets no offer, so there is no card to click | The same filter as the game's pool |
| tv91a | The pump queues until the first note at or past now + 1 s, so the reading is legitimately up to 1 s + one note step (60/bpm/2) | The bound is read from the page's tempo |
| tv107c | A walker's facing is set by the glide inside the city's draw; the test sampled after a fixed 60 ms | Wait for the frame that took the step |
| tv111c, tv111s | A cached picture that missed 3 draws in 4 rests for 60-120 board draws, doubling (420 `rg111Hist`); the live play before the measured still board could leave the decals picture resting through the whole window | The rests are cleared at the start of the measured stretch (as SHOT does) |
| tv111c (second fault, 1 in 20: "camera holding … stillHit 0", rarer "camera moving … movHit 0") | The same rest rule keeps a HISTORY of the last 4 draws (`E.h`): one miss left from live play plus the two misses the comparison itself needs (camera moving, then the build of the screen picture) make 3 in 4, so the entry rests right after the build and the third draw is live. And while a CPU action runs (`S.busy`) the pieces change from draw to draw even with the clock frozen, so a picture just built is never reused | SHOT clears the history together with the rests, and waits (bounded, loud on time-out) for a moment when no action runs before it freezes the clock; the draws that follow are synchronous |
| tv117asave | 3.5 s after the page loads the game fills the regular spectators up to 140, one saved row at a time (50-v48 `seedEmpireCrowd`). The 'restore' case compared the saved crowd before and after, and a restore that runs across the seeding is refused by its own "data changed" guard (435) | The case waits until the 140 are in the cache and every one is stored |
| tv93a | An icon-only button of a rebuilt action bar gets its spoken name from the accessibility module up to 150 ms later (220, a timer after the nodes are added); the test scanned once | ONE in-page poll (up to 5 s) returns the first scan with every visible button named, or the last scan with the offenders; a wait followed by a separate scan still raced (1 in 20 on CI), because a turn change can rebuild the bar between the two |

**tv96m, located and repaired 2026-12-25** (check 8 "one fighter on a card clears it at once"; the "slow runner" reading of 12 December was wrong): the test cleared the card but not `night.auto95`, then pushed the first healthy fighter into the Undercard; 432's `v115bClean` rightly takes an auto-listed fighter rated over the band off again at the next redraw. It depends on the world drawn: 8 of 20 worlds failed. The test now picks a bout whose band takes the fighter: 66 of 66 worlds, 9 of 9 runs. No assertion changed.

**tv107s, located and repaired 2026-12-26** (W2 "a suggested tile does not redraw the board every frame; the pulse ring shows"; found by the specialist session, fails on the frozen beta's page too): the test puts a suggested tile on the board by hand; the panel refresh that follows late-loaded portraits (`p95Patch` → `render` → `guideAfterRender`) then works the tile out anew and clears it, as in the game. 8 of 9 runs failed in this container on 26 December. The test now waits for 1.5 s without a `render()` first: 6 of 6. No assertion changed.

Not located, unchanged (tv96m, named below, is the paragraph above): tonl83u, tonl80r (several windows vote within a 20 s timer; under load they fail differently each time), tv96m
(0 failures in 20 local runs). No recent failure on record: tv91r, tv86, tv91n.

Rules for a new test, from these:
- **Dice-dealt fixtures** (a Manager world, a roster, a free agent): seed the world (`T.boot(p,{seed})`) or force the precondition the assertion needs.
- **Ending a week / beginning a season**: answer the pending asks first; `endWeek()` returning false is a refusal by the rules, not a fault.
- **The online mock world** is edited only inside `mockLocked(...)`; `sync` the other pages before they act.
- **An online action** goes through `onlDo`: wait until the room shows it and `ONL.busy` is false before the next one.
- **Measuring a draw, a move or a counter**: `SPEED='pause'`, or a board where nobody else moves. Any other speed wakes the CPUs.
- **A rule that reads the wall clock** (per minute, per day): hold the page's `Date.now` for that stretch.
- **A value written inside a draw** is sampled after that frame (a `requestAnimationFrame` loop on the state), not after a fixed wait.
- **A cache-hit assertion** first clears the caches' rests (`until = 0`).
- **Every `goto` and `reload`** carries the 90 s the suite uses; the 30 s default is too short on a loaded machine.
- **The game's own timers after load** (the regulars seeded at 3.5 s, names given to new buttons after 150 ms): a before/after comparison of saved data, or a one-shot scan of the page, waits for that work to be over first.
- **A wait and the check it protects are ONE step in the page** when the page can change between two round trips: poll inside one `evaluate` and return what the last poll saw.
