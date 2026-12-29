# Painted Lanista and current fighters

The owner reported an old face during new-career setup, then clarified that wherever a replacement exists, only the current look should appear. This supersedes the SVG fallback proposed in the earlier Council review and the old hosted Classic default. The [finite art checklist](ART.md) is a proposal. There was no deployment.

## What the owner saw

In a disposable Manager career, the original page left an SVG underneath the large painted preview. Each of the six visible face-shape options was an old face, even after the large painting finished. See [original Chromium measurements](base-chromium.json). On the branch the preview and all six choices use their actual painted recipes. The large portrait takes priority over thumbnails. Edits update the relevant samples and retain the chosen face in the first week.

![Lanista feature choices in Linux WebKit](fixed-webkit-features.png)

[Phone viewport](fixed-webkit-phone.png) · [First week at the ludus](fixed-webkit-ludus.png) · [Chromium](fixed-chromium.json) · [WebKit](fixed-webkit.json)

## Lead integration

Base `d3b91cc8f5` on the integration branch. Review and pick only these commits in order from `wip/astra-council`. The Council commit alone still exposes the old face while loading.

1. `c3ed6a9662a974896e5e2b27f985db99123d2a3f` moves the Council paint layer out of the SVG in 131 and 461.
2. `a03f3fc069ce18b6baf8c8c96cea82f8aaf89cb3` removes legacy fallback layers in the hosted portrait paths, updates both Lanista designers and removes the Character designer’s Classic switch. The same statically drawn seal covers pending and failed portraits. The Character editor has a retry. Tiny stand chips use the existing four-face sheet. Full, Light and Off now vary detail for supported game portraits (normal, 128 and 96 px). The Studio controls, vector exports and player records remain intact.
3. `5eee2e5ab5132bc9b9bd67da1352b235d7da2f09` makes Standard the hosted minimum for supported fighters. Reuses the eight Practice views and eleven NPC idle views in 19 small files. The higher tiers use the same cast. Current front or an initial marker while the right pages load, with a marker for different gear. A saved Classic setting resolves to Standard. A bases preference no longer forces the old art. Generated women use the Tullia rig with their own equipment. Generated men use the class rig.

Keep integration’s baton, handoff and queue pointer. Rebuild with `BUILD_REQUIRE_MIN=1 sh build.sh`. The review page SHA-256 is `1135f427f3be3f02fc0a4c13170f1a222fc0597fd8eeee559001edeb36f5747e`. The build was repeatable locally. No gameplay, rules, save schema or online packet changes.

## Checks and limits

- Chromium scoped run passed 7/7. `REGHTTP=1 REGNOEXPAND=1 node tools/smartreg.js -j 2 tpaintworld461 tportraits458 tportraitcast459 tmarketpaint tv99d tv99f tv83c`. Checks include a missing sheet, no second visible face, live edits to the nose and laurel, save/reopen, world views, roster reuse, Council, and the underlying SVG renderer separately.
- Nine individual Chromium fighter checks passed across two builds. `tfitArt`, `tfitGear`, `tfitHands`, `tfitAhead`, `tfitSeats`, `tfitCast`, `tfitDuel`, `tv99q`, `tv108x`. Duel required HTTP. The 2× fixture passed with a longer navigation allowance after a cold timeout. Legacy renderer tests select the renderer they exercise. The other legacy suites and the full combined release run remain for integration.
- [Eight-class opening](seats.jsonl) at Standard in the local fixture used about 1.04 MB of human fighter requests and 6,287,732 bytes of decoded pages at opening within a 10 MiB limit. These are component measurements only. The 19 small fronts total 140,250 bytes on disk. Cache pressure, slower devices and other game assets require a device check. Offline deploy-helper tests passed.
- The two new-career checks used a local HTTP page, a fresh league and controlled viewports. Both kept the selected recipe through the first week. An initial immediate desktop-to-phone WebKit resize timed out waiting for the preview. A repeat after allowing layout to settle passed. These are Linux Playwright browsers. Verify both a phone cold start and live resize on Apple Safari, plus scrolling the six Council rings and testing the change of gear during an actual match.
- This scope covers supported hosted game visuals. Offline packages, diagnostic switches, authored custom and network tokens, static SVG exports and unsupported injuries are distinct paths. The city and animated menu require their own base-free frames. Their remaining work is explicitly listed in the art plan.
