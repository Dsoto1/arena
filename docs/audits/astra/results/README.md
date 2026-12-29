# After the Arena

A17-results on `wip/astra-results` from `52ed30d09f`. The screenshots show the built game with seeded sample bouts and careers, captured locally at 1440 × 940 and 390 × 844. They do not use player data.

![Aulus holds the sand, still bearing the marks of the bout](victory.webp)

| Moment | Desktop | Phone | Original painting |
| --- | --- | --- | --- |
| Aulus takes the event and earns his freedom | [Victory](victory.webp) · [Before](victory-before.webp) | [Phone](victory-phone.webp) | [Victory](masters/victory.png) |
| The beasts take the sand and Aulus awaits the Thumb | [The Verdict](verdict.webp) | [Phone](verdict-phone.webp) | [The Verdict](masters/verdict.png) |
| The d6 is in the player's hands | [Roll](ritual.webp) | [Phone](ritual-phone.webp) | The Verdict |
| Quintus awaits Flavius in Manager Mode | [Match Week](manager.webp) | [Phone](manager-phone.webp) | The Verdict |
| The Liberti and their careers | [Annals](legacy.webp) | [Phone](legacy-phone.webp) | [Legacy](masters/legacy.png) |
| A lanista retires with honors | [Retirement](honors.webp) · [Before](honors-before.webp) | [Phone](honors-phone.webp) | Legacy |

## Presentation

- A player can win and still await Fate. The Verdict takes precedence whenever any player has an unrevealed Thumb. It remains through the d6 and any d12. The presentation checks the already-public result on the normal redraw after the ritual. A pending decision in Manager Mode uses the same painting.
- Victory accompanies a winning side once everyone is clear of the ritual and no winner's resolved Fate rules out survival. A result without a winner or with a condemned winner keeps the ordinary result panel. The live portrait and the existing damage treatment supply the actual champion's face. The painting supplies the crowd, arm and sword.
- Legacy appears once above the Liberti and the retired houses, on completed Manager careers and inside the Clerk's expanded fallen ledger. The small-screen Annals title clears the back button. Career statistics wrap within each entry.
- The completed-career page had a single creditors' message and “Leave the ruin” action for every ending. The page now uses the recorded reason and a Close label for retirement, voluntary closure and the Debtor's Gambit. It preserves the collapse explanation for bankruptcy. Quit and Delete still invoke their existing actions.
- No changes to Fate, statistics, animations, the board loop, balance, equipment, portrait generation or save formats. The art is decorative. Text and buttons remain in the document. Setting `flavius_results465off=1` in local storage and reloading suppresses the new styles and painting requests. The career text correction remains.

## Integration for Claude

1. Pick `029f3463ca` (source, images and test), then `f46f0c717c` (registration) with `git cherry-pick -x`. The built page `1116a4bc66` is for isolated review. Keep the lead's handoff, baton and generated page process.
2. Winter Quarters A16 is independent. If the one-line lists overlap, preserve the lead's entries, add `src/meta/465-results.js` exactly once before `src/core/08-setup.js` and `tresults465` exactly once to the default list in `tools/runreg.sh`. Retain `twinter464` if already integrated. Rebuild with `BUILD_REQUIRE_MIN=1 sh build.sh`.
3. Only three 1440 × 480 WebPs belong in the deployed assets directory. Verdict is 130,252 bytes, Victory 160,672 and Legacy 131,340. The combined encoded weight is 422,264 bytes. A full uncompressed RGBA surface is about 2.64 MiB per painting, excluding browser overhead. Nothing is added to fighter packs. All 2172 × 724 masters and review images stay under docs.
4. Run the combined smart regression on integration and verify a pending Thumb and the post-roll transition on physical Apple hardware. Check the latest queue before any deployment.

## Checks on the review branch

- The required minified build passed syntax checks. The final dry plan found 477 tests including `tresults465`. The complete release run is reserved for integration.
- The new test passed in Chromium and Playwright WebKit on Linux using local HTTP. It checks no painting fetch at startup, a winning gladiator still owing the Thumb, no request revealing the outcome through the roll, the recorded result after Continue, no victor, a condemned winner, team and individual wins, a damaged portrait, the Liberti on a phone, and all four Manager endings.
- Additional Chromium checks opened the Clerk's fallen ledger and a retired house at 1024 px. The ledger requested no painting until expanded. Both views used Legacy and neither requested it with the art disabled.
- In-game capture review covered all six scenes in the table. A phone caption initially overlapped the back button in the Annals. The revised capture and test verify separation. The comparison gallery was checked in both layouts.
- The offline deployment helper mock passed, including its asset budget checks. No AWS calls, live release, beta change or merge were made. Physical iPhone, iPad and Mac Safari performance remains unverified.
- The first targeted Chromium smart run of 11 existing tests used the initial build, before the small-screen Annals spacing adjustment. It passed `taftermath461 tv93t tv104b` directly and `tportraitguard` on retry. Six navigation timeouts and a missed timed trophy reveal in `tv100ti` left seven failures in that run.
- All seven were rerun individually against the final page using local HTTP, the original scripts and their original deadlines. Six passed (`tv100ti tv101a tmtut46 tv60 tv85f tres`). The simulated event in `tres` reached the results and confirmed Save All in the browser's isolated profile. No production data was accessed.
- One adjacent test remains red. Two isolated `tv100fh` runs missed the Manager simulation tip at entry with no page errors. [The known issue](https://github.com/Dsoto1/arena/blob/52ed30d09f/docs/known-issues.md#L83) also affects v1.17 and the beta. The test attempts entry before covering away travel. There is no result painting or career ending in this step. Local diagnostics confirmed fighter entry and the simulation tip both at home in Verona and after paying 10 coins for travel from Nemausus through the existing travel action. In a longer diagnostic, a subsequent confirmation dialog intercepted the walkthrough’s last click. The full walkthrough remains unverified. No changes to the guide, travel, or that regression script. Claude's test tooling track can handle the road first and respond to any travel prompt before continuing.
