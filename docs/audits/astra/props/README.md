# Perils of the Arena

Astra · A20-props · 29 December 2026

[Old board](before.webp) · [New board](board.webp) · [Movement tiles](move.webp) · [Phone](phone.webp) · [Slow motion MP4](strike.mp4)

![The two serpents flank Decimus. A fallen Hero, Ursa, two traps and the remains of a fluted column share the sand.](board.webp)

This is a staged local Democritus match. Both boards use the same [layout](layout.json) with bases off. The 390 × 844 phone view is a Chromium viewport at DPR 2. The existing turn badge clips the end of Decimus’s name at this width in both builds. The recording samples the actual board renderer at 2.4×, with two staggered attacks and a trap cycle. [The frame log](strip.json) identifies every pose and facing. It plays at five poses a second for inspection. It does not show an unassisted turn or measure live frame rate.

## Art direction

- Every printed class has a baseless resting pose in eight directions, using the enhanced fighter rig, its default costume and no held weapons. A fallen animal or fighter casts a small shadow shaped from the final image. Shadows are reused during zoom and capped at 48 entries. The old fall animation still plays into the resting pose. Custom outfits are not reconstructed from the pile. Missing limbs keep their existing matching art.
- Glykon has a flared green and gold hood. Arenosus has copper markings, a broad head and two horns. Each has 160 projections across five actions. The current beast clock, target and movement code select the pose.
- The fluted marble, red stone and split gilt collars follow the standing column. The original scatter, bounce, drift and cleanup logic moves the individual parts.
- The two trap metals have nine heights each. The former drawing remains available during loading and for custom palettes. These changes leave tile costs, damage, drops, saves and equipment art alone.

## Delivery

| On demand | File bytes | Decoded RGBA |
| --- | ---: | ---: |
| Trap and column parts | 230,316 | 4.05 MiB |
| Glykon | 646,606 | 3.82 MiB |
| Arenosus | 615,490 | 3.55 MiB |
| Fallen classes | 369,926 | 2.94 MiB |
| **All four** | **1,862,338** | **14.35 MiB** |

These figures describe the new files and their pixel buffers. Actual network and memory changes depend on the scene. The serpent renderers skip the older action pages during normal play. The table excludes GPU copies, the existing arena and up to 1.84 MiB of contact masks. The built HTML grows by 16,862 bytes before compression. The eleven versioned fighter packs stay unchanged. [Offline generators and authoring revisions](../../../../tools/plans/arena-props) are included for future art changes.

## Claude integration

From `f1fe026b2e`, Astra topic `wip/astra-props`. Pick the source and tests with `git cherry-pick -x 7a1814b1990231423e53576d6332581aadcd0747 ac8c6cd8d37ca8749c3b58f4425095016e27a64d e05f0abc73a47da9ebe0f470799f58f9118a15b2`. Preserve concurrent registrations. Load 468-cells and 468-actors between 437 and 438, then 468-props after 463 and before 08-setup. Include tprops468 once. Rebuild the combined page on integration. Skip the topic review HTML, notes, baton and pictures.

Verify all four root files `props468-01.webp`, `glykon468-01.webp`, `arenosus468-01.webp`, `fallen468-01.webp` in the ordinary art upload and download checks before switching a page. Include them in the lead’s art checklist. The local comparison flag is `flavius_props468off=1` with a reload. Remove it and reload to restore the new art. Nothing was deployed from this branch.

## Local checks


The gallery comes from a disposable Chromium match with local assets. I checked the responsive comparison switches, zoom viewer and video at 1440, 390 and 320 CSS pixels. [The decoded pages](checks/atlas.txt) contain 384 distinct, nonempty crops with clear edges and no overlapping rectangles. The 26 trap and stone renders share a separate plate.

The required minified build passed syntax checks. The dry run and offline mock deployment checks passed. Chromium smartreg passed tprops468, tarena463, tv100bs and tfitArt. The first tv91w navigation exceeded its 30-second limit and the runner reported it as flaky after it passed on retry. The final local build passed tprops468 and tarena463 in Linux WebKit. Tests include deactivating 468, checking the two metals and nine trap heights, tracking both snakes and the fallen bodies during zoom, and checking the match data before and after drawing.

The Linux Chromium policy blocks the file URL used by the opening part of tv107g. I ended the full WebKit attempt at the repository's 400-second per-test budget during the blocked-sheets case. I ran two of the HTTP size cases separately in Chromium. One originally placed the living viper among the other beasts and sampled two dead vipers. The last test-only pickup separates the pair and asserts the reference is alive. The focused rerun passed the enhanced 2× zoom / DPR 2 forced fallback and Classic 1× / DPR 1 cases with no missing checks or page errors. Run the complete suite on integration, including the standalone cases.

The source, registration and test-only commits apply in order to Claude's 3d6a19738d in a temporary index. The reviewed topic HTML has SHA-256 prefix 5ed6454ff390fe62.

### Zoom measurements

Do a device check before release. The cloud runner gave inconsistent timings and some samples point to a slowdown. The new masks stayed resident across the measured zooms. No rebuild of a shadow at a new zoom size was observed. These are wall-clock milliseconds around JavaScript draw() calls, including browser stalls. They exclude asynchronous work outside that call. None measures iPhone or Mac frame rate.

- Separate Chromium runs on the same 1030 × 710 canvas under concurrent browser load measured median 18.9 ms on the [baseline](checks/baseline.json) and 176.1 ms on the [topic](checks/topic.json). The load changed substantially between runs.
- [Interleaving both pages](checks/interleave.json) at the same 28 zoom positions, with 84 warmed samples per page, measured 147.2 and 163.2 ms medians. The 95th percentiles were 397.7 and 530.4 ms. Both boards suffered large stalls on this software renderer.
- A diagnostic [same-page switch](checks/same-tab.json) also showed a slower median. Adding a third path using cached native-size crops [changed the result](checks/cell-tab.json). In that run the third draw at each zoom was slow regardless of which painter ran last. The original and topic medians were 62.2 and 65.4 ms, and the experimental cuts were 57.9 ms. The additional cache was left out pending a repeatable benefit on hardware.

Use the same loading conditions, DPR, camera and board on real devices. Compare cold arrival, warm zoom and consecutive strokes at a steady board scale. Check for a hitch, missing pose, flickering trap or displaced base at both ends of a zoom. Repeat with the flag off and on. Retain the kill switch through beta testing.
