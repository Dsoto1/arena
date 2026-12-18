# A7-performance · Aulus and Cassius

**Use Enhanced for the duel and Standard for a crowded board or a limited connection.** Ultra is useful when inspecting the art at high zoom. The eight-player match still has long pauses between frames. Keep this as a [playable review](README.md#playable-duel--a7-match) until real phones and a lineup with more distinct kits have been measured.

## What changed

The previous fitted duel [514015f](https://github.com/Dsoto1/arena/tree/514015f/tools/plans/poser/aulus) fetched 14,845,359 bytes of fighter strips before startup. Enhanced needs 214,686 bytes before the match and 1,298,600 bytes through all four attacks, including startup. That saves 98.6% up front and 91.3% through the demo. These are fighter resources alone. The Arena HTML and common game assets are separate.

| Cold duel | Ready, s | First turn, s | Peak renderer MiB | Attack interval median, ms | Attack interval p95, ms |
|---|---:|---:|---:|---:|---:|
| Reference printed figures | 10.00 | 12.54 | 950 | 40.4 | 168.0 |
| Previous fitted pair | 19.92 | 24.54 | 1,103 | 71.3 | 238.5 |
| Enhanced, streamed | 11.87 | 15.74 | 964 | 40.6 | 161.4 |

Each row uses two cold runs. Time and peak memory are means. Intervals pool all samples from both runs. The two earlier references used the same event and viewport with Playwright serving the instrumented page. Printed figures substituted Arena's Soldier and Amazonia for the two Studio profiles. The new test serves the packed site directly and installs counters at readiness. These are directional comparisons. The spread between repeated runs matters more than small differences between settings.

## Measured openings

Cold local HTTP, headless Chromium 156 on Linux, 1280 × 800 at 1×, accelerated 2D canvas disabled. Seed 793, Cassius first, normal wall clock, no recording or time manipulation. Each row is a separate process. Two and four seats perform four attacks and return control on turn five. Eight seats perform eight attacks and return on turn nine. Only the opener walks. These are real players with independent health, colors and gear in a local event. The extra seats reuse the two fitted kits with event-specific copies of their equipment to keep the game from substituting a different weapon.

| Trial | Boot KB | Total MB | Ready s | Turn 1 s | RSS MiB | Fighter peak / limit MiB | Evicted | Fallback draws | Attack samples | Median ms | p95 ms | Board p95 ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| enhanced-2 | 214.7 | 1.3 | 12.07 | 15.79 | 971 | 11.3 / 20 | 0 | 0 | 75 | 38.2 | 108 | 21.8 |
| enhanced-2-repeat | 214.7 | 1.3 | 11.67 | 15.69 | 956.1 | 11.3 / 20 | 0 | 0 | 52 | 49 | 181.7 | 26.3 |
| standard-2 | 142.8 | 0.74 | 9.58 | 13.62 | 952.4 | 5.34 / 10 | 0 | 0 | 73 | 37.7 | 126.9 | 22.9 |
| ultra-2 | 635.2 | 4.38 | 8.88 | 11.65 | 968.2 | 18.55 / 36 | 0 | 0 | 82 | 29.9 | 94.4 | 26.1 |
| enhanced-4 | 214.7 | 2.11 | 9.87 | 12.43 | 966.5 | 18.66 / 20 | 0 | 0 | 43 | 63.5 | 208.3 | 38.5 |
| standard-4 | 142.8 | 1.19 | 6.41 | 9.54 | 969.5 | 8.82 / 10 | 0 | 0 | 47 | 52.1 | 177.8 | 27.3 |
| ultra-4 | 635.2 | 7.29 | 9.03 | 12.13 | 992.9 | 30.74 / 36 | 0 | 0 | 38 | 59.9 | 219.2 | 39.7 |
| enhanced-8 | 214.7 | 3.66 | 10.26 | 13.43 | 1026.1 | 19.91 / 20 | 11 | 0 | 75 | 65.3 | 241.2 | 42.2 |
| standard-8 | 142.8 | 2.08 | 9.92 | 13.28 | 1024.5 | 9.95 / 10 | 9 | 0 | 120 | 47.6 | 161.7 | 22.4 |
| ultra-8 | 635.2 | 12.96 | 10.28 | 13.17 | 1046.7 | 35.15 / 36 | 9 | 0 | 67 | 66.8 | 262.9 | 44.5 |

- **Boot and total** sum the encoded response bodies under `pieces/` from Resource Timing in decimal KB and MB. Boot includes one tier index and the two idle pages. Total includes boot. Ready means the game can start the event. Turn 1 includes setup and the first coin choice.
- **RSS** samples the sum of Chromium renderer processes every 300 ms via Linux procfs. This can double-count shared memory and miss brief peaks. The fighter column only counts RGBA pages and in-flight reservations, in binary MiB. It excludes compressed files, browser caches, GPU copies and temporary decoder memory. A live quality switch briefly holds both the current tier and incoming idle pages.
- **Intervals** measure the time between animation callbacks ending in the first 900 ms after each attack command. Lower is better. A 60 Hz frame lasts 16.7 ms. The last column times the board drawing function from the walk through handoff. These numbers cannot establish phone frame rates. Localhost also understates the cost of a slow connection.
- Every run drew each seat and returned control to the opener with the same damage across tiers. The first four defenders lost 1, 2, 0 and 2 armor points. In the eight-player opening the others lost 0, 0, 1 and 0. No health points were lost. This scripted result does not cover every manual move, throw, gear change or camera rotation.

## Asset and memory tradeoffs

[Offline packing](pack-sprites.py) trims transparent space, leaves a two-pixel border and records the base anchor for each view. Standard and Enhanced use 50% and 75% of source dimensions with WebP quality 88. Ultra uses full dimensions and lossless WebP. [Readback](test-sprites.py) checked all 3,312 views for silhouette and anchor agreement at their selected scale and every visible RGB value on Ultra.

The complete three-tier export stores 198 image pages, 53.73 MB before indexes. Ultra alone is 37.50 MB because it preserves the original decoded pixels. Never precache the whole set. [The loader](match-pages.js) reserves capacity before decoding at most two images concurrently. It pins both idle pages, shares matches by profile and facing and closes the least recently used images when space runs out. The board uses the current guard while an action page is unavailable. A failed tier change leaves the prior tier active.

## Reproduce

Follow the [build instructions](README.md#playable-duel--a7-match). To reuse an existing bake, pass the raw strip folder and the destination site to `pack-match.js`. A directory from `pack-sprites.py` is also accepted as input. With the server running, use a second terminal from the repo root. Run browser jobs one at a time.

```sh
study=tools/plans/poser/aulus
node "$study/check-pages.js"
node "$study/check-fighters.js"
python3 "$study/test-sprites.py" "$study/out/match/pieces" "$study/out/match/site/pieces"
node "$study/bench-match.js" http://127.0.0.1:8041/ "$study/out/bench" \
  enhanced-2 enhanced-4 enhanced-8 standard-2 ultra-2 standard-4 ultra-4 standard-8 ultra-8 enhanced-2-repeat
node "$study/check-controls.js" http://127.0.0.1:8041/ "$study/out/review"
```

The [benchmark](bench-match.js) saves per-run raw timestamps, resource sizes, seat order, damage, cache statistics and samples in the requested folder. [The interface check](check-controls.js) deliberately rejects one Standard idle page, checks rollback, switches all three tiers, makes a manual move, restarts with eight seats, checks kits and swaps the opener. Its simulated phone viewport verifies layout and interactions only.
