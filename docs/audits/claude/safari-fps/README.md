# C18 — Safari frame rate in actual matches

Branch `wip/claude-safari-fps`, from Astra's Roma Practice candidate (A35 `9629b7a2`, on the v1.19 base `b89cf5d2`) with C17 merged. Work of
31 December 2026 (UTC) onward. Nothing deployed, nothing integrated: each ready piece is posted in the queue row for the lead to pick.
Rules, balance, saves, CPU decisions, art and animation timing are untouched.

## Where every figure comes from

| Source | What it is | Used for |
|---|---|---|
| **Physical Safari** | The owner's Web Inspector timeline, a real Mac, v1.19 private beta, window 1903×736, 16 s of play (31 Dec) | What Safari paints, and how long that takes |
| **Virtual Mac WebKit** | GitHub's macOS runner: Apple's WebKit build under Playwright, 1920×990 at 2×, no real graphics chip | All before / after figures below |
| Linux WebKit | not used in this report | — |
| Chromium | The container's browser, software rendering | Finding things, pixel and geometry checks; never a result |

**No physical iPhone or iPad has been measured. The only physical-device evidence is the one Mac timeline.**

The probe is `tools/ci/panels475.js` with `ARENA=std|day|night|stdN` (wrappers `tools/ci/play477*.js`): the Practice duel Aulus v Cassius with 32 fans, the
whole interface visible, the human seat handed to the computer through the game's own seat control, Normal speed. Variants take turns in 3-second blocks
inside ONE match, the order reversed each round, so a variant is compared with its neighbours in the same match. One machine differs from the next by a
third or more: compare within a run, never across runs. `std` / `stdN` = Astra's fallback (Roma chosen, its art refused): the ordinary arena by day / night.
A long frame is put down to a refresh when a panel refresh ran in it or in the frame before, else to board drawing, else "other".

## 1. What the physical Mac showed

In 22 of 73 screen updates Safari painted the **whole page** again: 2,400 px tall with 736 on screen. Those updates took a median of 62 ms, up to 150
(a smooth frame is 16). Updates where a few areas changed: 12 ms; the arena alone: 4 ms. Script, style and layout were a few milliseconds.
So the loss is neither the game's script nor the board: a panel refresh changes small things in many places, and Safari then paints everything between them.

## 2. Baseline (virtual Mac, as the candidate is, run 53031074245)

| Scene | Frames a second | Frame median / p95 / max, ms | Frames a second over 33 / 50 / 100 ms | Time lost in long frames, ms a second: after a refresh / board drawing / other |
|---|---|---|---|---|
| Standard day | 30.4 | 21 / 72 / 149 | 12.1 / 6.0 / 0.6 | 289 / 88 / 98 |
| Roma day | 34.5 | 18 / 67 / 175 | 10.9 / 4.6 / 0.5 | 225 / 61 / 127 |
| Roma night | 32.3 | 20 / 68 / 152 | 11.3 / 5.1 / 0.5 | 240 / 108 / 92 |
| Standard night | 24.9 | 25 / 99 / 354 | 11.2 / 7.3 / 1.3 | 414 / 78 / 91 |

With the side column unseen (a diagnostic, never a setting): 50 to 59 frames a second in the same matches.

## 3. Improvement 1 — every match panel is a box of its own (477-panelbox)

Commit `bac5a55841d917c13ed63ba9ffcf41baadca6c25` (module `src/ui/477-panelbox.js`, test `tools/tests/tbox477.js`). In Safari's engine, on the wide layout,
each panel of the match gets `contain:layout paint`: a change inside stays inside. Other engines are untouched. Switch `flavius_box477off=1`.

Built module **on against off**, two runs on different machines:

| Scene | Run 53036994825 (layout box) off → on | Run 53038918629 (final: layout and paint) off → on | Over 50 ms a second, off → on (final) | p95 frame ms, off → on (final) |
|---|---|---|---|---|
| Standard day | 17.7 → 31.3 | 21.6 → 28.6 | 7.2 → 4.8 | 141 → 90 |
| Roma day | 26.2 → 36.4 | 27.3 → 38.3 | 7.6 → 3.6 | 101 → 65 |
| Roma night | 27.2 → 35.5 | 30.9 → 43.6 | 6.1 → 2.0 | 78 → 48 |
| Standard night | 25.3 → 25.3 | 23.9 → 28.0 | 7.2 → 4.7 | 101 → 107 |

Which form: boxing only the fighter's panels and the bar, or the two columns as two boxes, gains nothing; it has to be every panel (run 53034546663).
Layout containment gives most of it; paint containment added 2 to 8 frames a second in three of four scenes in the first run and was mixed in the
second, so both are on, and `flavius_box477what=layout` keeps the layout box alone.

Checks: tbox477 in Chromium and in Apple's WebKit on the Mac — nothing a panel shows reaches outside its box (so nothing is cut), nothing inside is fixed
to the window, every panel and child keeps its place and size, both switches work, 1000 px and under untouched. tpanels469, tbar469c, troma471 pass in
Apple's WebKit with it on. 37 named tests pass locally (Chromium).

Honest limits: Standard night gains least (its board drawing is the heaviest). In Chromium the same rule moves a few rows by one pixel, because panels
sit on half pixels and a boxed panel is rounded as a whole: that is why it is off there, and why **Astra should look at the fighter board in a real
Safari** once the lead has it in a beta. The longest single frames (200 to 480 ms, about one a second) are not changed by this.

## 4. What a refresh still costs (virtual Mac, run 53038918629, 477 on)

A refresh runs five times a second while a computer acts. Its script takes 13 to 24 ms, of which the board redraw inside the refresh is 4 to 10 ms and
writing markup 3 to 5 ms; the engine's painting follows in the next frame. Time lost after refreshes is still 245 to 443 ms a second, against 54 to 247
with the side column unseen.

## 5. Inside the fighter board: the pips' shadows (measured, NOT changed — Astra's call)

Diagnostics only (temporary styles in the probe, never a setting), virtual Mac, 477 on, Standard day. The panels stand still and one number in the
fighter board changes five times a second; "frame" = the frame after that change.

| What is switched off or changed for the block | Frame after the change, median ms | Run |
|---|---|---|
| nothing (as built) | 94 · 111 · 150 (three machines) | 53041043365, 53041992316, 53043033575 |
| avatar frame unseen | 87 | 53041043365 |
| avatar frame as a layer | 107 | 53041043365 |
| every shadow, filter and blend in the board | 18 · 20 | 53041043365, 53041992316 |
| all box shadows | 21 | 53041992316 |
| text shadows / filters / blends / the panel's own shadow | 148 / 126 / 118 / 142 (no gain) | 53041992316 |
| **the shadows of the 84 hit and armour pips** | **26 · 26** | 53041992316, 53043033575 |
| lit pips' shadows only / empty pips' only | 39 / 81 | 53043033575 |
| pips keep their edge lines, lose the 1–2 px blur | 79 | 53043033575 |
| pips on a layer of their own (the six rows / the whole column) | 40 / 98 | 53043033575 |
| each body part boxed | 110 | 53043033575 |

In real play on the same machine (run 53043033575): as built 26.5 frames a second, frame after a refresh 105 ms; pips without shadows 29.1 and 52 ms;
pips without blur 29.9 and 59 ms; pips as layers 19.7 to 22.0 (worse: more layers to put together); side column unseen 41.5 and 34 ms.

Reading: each pip carries two or three small shadows, and Safari's engine draws all 84 again whenever anything in the fighter board changes. That is
about half of what a refresh costs to paint. No way was found that keeps the exact pixels and is cheaper (layers lose more than they save).
**Options for Astra and the owner, none built:** (a) leave as is; (b) pips keep their edge lines and lose the soft 1–2 px blur (a small visible change;
about half the paint cost); (c) each row of pips drawn once as one small picture and reused, pixel-compared against today's (same look, more work, to
be proven). My pick: (c) if Astra agrees that the look must not move, else (b).

## 6. The board drawing itself

Virtual Mac, run 53041513116, panels standing still: Roma night 44.3 frames a second, Standard night 30.9 on the same machine — the ordinary arena by
night is slow from the board alone. Canvas font, text and picture calls take 3 to 19 ms a second there: not the cost. The board's script is 115 to 150 ms
a second for 12 to 17 draws. In Chromium the two scenes draw alike (3.3 to 3.7 ms a draw), so this one is Safari's engine and needs Mac probes: next.

## 7. Not measured yet (the brief's list)

Zoom, pinch and camera with 477 on; movement and combat separately; idle; iPad and phone sizes for this branch (477 is off at 1000 px and under);
more than two fighters; loading time and memory (477 adds no picture and no canvas); a full regression; Linux WebKit; any physical iPhone or iPad.

## 8. Next, in order of value

1. A physical Safari check of 477 (owner; steps in the queue row and the hand-off).
2. The pips (section 5): Astra's choice, then build and measure.
3. Standard night's board in Safari's engine (section 6).
4. The refresh's own script (13 to 35 ms on the virtual Mac, a third to a half of it a board redraw inside the refresh) and how often it runs on computer turns.
5. Zoom / pinch / camera runs with 477 on, then loading and memory.
