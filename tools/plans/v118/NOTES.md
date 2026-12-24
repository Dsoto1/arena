# v1.18 release preparation and what follows — his answers of 2026-12-24

Source: the health review of the frozen v1.18 beta (`origin/wip/astra-oversight:docs/audits/claude/c2-health/REPORT.md`, finding ids in
brackets). The lead put eight decisions to him, each with a pick. **His answer: "Approve all picks" = 1a 2a 3a 4a 5a 6a 7a 8a.**
The beta stays frozen: the four builds are on separate branches, nothing is merged into integration, nothing is deployed.

## FIXES and tooling (no new feature)
1. **1a · the way back on release day [S4].** A fall-back build: the v1.17 game under a number above 1.18, prepared and tested on
   `wip/claude-fallback`, plus the rollback notes corrected. REPLACES the rollback command (`bash flavius.sh release 1.17`, release workflow of
   v1.03) as the recovery for a problem in the game page: the v0.76 newer-version guard (109-v761) makes the older page refuse to save in any
   browser that has run the newer one. The guard stays.
2. **2a · release helper v25 [I1].** On `wip/claude-helper25`: free-space check raised to the measured need, the art uploaded straight from the
   checkout (no staging copy), the two stale messages corrected, a warning when a named older release is asked for.
3. **3a · test tooling, no game change [R1 R2 R3 R6].** On `wip/claude-tests`: the WebKit job split into "must pass" (adding the three zoom
   tests) and "known runner limits" — REPLACES the single list of v1.16; tests served the page over http — REPLACES "tests open the game from
   a file"; the ten flakiest tests repaired, tests only, intent kept; one full CI run.
4. **4a · the shade edge beside Flavius' banner [B7, queue row A12-shade].** Built to Astra's direction of 2026-12-20 on `wip/claude-shade`,
   for v1.18a. One module, one kill switch.

## Planning answers (documents)
5. **5a · order after v1.18**: v1.18 release (rehearsal first) → v1.18a (shade edge, his beta notes, test reliability) → v1.19 board
   performance on Safari, second pass (after C3) → v1.20 Enhanced Soldier in the game, Classic stays the default (after C4 and Astra's art
   sign-off) → later: the other classes one release each, the build split, the invite link. Each release still needs his go and its own beta.
6. **6a · lobby invite link `#join=<room>`** (approved 2026-11-06, not built): after v1.19.
7. **7a · this month's Infamis board stays out of backups** on purpose [S1].
8. **8a · housekeeping**: fully built planning files archived; the eight dead branches deleted.

## Still his
- The device pass on the frozen beta (iPhone, iPad, Mac Safari) and his beta notes.
- The go for the v1.18 release, for integrating any of the four branches, and for v1.18a.
