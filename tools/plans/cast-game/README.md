# A12-cast-game · Printed fighters in matches

Astra · 27 December 2026 UTC · development candidate from `e3c22e8f3d`. Claude lead owns integration. No version change, release or deployment.

## Try it

Serve the repository root over HTTP and open `flavius-arena.html`. Choose **Play Now → Practice against the CPU**. Set **Fighter detail** to **Enhanced**, choose the CPU opponent, then select your fighter. For the first check, choose Tullia as the opponent and Don as your fighter. Try Decimus against Aulus next. The regular detail preference persists. Classic remains the default. Practice leaves the previous game and saves alone.

The same renderer runs in ordinary matches. In a printed class seat the model follows the class even when equipment changes.

| Printed class | Fighter | Game opening | Rig family |
| --- | --- | --- | --- |
| Soldier | Decimus Triarius | Gladius, free left hand | Cassius |
| Amazonia | Tullia Maxima | Axe, free left hand | Aulus |
| Slave | Don Retiarius | Trident, free left hand | Cassius |

- The rehearsal gave Decimus a scutum. The game gives him an empty left hand. His stock pages match the game. Don's two-tile thrust prefetch uses the game's existing melee reach. Throw range and combat resolution are unchanged.
- Each actor has 69 pose keys, eight facings and 33 action pages per set. Three detail tiers plus one shared-resolution empty-hand set per actor give 6,624 trimmed cells on 396 optional sheets. Use the actual game assets for the player board. The owner's avatar and token drawings are unchanged.
- Module 436 validates each pack and enforces the existing 10, 20 and 36 MiB decoded page limits for Standard, Enhanced and Ultra. Module 437 requests the printed manifests for seated fighters. A first equipment swap loads that fighter's empty-hand pages and grip transforms. Module 446 draws the current hand items. While a hand set is unavailable the native figure can appear briefly, avoiding a stale weapon. A failed tier upgrade retains the previous working set. Switching to Classic disposes the cache.
- Class armor is part of the rendered body here. Individual armor swaps remain visible on the equipment board. A complete armor-layer system, more classes and generated recruits are separate work. Custom art, severed limbs and Manager recruits keep the existing rendering paths. Aulus and Cassius retain the original kit matching. No changes to rules, saves, balance or matchmaking.
- Keep the matching disk-space guard with this candidate. The mock deployment test checks the cost of Git objects plus checkout. The candidate helper only raises its preflight free-space thresholds to 620 MB for release and 450 MB for beta. No destination or upload changes. The single-file download keeps its existing fallback.

## Verification

Run from the repository root with Playwright and the chosen browser installed.

```sh
BUILD_REQUIRE_MIN=1 sh build.sh
python3 tools/pack-cast.py --check-all
node tools/tests/tfitCast.js
PW_BROWSER=webkit node tools/tests/tfitCast.js
node tools/perf95/cast-game.cjs chromium
node tools/perf95/cast-game.cjs webkit
bash tools/ci/deploy-branches.test.sh
```

The last command uses a fake home, fake Git and fake services. The test for the new fighters checks the page union, a rejected manifest and invalid mounts, real Practice clicks, two-tile presentation at the contact frame, a simulated failed Ultra request, changed hands, restoration, a mixed duel and exit without changing the tracked saves. Contact and gear checks use controlled positions, timing and item slots.

## Local evidence

- Minified rebuild passed. All 396 images and the socket data passed the pack audit. The new files total 45,720,874 bytes (35,772,272 stock and 9,948,602 changed hands). The five-actor union's pinned idle pages plus the largest moving page amount to 7,668,364, 10,396,788 and 15,044,180 decoded bytes in tier order. These are admission checks, not measurements of the whole browser.
- `tfitCast` passed on the final HTML in Chromium and Linux Playwright WebKit. Under CPU contention an earlier launch could leave the menu over a live practice board. Module 439 now uses the same start marker as a challenge while waiting for the first turn. The test clicks Play Now and checks that the menu is hidden on both entries. The prior game and the tracked resume, custom and save data survive both exits.
- Targeted Chromium smart run with two workers on the build before the launch marker change. `tfitDuel`, `tfitArt`, `tzoom444` and `tzoom447` passed. `tcover448` exceeded 360 seconds in parallel and passed on its isolated retry. The helper's mock test passed with 193 MiB of assets. No full 456-test run, actual Apple device, remote asset host or deployment.
- Review the hand positions on real Safari and verify the transition from native art during first gear swaps, especially in low memory. Future work should cover the remaining five printed classes and separately test generated characters with the owner's art.

The final HTML also passed a separate Chromium run of `tcover448` with the wheel, pinch and reversal checks. The maximum scenery difference scores were 0.0079 on desktop, 0.0189 on the simulated phone using the Safari path and 0.0759 with 448 disabled on desktop. The check's limit with 448 enabled is 0.03. A phone viewport on Chromium does not verify iOS Safari.

### Four-seat opening and zoom

Local HTTP with a fresh profile. The Democritus fixture seats Soldier, Amazonia, Slave and Hero. The first three use the new art and Hero stays on the existing path. The test starts in Classic, changes to Enhanced, then returns to Classic. Each pass warms both directions before measuring 40 manual camera steps between 1× and 2×. It checks the turn and player state after the cycle. This test covers camera movement on the opening turn. It does not time a complete match.

| Linux engine | Display mode | Board draw median / p95 (ms) | Player paints median / p95 (ms) | Frame interval p95 (ms) | Intervals over 50 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| Chromium 156.0.8078.79 | Classic first | 18.4 / 58.5 | 1.8 / 20.7 | 116.7 | 16/40 |
| Chromium 156.0.8078.79 | Enhanced | 9.9 / 17 | 0.4 / 3.1 | 50.1 | 4/40 |
| Chromium 156.0.8078.79 | Classic again | 7.2 / 13.1 | 0.3 / 0.6 | 33.5 | 2/40 |
| WebKit 26.5 | Classic first | 80 / 157 | 8 / 42 | 567 | 39/40 |
| WebKit 26.5 | Enhanced | 43 / 67 | 3 / 9 | 350 | 39/40 |
| WebKit 26.5 | Classic again | 41 / 74 | 3 / 7 | 237 | 39/40 |

- Chromium requested 299,024 bytes in 6 cast files and separately 278,499 bytes of existing beast art. Fighter cache peak was 2,333,692 bytes. Switching detail to the first Enhanced draw took 477.8 ms on localhost. The measured zoom recorded 120 fitted draws, 0 misses and 0 new fighter page decodes.
- WebKit requested 299,024 bytes in 6 cast files and separately 278,499 bytes of existing beast art. Fighter cache peak was 2,333,692 bytes. Switching detail to the first Enhanced draw took 887 ms on localhost. The measured zoom recorded 120 fitted draws, 0 misses and 0 new fighter page decodes.

File totals are distinct file sizes, excluding HTTP overhead. The opening does not request all 45.7 MB. First movement, attacks and gear changes can request additional sheets. The cache figure excludes scenery, browser copies, GPU memory, beasts and other game data. The player timing includes all four humans. Enhanced also turns on the existing beast art. These are single ordered runs on a shared Linux host with a 1024 × 768 viewport. Paint times measure JavaScript work. Frame intervals include scheduling. Warm-up and rendering load affect the first Classic pass. Compare both Classic passes and do not infer a device frame rate or a general speedup.

The Enhanced draw medians were close to the repeated Classic pass, but frame intervals were worse at the 95th percentile on both engines. The Linux WebKit host was slow across all three passes. Keep Classic as the default for this candidate. Check on physical Apple hardware before changing that default. [Raw local results](measurements.json).

## Regenerating art

The game builds from the committed sheets. These steps are only for rebuilding the sheets. Use fresh worktrees, Node with Playwright Chromium, Python 3 with Pillow 13.0.0 and libwebp 1.6.0, and the art study's C++17, OpenMP and zlib toolchain. Allow time for the offline rasterizer. The packer checks existing outputs and rejects byte differences.

```sh
git worktree add --detach ../cast2b a417c1a559
git worktree add --detach ../cast-studio 35522d40f4bb61c9ef0827fd9330d970f79cf1c8
studio=$(cd ../cast-studio/tools/plans/poser/aulus && pwd)
study=$(cd ../cast2b/tools/plans && pwd)
tmp=$(mktemp -d)
(cd ../cast2b && sh tools/plans/cast2b/make.sh "$studio" "$tmp")
python3 tools/pack-cast.py "$study/cast2b/public" "$study/soldier/art" "$tmp/soldier/render"
mkdir -p "$tmp/decimus"
cp "$tmp/soldier/render/sockets.json" "$tmp/decimus/"
for id in decimus don tullia
do
  node tools/bake-cast-grips.cjs "$studio" "$study/cast2b" "$tmp" "$id"
done
python3 tools/pack-cast.py --grips decimus "$study/soldier/art" "$tmp/soldier/render"
for id in don tullia
do
  python3 tools/pack-cast.py --grips "$id" "$tmp/$id"
done
python3 tools/pack-cast.py --check-all
```
