# Match Week · The original event cards

Each event name has a small **ⓘ**. Open it to see the full printed card, this week's host city and the conditions for each round. Close it with **×**, Escape or a tap outside. The same bout stays open.

[Schedule](week.jpg) · [Democritus](card.jpg) · [Naumachia](special.jpg) · [Phone schedule](phone.jpg) · [Phone card](phone-card.jpg)

![Match Week in Verona with a separate info button for each bout](week.jpg)

## One city can host several events

The printed location is part of the original drawing. In this career, Verona hosts both Democritus and Naumachia. Each button opens the card for that booking, even on a completed bout.

![Classic Democritus in Verona with the original Roma card and three rounds](card.jpg)

![Naumachia at the same venue, with a different card and one round](special.jpg)

## Phone

The symbol sits in a 44 × 44 pixel button. The portrait layout places the art above the round descriptions. The close button stays in view on shorter screens.

<img alt="Phone Match Week" src="phone.jpg" width="43%"> <img alt="Full card on a phone" src="phone-card.jpg" width="43%">

## Scope and checks

These are local Chromium captures of the built web game in Manager Mode. The test started a disposable Crispus career with seed 1 and simulated the Friday bouts. No production career or server was used.

- Module 472 reads the existing card reference, reuses the event sheet and pulls round conditions from the game's event definitions. No new image files ship. Against `27f88723` the generated page grew by 5,555 bytes, or 1,773 bytes with Node gzip level 6.
- No changes to the standalone layout, printed art, maps, arena, rules, payouts or save format.
- The minified build passed. The smart selection dry run selected 482 tests. The integration lead owns the combined run.
- `tmatch472` passed in Chromium and Linux WebKit at 1440, 1024 and 390 px. It checks a collapsed and an open booking, keyboard, mouse and touch, the original art, correct venue, round count, focus return, disclosure state and career invariants. This does not certify a physical Apple device.
- `tdepartments456` passed in Chromium. The offline release helper passed its simulated branch checks with a 1 GB free-space fixture. Nothing was deployed.
- Additional Chromium checks covered 320 × 680 and 600 × 425. At the latter size, waiting for all four portraits to load timed out when two were off screen. Retesting the visible rows and event button worked. The viewer scrolls vertically on short screens. No changes to lazy loading.
- The broader Match Week regression `tv105a` passed over local HTTP in Chromium, including the opt-out and phone layout.
