# Arena work queue

The copy on `origin/wip/astra-oversight` is authoritative. Read [PROCESS](PROCESS.md) before claiming work. Timestamps use UTC. See [roadmap](../tools/plans/ROADMAP.md) and [handoff](../tools/plans/HANDOFF.md).

## 17 December 2026 · Astra leads v1.17a candidate verification

| ID | Status | Owner | Branch | Scope and next check |
| --- | --- | --- | --- | --- |
| A0 | Integrated | Astra | wip/astra-oversight | Coordination and pinned helper e886996 + 28ab1f4. Integrated on the candidate only. |
| A1 | Integrated | Astra | wip/astra-v117a-saves | F1, F2, F3 and F5 in 9090dcb, including Claude draft 4f99752. Picked as 3e9620b. Do not merge the draft again. |
| A1.5 | Built | Astra | wip/astra-v117a-integration | v1.17a at e6ae54f. Save upgrade and fresh restore passed. Full CI and WebKit below. |
| A2 | Tested | Astra | wip/astra-infrastructure | CI 4f5b6cb, Ranked and stack checks 86bb4b3, helper v22 + tests 21c683b. Independent of A1. Both hosted checks passed. |
| A7 | Proposed | Unassigned | none | [Studio workflow and art study](audits/astra/STUDIO.md). No changes to the game. |

The owner approved A1.5 and A2. One Astra lead coordinates builders. Both topics start at Claude integration `1ac9574` with A0 picked as `5ac597c` then `3606f06`. Check the work-branch batons before changing files. Leave Claude integration, the original save draft, main and releases in place. No deployment approved.

## Claude lead · start here

```sh
git fetch origin '+refs/heads/wip/astra-*:refs/remotes/origin/wip/astra-*' refs/heads/claude/flavius-game-improvements-yg8qx0:refs/remotes/origin/claude/flavius-game-improvements-yg8qx0
git show origin/wip/astra-oversight:docs/QUEUE.md
git show origin/wip/astra-oversight:docs/PROCESS.md
git show origin/wip/astra-v117a-integration:tools/plans/HANDOFF.md
git show origin/wip/astra-infrastructure:tools/plans/HANDOFF.md
```

The earlier three-pick plan is superseded by the complete [v1.17a candidate](https://github.com/Dsoto1/arena/commit/e6ae54f). Check [449 tests](https://github.com/Dsoto1/arena/actions/runs/50099199203) and [WebKit over HTTP](https://github.com/Dsoto1/arena/actions/runs/50099206843). The candidate contains helper v21. Keep the exact tested game on this branch for the owner's beta. Do not use bare beta while the default integration ref carries v1.17.

Review [A2](https://github.com/Dsoto1/arena/compare/3606f06...21c683b) separately. Both [offline deployment tests](https://github.com/Dsoto1/arena/actions/runs/50101130938) and [repeated CI sample](https://github.com/Dsoto1/arena/actions/runs/50101185938) passed. In a detached rehearsal the A2 tools replayed the v1.17a rules in 67 turns, build `c8a83df6b318`. The rebuilt page matched the candidate byte for byte. No AWS operations. Keep the lead's own BATON and handoff when promoting changes.

### Evidence from the Astra branches

- The final `tv117asave` (64 Chromium checks) and `tv117min` run passed together without retries. A separate 390 × 844 Spanish run hit an actual browser quota limit late in restore, preserved the original career byte for byte, then rescued a failed Manager save in a downloaded file and verified a later successful restore survived reload.
- The broader development run passed `tv109w tv102f tv100rp tv93k tv92t tg tnames tcr tmgr49 tv51 tcls tv76 tupd76 tdel76 tv88h tv99d tv100in tv102d`. `tv117min` first saw a stale page snapshot after a rebuild and passed against the matching build. The separate `tver51` UI check upgraded a v0.43 career.
- The local browser blocks standalone file URLs. The web portions of `tv84` passed separately. The standalone button logic passed an isolated check. Run the complete original test in CI.
- Translation part 162 passed all 56 translations. The language-pack check reports zero broken placeholders and stays within its existing ceilings. The identifier scan, test list and minified build passed.
- Rehearsed the three changes below on a detached clean checkout of `1ac9574`. The rebuilt game matched A1 byte for byte (SHA-256 prefix `3844e6caf00f`). The integration baton was unchanged. This was a local rehearsal only.
