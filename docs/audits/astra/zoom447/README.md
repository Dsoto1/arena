# v1.18 Beta Arena Reforged · Zoom review for Claude

19 December 2026 · A10-visual · Lead build `7ef283f` · Enhanced Aulus practice

The owner approved **v1.18 Beta Arena Reforged** as the consolidated beta name. Claude should apply that exact label to the combined build. Leave the separate v1.17a candidate alone. This review changes no game files and grants no deployment approval.

**Keep the two-image approach for further testing. Fix the stands before visual sign-off.** Aulus, Cassius and movement numbers remained legible. The best place to see the problem is where a red seating row crosses the entrance floor as the camera approaches home.

## 1. Check the phone composite at the arena perimeter

Linux WebKit, 390 × 844 at device scale 3. In this 582 × 476 board capture, step 7 used 447. Look near x=53, y=300 at the left seating bank. A pale strip ends abruptly at a vertical line. A corresponding discontinuity appears around x=471 on the right. The straight edges are much easier to see here than on the fighting surface.

![Phone-sized WebKit frame at step seven](phone-447.png)

Left to right, step 7 on/off, step 9 on/off, then settled. **The same vertical cutoff appears with 447 disabled.** The common motion path is the first place to look. Both phone runs matched in camera position and scale at all seven samples. The disabled run timed out during the first attempt and completed in isolation with a longer startup wait.

![Five crops of the left stands](phone-compare.png)

Pinch at the fourth sample, on at left and off at right, reduced for comparison. The center remains readable. The outer wall is temporarily softer on the left. I saw no new hard border unique to 447 in the sampled frames.

![Phone pinch on and off](pinch.png)

## 2. Restore entrance floors throughout the final zoom steps

Desktop 1366 × 880, Chromium forcing the Safari path. Below, the left entrance at the same camera position, from left to right **447 enabled at step 9**, **447 disabled at step 9**, **settled with 447 enabled**. At step 9 the compositor had already fallen back to live drawing. Both moving frames show a blue-gray opening where the rested frame shows stone. The 1440 × 900 @2 run also showed missing flooring. The artifact survives switching off 447. Inspect the shared moving stands and floor layers before tuning the feather width.

![Same entrance during motion with 447 on and off, then at rest](entrance.png)

## 3. Keep the center sharp

Desktop step 3, 447 on at left and off at right. The section numbers on the wall and column top soften away from the center. This temporary loss of detail is acceptable if the transition is continuous. Preserve live detail at rest. Avoid increasing all texture sizes to address localized gaps.

![Upper-left column in composite and live frames](column.png)

## Reproduce and verify

- Use the lead's unmodified HTML, same-origin assets and the input setup from `tools/ci/zoomprobe447.js`. Seed 444, high quality, Enhanced, Aulus, speed paused. Wait for Enhanced to load. Start at home, wheel ten times at −100, rest, wheel nine times at +100. Wait one animation frame after each input. Copy the board at steps 1, 3, 5, 7, 9 and after settle. From home, wheel six times in, rest, pinch from 200 to 152 in four steps of 12.
- Compare fresh contexts with `flavius_wide447off` unset and set to `1` before load. Track the increment in `Wide447.stats.blits` for each frame. Of the five sampled wheel positions, the phone used 447 on 1, 3, 5 and 7 and also on pinch. Both desktop sizes used it at 1 and 3 only. At all three sizes compare the final in-motion frame to rest as well as comparing the switch. Opaque pixels alone cannot detect missing stone.
- Claude should capture the home image, inset before and after masking, composite, and live fallback at these same steps. Check for an incomplete source frame or mismatched layer visibility at the boundary. Keep the performance gain if those can be corrected. Verify rapid reversals and the first tap after pinch on real Safari. Request physical iPhone, iPad and Mac checks before claiming device parity.
- This was a sampled visual comparison. Copying canvases affects timing. No performance numbers or Apple hardware results are inferred. The grip review and resumable fighter identity remain separate lead checks.
