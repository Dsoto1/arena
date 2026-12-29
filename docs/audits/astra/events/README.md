# The Games of Rome

A19-events on `wip/astra-events` from `52ed30d09f`. These are Play Now setup screens from the built game. Serve this checkout over local HTTP and open [the gallery](index.html) to switch modes, compare the two builds and inspect the paintings. The desktop captures are 1440 × 940 and the phone captures 390 × 844. The gallery also has the lower phone controls and a returning player's Missio. Captures use disposable data.

| Painting | Desktop | Phone | On-demand WebP |
| --- | --- | --- | ---: |
| [The Festival Procession](masters/festival.png) | [Before](rooms/before/desktop/festival.webp) · [After](rooms/after/desktop/festival.webp) | [Before](rooms/before/phone/festival.webp) · [After](rooms/after/phone/festival.webp) · [Gladiators](rooms/after/phone/festival-more.webp) | 208,844 bytes |
| [At the Arena Gate](masters/missio.png) | [Before](rooms/before/desktop/missio.webp) · [After](rooms/after/desktop/missio.webp) | [Before](rooms/before/phone/missio.webp) · [After](rooms/after/phone/missio.webp) · [Trials](rooms/after/phone/missio-more.webp) | 165,616 bytes |
| [The Tournament Draw](masters/tournament.png) | [Before](rooms/before/desktop/tournament.webp) · [After](rooms/after/desktop/tournament.webp) | [Before](rooms/before/phone/tournament.webp) · [After](rooms/after/phone/tournament.webp) · [Bracket](rooms/after/phone/tournament-more.webp) | 156,994 bytes |
| Returning to a Missio | [Before](rooms/before/desktop/missio-saved.webp) · [After](rooms/after/desktop/missio-saved.webp) | [Before](rooms/before/phone/missio-saved.webp) · [After](rooms/after/phone/missio-saved.webp) | Uses the same painting |

![Festival setup](rooms/after/desktop/festival.webp)
![Returning to a Missio](rooms/after/desktop/missio-saved.webp)
![Tournament setup](rooms/after/desktop/tournament.webp)

## What changed

- Festival pairs each gift with a seal. Choosing a festival updates its title. Each seat shows the selected class or saved gladiator as a painted portrait, with the original class card link and controller choices. The selected Summa Rudis medallion appears even on a late tab change.
- Missio keeps the new character form, active campaigns and Ludus list together. The selected class determines the five trials, their original printed card illustrations and the requirements. The list grows with the room, so there is one scroll area. On phones the Continue button fits alongside the saved character.
- Tournament puts field size, difficulty and trophy on the selector. The selected bracket gets a progression drawn from the actual round sizes, with the existing heat, venue, opponent, Fate and prize details. The custom and in-progress paths retain their original controls.
- The shared setup uses the existing form handlers. Phones stack the sections and keep the start button in reach. The Single event setup, hotseat and alternative themes keep their existing layouts. No changes to gameplay, RNG, saves, board pieces or hand-drawn assets. Set `localStorage.setItem('flavius_events467off','1')` and reload to compare. Remove the key and reload to restore.

## Packaging

Each setup uses one 1440 × 480 WebP. The three total **531,454 bytes**. A single uncompressed RGBA surface of that size is about 2.64 MiB. This is a calculation for the banner only. It excludes browser caches, the rest of the UI, portraits and GPU allocation. The built page grew by 19,799 bytes before transfer compression. The 2172 × 724 PNG paintings and the captured screens are review material and stay outside the runtime assets.

## Integration for Claude

1. Fetch `wip/astra-events` and apply `git cherry-pick -x 2ea9852a2e57485753837580d725ec3e9fa3fafe 5eae103ea6a4bec2c4c84ea21d955717a1ef4185`. The first commit contains the WebPs, UI module and test. The second registers them. Keep the lead's own baton, handoff and release files. Leave the separate generated review page `5b567ab010` on this branch.
2. Retain A16 Winter Quarters, A17 results, A18 travel and any other independently registered modules and tests. Register `src/playnow/467-events.js` once immediately before `src/core/08-setup.js`, and `tevents467` once in the DEFAULT list in `tools/runreg.sh`. The presentation reuses existing translation keys.
3. Rebuild with `BUILD_REQUIRE_MIN=1 sh build.sh`, include all three `assets/events467_*.webp` in the art sync and run the combined regression on the assembled branch. Check the keyboard, saved Missio, Tournament and CPU seat changes on physical Safari before acceptance.

## Verification

- The required minified build and syntax check passed. The full dry run selected 477 tests. The offline deployment helper passed its mocked branch, delivery, art and rollback checks. No service or deployment was changed.
- The diff in the two registration files is exactly one module and one test. The 13 reused interface keys were present in all seven translated language dictionaries. Layouts were reviewed in English.
- Chromium layout checks used 320, 360, 390, 768, 900, 1024, 1280 and 1440 px. All 24 checks found zero horizontal overflow, no cropped controls in the measured groups and no additional scrolling region. The review caught tight banner crops, an overflowing Continue button, a truncated CPU personality label and redundant figures beside the portraits. The gallery uses the revised screens.
- Local runs used Linux, disposable profiles and original game assets. Physical iPhone, iPad and Mac Safari remain unverified. Full regression belongs to the combined integration build.
- Both the desktop and touch previews passed all 19 screenshot comparisons. The gallery check also opened all three masters and tested keyboard arrows, swipes and the size switch. The repository copy opened all three masters under local HTTP. The test environment blocks direct file navigation.
- The targeted Chromium run passed `tevents467`, `tv90p`, `tv64` and `ttourn47`. These cover setup and exit, Single event and Festival navigation, the Ludus picker, a full seeded race, elimination and tournament creation and play. `tv71` timed out during the initial 30-second page load before the controls appeared.
- The final `tevents467` passed in Chromium and Playwright WebKit with zero page errors. It verifies no new scene requests on boot or Single event, only the selected art when visiting a tab, image decoding, painted seat changes, the Festival gift and medallion, a saved Missio, typed name retention, the class-specific printed trials, a 32-fighter bracket and exit without changing saved campaigns or the tournament. The test checks button reachability without starting a match.
- The unchanged `tv71` script then passed in isolation on the same generated game page with `REGHTTP=1 node -r ./tools/regcov.js tools/tests/tv71.js "$PWD/flavius-arena.html"`. It saw the initial judge and the switch to Cassian, and logged no missed assertions or page errors. All five targeted Chromium scripts passed across the two runs.
