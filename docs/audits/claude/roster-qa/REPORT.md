# C12-qa: the complete printed roster, performance and QA

Claude, specialist session (performance and rendering), 28 December 2026. Measurements only: 436, 437, 446, 460 and flavius.sh were not changed.
Builds: `599ce923` (three printed fighters), `4ed805f2` (all eight), `ddb2d8d5` (files fetched ahead), `24d4a3c8` (each fighter appears on its own).
Linux, 4 cores, no graphics card: Chromium 159 and WebKit 26.6. **No physical Apple device and no Mac.** Probes `tools/ci/rosterqa.js` and `rosteropen.js` on `wip/claude-roster-qa` (`4477c4eb`), raw output in `out/`.
The probe's network is one shared first-come line, stricter than a real content network.

## Result
No finding here blocks the beta. One loading case is open (1), the rest are proposals.

## Findings, worst first
1. **One file list that never arrives keeps all eight as stock figures for the whole match** (`24d4a3c8`, reproduced by holding back one manifest). `load()` still awaits all manifests together, and a hanging request has no time limit. A refused file is caught, a hanging picture costs only its own fighter (7 of 8 shown). Proposal: a time limit on each manifest. Rare.
2. **Fallback figures at a cold opening: largely fixed.** Enhanced, time from the event's start until the first / last fighter shows its own art:

| Line | `599ce923` (3) | `4ed805f2` (8) | `24d4a3c8` (8) |
|---|---|---|---|
| 80 ms, 20 Mbit/s | 3.9 s | 5.2 to 5.9 s | 2.7 / 3.0 to 3.1 s |
| 150 ms, 5 Mbit/s | 10.3 s | 11.6 to 13.8 s | 8.2 / 8.9 s |
| 30 ms, 100 Mbit/s | 1.9 s | 2.5 s | not measured |

   The first turn begins after 4.3 s. At 80 ms every fighter is now there before it; before the fix they arrived during the first move.
3. **Resting pose on the first step, when you move at once or the line is slow.** After a pause of 4 s at 80 ms, fetching ahead removes it (255 ms to 0). Moving at once: still 0.5 to 0.6 s. At 150 ms and 5 Mbit/s, after the same pause: 0.9 to 1.3 s. Cause there: fetching ahead waits until no page is pending, and up to six attack and recovery pages come first, some for fighters whose turn it is not. That took 6 s. Proposal: the walk pages of the player whose turn it is before the attack pages of the others.
4. **Moving pages are thrown out and decoded again all through a match.** 160 s of computer turns, Enhanced: 177 thrown out, 601 resting-pose drawings (three: 45 and 168). Per fighter drawing the rate is about the same (3.3 against 3.0 %). Fetching ahead lowers it from 2.8 to 1.7 % in a paired run. **A larger budget does not help:** 28 instead of 20 MiB gave 166 thrown out instead of 180 and 273 resting poses instead of 281; Ultra with 36 MiB throws out 133 as well. There are 32 moving pages a fighter, one per clip and direction, about 390 MiB in all at Enhanced. So releasing the resting page of the kit not worn would hardly help either. What helps is decoding the right page earlier.

## Clean
- **Zoom and pan: 0 requests, 0 missing pages, 0 thrown out**, in Standard, Enhanced and Ultra, with Aulus and Cassius seated, in Chromium (`4ed805f2`, `ddb2d8d5`) and in WebKit (`ddb2d8d5`, Enhanced and Ultra).
- **Drawing at rest** 3.5 to 4.4 ms with eight, 3.6 to 5.0 with three. Zoom and pan steps: no difference.
- **Combat speed: no loss shown.** Eight against three, camera at rest: -7.7 % (standard error 2.9) and -5.0 % (3.8). But Classic against Classic, where nothing visible changed, gives -3.6 % (3.0): the matches drift apart. A loss of a few per cent is not excluded. Camera moving: +7.0 % (4.4) and -1.2 % (5.9). Fetching ahead: -2.6 % (2.1) and -3.0 % (5.9).
- **Memory: no increase.** Page process at the end of one match, hands lost and restored about every 18 s, one run each: 1533 MiB for eight Enhanced, 1548 with fetching ahead, 1829 for three Enhanced, 1785 for eight Classic. Fighter pages never above 20.0 MiB, all released in the menu. The growth during a match is older than this work and is there in Classic.
- **Trouble during an opening** (`24d4a3c8`): quality changed there and back, Classic and back, a new match: 8 of 8 at the end, no errors, nothing left loading. A change of quality while fighters are arriving sends those already shown back to stock figures for about a second.
- `tfitSeats` passes on `4ed805f2` and `ddb2d8d5`, `tfitAhead` on `ddb2d8d5`.

## Packs and helper v27
- The rehearsal passes for `4ed805f2` and `24d4a3c8`, with the way back to `599ce923` and forward again (peak 306 and 308 of 360 MB). A changed file in a pack is refused.
- **v26, then `update`, then `beta`: passes** (308 MB). `beta` straight from v26 also works but peaks at 514 MB while v26 asks for 450: with less room it would stop during the fetch, before anything is uploaded. So: `update` first.
- By reading: a pack counts as present when its mark, file count and total size match, so a file damaged in the bucket at the same size is not noticed. Very unlikely. Old packs stay in the bucket, which is what makes the way back work.

## Not covered
Physical Apple devices and GitHub's Mac. `24d4a3c8` was measured for cold loading and trouble only, not for zoom or memory over a match on its own. The WebKit comparison with `599ce923` broke off (the browser closed in that older build's second round, cause not looked for). WebKit cold loading was measured before the fix only: 8.7 s with eight, 7.9 with three. Later art and Manager commits on the integration branch were not tested.
