# Arena recovery

Stop the rollout. Record UTC time, last successful step, intended and last good release commits, affected modes and the first failure. Keep credentials, infrastructure IDs and player data out of logs shared with the team. Follow [the release process](PROCESS.md) for owner approval. **Redeploying a release changes code. It cannot undo player writes.**

## Rehearse offline

From the repository root, with no credentials or player saves needed, run

```sh
bash tools/ci/deploy-branches.test.sh
bash tools/ci/deploy-status.test.sh
bash tools/ci/server-package.test.sh
node tools/ci/recovery.test.js
```

The shell tests substitute local clients for GitHub and AWS. Check that a simulated interruption fails, a stale page fails and a clean retry succeeds. The Node check inspects [template declarations](../server/template.yaml) and reloads synthetic data into a separate memory store. The recovered house should show 50 coins and its gladiator. The source should still have 80 coins after rejecting a stale write. These checks leave live backups and restore times unverified. `DRY=1` alone still makes external calls.

## Browser saves

Manager careers and local matches live in the player's browser. Keep the original tab and storage intact. Use **Saves → Backups → Download a backup now** and preserve previous files. Test a copy via **Restore or manage backups** in an empty browser profile with a compatible build. A whole-game restore replaces other local saves. Check the career week, treasury, roster and match slots again after reload. If anything is missing or the build reports a newer save, stop. Keep the original data and use a compatible fix.

## Interrupted release or broken build

1. In the owner's CloudShell, check `bash flavius.sh status` and read every warning. Compare the page and `play/version.json` with the intended version. A failure after upload can leave a changed server, page or ZIP. If CDN propagation is pending, recheck before retrying.
2. Stop on an unstable stack, unknown data state or possible corruption. The A2 [deploy script](../server/deploy.sh) stops on a failed or unreadable stack. Older release branches can still skip failed resources or delete a failed first stack. Inspect their scripts before any rollback. Investigate before rerunning it. Review protocol, save compatibility, Ranked rules and shared sign-in changes before selecting an older build.
3. With owner approval, retry the same release or select a known good `release/vX.YY`. A release numbered below the one players already ran opens in their browsers but refuses to save (the newer-version guard); for a problem in the game page publish the prepared fall-back build instead, the older game under a higher number (`wip/claude-fallback`, its `tools/fallback/README.md`; lead's addition of 24 December 2026). Helper v22 ignores local ZIPs and `privacy.html` for a named release. For compatibility with older helpers use a clean directory. Run `bash "$HOME/flavius.sh" release X.YY` with the exact version, omitting the `v`. Check the fetched branch, commit and plan before confirming. A bare release can choose a newer build. The helper uses cached hashes to skip unchanged steps.
4. Recheck status, page version, standalone ZIP, site, server stamp, protocol, sign-in and Ranked mode. The offline beta cannot verify Online. Record discrepancies and leave verification open until resolved.

## Suspected Online data loss

- Coordinate a pause of writes from both the arena and Ranked verifier. Preserve the source. Use the stack's logical `Table` in `us-east-1` to identify the active table. Confirm live point-in-time recovery and the available UTC window separately. Neither `status` nor `audit` establishes that window. Stop if either is uncertain.
- For an owner-approved drill or incident, restore to a **new isolated table** at a known good time. Keep both Lambdas pointing to the original. Check primary keys, GSI1 ownership, linked profiles, Domus balances, gladiators and match verdicts against [the storage model](../server/src/store.js). Review expired rows, pending settlements and valid writes since the restore point.
- Record elapsed time and the unreconciled interval. Require a separately reviewed repair or cutover plan covering both Lambda bindings and permissions, TTL, backup protection, validation and fallback. The helper has no automatic data recovery step. Keep the shared Cognito configuration untouched. Never run cleanup during recovery.
