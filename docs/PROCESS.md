# Working together on Arena

The owner decides scope, rule changes, beta acceptance and release. One Claude session is the project lead: roadmap, integration, regression, release preparation and coordination. It is the only integration authority. When the owner activates a second Claude session, it is a specialist that works on its own `wip/` branch and reports through the queue. Astra directs art, modeling, animation and UX, works in its own branches and reviews independently. A builder works under its session lead. A proposal or a successful test never authorizes deployment. Team structure as of 24 December 2026, see [decisions](decisions.md).

## Start and claim

1. Run the commands in [AGENTS.md](../AGENTS.md). Read the top of `tools/plans/HANDOFF.md` on the integration branch, [decisions](decisions.md) from the bottom, [known issues](known-issues.md), the current release notes and the [review index](audits/astra/MASTER.md). The latest owner decision wins. Preserve previous decisions with a dated replacement when direction changes.
2. Use **one shared queue**, `origin/wip/astra-oversight:docs/QUEUE.md`. Ignore stale copies on work branches. The Claude startup hint only reads local Git refs. Fetch first, even if it shows no claims. Work from a clean branch with a current upstream. The baton is per branch. A free baton on one branch says nothing about work elsewhere.
3. One lead session at a time unless the owner explicitly delegates parallel work. Check both the current lead baton and active claims. In a separate checkout of `wip/astra-oversight`, fast-forward to origin and change only the queue row for the approved item. Include ID, state, owner, base, work branch, affected files, blockers and next check. Commit and push that row before editing. If a push races, fetch and recheck overlaps before reconciling. Never force push. The queue is shared metadata, so this brief update does not take a second work baton.
4. Astra uses `wip/astra-<topic>` off current integration. Claude uses its existing integration branch and isolated builders. Check `sh tools/baton.sh status` before work and use `sh tools/baton.sh take cloud` (or `vscode`) **on your own work branch**. This pushes a commit. One lead holds the session baton for its builders. Do not override someone else's claim or baton. Read-only reviews need neither.

## Build and hand off

- Follow [CLAUDE.md §§1–6](../CLAUDE.md). Keep source changes and tests together. Never hand-edit generated HTML. Use `BUILD_REQUIRE_MIN=1 sh build.sh`, `node tools/smartreg.js --dry`, search tests for affected selectors and text, then run targeted tests with `-j 2`. Record failures and skipped environments as well as passes. Test the deploy helper offline with `bash tools/ci/deploy-branches.test.sh`.
- Commit the feature separately from baton, queue and session notes. Publish the branch, exact feature hashes, diff scope, local test evidence, remaining risks and next owner in the queue. Update the current handoff on the work branch, push, then `sh tools/baton.sh give`. Confirm the remote tip and clean worktree. No PR unless requested.
- The lead fetches the two refs in AGENTS.md and the named topic, checks the base against integration and reviews the feature commits. For independent Astra branches cherry-pick the listed commits in order with `git cherry-pick -x <hash>`. Keep the lead's BATON, queue pointer and current handoff. For ordinary builder merges follow CLAUDE.md. Regenerate the page after integration and inspect the resulting diff.
- Record integration hash and **one combined smart run** on the lead branch. Astra pushes do not trigger the Claude regression filter. Check for an actual run, especially after a merge with a skip marker. Dispatch manually on the lead branch if needed. Require a full green release run and owner beta per CLAUDE.md §6. Update the queue at each real transition.

## Status and branches

Proposed → Approved → Claimed → Built → Tested → Integrated → Beta → Released → Verified. Tested means recorded scoped checks on a work branch. Integrated requires a lead commit. Beta requires a deployed test build. Released requires the authorized live release. Verified requires a separate check against that version. Record a blocker with a named next action at any step.

- `claude/flavius-game-improvements-yg8qx0` is integration. If the lead rotates, change the ref in AGENTS.md, here and in the helper and its test together. Raise FSH_VER.
- `wip/astra-oversight` holds the queue and review. `main` tracks released code. Preserve `release/v*` for rollback.
- The helper defaults beta and self-update to integration and stops if it is unavailable. An explicit topic beta cannot update the helper. The owner's CloudShell has run v24 since 20 December 2026. Release selection stays on numbered release branches.
- **While a beta is frozen** integration takes documents only, with `[skip ci]`. Game files, `assets/`, the built page and `tools/deploy` wait for the owner. A full CI run writes its regression state back only when the branch has not moved since the tested commit, so hold other pushes until its last job ends.
