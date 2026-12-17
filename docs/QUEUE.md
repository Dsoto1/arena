# Arena work queue

The copy on `origin/wip/astra-oversight` is authoritative. Read [PROCESS](PROCESS.md) before claiming work. Timestamps use UTC. See [roadmap](../tools/plans/ROADMAP.md) for direction and [handoff](../tools/plans/HANDOFF.md) for the last session.

## 17 December 2026 · ready for Claude review

| ID | Status | Owner | Branch | Scope and next check |
| --- | --- | --- | --- | --- |
| A0 | Tested | Astra | wip/astra-oversight | Review e886996 and 28ab1f4. Verify installed helper at next approved beta. |
| A1 | Tested | Astra | wip/astra-v117a-saves | Review 9090dcb for v1.17a F1, F2, F3 and F5. Keep wip/v117a-saves as the original draft. |

Both branches start at Claude integration `1ac9574`. No open Astra claims. Claude lead has the next review. Integration, beta and release are pending.

## Claude lead · start here

Fetch the current state even if the local worktree predates Astra.

```sh
git fetch origin refs/heads/wip/astra-oversight:refs/remotes/origin/wip/astra-oversight refs/heads/wip/astra-v117a-saves:refs/remotes/origin/wip/astra-v117a-saves
git show origin/wip/astra-oversight:docs/QUEUE.md
git show origin/wip/astra-oversight:docs/PROCESS.md
```

**A0** · [e886996](https://github.com/Dsoto1/arena/commit/e886996) and [28ab1f4](https://github.com/Dsoto1/arena/commit/28ab1f4), in order. The canonical queue stays on this branch. The instructions and startup hook go to integration. Tested cached startup output and selection of default beta, explicit beta, missing branch, update, downgrade, numbered release and rollback. [GitHub deploy-scripts passed](https://github.com/Dsoto1/arena/actions/runs/50092599095). No AWS changes.

**A1** · [9090dcb](https://github.com/Dsoto1/arena/commit/9090dcbaa5123e76bc59fd775831e347b8c2343f) carries forward Claude's [original draft](https://github.com/Dsoto1/arena/commit/4f99752d5d7b55ff6a605ff6887624969842dbca). Read the [save notes and limitations](https://github.com/Dsoto1/arena/blob/wip/astra-v117a-saves/tools/plans/v117a/NOTES.md). Leave the old draft unmerged.

### Evidence from the Astra branches

- The final `tv117asave` (64 Chromium checks) and `tv117min` run passed together without retries. A separate 390 × 844 Spanish run hit an actual browser quota limit late in restore, preserved the original career byte for byte, then rescued a failed Manager save in a downloaded file and verified a later successful restore survived reload.
- The broader development run passed `tv109w tv102f tv100rp tv93k tv92t tg tnames tcr tmgr49 tv51 tcls tv76 tupd76 tdel76 tv88h tv99d tv100in tv102d`. `tv117min` first saw a stale page snapshot after a rebuild and passed against the matching build. The separate `tver51` UI check upgraded a v0.43 career.
- The local browser blocks standalone file URLs. The web portions of `tv84` passed separately. The standalone button logic passed an isolated check. Run the complete original test in CI.
- Translation part 162 passed all 56 translations. The language-pack check reports zero broken placeholders and stays within its existing ceilings. The identifier scan, test list and minified build passed.
- Rehearsed the three changes below on a detached clean checkout of `1ac9574`. The rebuilt game matched A1 byte for byte (SHA-256 prefix `3844e6caf00f`). The integration baton was unchanged. This was a local rehearsal only.

## Handoff

After fetching, check the current queue and integration baton. On the lead's clean, up-to-date integration branch, review these commits before applying them in order. Leave the queue and work branch baton commits on their own branches.

```sh
git cherry-pick -x e886996 28ab1f4 9090dcb
BUILD_REQUIRE_MIN=1 sh build.sh
node tools/smartreg.js --dry
```

At this base the smart plan selects all 449 tests because Store is widely used. Confirm the combined GitHub run actually starts. Preserve the full regression gate for release and the owner's beta sign-off. Include Safari and a real standalone build. Only the owner authorizes a release. The installed CloudShell helper may still be v20. Avoid bare beta and update until v21 is installed. At the next authorized beta after integration use `bash flavius.sh beta claude/flavius-game-improvements-yg8qx0`.

## Later

A2 CI and deploy verification, A3 WebKit investigation, A4 safe split, A5 first match and access, A6 Manager guidance, A7 Studio drafts and A8 multiplayer reliability remain outside this assignment. See [findings](audits/astra/FINDINGS.md). Existing release decisions stand.
