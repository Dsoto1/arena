# Match Week · Your week at a glance

The top of Match Week should tell you how the week is going without opening a tooltip. The six totals now share space according to their contents. On phones they form two rows of three. The buttons keep their existing actions and the explanation beneath them can take a second line.

## The same week in Verona

Manager Mode, week one, seed 1. Two bouts have finished and the feature is up next. The comparison uses the same 1550 px viewport and local Chromium.

![Original panel with truncated labels, closure notice and explanation](before.jpg)

![Updated panel with six complete labels and a readable explanation](en-1550.jpg)

[German, desktop](de-1440.jpg) · [German, wrapped notice](de-1330.jpg) · [German, tablet](de-1024.jpg) · [German, phone](de-390.jpg) · [English, small phone](en-320.jpg)

## With the portrait refinements

[Whole screen](match-1440.jpg) · [Tablet](match-1024.jpg) · [Phone](match-390.jpg)

Local preview with the four portrait scripts from A32 at `4d447941` served on top of A33. The feature commit contains only the Match Week style rules, the rebuilt page and the test. The portrait commits remain independent.

## Reproducing the check

Starting on the lead’s `698a244f`, apply the single A33 feature commit. From the repository root run

```sh
BUILD_REQUIRE_MIN=1 sh build.sh
node tools/tests/tmatch472.js flavius-arena.html
PW_BROWSER=webkit node tools/tests/tmatch472.js flavius-arena.html
node tools/tests/tdepartments456.js flavius-arena.html
# With a local server at the repo root on port 8386 in a separate shell
PW_HTTP=http://127.0.0.1:8386 node tools/tests/tv105a.js "$PWD/flavius-arena.html"
```

The Match Week test checks the current career first. It substitutes German totals, the Italian city action, an open stake with a previous payout and waiting verdicts in the DOM, measures again, then restores the original text. It also checks that resizing leaves the booked career unchanged.

## Scope and evidence

The total labels inherit the game body typeface and increase from 8.5 to 11 CSS px. Amounts are 14 px with their existing positive, negative and waiting colors. One closure notice can share the week line. The city-square button can wrap. The existing multi-notice and playoff logic stays in 360 and 374. Turning off either enhanced Match Week or the slim header bypasses the new CSS.

The isolated Chromium layout sweep used a real Match Week DOM snapshot and the game's nine language packs at 320, 390, 760, 761, 820, 951, 1024, 1150, 1241, 1280, 1330, 1440 and 1550 px. Long bet totals and waiting verdicts were added for stress. No text overflow in the totals, notice or city action. The Japanese take label uses two lines at the narrow end. This checks label fit, not nine full translated careers.

The full Chromium preview passed the Match Week test with the A32 portrait scripts and the rebuilt A33 page. An independent temporary Git index accepted `0f9e5934`, `4d447941` and `e836e627` in that order on `698a244f`. The resulting page and all four scripts matched those used for this preview byte for byte. No deployment. The integration lead should run the combined suite and check a physical Apple device.
