# The Road to the Games

A18-travel on `wip/astra-travel` from `52ed30d09f`. A sample Manager Mode career follows Ludus Crispinus from Capua to Verona. These are the built game at 1440 × 940 and 390 × 844. All four possible incidents are shown separately for review. A single trip can draw at most one.

The [full before and after gallery](index.html) also works offline. Open its HTML file from this branch in a browser with the repository assets present. It is a set of captured screens and original paintings.

![Bandits on the Via, Manager Mode](desktop/bandits.webp)

| Scene | Desktop | Phone | Before | Full painting | WebP bytes |
| --- | --- | --- | --- | --- | ---: |
| Departure | [Match Week](desktop/departure.webp) | [Phone](phone/departure.webp) | [Desktop](before/departure.webp) · [Phone](before-phone/departure.webp) | [Out of Capua](masters/departure.png) | 162,624 |
| Unfinished business | [Confirmation](desktop/confirm.webp) | [Phone](phone/confirm.webp) | [Desktop](before/confirm.webp) · [Phone](before-phone/confirm.webp) | Same departure painting | — |
| Bandits on the Via | [Encounter](desktop/bandits.webp) | [Phone](phone/bandits.webp) | [Desktop](before/bandits.webp) · [Phone](before-phone/bandits.webp) | [Bandits](masters/bandits.png) | 128,192 |
| A broken axle | [Encounter](desktop/axle.webp) | [Phone](phone/axle.webp) | [Desktop](before/axle.webp) · [Phone](before-phone/axle.webp) | [Axle](masters/axle.png) | 136,744 |
| A roadside shrine | [Encounter](desktop/shrine.webp) | [Phone](phone/shrine.webp) | [Desktop](before/shrine.webp) · [Phone](before-phone/shrine.webp) | [Shrine](masters/shrine.png) | 110,332 |
| Admirers at an inn | [Encounter](desktop/inn.webp) | [Phone](phone/inn.webp) | [Desktop](before/inn.webp) · [Phone](before-phone/inn.webp) | [Inn](masters/inn.png) | 138,074 |
| Arrival | [Match Week](desktop/arrival.webp) | [Phone](phone/arrival.webp) | [Desktop](before/arrival.webp) · [Phone](before-phone/arrival.webp) | [Verona](masters/arrival.png) | 218,862 |

## What changed

- A red cloak, a loaded cart and bronze equipment recur across the six paintings. The city name comes from the fixture. The arrival painting represents an away host, so the same illustration works with each city.
- Match Week distinguishes an unpaid departure, a prepaid trip still at home and arrival. The fare control projects the new treasury (520 → 509 here) or shows how much is missing. A sponsorship carries a reminder of the repayment due if the requested gladiator is left off the card. Existing checks, automatic entry and weekly settlement still own the result.
- The existing departure question keeps the unfinished work list, advice on bookings and both actions. The road choices show their consequences on the buttons. The bandit risk describes the existing roll for the healthy roster. Escape or clicking the backdrop already resolves the second choice, so each encounter tells the player exactly which option that selects.
- The hero, city map and bout controls share the available width. On narrow screens the locked Watch explanation wraps and the week figures stack under the header. Mid-size screens give the entry action its own line. Phones get large, stacked choice buttons.
- Module 466 reads the existing travel record. It never calls `travelState` to paint a screen. Modules 108 and 360 supply optional metadata to the original `ask76` call sites. The original dialog still handles focus, dismissal and the answer. Off weeks, home weeks and custom themes retain their usual view. The opt-out is `localStorage.setItem('flavius_travel466off','1')` and reload. Remove the key and reload to restore.
- No changes to the rules, travel price, encounter odds, event outcomes, prepayment, recruiting, persistence, portraits, equipment or board rendering. Paying or accepting an offer can trigger the existing encounter draw. A prepaid departure using `mw105Go` still bypasses that draw. The gallery uses separate disposable states and fixes only the occurrence and choice of incident in the test page.

## Packaging

The six WebPs total **894,828 bytes**. The two route scenes are 1440 × 480 and the four encounters 1200 × 400. Only the selected background loads. One away trip uses at most 519,560 distinct encoded bytes of travel art across departure, arrival and the largest possible incident. A fresh RGBA decode is about 2.64 MiB for one route scene or 1.83 MiB for one encounter. These are size calculations, excluding browser caches, GPU textures and the rest of the game. The six 2172 × 724 masters and review captures under this audit stay out of the deployed assets. The built HTML grew by 13,109 bytes before transfer compression.

## Integration for Claude

1. Fetch the topic. Review the three commits below and apply them in order with `git cherry-pick -x`. Integration was still at `52ed30d09f` when checked. The built page `2a0c7822b0` is for isolated review. Keep the lead's own baton, handoff, release files and queue pointer.

   | Commit | Contents |
   | --- | --- |
   | `38bdd63929fcfee18c0685a9be70eb1d62e8eada` | Six WebPs, travel presentation, two metadata arguments and `tools/tests/ttravel466.js` |
   | `89f2eec7b8b8090af45dfe1e2c31bc65f4705691` | Part 169 and the seven updated language packs |
   | `12550707a31968f42fc8e7a67a242bc4984b1d8a` | Build and test registration |
2. A16 Winter Quarters and A17 results are independent. Keep any existing registrations when merging the two long lists. Insert `src/manager/466-travel.js` once before `src/core/08-setup.js`, after 464/465 if present, and `ttravel466` once in the default test list. Preserve the lead's translations if the language packs have moved, merge the source parts and regenerate.
3. Rebuild with `BUILD_REQUIRE_MIN=1 sh build.sh`, check the six files under `assets/travel466_*.webp` and rerun the combined regression on the integration branch. Verify a fare, a paid trip and one road decision on physical Safari before acceptance. Check the shared queue for release instructions.

## Checks

- The required minified build passed syntax validation. The dry run selected 477 tests. The offline deployment helper passed its branch, rollback, delivery and asset checks with mock clients. No deployment or live service changes.
- Each translated pack gained 16 entries with all prior values and server patterns preserved. Australian English regenerated without a difference. Placeholder validation passed. Prior unrelated translation gaps are still present.
- Local Chromium at 320, 360, 390, 820, 930, 1024, 1194 and 1440 pixels showed no horizontal overflow in the Manager scroll area before departure or after arrival in the sample. Both 1440 banners measured 137 px. An earlier build exposed a long locked Watch reason at phone widths and an entry row wider than the room at tablet widths. Both were rechecked after wrapping those controls.
- Reviewed all seven screens on desktop and phone. The preview passed all 28 before/after screen checks, keyboard navigation, painting links and responsive checks. The browser runs use Linux and disposable careers. Physical Mac, iPad and iPhone Safari remain unverified.
- `ttravel466` passed in Chromium and Playwright WebKit using local HTTP. It covers a normal home banner without any travel art requests, on-demand image requests and decoding, cancel without spending, prepaid departure, locks, arrival without a second charge, and one decision in each incident. The WebKit check initially exceeded a phone resize wait under concurrent load, then passed unchanged in isolation.
- The first targeted Chromium smart run used two workers. `ttravel466` passed, `tv76` timed out on navigation and `tv105a` and `tv105t` reached the 400-second limit. I stopped the partial run to retest the eight older scripts sequentially on the same page with `REGHTTP=1 node -r ./tools/regcov.js tools/tests/<name>.js "$PWD/flavius-arena.html"`, retaining their original assertions and timeouts. The lead still needs a combined run.
- `tv76`, `tv96w`, `tv105aa`, `tv85x` and `tv106e` passed individually, including card entry on a deal, the walk and simulate locks and the road strip at both widths. The legacy `ttravel` is a diagnostic. It exited cleanly and logged an 8-coin deduction from 325 to 317. Its old “The road to” text lookup is false, and an auto-entered fighter leaves no debt.
- `tv105t` (Rivalry Week and its free fare) passed in 203 seconds and `tv105a` (the broad Match Week test including B45 compact banner measurements) passed in 250 seconds in isolation with no page errors. All nine targeted Chromium scripts completed successfully, including the legacy diagnostic. This is a work branch check. Full release regression belongs to the integration branch.
