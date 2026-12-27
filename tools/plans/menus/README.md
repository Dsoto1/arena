# A13 · Menus and controls

Owner approved development on 27 December 2026. This is a visual review build. The beta is frozen.

## Review the candidate

Serve the built page and its matching assets over HTTP on a separate origin. Use a disposable browser profile. The game still uses the same local storage keys for that origin.

- On the standard palette, turn Aulus with the arrows on the desktop home screen. Open both trays. Check the waiting-match prompt for a saved match. Module 109 keeps Continue in Manager Mode and removes it from Home. The original menu handlers still own the destinations.
- In Manager Mode, take over an existing ludus. Review the weekly tasks, roster, armory and Match Week. At phone width check the bottom navigation and Save & quit.
- Open Play Now and the Practice duel. Choose the CPU, then choose your fighter. The portrait tagged CPU stays unavailable. Choose Enhanced for the new in-match figures. Classic is still the default for a new profile.
- Inspect attack controls and the player's equipment, then switch to Field. On a narrow phone swipe actions horizontally with End Turn pinned. The manual tokens, anatomy artwork and combat decisions are unchanged.
- Check the Studio and Settings rails, Tactics, Annals, Saves and a disposable cancel confirmation. Switch to a custom palette to see the user's colours. Switch back to the default palette to restore the redesign.

For a local comparison, set `localStorage.flavius_ui452off = '1'` and reload. Remove that key and reload to restore the candidate. The earlier 443 opt-out also disables this presentation.

## Implementation

- 443 enables `fr452` only on the existing stock palette. 306 retains the button roles, labels, geometry and disabled states. 452 supplies shared control styles, dialog treatments, type, and the settings and creation icons. 453 lays out the original menu buttons and mounts the Aulus figure. New decorative elements do not replace menu actions.
- 439 adds a single sheet of portraits to the Practice picker. 454 styles the existing action strip, player panel and match controls. 455 decorates the existing Manager navigation, weekly desk, roster, armory and bout surfaces. The board's draw loop, camera, equipment assets, storage code and game rules are outside this change.
- The eight Aulus views and the five portraits use the existing Astra fighter artwork. The cover is 64,898 bytes. Each additional angle is requested only when selected. The picker uses a 38,566-byte sheet. Neither control loads a fitted animation atlas. The requested UI art and local Latin typefaces total 547,488 bytes on disk across 13 files. See [font licences](../../../docs/licenses/) for Marcellus SC and Alegreya Sans. The minified HTML grew by 61,547 bytes against the five-fighter parent, before HTTP compression. Total assets are about 193.21 MiB, within the 210 MiB v26 check.
- Existing dynamic status badges, character illustrations and some game-specific glyphs remain. The new icon set covers core navigation. This is a presentation change with no additional artwork for classes or equipment.

## Integration

Built on `e3c22e8f3d` with the A12 five-fighter work in this order. Apply that prerequisite **once**.

| A12 original | Identical cherry-pick here | Purpose |
| --- | --- | --- |
| `34442ce73e` | `cf76086d0c` | v26 disk-space guard |
| `b98e52d0dc` | `9efaba5152` | Baked kits and poses |
| `6bc195f895` | `2f2fe5d0a0` | Five-fighter game integration |

After owner review, the Claude lead should take only `e0d855e17d` (interface), `2ed4141ca4` (narrow waiting prompt) and `5d6547248c` (Play Now Home size) in order on top of A12, keep the lead's baton and handoff, rebuild from source and run combined regression. Keep the existing version and release state until a separate owner decision. This branch contains no beta update.

## Verification on the development page

The three A13 features were built with `BUILD_REQUIRE_MIN=1 sh build.sh`. The served page matched the generated page byte for byte. The offline deploy-helper test passed with mock services. No AWS command touched the beta.

| Check | Evidence |
| --- | --- |
| Chromium and Linux Playwright WebKit | `tools/tests/tmenus452.js` passed on both engines. The nine original home entries fit at widths 1366, 390 and 320. It checked lazy Aulus rotation, both expandable trays, Play Now, Studio, Settings, Tactics, Annals, Saves, Manager, reduced motion, canceling a delete prompt and restoring a custom palette. |
| Manager Mode | Opened a disposable Crispinus career and captured the actual weekly desk, roster, armory and Match Week at 1440 × 940 and 390 × 844 in Chromium. The captures completed without page errors or page overflow. |
| Practice and combat | The five portraits and CPU selection were checked at 1320 × 784, 390 × 844, 320 × 568, 768 × 402 and 640 × 360. A Don Retiarius vs Tullia Maxima Enhanced bout was checked at 1400 × 940 and 390 × 844. The phone actions measured 44 px high, the end action stayed pinned and the page had no horizontal overflow. A small screen may require vertical scrolling. |
| Preview | Eight screens in two sizes, captured from the game. All 16 images loaded in the review gallery. Screenshots stay out of the repository. |
| Historical coverage | `tv100sb` selects the old skin to retain its sandstone-specific assertions. The other updated tests distinguish the two faces while checking the same actions. `tfitCast` passed on the initial candidate before the final close-button radius alignment. |
| Narrow waiting-match fix | A disposable waiting-match fixture showed a 4 px overflow in the initial 320 px prompt. After `2ed4141ca4`, the fixture passed in Chromium and WebKit at 1366, 390 and 320. Both action buttons were 44 px high with no clipped content at 320. The expanded `tmenus452` suite also passed in Chromium. |
| Play Now sizing | The initial candidate forced a 38 px Home control in a 46 px row. After `5d6547248c`, dice, Begin Event and Home all measured 46 px high with the same top and equal 10 px gaps. The before and after scroll checks and all of `tv104k` passed, including the Manager brackets. |

## Regression notes

- Chromium 156 and Playwright 1.62.1 on Linux. The local browser blocks `file:` navigation, so the checks used loopback HTTP and disposable profiles. An early test harness launch missed the installed browser path. The HTTP rerun kept the system Chromium path. The scratch runner isolated its generated state from the repository.
- On the main interface commit the eight selected legacy checks returned five passes (`tludus442`, `tv98a`, `tv100mt`, `tv101e`, `tv100sb`), one startup timeout and two reported failures. `tdel76` timed out at 30 seconds loading the page under concurrent browser load. It passed on automatic retry and in a separate run with both cancellation and confirmation working. The two reported failures were the Play Now size above and an outdated scratch copy of `tv102c` expecting a 50% radius on close buttons. The checked-in test already expects the retained 9 px radius.
- On the last rebuilt page the checked-in `tv102c` reported `ALL OK` and no page errors. `tv104k` and `tmenus452` also passed on that page. No selected test failure is outstanding.
- The smart regression dry plan selected 457 tests. Only scoped checks ran locally. The lead still needs a combined regression run after integration. No networked multiplayer session, physical iPhone, iPad or Mac Safari test or frame-rate benchmark was performed. The screenshots show viewport sizes in Chromium. The engine checks do not establish device speed.
