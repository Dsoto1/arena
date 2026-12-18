# Arena work queue

The copy on `origin/wip/astra-oversight` is authoritative. Read [PROCESS](PROCESS.md) before claiming work. Timestamps use UTC. See [roadmap](../tools/plans/ROADMAP.md) and [handoff](../tools/plans/HANDOFF.md).

## 17 December 2026 · v1.17a awaits the owner’s beta

| ID | Status | Owner | Branch | Scope and next check |
| --- | --- | --- | --- | --- |
| A0 | Integrated | Astra | wip/astra-oversight | Coordination and pinned helper e886996 + 28ab1f4. Integrated on the candidate only. |
| A1 | Integrated | Astra | wip/astra-v117a-saves | F1, F2, F3 and F5 in 9090dcb, including Claude draft 4f99752. Picked as 3e9620b. Do not merge the draft again. |
| A1.5 | Tested | Astra | wip/astra-v117a-integration | v1.17a at e6ae54f. 449/449 passed. WebKit zoom and parallel startup remain open. Owner beta pending. |
| A2 | Tested | Astra | wip/astra-infrastructure | CI 4f5b6cb, Ranked and stack checks 86bb4b3, helper v22 + tests 21c683b. Independent of A1. Both hosted checks passed. |
| A7-model | Tested | Astra | wip/astra-aulus | [d3e2b88](https://github.com/Dsoto1/arena/tree/d3e2b887c6955886c615834c3625bfef8ad37bf1/tools/plans/poser/aulus) from 3606f06. Tools only. Aulus with Vesper, eight angles, four matched board pairs, five targeted passes including three HTTP retries. [Handoff](https://github.com/Dsoto1/arena/blob/wip/astra-aulus/tools/plans/HANDOFF.md). Owner review next. One fitted pose. No runtime changes, weapon fix or roster bake. |
| A7-body | Tested | Astra | wip/astra-human | [6379f9a](https://github.com/Dsoto1/arena/commit/6379f9a9f6c6fbd3ac74eb7e3278ce658259ee55) from 08deaaf, depends on A7-model d3e2b88. Opt-in rig92 body, Studio bundle, matching metadata and Aulus study. Minified build, 7 scoped tests, 3 skinning poses, 8 idle facings, 4 board pairs and 2 viewer widths passed. Stock geometry unchanged. [Handoff](https://github.com/Dsoto1/arena/blob/wip/astra-human/tools/plans/HANDOFF.md). Owner visual review next. One fitted pose, offline bake cost, motion unproven. No rollout. |
| A7-grip | Tested | Astra | wip/astra-grip | [7754814](https://github.com/Dsoto1/arena/commit/7754814fe37b1d458660aec68e510a120a3f97a8) from bd1cfb1, after A7-model d3e2b88 and A7-body 6379f9a. Vesper and Sol, physical hand assignments, Labrys and crossbow support, Studio shapes and board grip overrides, generated bundle/page, Grip viewer and tests. Minified build, deploy helper, 4 focused tests, 52 mounts, 728 slot combinations checked programmatically, 4 board captures and both viewer sizes passed. tv93k and tv106l passed. tv112f timed out then passed, tv101f missed walk frames then passed on isolated retry. [Handoff](https://github.com/Dsoto1/arena/blob/wip/astra-grip/tools/plans/HANDOFF.md). Owner review next. Lead to check moving contact and rerun timing tests before rollout. No rebake, merge or deployment. |
| A7-motion | Tested | Astra | wip/astra-motion | [766f183](https://github.com/Dsoto1/arena/commit/766f1831ef237bd52607d9f851ddec8c4432b670) then [05f86ab](https://github.com/Dsoto1/arena/commit/05f86ab0fa07be54f323d772d37fef8506902fd2) from 0c42667 after A7-grip. Only tools/plans/poser/aulus. Private two-angle strike and block study on a staged board. Minified build, deploy helper, tgripRig, tv100g, native cell stepping, 72 fitted poses and player checks passed. Stock slash and thrust fell short on these models. Fitted contacts within one pixel. Rigid cloak and discrete contact checks. Owner reviews timing before any game proposal. No release or blockers. [Handoff](https://github.com/Dsoto1/arena/blob/wip/astra-motion/tools/plans/HANDOFF.md) |
| A7-sword | Tested | Astra | wip/astra-sword | [b46be25](https://github.com/Dsoto1/arena/commit/b46be258adfe3e48777503c918749e7e117999d7) then [8db93aa](https://github.com/Dsoto1/arena/commit/8db93aae5376bf381fb8caec490b0fe82e007544) from 45fc73e (A7-motion). Only tools/plans/poser/aulus. Blue fighter now cuts into a high guard. Minified build, offline deploy helper, tgripRig, tgripA7, all 72 fitted poses, edge contact and player checks passed. Deliberately flat strike rejected. Owner reviews the staged cut before any live gameplay work. No blockers or deployment. [Handoff](https://github.com/Dsoto1/arena/blob/wip/astra-sword/tools/plans/HANDOFF.md) |
| A7-shield | Tested | Astra | wip/astra-shield | [fbb1fcd](https://github.com/Dsoto1/arena/commit/fbb1fcddd90c462dff0567c9a3beba1f4e78ddb2) from 9340719. Only tools/plans/poser/aulus. Both round guards, combat mantle and same-frame comparison. Build, dry plan, deploy helper, 72 poses, two cameras, player, tgripRig, tgripA7, tv100g and tv102e passed. tv101f missed walk frames during rendering and passed alone after export. Sampled cloth and contact only. [Handoff and dependencies](https://github.com/Dsoto1/arena/blob/wip/astra-shield/tools/plans/HANDOFF.md). Owner visual review next. No live changes or deployment. |
| A7-impact | Claimed | Astra | wip/astra-impact | From fcb6ba3. Owner likes A7-shield and requested weight and impact on the board. Revise the staged exchange in tools/plans/poser/aulus. Check both strikes, planted feet, guards and recovery. No blockers or release. |
| A7 | Proposed | Unassigned | none | [Studio workflow and art study](audits/astra/STUDIO.md). No changes to the game. |

The owner approved A1.5 and A2. Astra completed the approved branch work. A7-model is separate from the wider Studio proposal. Both topics start at Claude integration `1ac9574` with A0 picked as `5ac597c` then `3606f06`. Check the work-branch batons before changing files. Leave Claude integration, the original save draft, main and releases in place. No deployment approved.

## Claude lead · start here

```sh
git fetch origin '+refs/heads/wip/astra-*:refs/remotes/origin/wip/astra-*' refs/heads/claude/flavius-game-improvements-yg8qx0:refs/remotes/origin/claude/flavius-game-improvements-yg8qx0
git show origin/wip/astra-oversight:docs/QUEUE.md
git show origin/wip/astra-oversight:docs/PROCESS.md
git show origin/wip/astra-v117a-integration:tools/plans/HANDOFF.md
git show origin/wip/astra-infrastructure:tools/plans/HANDOFF.md
```

The earlier three-pick plan is superseded by the integrated [v1.17a candidate](https://github.com/Dsoto1/arena/commit/e6ae54f). [All 449 tests](https://github.com/Dsoto1/arena/actions/runs/50099199203) passed on the first attempt. [WebKit over HTTP](https://github.com/Dsoto1/arena/actions/runs/50099206843) passed 8/11, including save safety. The hover-cost test [passed on isolated rerun](https://github.com/Dsoto1/arena/actions/runs/50107722247). Startup and zoom also failed on the [prior v1.17 run](https://github.com/Dsoto1/arena/actions/runs/49424646466). Keep these open for A3. Do not weaken the tests.

**Next** · Owner beta from `bash flavius.sh beta wip/astra-v117a-integration` in CloudShell. Confirm v1.17a, use disposable saves and check on a physical iPhone. Avoid bare beta while the default integration ref carries v1.17. No production changes until the owner plays it and approves release. See the [candidate handoff](https://github.com/Dsoto1/arena/blob/wip/astra-v117a-integration/tools/plans/HANDOFF.md) for picks and the [checklist](https://github.com/Dsoto1/arena/blob/wip/astra-v117a-integration/tools/plans/v117a/NOTES.md) for recovery cases.

Review [A2](https://github.com/Dsoto1/arena/compare/3606f06...21c683b) separately. Both [offline deployment tests](https://github.com/Dsoto1/arena/actions/runs/50101130938) and [repeated CI sample](https://github.com/Dsoto1/arena/actions/runs/50101185938) passed. In a detached rehearsal the A2 tools replayed the v1.17a rules in 67 turns, build `c8a83df6b318`. The rebuilt page matched the candidate byte for byte. No AWS operations. Keep the lead's own BATON and handoff when promoting changes.

### Evidence from the Astra branches

- All 64 save checks passed in Chromium and WebKit. On both engines a career, custom character and two-seat match made on v1.17 survived both in-place upgrade and restoration into a fresh profile. The earlier Spanish 390 px quota exercise preserved the original career after a late failure.
- The v1.17a release build passed hygiene, screenshot and minification checks. Part 162 (56 translations) and part 163 (35) passed with zero broken placeholders. The standalone scripts checked and embedded menu, card and logo opened locally over HTTP. The complete original standalone test `tv84` passed on GitHub.
- Replayed the eight actual Chromium shards using A2 on a disposable checkout. Its reporter and history merge accepted 449 records without retries. The prior 98-test run with a replaced shard also passed, and withholding shard 4 caused the report to fail.
- The Claude startup summary now includes fractional IDs. This is `17bffe8` here, `f4c11a1` on the candidate and `5afc4c1` on A2. Carry only one copy. A2's [handoff](https://github.com/Dsoto1/arena/blob/wip/astra-infrastructure/tools/plans/HANDOFF.md) covers installation limits and [recovery](https://github.com/Dsoto1/arena/blob/wip/astra-infrastructure/docs/recovery.md).

A3–A8 remain proposals. The [Studio study](audits/astra/STUDIO.md) describes a pilot. Preserve all current creators and the decision to defer sharing.
