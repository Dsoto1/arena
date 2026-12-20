# Soldier Phase 1.5 · 20 December 2026

**Scope.** The owner approved a performance pass on the Soldier study. This branch continues `229568b` on top of the same integration base `4cc1c43`. The viewer lives entirely under `tools/plans/soldier`. No release assets, beta site, game renderer, rules, balance or saves changed. The whole cast still needs separate approval.

**Decision for Claude.** Keep the shared rig and prepare complete actions outside playback. Preserve the phase 1 art as the comparison standard. Investigate first-use latency and actual Apple-device behavior before proposing integration. The owner and Astra still need to judge the result at close zoom.

## Changes

- Reuse a pose only after every uncompressed layer and every direction's depth votes match. Block 11 shares 0 and 19 and 20 share 18. Clip lengths, timing, contact sample 6, facing and geometry stay intact. There are 35 distinct frame identifiers and 32 distinct source poses.
- Compare base pixels after the original coverage-aware resize, on the same foot anchor. Within one action and direction, pack static pixels once and moving pixels separately. The exporter recomposes the two in memory and verifies equality before encoding. Keep the moving boots and contact shadow with their own frames. Reuse exact layer matches, including the shared plinth, with independent offsets.
- Keep the same motion scale (0.75), quality (WebP 92), alpha and detail resolution. Group the optional greaves, pugio and scutum on demand for motion. A stock gladius walk can skip those pages. These pieces still have fitted views for each changing pose. This does not settle whether generic rigid gear views can replace them.
- Defer the motion index until movement or the 2/4/8 test. Prefer a gzip file via `DecompressionStream` with a plain JSON path for older browsers. Keep the original detailed stills. Crop the three portrait compositions to their visible areas.
- Reserve one source at a time and prepare one participant at a time. The source canvas pool has a 7 MiB limit. Allow up to 3 MiB more for the temporary image during a decode. Track that estimate separately. The 6.875 MiB composite pool fits both complete clips and the two detailed idle views. A 5.5 MiB trial evicted early frames and slowed repeat strikes. Touch completed poses first, skip their source requests and interrupt stale work on a turn or equipment change. Reuse one mask canvas at each resolution for the tint passes.
- The Performance panel separates pose preparation, redraw and time until the latest action is ready. Its in-motion count should stay zero. The optional test uses eight appearances across three identities. New fighter images are fetched only on demand.

## Download and memory

Numbers are file bytes on disk and application-managed RGBA estimates, measured in the same sequence. The browser cache, OS, GPU, decoder internals, tint scratch buffers, display canvas, game and board layers are outside the cache counters. No claim about total process memory follows from these limits.

| Metric | Phase 1 | Phase 1.5 |
|---|---:|---:|
| Opening viewer, raw asset inventory without optional card | 1,111,592 B | 904,848 B |
| Two opening fighter images only | 170,072 B | 170,072 B |
| Opening cached poses, including three portrait crops | 4,342,560 B | 1,437,280 B |
| All movement WebPs and raw index | 10,522,041 B | 8,665,708 B |
| Movement index, preferred path | 209,537 B | 46,000 B |
| All movement WebPs with preferred index | 10,522,041 B | 8,493,154 B |
| Stock walk facing 1, images | 298,504 B | 219,188 B |
| First stock strike and partner block, images with shared motion idle | 1,287,212 B | 980,720 B |
| Eight finished board-scale poses | 1,358,640 B | 1,358,640 B |
| Peak retained source sheets | 19.79 MiB | 6.95 MiB |
| Peak finished pose cache | 8.00 MiB | 6.86 MiB |

There are now 50 motion pages instead of 41. Optional equipment can add requests. Never add both the gzip file and JSON fallback when estimating client transfer. The 670,643-byte collection of extra fitting stills and its index remain separate. The temporary-inclusive source estimate reached 9.21 MiB. Phase 1 had no equivalent temporary counter.

## Timings

See [three trials per version and engine](checks/phase15.json). Playwright used the same 390 × 844 CSS viewport and DPR 2, against local static servers on the same Linux machine. Each row reports the median of three runs' individual 95th percentiles in milliseconds. Each run exercised identity and gear changes, movement, a paired strike and block and the synthetic zoom test. The new branch skipped duplicate pose builds. Temperature, scheduling and GPU emulation vary. Zeros can be below timer resolution.

| Linux engine | New pose p95 | Mixed redraw p95 | Eight cached figures zoom p95 | Intervals over 50 ms across the three zoom tests |
|---|---:|---:|---:|---:|
| WebKit 26.5 | 12 → 5 ms | 9 → 1 ms | 1 → 1 ms | 12 → 8 of 531 |
| Chromium 156 | 21.9 → 24.2 ms | 6.8 → 1.2 ms | 0.4 → 0.3 ms | 0 → 1 of 531 |

This improves source memory and the mixed draw path. WebKit's measured pose tail fell 58%. Chromium's rose about 11%, even though the typical Chromium pose improved from 1.7 to 1.4 ms. A new Chromium pose can still take more than one 60 Hz frame. The measured clips built zero new poses during playback. New work still occurs before motion and upon return to the detailed guard. Test time-to-action alongside draw latency, especially on a cold cache.

A separate [rapid kit-change stress run](checks/latency15.json) included thirteen consecutive kit operations without a repaint between them. In Chromium the first strike took 554 → 434 ms to prepare and the repeat took 1 → 2.5 ms. In WebKit it took 451 → 435 ms and the repeat fell from 2 ms to below timer resolution. The repeat needed no pose builds or new pages. First block latency in Chromium increased from 411 to 514 ms. The first WebKit walk after that burst still took 2.47 seconds, down from 2.73 seconds. In the two optimized WebKit runs recording action-ready times with individually clicked controls, Walk took 273 and 328 ms and the first exchange took 481 and 538 ms. One stress trace per engine is diagnostic only. Investigate these waits before rolling out the cast.

The owner's earlier Codex preview showed 18 ms composition p95, 1 ms draw p95 and two frame intervals over 50 ms out of 177. Those measurements are a separate device/context. Use the matched runs above for comparisons. The page counts JavaScript submission time, not full GPU work.

## Visual checks

[Parity reports](checks/visual15.json) cover three outfits across 280 motion and idle views plus eight detailed views, or 864 comparisons per engine. Raw shape, crop coverage and the recombined base are checked during packing. The original idle and fitting WebPs are unchanged. Detailed composites matched exactly in Chromium and differed by at most 2/255 per channel in WebKit. Across all images, measured alpha differed by at most 0 in Chromium and 1/255 in WebKit.

The repacked motion sheets are lossy. Atlas placement changes WebP color sampling. Mean absolute error across visible RGBA samples against sand was about 1.53/255 in both browsers, with an isolated maximum channel difference of 53/255. No comparison exceeded mean 3/255 or 2% of visible pixels with channel differences above 32/255. Close-up visual checks covered the gladius strike against the scutum, the frontal block, the moving unhelmeted recruit and the pugio kit. I saw no loss of silhouette or change in the contact point, gear fit or stance.

## Reproduce

Follow [the build instructions](README.md) on this branch and the previous study `229568b` in separate worktrees. Serve the two generated folders as siblings on one loopback origin, for example `/soldier/` and `/soldier-fast/`. Use the matching Playwright browser binaries. Run one measured browser at a time.

```sh
cd tools/plans/soldier
for engine in chromium webkit; do
  for route in soldier soldier-fast; do
    node verify.cjs "http://127.0.0.1:3061/$route/" "$engine"
    node latency.cjs "http://127.0.0.1:3061/$route/" "$engine"
  done
  node parity.cjs http://127.0.0.1:3061/soldier/ http://127.0.0.1:3061/soldier-fast/ "$engine"
done
```

`verify.cjs` validates the local checkout's packed cells and gzip contents and drives the supplied URL. Run from the corresponding worktree to validate that build's files. `latency.cjs` deliberately batches many kit swaps and distinguishes a cold exchange from a repeat. Direct scripted calls can queue more browser work than real clicks. Do not use that stress sequence as an FPS prediction.

**Remaining gates.** Physical iPhone, iPad and Retina Mac Safari, real pinch reversals with the live arena and NPC layers, mixed classes, both cold and warm network caches and twenty-event memory recovery remain unverified. This prototype uses a still arena floor and a practice sequence. Claude can review the data. Any integration or expansion remains on hold.
