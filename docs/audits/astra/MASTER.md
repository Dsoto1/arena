# Flavius Rule Arena • Astra review

**17 December 2026** · [Work queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) · [Findings and checks](FINDINGS.md) · [Roadmap](../../../tools/plans/ROADMAP.md) · [Handoff](../../../tools/plans/HANDOFF.md)

The owner approved A0, A1, A1.5 and A2 on separate Astra branches. The [Creator Studio study](STUDIO.md) is a proposal for A7. [The queue on `origin/wip/astra-oversight`](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) records current claims, branches and handoffs. A2–A8 require a separate go. A beta and production release remain separate decisions.

## What the evidence establishes

| Revision | Status | Evidence |
|---|---|---|
| [v1.17 on main](https://github.com/Dsoto1/arena/commit/2b828dd833c2b25df5ae91e9dde4d4aaa80766a3) | Shipped | The public game HTML matched this build byte for byte (SHA-256 prefix `45863116cdc5`). The [release run](https://github.com/Dsoto1/arena/actions/runs/48971445570) recorded 448 passes after retry. The report included a stale attempt. |
| [Claude integration base](https://github.com/Dsoto1/arena/commit/1ac95743d3a0cbc5dadd608b07c0dc333ab04505) | Post-release tooling | Includes the [shard timeout and retry changes](https://github.com/Dsoto1/arena/commit/de975770bf5a595d3a0dcc6b214ea876a61f2240). [Run 49026154609](https://github.com/Dsoto1/arena/actions/runs/49026154609) succeeded after retry. Missing artifacts still need a separate check. |
| [Original v1.17a draft](https://github.com/Dsoto1/arena/commit/4f99752d5d7b55ff6a605ff6887624969842dbca) | Partial implementation | The late restore failure in [A1](FINDINGS.md#a1-save-integrity) reproduced on this draft. Carry forward the useful changes selectively onto the integration base. |

## Review before integration

1. **[A0 coordination](FINDINGS.md#a0-branch-selection)** — Verify that both sessions find the same queue and the helper selects the intended beta. A local helper test cannot confirm which version is installed in CloudShell.
2. **[A1 saves](FINDINGS.md#a1-save-integrity)** — Check the [approved F1, F2, F3 and F5 scope](../../../tools/plans/v117a/NOTES.md) against the candidate. Preserve existing storage and compatibility. F4 migration remains out of scope.
3. Record the tested commit and results in the [queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md). The [regression workflow](../../../.github/workflows/regression.yml) runs on eligible `claude/**` pushes or manual dispatch. A `wip/**` push alone gives no CI result. Track integration, owner beta and live verification separately under the [Arena process](../../PROCESS.md).
