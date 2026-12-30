# Match Week on the released v1.18 codebase

[Desktop](verona.jpg) · [Tablet](tablet.jpg) · [Phone card](phone.jpg) · [Phone calendar](tabs.jpg) · [Custom flag](custom.jpg) · [Odds and wagers](wagers.jpg)

![Saturday in Verona with four generated entrants, the school banner and individual house shields](verona.jpg)

These captures come from Manager Mode in the built game, served locally over HTTP in Chromium. A disposable career starts as Aulus Vettius Crispus, travels to Verona and simulates the first two bouts. The Saturday feature is open. The game chose the four entrants and their classes, clothes, names and bookings.

The wave of Ludus Crispinus appears over the calendar and again on Publius’s shield. The gold arch and **You** label mark his booking. His portrait opens the fighter profile. The controls below the portraits use the existing Armory, wagering and bout actions. On the 390 px phone layout the field wraps into two rows, with the rules card still available beside the event name.

| Saturday on a phone | Saturday on a tablet |
| --- | --- |
| ![Four full frontal portraits in two rows](phone.jpg) | ![Four entrants side by side at 1024 px](tablet.jpg) |

## Creator and generator

The four entrants use Brennus, Silanus, Original and Trajan, in order. All use the same editable portrait system as [the sixteen additions in Studio](https://github.com/Dsoto1/arena/blob/wip/astra-portrait-range/docs/audits/astra/portrait-range/gallery.jpg). For a controlled comparison see [four Studio recipes in the same booking slots](https://github.com/Dsoto1/arena/blob/wip/astra-match-week/docs/audits/astra/match-week/studio.jpg).

New Manager arrivals choose from 17 male or 10 female likenesses, counting the original face in each pool. The fighter ID determines the selection without spending another random draw. If an auction changes a new lot’s class or sex, its portrait follows the final roll. Existing careers retain their prior appearances, including fighters who have never been displayed. Imported characters keep their chosen faces. The only new image file is a 491,220-byte WebP loaded on demand.

The [custom flag comparison](custom.jpg) sets a green and gold Studio boar flag on the same disposable school. The original Studio drawing is retained on both the standard and shield. The twelve newly drawn emblems are for automatic house designs. [Opening the betting panel](wagers.jpg) keeps the lineup visible above the market.

## From a save through to Sunday

A second disposable career used the same seed and bookings. After **Save & Quit**, a full page reload and **Continue**, the original four portrait recipes, names, seat order, bets, completed bouts, banner, shield images, career ID and 509-coin balance all matched. **Simulate** ran the Saturday match. [The result](results.jpg) stayed open with a verdict waiting for Publius, with both decisions still available. No choice was made for him.

![Sunday's main event and the decision left open above it](sunday.jpg)

Sunday’s generated lineup uses Junia, Cato, Gallic and Amaru. The previous fighter’s portrait reflects the damage sustained in the match. This is the existing injury system.

## Verification

- Base `2c3cc6dd21`, game commit `712195769f`. Strict rebuild and syntax check passed. The built page has SHA-256 `9a2812e15a5fc158d0460158cb713db8d1a69d7214018da9904b5a42a5df0a12`.
- The generator test compared 640 pairs of rolls. It checked game fields, random streams, both face pools, sex-specific features, auction changes, imported portraits, legacy careers and reopening saved appearances.
- The Match Week test checks travel restrictions, team sides and ordering, wagers, results, rules access, year two, the active four, the original Studio flag and window widths of 1440, 1024 and 390 px.
- The local server suite passed, including replay verification. The [packaging rehearsal](https://github.com/Dsoto1/arena/actions/runs/52775452735) and offline deploy-helper checks passed. They did not publish any files.
- [The first HTTP run](https://github.com/Dsoto1/arena/actions/runs/52775442558) covered all 482 browser tests on that page. 478 passed on the first try, `tonl79` and `tv100an` passed on retry, and two checks still expected the earlier design. The original job remains red. `tdepartments456` now decodes both paintings and checks that the festival is in the header and the arena is behind the entrants. `tv75` checks the exact title “The Games of Pompeii” on the web and “Pompeii” in file mode.
- [Linux WebKit](https://github.com/Dsoto1/arena/actions/runs/52780088051) passed `tgenRange`, `tmatch472`, `tfaceRange` and `tdepartments456` together on their first attempts. A [prior failure](https://github.com/Dsoto1/arena/actions/runs/52775447591) came from a forced reload during roster sheet requests. A local trace showed WebKit canceling the armor request as it navigated. The test now waits for the sprite queue to drain, reloads and continues to check every page error. [One retry](https://github.com/Dsoto1/arena/actions/runs/52777064462) saw a closed browser before succeeding. [Another runner](https://github.com/Dsoto1/arena/actions/runs/52777785737) lacked libwayland-server and failed to launch. The successful four-test run used a fresh runner. Physical iPhone, iPad and Mac Safari remain unverified.
- [Targeted HTTP follow-up](https://github.com/Dsoto1/arena/actions/runs/52780984939) on `3e5d9810` passed all eight without retries. It included both updated banner checks, both previously intermittent cases, the generator, the Creator, Match Week and the earlier Match Week regression. Together the two Chromium runs have a passing result for each of the 482 tests. Only three test files changed between the runs. The page, source modules and assets are identical.
- [The standalone title check](https://github.com/Dsoto1/arena/actions/runs/52782315580) also passed with HTTP rewriting disabled. Local Chromium blocks file navigation, so this check ran on GitHub.
