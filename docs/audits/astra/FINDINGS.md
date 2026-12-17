# Arena findings and acceptance checks

[Review baseline](MASTER.md) · [Current queue](../../QUEUE.md) · [Original save audit](../../../tools/plans/v117/AUDIT-saves.md)

## A0 Branch selection

Helper v20 [selected the newest work by timestamp](https://github.com/Dsoto1/arena/blob/1ac95743d3a0cbc5dadd608b07c0dc333ab04505/tools/deploy/flavius.sh#L377-L397). Publishing notes or an unfinished save build could redirect beta or helper updates. Check [offline branch selection](../../../tools/ci/deploy-branches.test.sh) with newer side branches, an explicit beta override and an unavailable integration branch. Confirm the installed helper version separately.

## A1 Save integrity

**Highest risk — F2 restore.** In a disposable Chromium profile, save career A, snapshot it, substitute career B and add a 6,000,000-character preference to exceed quota. Both [v1.17](../../../src/ui/12-settings.js#L261-L266) and the [draft](https://github.com/Dsoto1/arena/blob/4f99752d5d7b55ff6a605ff6887624969842dbca/src/meta/435-v117asave.js#L48-L59) left B in place of A with the preference missing. The draft said nothing was deleted. Its [original test](https://github.com/Dsoto1/arena/blob/4f99752d5d7b55ff6a605ff6887624969842dbca/tools/tests/tv117asave.js) failed the first write, missing this later failure.

| Scope and evidence | Acceptance check |
|---|---|
| **F2** Restore writes span collections and settings. | Fail the first write, a later collection, a same-ID replacement, a preference and cleanup. Check original values, including after reopening. On failure stop, report any incomplete recovery accurately and avoid automatic reload. Healthy restore replaces the intended data and reloads. |
| **F1** [Store](../../../src/meta/10-meta.js#L22-L35) returns false for both successful local writes and failures. | Distinguish quota errors from local success, database fallback and deliberate skips. Check one visible warning per session, failure details, an actionable backup and a successful retry. Avoid patching the browser's storage prototype. |
| **F3** [Imports](../../../src/audio/51-v49.js#L119-L126) and [gladiator records](../../../src/ui/11-extra.js#L396) can claim success after a failed write. | Check imports, Studio, Manager, gladiator flags, match autosave and resume pointers against actual results. Test a failure followed immediately by a valid save in English and a translated locale. A timer or English text match cannot establish success. |
| **F5** [Snapshot reads](../../../src/ui/12-settings.js#L244-L246) can silently substitute empty data. [Manager](../../../src/manager/17-manager.js#L96-L98) delays writes by 400 ms. | Refuse incomplete backups from every entry point without an unhandled rejection. Queue a change for career A, write B, hide then leave before 400 ms. Verify exactly one flush of the latest A and intact B. |

## Later review targets

These observations support planning. See the [queue](../../QUEUE.md) for approval status.

| Area | Evidence and check |
|---|---|
| **A2 CI and releases** | [Report](../../../tools/ci/report.js) reads only artifacts that arrived. Compare expected shards with the newest complete results and reject missing output. [Status](https://github.com/Dsoto1/arena/blob/1ac95743d3a0cbc5dadd608b07c0dc333ab04505/tools/deploy/flavius.sh#L306-L310) can print red and exit successfully. Test failure exit codes, interruption and recovery offline. Smoke-test the [standalone](../../../tools/mkshare.py) and [Ranked rules package](../../../server/deploy.sh#L55-L60) against the same build. |
| **A3 Safari** | The [WebKit probe](../../known-issues.md) stayed on 1× sheets. Capture source rectangles before and after forced 2× promotion at DPR 2. Reproduce the reported corpse clipping before changing rendering. |
| **A4 Startup** | Three cold Chromium runs on the compressed v1.17 page at 390 × 844, 4× CPU slowdown, 1.6 Mbps and 150 ms latency reached welcome in 29.8 s (median). HTML completed in 12.32–12.38 s. Repeat the same profile for the [v1.18 safe split](../../../tools/plans/v117/NOTES.md) and verify wrapper order, first action, offline play and replay parity. |
| **A5 First match** | The guided match showed Action while the [board summary](../../../src/ui/220-v93a11y.js#L51-L64) still described Resolve. Compare phase, tile, costs and legal targets after a move with keyboard, touch and reduced motion. Extend [first-hour](../../../tools/tests/tv100fh.js) and [accessibility](../../../tools/tests/tv93a.js) coverage. |
| **A6 Manager** | [Weekly estimates](../../../src/manager/88-v68.js#L12-L14) omit the [patron payment](../../../src/manager/427-v112econ.js#L21-L28). Compare eligible and excluded weeks with the ledger. The [guide](../../../src/lessons/308-v100first.js#L105) pointed to locked Simulate before departure. Check the next available action on phone and desktop. |
| **A7 Studio** | Rename a character, switch to Classes, then return. The [tab change](../../../src/studio/15-custom.js#L702) [resets the draft](../../../src/studio/15-custom.js#L367-L368). Check preservation or an explicit discard choice, without silently saving. |
| **A8 Multiplayer** | Two named Hot Seat players still encountered the [seat 3 validation](../../../src/playnow/158-v88hs.js#L192). Check how players find and resolve the missing name or CPU option on a phone. Keep the [existing lobby invitation exception](../../decisions.md) separate from broader online work. Verify infrastructure and recovery independently of offline beta. |
