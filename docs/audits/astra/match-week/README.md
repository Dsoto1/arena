# Match Week in Manager

[Saturday feature](feature.jpg) · [Phone](phone.jpg) · [Tablet](tablet.jpg) · [Friday undercard](undercard.jpg) · [Open team seats](team.jpg) · [Studio lineup](studio.jpg) · [Odds and wagers](wagers.jpg)

![The Saturday night field after Friday's bouts in Verona](feature.jpg)

## What the player sees

The banner and the player’s shield both carry Crispinus’s silver wave. The Friday results unfold for inspection. Saturday’s gold arch marks the player’s booking. Select that portrait to go to the roster, or use Armory to check the same fighter’s equipment. Odds & Wagers opens the original odds, scouting reads, value tips and stake controls. A bet keeps that panel open. Secondary actions including withdrawal remain below the fight controls.

The Verona captures use a new disposable Manager career on the built HTTP page in Chromium. The test starts with Crispus, seed 1, pays for travel, sets off and simulates Friday through the game functions. It leaves the Saturday feature open. The fee, readiness, competitors, houses and flags come from the week’s bookings. The actual game determines who gets entered. A different career will have a different card.

| Friday before travel | Saturday on a tablet |
| --- | --- |
| ![Three generated entrants before setting off](undercard.jpg) | ![Saturday at 1024 pixels](tablet.jpg) |

## Four examples from Studio

![The Studio recipes in the same Manager screen](studio.jpg)

Friday’s undercard uses Oleg, Killa and Octavius. Saturday’s generated field uses Brennus, Silanus, one original likeness and Trajan. These are face choices. The names and equipment come from the career.

The Studio comparison applies the editable Octavius, Mors, Acer and Silanus appearance recipes to the four existing bookings in the test world only. Their names, classes, stats and houses stay as generated. The shipped game has no scripted Verona lineup.

[Phone layout at 390 pixels](phone.jpg) · [Full wagering screen](wagers.jpg) · [Open team seats](team.jpg)

## Integration

Start with A29 feature `aa73c3c67701b2abec50e60a8451eeea1ed63242` and keep its sheet, modules and art check together. Apply A30 next. Keep the lead’s current handoff and baton. Rebuild the page after bringing in any other Manager work. Run the combined regression on the integration branch.

Module 472 decorates the existing 360/374 sheet in the standard painted HTTP view. The full-color house banner and shield use the same underlying device and colors. The twelve automatic house and family devices get new SVG engraving. Existing custom and imported flags still use Studio’s renderer. No art pass runs during board zoom. Bye weeks, tutorials and custom palettes keep their existing paths. Set `flavius_match472off=1` in local storage and reload to compare the old layout. That display switch leaves creation of new identities active.

458 assigns a compatible likeness when the Manager generator creates a fighter. It uses the existing fighter ID and stores the ordinary editable appearance. 268 recognizes the optional likeness without changing the generated features. Reading an old career does not reroll its fighters, including ones without a cached portrait. The printed class presets, equipment, female share, game rules and odds stay as before.

Against the A29 branch, the rebuilt page grew from 9,244,884 to 9,275,578 bytes. Local gzip at level 9 added about 10 KB. A30 uses the same artwork files. A29’s optional 491,220-byte face sheet loads on demand. A generated opponent can trigger that download earlier than a Studio visit.

## Verification

- The strict minified build and syntax check passed. No new art file is required by this commit.
- `tgenRange` passed on Chromium. Across 640 paired generated entrants the same gameplay fields and random streams were retained. All 17 male and 10 female choices appeared, including all 16 added in A29. A generated Mila appearance held through recruiting, roster, the summary, arena results and a career save and reopen. Legacy viewed and unviewed gladiators retained their original likenesses. Custom and imported portraits were checked separately.
- `tmatch472` passed on Chromium and WebKit. It exercised travel locks, the wager disclosure across a redraw, team allocation, an active feature, responsive layouts at 1440, 1024 and 390 pixels, and the Studio renderer on a custom house. In WebKit the initial career had no team event, so the test adds a six-place booking to that temporary world and removes it before simulating. The Chromium example uses the generated Naumachia.
- `tv105a` passed over HTTP Chromium after the narrow header fix. The existing suite exercised a placed bet, road confirmation and lockout, simulation, results, the end of the week, playoffs, switches and the 1440 / 1000 / 390 header measurements.
- `tludus442` passed on HTTP Chromium for the weekly task, roster, armory and Match Week return routes, including phone contrast mode and an unchanged career.
- The offline deployment-helper test passed with its mock `FAKE_FREE_MB=1024` after this workspace's disk capacity triggered its free-space guard. The helper’s own low-space test cases ran. No AWS operation ran.
- `node tools/smartreg.js --dry` selected 482 tests on this checkout. This is a plan only. The full combined run belongs on integration. Browser checks here used Linux Chromium and Playwright WebKit. Physical Safari, device timing and the release gate remain untested.

The first phone pass caught a clipped travel notice. The corrected narrow layout constrains the header and ledger to their available column and keeps all four day buttons inside the banner. A separate screenshot run encountered the normal “Admirers at an inn” choice. The gallery uses a clear trip and leaves this interruption in the game.
