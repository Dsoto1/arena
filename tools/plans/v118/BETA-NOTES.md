# v1.18 beta, his notes while playing · 2026-12-29 (page `32fe3193a50e0be3` expected)

He is still sending notes. **Nothing here is built until he says go.**

## Fixes
1. **Slow frames on his Mac** (his recording, Safari 26.6, board 1545x992, zoom 1.4, Quality set to High by hand; Auto had stepped down to Medium).
   39.5 fps over 10 s, 40 frames over 50 ms, longest 299. A still board runs at 60. In the slow frames that drew, the script took 188 of 2748 ms, so the
   time is spent outside our code. His October recordings: 30 to 53 fps in other scenes, so not a like-for-like comparison.
   Lead: the new props are cut from `arena463-01.webp` about 27 times a redraw. NOT proven; `tools/ci/sheetcost.js` measures it on the GitHub Mac.
2. **The week banner on Your ludus (his circle):** the painting ends with a hard edge and the old flat city drawing shows beside it. 456 draws the
   painting about 670 px wide on a banner of about 1650. Fix as in Astra's other rooms: fade the edge, dim the old drawing. Astra to confirm the look.
3. Seen in the same picture, already in docs/known-issues.md: a woman's name with a man's portrait (Livia Aurelia Magna).

## Art, for Astra (his words: "corpses, rubble, snakes, spikes, look like they need a visual update")
4. **Spikes:** what he sees IS Astra's new version (A15-life), checked in a picture. So this is about taste, not an old picture showing.
5. **Corpses:** fallen beasts lie on large dark shadow blobs (404 `cv107Disc`). Fallen gladiators still to be looked at.
6. **Rubble:** still the old grey drawing. 7. **Snakes:** current model; reads thin and small on the board.

## Question: "how would you improve the weekly tasks section?"
8. Proposal given. **His answer: "Mock up weekly tasks"** = Astra draws it (queue row A20-tasks, brief docs/briefs/weekly-tasks.md on wip/astra-oversight); he picks, then it is built. REPLACES, if he agrees: the lineup card under the tasks (442, v1.18). Keeps his m1a
   of 2026-10-17 (tasks can be acted on and clear themselves, mail is information).
