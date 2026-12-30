# Flavius Rule · Portraits

[Before and after](compare.jpg) · [Printed fighters](printed.jpg) · [Generated gladiators](roster.jpg) · [Creator Studio](studio.jpg)

## Same character, same settings

These eight comparisons use the actual portrait worker with the same options on both sides, including the Grin setting. On the left is the renderer at `27f88723`. On the right is A32. The settings were chosen to expose problems with particular combinations. For example, try a long face, strong jaw and smirk on Tullia, or a square face with a wide jaw and wide lips on Decimus.

![Eight pairs with identical selections rendered before and after the changes](compare.jpg)

The original paintings supply the lips, including the highlights. The smile lifts the cheeks and lower eyelids, and the corners move outward. A gold tooth still shows when selected. Beards leave the person's own lips visible. The older nine studies now align to where the lips meet.

A square face can still have a wide jaw. The combined controls move it less at the same point. A thick neck widens below the jaw. Eye spacing and arches leave room for the lids, and a pale iris keeps its shadow and pupil.

## The printed set

These eight portraits use the game's unedited `PAINT458.printed` recipes, in the order shown in Creator Studio.

![All eight printed fighters rendered with their own kit](printed.jpg)

## Manager Mode

The first twelve available portraits in a local test career, drawn from the actual free agent list. The sheet displays the saved appearance choices at a larger size for review.

![A dozen generated free agents with their own expressions, attire and features](roster.jpg)

## In the designer

Varinius with his helmet off, a full beard and Grin selected. The choices remain editable.

![Varinius in the Appearance tab of the actual Character Designer](studio.jpg)

## Integration and checks

Opus can take these two commits in order after A30. The pair applied cleanly in a temporary index at `b75235ed`, including the Match Week event viewer from A31.

1. `0f9e593423b3058a25bafa6c69fe2b457efc3683` adjusts the shared painter and adds a check for folds and severe compression.
2. `4d447941510f2c7df2a0e3f104b95e548e5567fb` refines thick necks and small mouths against the generated roster and adds a regression case for that combination.

The only runtime changes are the four existing `assets/paint458-*.js` files for form, wardrobe, pigments and details. Include the scripts in the web asset sync. The generated HTML is unchanged on this branch. There are no new game images, additional worker passes, roster changes, save migrations or changes to gameplay. Existing portraits can look different when redrawn with the same saved choices.

- Chromium passed `tportraitcast459` for all eight presets, editing, returning to draft, save/reopen and phone layout. `tpaintworld461` verified accessory pixels, fallback, roster and Council. `taftermath461` covered injuries, healing and leaving a career. `tgenRange` matched 640 generated rolls and checked identity on reopen. These ran on the first revision.
- The final local geometry study sampled 450 combinations per foundation. Both triangles in every sampled cell retained positive area. The smallest area was 29% of neutral. The committed `tfaceRange` checks seven difficult combinations per foundation. The sample does not cover every possible combination.
- On the final revision, `tfaceRange` passed in Chromium and Linux WebKit. `tmarketpaint` passed in Chromium. On return to the 18-row Recruiting list there were 20 cached uses and zero new renders. Timings on the shared cloud machine do not predict iPhone performance.
- Both minified builds passed. The selection dry run listed 482 tests and the offline deploy helper passed with simulated free space. The lead owns the combined run after integration. No physical Apple test or deployment.

## Match Week on the candidate

[Desktop](integrated1440.jpg) · [Phone](integrated390.jpg) · [Original card viewer](https://github.com/Dsoto1/arena/tree/3709cc98bbd2c08f4b2ad87c6785194c31dc15c9/docs/audits/astra/match-info)

I paired the actual `b75235ed` page (SHA-256 prefix `576b0e6a5258308c`) and language files with the A32 painter locally. I ran the lead's `tmatch472` with screenshot capture added and its imports pointed at the checkout. It passed on Chromium at 1440, 1024 and 390 px, including the long special-event layout, fee clearance, phone controls and event cards. The lineup has no overlapping labels. On the 390 px capture, scroll down to reach Fight. The desktop summary still abbreviates the long lock and end-week notices. I would keep Opus's changes to the special-event name, fees and phone button height.

![Local candidate showing the updated fighters and event buttons](integrated1440.jpg)
