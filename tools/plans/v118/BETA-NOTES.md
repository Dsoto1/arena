# v1.18 beta, his notes while playing · 2026-12-29 (page `32fe3193a50e0be3` expected)

He is still sending notes. **Only what is marked BUILT is built (not in the published beta yet); the rest waits for his go.**

## Fixes
1. **Slow frames on his Mac** (his recording, Safari 26.6, board 1545x992, zoom 1.4, Quality set to High by hand; Auto had stepped down to Medium).
   39.5 fps over 10 s, 40 frames over 50 ms, longest 299. A still board runs at 60. In the slow frames that drew, the script took 188 of 2748 ms, so the
   time is spent outside our code. His October recordings: 30 to 53 fps in other scenes, so not a like-for-like comparison.
   The new props (pillars, jugs) are NOT the cause: on a GitHub Mac the same scene at the same size redraws at 60 fps with and without them (C69, run
   52544168848). In the recording, 17 of the 40 slow frames (2.0 of 3.6 s) come within 450 ms of a side-panel refresh. 
   **Matches a known cause (read again 29 December):** docs/known-issues.md, 25 December, "the redesigned match panels cost frames in Safari's engine". At Slow every
   change refreshes the panels, and one refresh costs two to three times the old look's. The specialist's same-look cure exists as reviewed experiments: **E7 + E13**
   (accepted as they stand; 0 pixels differ), E12 needs three changes first, E11 stays out. Mac size, E7 + E13: one refresh 102 to 131 ms -> 33 to 34 inside a turn; a
   match of eight 19 to 36 -> 25 to 45 frames a second (wide scatter). It cures the refresh part only: 13 of his 40 slow frames were board drawing, 10 neither.
   **BUILT, his "Build all three" (29 December): module 469.** Measured on a GitHub Mac (run 52577504632, one page a time, off / on / on / off): one refresh 161 / 100 / 110 / 152 ms;
   a match 26.9 / 26.5 / 34.0 / 24.4 frames a second, one 10 s block each, so the refresh is about a third cheaper and the gain in play is small and uncertain. 0 of 949 computed styles differ.
   Probes: `tools/ci/playcost.js`, `tools/ci/stylecost.js`. In Chromium the 163 `:has()` rules are not a notable cost.
2. **BUILT, his go of 29 December ("go ahead with the week banner fix"): the week banner on Your ludus.** The painting ended with a hard edge and the old flat
   city drawing showed beside it. From 1251 px the painting now reaches as far as the shade does (456). Check in tdepartments456 (fails on the published page).
2b. **BUILT, his idea of 29 December: a globe beside the home city's name on the recruit cards** (free agents, signed, his own); a click opens a large map zoomed in on
   the city, "Syracusae · his home". Escape, ✕ or a click elsewhere closes it. REPLACES the small map on the card (v1.0, M21), which he saw "positioned in the worst spots",
   and the header placement tried the same day (f1fe026b). The Compare view keeps its small maps. Two new texts wait for the release translations. Test tv100mp.
3. Seen in the same picture, already in docs/known-issues.md: a woman's name with a man's portrait (Livia Aurelia Magna).

## Art, for Astra (his words: "corpses, rubble, snakes, spikes, look like they need a visual update")
4. **Spikes:** what he sees IS Astra's new version (A15-life), checked in a picture. So this is about taste, not an old picture showing.
5. **Corpses:** fallen beasts lie on large dark shadow blobs (404 `cv107Disc`). Fallen gladiators still to be looked at.
6. **Rubble:** still the old grey drawing. 7. **Snakes:** current model; reads thin and small on the board.

   **Drawn by Astra, 29 December (A20-props, `wip/astra-props`, Tested, not integrated):** bodies, rubble, both snakes, spikes; module 468, switch `flavius_props468off`.
   REPLACES the A15-life spikes. Her own zoom timings were inconsistent: check on a Mac before the beta. **INTEGRATED on his "Build all three".** Speed on a GitHub Mac
   (run 52580939608, tools/ci/props468.js, 1920x990 at 2x, off / on / on / off, median frame): still 17 / 19 / 17 / 17 ms, first zoom 76 / 57 / 56 / 77, second zoom 66 / 66 / 56 / 79, a hit 17 in all four. Not slower. Not a physical-device test.

## Question: "how would you improve the weekly tasks section?"
8. Proposal given. **His answer: "Mock up weekly tasks"** = Astra draws it (queue row A20-tasks, brief docs/briefs/weekly-tasks.md on wip/astra-oversight); he picks, then it is built. REPLACES, if he agrees: the lineup card under the tasks (442, v1.18). Keeps his m1a
   of 2026-10-17 (tasks can be acted on and clear themselves, mail is information).
   **Mock-up ready, 29 December** (`wip/astra-weekly-tasks`, docs/audits/astra/weekly-tasks: four weeks, desktop and phone), covers a to e. **BUILT on his "Build all three": module 470.**

## Found on the way
- **Week banner and weekly tasks in the seven other languages (29 December):** "Feature" was translated as an attribute and "Sun" as the sun; both now read as the bout and the weekday. The Studio's sun emblem is called Sunburst so the two no longer share a text.
