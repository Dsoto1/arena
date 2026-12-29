# v1.18 beta, his notes while playing · 2026-12-29 (page `32fe3193a50e0be3` expected)

He is still sending notes. **Only what is marked BUILT is built (not in the published beta yet); the rest waits for his go.**

## Fixes
1. **Slow frames on his Mac** (his recording, Safari 26.6, board 1545x992, zoom 1.4, Quality set to High by hand; Auto had stepped down to Medium).
   39.5 fps over 10 s, 40 frames over 50 ms, longest 299. A still board runs at 60. In the slow frames that drew, the script took 188 of 2748 ms, so the
   time is spent outside our code. His October recordings: 30 to 53 fps in other scenes, so not a like-for-like comparison.
   The new props (pillars, jugs) are NOT the cause: on a GitHub Mac the same scene at the same size redraws at 60 fps with and without them (C69, run
   52544168848). In the recording, 17 of the 40 slow frames (2.0 of 3.6 s) come within 450 ms of a side-panel refresh. `tools/ci/playcost.js` measures real
   play next (C70).
2. **BUILT, his go of 29 December ("go ahead with the week banner fix"): the week banner on Your ludus.** The painting ended with a hard edge and the old flat
   city drawing showed beside it. From 1251 px the painting now reaches as far as the shade does (456). Check in tdepartments456 (fails on the published page).
2b. **BUILT: the home-city map on the recruit cards** (his note: "sometimes gets positioned in the worst spots"). It was placed for an older card: above
   the card for signed and own fighters, squeezed under the portrait for free agents with the city name printed over itself. Now at the right end of the card's own header with the
   name under or beside it (295, 299, 320, 457). REPLACES the v1.0 places. Between 1251 and 1699 px a free agent's panel has no room beside the text: there it stays under
   the portrait, without the doubled name. Check in tv100mp (fails on the published page).
3. Seen in the same picture, already in docs/known-issues.md: a woman's name with a man's portrait (Livia Aurelia Magna).

## Art, for Astra (his words: "corpses, rubble, snakes, spikes, look like they need a visual update")
4. **Spikes:** what he sees IS Astra's new version (A15-life), checked in a picture. So this is about taste, not an old picture showing.
5. **Corpses:** fallen beasts lie on large dark shadow blobs (404 `cv107Disc`). Fallen gladiators still to be looked at.
6. **Rubble:** still the old grey drawing. 7. **Snakes:** current model; reads thin and small on the board.

## Question: "how would you improve the weekly tasks section?"
8. Proposal given. **His answer: "Mock up weekly tasks"** = Astra draws it (queue row A20-tasks, brief docs/briefs/weekly-tasks.md on wip/astra-oversight); he picks, then it is built. REPLACES, if he agrees: the lineup card under the tasks (442, v1.18). Keeps his m1a
   of 2026-10-17 (tasks can be acted on and clear themselves, mail is information).
