# C17 — the right-hand match panels in Safari's engine

Branch `wip/claude-panels-safari`, from the v1.19 candidate `698a244f`. Work of 31 December 2026 (UTC). **Not for v1.19**; nothing deployed; the
integration branch untouched. Rules, balance, saves, art and the look are unchanged; every change has a switch.

## Where the figures come from (read this first)

- **GitHub's Mac runner**: Apple's WebKit build (Playwright) on a VIRTUAL Apple-silicon Mac, window 1920×990 at 2×. It is NOT a physical Mac, iPad or
  iPhone and it has no real GPU; absolute figures are slower than a real Mac. **No physical Apple device was used.**
- The container's Chromium (software rendering): relative figures only, used to find things, never as the result.
- The probe is `tools/ci/panels475.js` (+ wrappers `panels475a…y.js`): a Practice duel, both seats computers, Normal speed; the variants take turns in
  3-second blocks inside ONE match (order reversed every round), so a variant is compared with its neighbours in the same match. Run to run the runner
  varies by ±30 %: only differences seen in every match of a run are called results.
- "Engine" = the time of the frame after a refresh that is not the page's own script (style, layout, paint in the browser). A frame should take 16 ms.

## What was found

1. **The loss is the browser's own work in the frame after each refresh**, not the game's script: script 20–25 ms, then 95–175 ms of engine time, 4 to 5
   times a second while a computer acts (P6, P8). With all panels gone: 6–8 ms. With only the right column gone: 30–46 ms.
2. **It is not** the board being drawn in the refresh, not observers, not `:has()` rules, not layers, not the hidden twins of the six panels (405), not
   same-value writes, not the id lending (each measured alone or removed: P4, P9, P10, P11, P14).
3. **Any small real change inside the fighter board costs Safari's engine 55–80 ms** (one number changed by a hair, nothing else: P15, P16, P17). The same
   change as colour only (no layout): free (16–17 ms). So a text or layout change there makes the engine paint a wide part of the board again, and that
   board is expensive to paint: taking away the avatar saves about 25 ms of it, the box shadows about 25 ms, the filters about 20 ms (P17). The status
   strip costs nothing; the command bar about 10 ms.
4. **The command bar is about half of a refresh** (bar frozen: 51–84 ms instead of 94–146: P13, P18, P19). Part of that was a helper of 469 itself:
   its unseen copy of the bar was laid out in the page at every refresh.
5. In Chromium (not Safari) two style rules written `body:has(X)` made the engine re-style about 360 elements at every page change: 70 % of all style
   work in a playing match (trace, local).

## What was built (all on this branch, each with a switch)

| Change | Where | Switch (localStorage, =1) | Test | Measured |
|---|---|---|---|---|
| The bar's unseen copy is not laid out; it becomes the laid-out copy the moment anything asks its size | `src/ui/469-panelcost.js` part 3 | `flavius_twin469off` | tbar469c | **Mac, 3 matches (run P20, commit `37d2d80bd1421d88ebc330886b0cdd75dfad2f9b`): engine time per refresh 75 / 88 / 129 ms against 105 / 117 / 172 with it off (−25 to −30 %); time lost in long frames 333 / 417 / 494 against 448 / 452 / 647 ms a second (−20 %); frame rate 29 / 28 / 27 against 27 / 31 / 19 (within the runner's spread)** |
| The small face on the bar stays in place (it used to leave the bar and come back at every refresh) | 469 part 3 | `flavius_face469off` | tbar469c | Mac (P18): no gain (94–98 against 85–94 ms). A clean-up |
| Root-level `:has()` rules answered by a mark on `<html>` | `src/ui/476-hasroot.js` (new, built right after 00d-bus) | `flavius_has476off` | thas476 (computed styles equal on and off) | Chromium: style work 890 → 278 ms per 10 s of play, the largest re-style 389 → 124 elements; frame rate unchanged. Mac (P7, P10): no gain |
| Stands button, tools handle, ticket button and side tabs are not rewritten when unchanged | `src/ui/475-quietbar.js` (new) + 3 lines in 89-stands | `flavius_quiet475off` | tquiet475 | Mac (P1, P2): no gain. A clean-up |

Honest summary: **one change helps Safari's engine (the bar copy, about a quarter less engine time per refresh on the virtual Mac); three are clean-ups
without a measured frame gain there.** The match is still not smooth in that engine while a computer acts: about 75–130 ms of engine time remain per refresh.

## What remains, and the options (decisions for the owner; nothing here is built)

The remaining cost is the price of painting the fighter board and the command bar again after every refresh in Safari's engine. Same-look script changes
cannot remove it; these can:

- **A. Refresh the heavy panels less often while a computer acts, in Safari's engine only** (now 4–5 times a second; e.g. twice a second, and always at
  once when a turn ends or the player may act). Effect: roughly half the lost time. Cost: figures on the fighter board may lag a computer's action by up
  to half a second. A timing change the player can see: his call.
- **B. Make the fighter board cheaper to paint with the same design**: the avatar frame, the box shadows and the filters are each about a third of the
  repaint (P17). This is Astra's area (how the look is produced, not what it looks like); needs her review and pixel comparisons.
- **C. Find why a number change repaints so much of the board** (layout structure of 440-playerboard). Needs a real Safari with Web Inspector (paint
  flashing, Layers) — a physical Mac. With that, an hour's work is likely to settle what 20 blind runs could not.
- **D. Leave it**: phone-size windows run at 45–57 fps on the same runner (C15); the loss is a desktop-size, computer-turn matter.

## Tests run

- New: tbar469c, thas476, tquiet475 pass; tpanels469 passes with the changes (the bar patched in place equals one built anew; 953 elements' computed
  styles equal at 390 and 1440).
- Named local set: see the hand-off note for the list and result. No full regression (the lead's combined run), no Linux WebKit run, no physical device.

## Risks for whoever integrates

- 476 wraps `appendChild / insertBefore / append / prepend` of `<head>` and `<html>` to rewrite a style sheet's text before the browser reads it, and
  keeps a document-wide observer (two id look-ups per page change). It is the widest of the four; it gains nothing in Safari. Take it only if the Chromium
  style saving is wanted; it can stay out without affecting the rest.
- The bar copy: nothing in the game measures the copy today (checked over a played match: 0 reads). If a later bar feature measures the copy's CHILDREN
  while it is built, they read 0 until something asks the copy itself; `P469.shown` counts such moments.
- 475 and the 469 parts edit files the lead also carries (469, 89-stands, build.sh, runreg.sh, docs/modules.md): merge with `sh tools/ci/merge.sh`.

## Mac runs (workflow webkit.yml on wip/claude-shade, mac=yes; logs kept outside the repo)

P1 52880309085 · P2 52883441666 · P3 52884654639 · P4 52888375509 · P5 52889416186 · P6 52890478586 · P7 52893416679 · P8 52895314923 ·
P9 52896378661 · P10 52897466816 · P11 52899039330 · P12 52900103470 · P13 52901745655 · P14 52902613370 · P15 52903403211 · P16 52904263191 ·
P17 52905535902 · P18 52908470363 · P19 52909555950 · P20 52910787378
