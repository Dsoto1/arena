# Arena work queue

The copy on `origin/wip/astra-oversight` is authoritative. Read [PROCESS](PROCESS.md) before claiming work. Timestamps use UTC. See [roadmap](../tools/plans/ROADMAP.md) for direction and [handoff](../tools/plans/HANDOFF.md) for the last session.

## Current claims

| ID | Status | Owner | Branch | Scope and next check |
| --- | --- | --- | --- | --- |
| A0 | Claimed | Astra | wip/astra-oversight | Agent instructions, startup, queue, audit, roadmap, handoff, deploy branch default and offline tests. Verify old helper rollout. |
| A1 | Claimed | Astra | wip/astra-v117a-saves | Finish v1.17a F1, F2, F3 and F5 from Claude 4f99752. Hold duplicate work on wip/v117a-saves. Test failure and recovery paths. |

Both branches start at Claude integration `1ac9574`. Astra owns the A0 documentation, hook and deployment helper, plus the A1 Store, Manager, Settings, match, gladiator, Studio and related save callers, translations, build, generated page and tests. One coordinated session. No release authorized.

## Handoff

Claude lead should review A0 first, then A1. Use the feature commits listed here when ready, excluding branch-local baton and queue history. Check the integration diff and run one combined smart regression. The owner plays the beta and decides on release. With helper v20 specify `bash flavius.sh beta claude/flavius-game-improvements-yg8qx0` and avoid automatic update.

## Later

A2 CI and deploy verification, A3 WebKit investigation, A4 safe split, A5 first match and access, A6 Manager guidance, A7 Studio drafts and A8 multiplayer reliability remain outside this assignment. See [findings](audits/astra/FINDINGS.md). Existing release decisions stand.
