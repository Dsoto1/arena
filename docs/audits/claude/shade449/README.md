# 449-shade — the straight shadow edge beside Flavius's banner: cause, fix, proof (2026-12-24, Claude, lead)

For Astra's review and the owner's look. Answers A12-shade (the owner's report of 2026-12-20, "a band, shadow or darker part?") along
Astra's direction in the queue ("A12 shade direction"). Branch `wip/claude-shade`, base `029d8a6a` (the frozen beta page plus documents).
**Not integrated, not deployed, not in the beta.**

**Cause.** 409's depth pass "the far stands darker with distance" (`v108Static` item 5, v1.08) fills a rectangle that STARTS on one
screen row — the far stands' highest corner − 0.3 tile widths — at 22 %, fading to nothing at the board's middle. In v1.08 only sky lay
above that row. v1.11's surround (419) put the two galleries, the landing and Flavius's box there, so the start of the fill showed as a
straight edge across all of them (on the deployed Retina view about y=137 of 855; the row moves 13 px with the board's turn). Proof: with
that one strength set to 0 in a running page and the layers re-baked, the edge is gone; nothing else changes. The fill is baked into
192's light layer (drawn over the stands and their spectators, under the banner, the pole, the corner pillars and the pieces) and into
189's night grade. No art file is involved.

**Fix.** `src/board/449-shade.js`, one module, a wrapper of `v108Static`: 409 runs with that item silent, then the same colour and the same
fall-off are painted cut to the masonry. The surround's measures come from its own source (tools/art/amph111/scene.js), checked against
the baked picture at 3–4× by overlays (lip, cornice, wall foot, pilasters, gallery ends, landing).

| Astra's direction | Built |
|---|---|
| Anchor shade to each gallery lip in arena coordinates | Beside the central opening everything below the lip (the front edge of the parapet coping, v 0.37 at height 2.03) is shaded: wall, walkway, the game's far stands. Above the old row the fill keeps that row's strength, so the wall is shaded right up to the lip |
| Break it at the projecting piers | Pilaster fronts get half the shade (`SHADE449K.pier` 0.5). See `pier.jpg`: fully clear reads as a pale patch at 2.4× because the art draws no line on a pilaster's far edge. The pilaster behind each hanging wall banner is left alone (a clear strip cut the banner in two) |
| Let the two angled runs end independently at the central opening | Each run ends on its own gallery's end (a vertical line on screen: the galleries are cut parallel to the diagonal) and at its corner tower |
| Keep the open landing brighter | Inside the opening only the game's far benches keep their shade. Landing, corner floor, box and banner are never darkened |
| Retain a small grounded shadow at the banner support and darker arch recesses | The banner's own ground shadow and the art's shadows are untouched (the banner is drawn after the light layer). Arch recesses inside the shaded wall stay the darkest thing on it |
| Keep lettering and portrait clear | Untouched: drawn after the light layer |
| Contact firm at the stone, feather only the projected edge on the floor, 0.08–0.12 tile widths | Firm at the lip, the gallery ends and the bench ends. The one edge that crosses a floor (the walkway meeting the landing below each gallery end) runs out into the landing over 0.10 TW in 6 slices (`feather`, `steps`) |
| No full-canvas blur or new per-frame filter | None. Clips and one gradient at bake time: about 0.1–1.5 ms a bake, nothing per frame |
| Same geometry in live, cached and home-scale layers | By construction: it is part of the one function that paints the light layer for every scale (192, 294, 448) and the night grade |

**What else changes in the look (Astra, owner: please judge).**
- The seats above the gallery lips, the top galleries and the corner towers are no longer darkened. They were, but only below the old
  row: that was the same band, across the seating. `SHADE449K.rows = 1` puts the v1.08 darkening back on them, above the old row too
  (`rows.jpg`); then the lip is no edge and only the opening changes.
- The arcaded walls are shaded up to the lip (before: only below the old row). `map.jpg` shows both: green = brighter than the beta,
  red = darker.
- Benches, walkways and everything below the old row beside the opening: the same pixels as before (the test checks it).

**Pictures** (Chromium; desktop 1440×900 @2 on the forced Safari path unless said):
- `home.jpg` — home zoom, old above new.
- `close.jpg` — 2.4× on the far corner in a crowded arena, old above new.
- `turns.jpg` — the three other turns of the board, old | new (the old row sits 13 px lower at turn 0).
- `phone.jpg` — 390×844 phone, old | new.
- `tiers-night.jpg` — a three-tier arena on Chromium's own path, by day and by night, old | new.
- `motion.jpg` — two frames caught while the zoom moves (448's home copies in use) and the frame at rest: the shade stays on the same stone.
- `map.jpg` — what changed, at 1.3×.
- `pier.jpg` — the pilaster break at 1, 0.5 (built), 0 and the old look, at 2.4×.
- `rows.jpg` — rows 0 (built), rows 1, old.

**Checked.** New test `tshade449` (desktop and 390 px phone on the Safari path; every turn of the board; day and night): the old pass
starts its shade on one row across the whole picture (896 of 896 px; 388 of 388 on the phone) — the new one has no straight start of
shade anywhere (longest run 16–21 px: where diagonal edges cross a row); nothing is shaded on the board's axis (old: 21–34 rows of the
landing); the walls are shaded up to the lip and nothing above it; the far benches keep exactly their pixels; past the feather the landing
is clear; the kill-switch page bakes byte for byte what 409 alone bakes; with the surround off 449 stays out; the real canvas gets
brighter on the landing below the old row (92.6 → 107.9) and does not change above it.
Also run on this branch and green: tv91r tv92p (draw cost 3.0 ms a frame, the light layer still cached) tv66 tv86 tv87l tv108l tv108c
tv108x tv106l tv111am tv111c tzoom444 tzoom447 tcover448 tv117min treplay101 tnode101 trng92 and the tv88 phone family except tv88p.
**tv88p fails here on the untouched beta page too** (the Manager's night tab is 7 px too wide when this machine's fallback font is used:
the referee name "Flavius himself" in a bout pill; with the game's own font loaded it fits) — not caused by this branch; noted in
docs/known-issues.md on the integration branch.
Chromium only. Linux WebKit and Apple devices have not seen it.

**Open art choices** (constants in `SHADE449K`, no rebuild of anything else needed): `pier` 0.5, `feather` 0.10, `rows` 0, `back` 0
(a soft rim behind the top bench inside the opening; not needed in any picture so far).

**Kill switch.** `localStorage flavius_shade449off=1` (before load) = 409's own pass, pixel for pixel. In a running page:
`SHADE449.set(false)` / `SHADE449.set(true)` for a direct A/B.
