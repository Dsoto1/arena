# One portrait per Council seat

The owner’s Mac Safari screenshot of **Your ludus** showed the old faces in the gold rings. The five new paintings extended over the names and roles, with the same split in the small Consilium portrait by “The Council”.

![The Council in the desktop layout](fixed-webkit-desktop.png)

![390 px viewport](fixed-webkit-phone.png)
![Opened advisor](fixed-webkit-advice.png)

These are unmodified captures of the local candidate in Playwright WebKit 26.5 on Linux using a disposable league. The phone image is a viewport check. The original offset did not reproduce on Linux. **Repeat on macOS Safari** before closing the report.

## What changed

The source page the owner saw is identifiable. A read-only fetch of CloudFront `/play-beta/index` on 29 Dec UTC matched the decoded HTML at `d3b91cc8f5` (SHA-256 `65d468afcce2d199a57abfdac12f108d61641d27ce61ce38f4dab69c18edd4b8`). This confirms the served HTML only.

In module 461, the canvas previously lived inside the old SVG via a `foreignObject`. The chip viewBox starts at (6, 30). The displacement in the screenshot fits a composited layer using that origin in screen pixels. The root browser behavior remains an inference.

For `face83` portraits the existing HTML ring now holds the painting directly. The original SVG is a child of the portrait host. While waiting or if painting fails, the ring can display that SVG. Once ready, the shadow root displays only the canvas. Clearing a recycled host restores the fallback slot. The same advisor identity, panel interactions, painted assets, lighting and cache limits remain in use. No save, rules or deployment changes.

## Browser checks

In Manager Mode using seed 461 and the first preset, open Your ludus at 1586 × 988, redraw, open the Doctore, then close and resize to 390 × 844. Switch face detail to Light and redraw. On each engine, the 19 measurements cover six desktop portraits, six after redraw, one popup and six at phone width. All 19 are centred, have no SVG ancestor around the canvas and give the old SVG a zero-sized rectangle when ready. Light shows six SVGs and no painted hosts. No page errors.

| Engine on Linux | Original page | Candidate |
| --- | --- | --- |
| Chromium 156 | [Measurements](base-chromium.json) | [Measurements](fixed-chromium.json) |
| WebKit 26.5 | [Measurements](base-webkit.json) | [Measurements](fixed-webkit.json) |

## Handoff

Pick only `c3ed6a9662a974896e5e2b27f985db99123d2a3f` on the integration branch and rebuild. Keep the lead’s generated files, baton, queue and handoff under lead control. Run the combined regression and check actual Safari with Full portraits. Look for one face per ring with clear labels on first open, after scrolling away and back, after opening a lit advisor and after a window resize.

## Local tests

- The minified build with `BUILD_REQUIRE_MIN=1 sh build.sh`, syntax check, `node tools/smartreg.js --dry` and offline `bash tools/ci/deploy-branches.test.sh` completed. Review HTML SHA-256 is `2f89953c3afbdad383d5001193935bb5b8187fd5db31720619cff51efe35163a`.
- `PW_BROWSER=webkit node tools/tests/tpaintworld461.js flavius-arena.html` passed, including the new Council assertions, recovery after clearing a painting, the roster, portrait controls and cache cleanup.
- In a separate WebKit session I blocked all `paint458-*.webp` requests before opening a fresh league. Eleven requests failed as intended. All six hosts reported the loading error, all six fallback SVGs were visible (five at 76 px and Consilium at 50 px), zero portrait canvases remained and no page errors occurred.
- Chromium scoped run passed 9 of 9 with no failures or flaky results. The other 464 tests were outside this run.

```sh
REGHTTP=1 REGNOEXPAND=1 node tools/smartreg.js -j 2 tpaintworld461 tv83c tv99f tv100l tv101a tv102b tv103b tworkflows457 tdepartments456
```
