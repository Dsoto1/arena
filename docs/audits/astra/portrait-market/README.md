# Recruiting · opening the market

A14-market · 27 December 2026 · [source and test](https://github.com/Dsoto1/arena/commit/58a8f4f3ad86804de2e693f6555cb37f0cf59365) on top of A14-world

**Rebuilt and checked.** [86d78ac143](https://github.com/Dsoto1/arena/commit/86d78ac143903ba5f6936bfbae91fbd876197abd) contains the generated page and closes the test server on exit. The page matches the original local test file byte for byte. [Both Claude assignments and the verified order](../../../tools/plans/HANDOFF.md) are ready for integration and independent measurements.

## What changed

- During a single Recruiting redraw, the preliminary list and the enriched rows share each fighter's small portrait. The room decorators use short image references. The original Classic data URLs are restored before the markup reaches the page. No cross-career row cache.
- The picked recruit's card takes priority. An existing idle worker can begin that face while the rest of the room is assembled. The card and row share a pending request. Local city-flag decoding overlaps composition. The main-thread fallback keeps its idle scheduling.
- A single atlas decode supplies nine central likeness crops. Only that area is sampled for alignment. They occupy 3,053,376 bytes per active composer, about 2.91 MiB. This is additional session memory, separate from the bounded finished-thumbnail cache. The full decoded atlas closes immediately. The crops go away on painter reset. Hair, clothing, guard, scalp and neck masks are now built as needed.
- Pigments skip unaffected pixels. The face-shaping pass copies spans that map exactly to the same pixels. The 418 × 418 source, the display sizes, painted assets, dyes, iris positions, shape controls and interpolation used for transformed details stay the same.
- No prepainting of the free agent pool while playing a match, new saved data, change to the selection rules, rating logic, spending, or new requests to the game server.

## Comparable runs

In separate Linux Chromium sessions at 1440 × 980, open the same temporary Manager league with a seeded five-person roster. Wait for all visible roster portraits. Change to Recruiting via the actual `MGR.tab` and `MGR_REDRAW` path. Measure from the start of the switch until every intersecting portrait has a nonempty shadow canvas and the painter has no pending work. Include the room redraw and the final polling interval. Exclude initial page and career startup. Go back to the roster, then repeat. In each first visit, 21 visible portraits used 19 new compositions. The selected portrait appears both on the list and in the card.

| Trial | Build | Synchronous redraw | Selected card observed | All visible faces ready | Return visit |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | A14-world | 432 ms | 1,211 ms | 3,790 ms | 185 ms |
| 1 | Updated | 239 ms | 913 ms | 2,410 ms | 177 ms |
| 2 | A14-world | 398 ms | 1,286 ms | 3,863 ms | 443 ms |
| 2 | Updated | 233 ms | 874 ms | 2,667 ms | 433 ms |

The order was old, new, new, old. Mean first-visit completion fell from 3.83 s to 2.54 s (34% less time). The shorter synchronous redraw and earlier arrival of the selected portrait are useful even before the last row finishes. Return visits were already cached. There is no measured claim about the original 7.97 s observation on a differently loaded host. A third baseline took 3.714 s. Its matching updated run and mobile results were unavailable after the workspace disconnected.

## Verification and limits

- The minified build succeeded locally using `BUILD_REQUIRE_MIN=1 sh build.sh`. Its recorded SHA-256 was `e83384e8d75eff5eadc0c51c504e4232219ba629871a7e8f9c3b7627b4d782c7`. On the identical A14-world base this is a reference for rebuild verification. An integration with other game changes will have a different digest.
- Earlier completed desktop comparisons on the same final local code checked the appearance data, canvas dimensions and RGBA digests for the 21 market portraits and nine roster portraits. All matched. In the worker comparison 36 original 418 × 418 outputs matched, covering nine roster portraits, 19 new market looks and eight wardrobe studies.
- The new `tmarketpaint` test passed in Chromium, including opening and reopening the list, byte comparisons on return, changing the selected card, scrolling and leaving with painting active, and clearing the session after closing Manager. The first version of the test checked the replacement card before its intersection callback ran. It now waits for that card's canvas explicitly.
- On reconnect the recovered source matched the local source. The only missing changes were the generated page and test server shutdown, both now committed. Six focused Chromium tests passed over local HTTP with two workers, zero failures and zero flaky results. In this separate smoke test 18 visible rows took 3,115 ms on first visit and 333 ms on return with zero new renders and 20 cache hits. The test script measures a different endpoint from the paired trials above.
- A disposable checkout of the integration head `b7c0b4c2a5` accepted all nine feature patches without conflicts. The minified rebuild matched the recorded SHA-256. Game sources, assets, tests and generated page matched the candidate. The offline deployment helper checks passed. The actual integration branch is unchanged. Combined regression, phone and tablet measurements, physical Safari and board return remain open.

## Reproduce and integrate

Follow the [verified nine-commit order](../../../tools/plans/HANDOFF.md) once. Keep the lead's handoff and baton. With the project's pinned esbuild and Playwright installed, run the following from the checkout.

```sh
BUILD_REQUIRE_MIN=1 sh build.sh
sha256sum flavius-arena.html
node tools/smartreg.js --dry
REGHTTP=1 REGNOEXPAND=1 node tools/smartreg.js -j 2 tmarketpaint tpaintworld461 tportraits458 tportraitcast459 tv99f tv101m
```

Check the rebuilt page for unexpected changes. Run the combined regression on integration. Recheck the cold market, the return visit and the transition to a zoomed match on physical Safari, including a long list on iPad. No beta or live deployment was made here.
