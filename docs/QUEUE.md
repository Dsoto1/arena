# Arena work queue

The copy on `origin/wip/astra-oversight` is authoritative. Read [PROCESS](PROCESS.md) before claiming work. Timestamps use UTC. See [roadmap](../tools/plans/ROADMAP.md) for direction and [handoff](../tools/plans/HANDOFF.md) for the last session.

## 17 December 2026 · Astra leads the 1.17a candidate

| ID | Status | Owner | Branch | Scope and next check |
| --- | --- | --- | --- | --- |
| A0 | Tested | Astra | wip/astra-oversight | Review e886996 and 28ab1f4. Verify installed helper at next approved beta. |
| A1 | Tested | Astra | wip/astra-v117a-saves | Review 9090dcb for v1.17a F1, F2, F3 and F5. Keep wip/v117a-saves as the original draft. |
| A1.5 | Claimed | Astra | wip/astra-v117a-integration | Base 1ac9574 + A0/A1. Badge, notes, languages, generated game and site assets. Full regression, saved games, WebKit and owner beta preparation. |
| A2 | Claimed | Astra | wip/astra-infrastructure | Base 1ac9574 + A0. tools/ci, workflows, deployment scripts and recovery checks. Offline tests first. |

Owner approved both phases. One Astra lead coordinates builders. Please leave the work branches and Claude integration untouched until handoff. No deployment approved.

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

The prior three-pick plan is superseded. Astra is assembling one release candidate with the save fixes. Infrastructure will stay separate. Await exact hashes and checks here. A3 through A8 are still proposals.
