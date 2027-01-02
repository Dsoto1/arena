# Arena handoff

## v1.20 The Living Arena · 2 January 2027 · FINAL CANDIDATE, ready for the owner's private beta, not published; public game v1.19

**Commit** `70a9918dd87a71610d2b782f5f2fac9c331652ac` · **page** `f98f0752655840a4b92804277b64d98617cb2e64af4b13837530804eb521d7b2` · later commits are notes and test state only.
**Owner, CloudShell:** `bash flavius.sh update && bash flavius.sh beta 70a9918dd87a71610d2b782f5f2fac9c331652ac`. The command itself compares the served page and version.json with this commit and checks the pictures.
**Back to the beta of 1 January:** `bash flavius.sh beta c6aa6beb622032da26357eb93376784f5efdcf1f`.
**Owner's order of 2 January:** feature freeze; no production, no push to `main`, no `release/v1.20` before the owner has played and accepted this beta. Then `release/v1.20` = this tested commit plus notes (CLAUDE.md section 6).

**In it:** the beta of 1 January (`c6aa6beb`: Roma in Practice, six beasts, the A37 art) · Astra's A39 in order with -x (b2414e37 e3129aec fbc55ff5 c1c6e7d3 cba2e1a2 3bfb09cd, notes bb0d77df e443be8b; the build gave Astra's page `47d3b89af825e0b4` byte for byte) · the lead's 6d36a1cd, 3d110498, 4d940eeb and 70a9918d (a test only).
**Not in it:** 477-panelbox (reviewed on its own: cleared of the lost pages, 348 tries; on the virtual Mac about half as fast again in matches, Roma by day 22 to 34 frames a second; in a scratch build on this commit it goes in without a conflict and its test tbox477 passes in Chromium; waits for the owner's word for a later release), 474, C17, the Creator Studio branch. No change to rules, balance, dice, save format, server or the hand-drawn equipment since v1.19.

**The lead's repairs in A39 (471-roma), for Astra to look at:**
1. The letters on the far walls were wrong in three of the four views, the usual starting one included: the far rails laid the plate's own letters over the turned plaques. The plaques between the corners are now laid again on top. Your gallery picture chromium-sand.jpg shows the old fault and needs a new capture.
2. The ordinary arena, with fighters not yet dressed, showed for 0.3 to 1 second before Roma at every match start, load and Manager bout, longer on a slow line. Now the game's own cover between screens stays down ("Opening the arena…") until the arena stands. Nothing new on the screen: it is the same cover as between menus.
3. On a slow phone the lowest step of automatic Quality swapped Roma for the ordinary arena in the middle of a match, with another board height. Automatic Quality now only lowers sharpness, shadows and crowd motion; the player's own Quality Low still means the ordinary arena.

| Check, all on this page (the complete run on `70a9918d`; Safari and packaging on `4d940eeb`, which differs from it only in the test tv84) | Result |
|---|---|
| Full regression over http | [run 53325841729](https://github.com/Dsoto1/arena/actions/runs/53325841729) on `70a9918d`: 495 pass first time, 3 on a second try (tv100f, tv84p, tonl80r), 0 fail = all 498; server tests pass |
| Linux WebKit, 14 tests | [run 53322667948](https://github.com/Dsoto1/arena/actions/runs/53322667948): 13 pass, 1 on a second try (tfauna120: the engine lost the page on the first, the known Linux-only fault), 0 fail |
| Apple's engine on GitHub's virtual Mac, 12 tests | [run 53322672350](https://github.com/Dsoto1/arena/actions/runs/53322672350): 12 of the 12 tests written for Safari pass first time, the six beasts included. A 13th, tv91w, was added to the list by the lead's mistake: it starts Chromium itself, which that machine does not have, so it never opened the game (the SUMMARY line says "pass 12 · fail 1"); it passes in the full run |
| Deployment rehearsal | [run 53322676467](https://github.com/Dsoto1/arena/actions/runs/53322676467): passes. 14 fighter packs, 2,874 files, 326,311,241 bytes of art; beta peak 238 of 360 MB; release peak 428 of 450 MB; pinned update, downgrade guard, rollback and recovery pass |
| release.sh 1.20 in a scratch copy | page byte for byte the same; translations within the limits (60 of 18,583 texts missing in each language, all older messages of the Online server; every v1.20 text is there); no cheat word, no identifier; server code unchanged (v1.18) |
| Single-file download | 85.4 MB, plays a Roma match offline without an error; it keeps the older figures (browser limit, as in v1.19) |
| Career and saved match from the live v1.19 page | both open in this page: same houses, fighters, card, dice; a week played, saved and reopened |
| Match Week by its buttons | Fight, Watch (a seat in the stands, to the bout's own end), Simulate (no arena, no picture loaded), results back on the card, career reopened |
| Opening on a slow line, from the main menu | only the cover until Roma (pictures after 9.5 s) or the ordinary arena (after 12 s) |
| Earlier full runs on the way here | 53310951655 on Astra's page: 491 pass, 3 fail (tests that acted before the match had begun, repaired), 4 on a second try · 53315133858 on 6d36a1cd: 494 pass, 0 fail, 4 on a second try · 53322665170 on 4d940eeb: 495 pass, 1 fail (tv84 switched the Light board on by its bare flag, which since 3d110498 keeps Roma; it now uses the player's Quality Low, same assertion, 70a9918d), 2 on a second try |
| Physical iPhone, iPad or Mac | NOT done |

**Still open:** [known issues](../../docs/known-issues.md), first section. At release: CLAUDE.md sections 6 and 7, docs/history.md; the release command will also send the server part again (the Ranked check replays matches with the released build), the beta command does not touch the server. The website's picture already shows Roma (tools/siteshot.js now opens the page over http).
**Next:** the owner publishes and plays the beta → the lead compares the served page with this commit → on acceptance the release.

**Text for docs/history.md and CLAUDE.md section 7, to add on acceptance (fill in the date):**

> - **v1.20 · The Living Arena** (accepted by the owner … after the private beta; code `70a9918d`, page `f98f0752655840a4`).
>   The Roman arena opens by itself in ordinary local matches and in Manager's Fight and Watch, by day or by night (471, 473; A35, A39), under the
>   game's own cover; the ordinary arena stays for Online, replays, lessons, special boards and the player's own Quality Low. Six redrawn beasts (A36);
>   wounds and bandages, twelve city paintings, new figures for Tholo, Commodus and Zora, painted results and winter scenes (A37); the phone's turn badge
>   moved into the toolbar. No rule, balance, dice or save change. Open: no physical Apple device; 477-panelbox waits.

## A39 · Automatic Roma and the phone turn indicator · 2 January 2027

The owner wants Roma in the full game, with the existing menus. [See the phone comparison, Fight, Watch and local match](../../docs/audits/astra/roma39/README.md). This branch builds on lead `5abe8e11`. The frozen integration, beta and production have not changed.

**For Opus.** Take `69987756`, `06564b08`, `ddb50943`, `25865bed`, `dc8192c3`, `bc7da8b4` in order from `wip/astra-roma-turn`, plus gallery and decision notes at `6e65ad94` and this handoff. Keep BATON local to each branch. The page at `25865bed` has SHA-256 `47d3b89af825e0b428a00a1c75f8b7233be170f65d3806289e07208a4afbc3ba`. The next two commits are tests. Do the combined checks on integration and put this through owner review for the full v1.20 release. The January 1 Practice-only beta is a different page.

- In Play Now, Match Week Fight and Watch, the regular local 13 × 13 sand board gets Roma automatically. Practice retains its existing choices. No new menu, feature opt-in or saved preference. The game supplies day or night, sponsor, seating, crowd size and camera. Board labels and the eight seating sections follow rotation. The near crowd keeps its hands clear of edge tile centres and board taps take precedence.
- Online, playback, offscreen simulation, tutorials and special boards retain the existing presentation. The explicit Light Board option, stands switch and `flavius_roma471off=1` at startup retain Standard for ordinary games. Failed artwork falls back to Standard. No logic for rules, dice, damage or save format changed.
- The mobile turn badge uses the existing toolbar in portrait and sits beside the dock in landscape. Check the long name, phase and information control at 2.25× in both orientations. Real iPhone and iPad Safari remain unverified.
- Warm one light and the shared files per match. No new assets or per-frame downloads. The single-file download uses its embedded art. Existing download restrictions on fighter sheets still apply.

### Checks on the work branch

- [Original full run](https://github.com/Dsoto1/arena/actions/runs/53222790460) at `69987756` caught real conflicts with startup speed, replay restore order, the live sponsor and overlapping targets. One group ran out of time. The run was red. The [packaging rehearsal](https://github.com/Dsoto1/arena/actions/runs/53222790673) passed.
- [Linux WebKit](https://github.com/Dsoto1/arena/actions/runs/53226193294) on the revised page passed the phone, live sand, Manager, Practice and overlap targeting checks. [Mac WebKit](https://github.com/Dsoto1/arena/actions/runs/53226832421) at `bc7da8b4` passed all six cases including target overlap and all six beasts. Both used Playwright. No physical device was available.
- The browser tests for Standard's stone, seats, flag hoists, torch layers, lighting reference and zoom caches now pick Standard explicitly where they measure it. The tests for normal play, aiming, speech, sponsors, speed, Match Week and the Roma crowd exercise the new path. Original distance, colour, performance and pixel thresholds remain in place.
- The rebuilt standalone HTML from `bc7da8b4` ran in Linux WebKit over file URLs with external requests blocked. All 18 spectators were present in a night match. The pre-existing Google Fonts request fell back locally. No script errors. Keep the 12-second network fallback and check cold entry on device.
- [Chromium, 46 focused checks](https://github.com/Dsoto1/arena/actions/runs/53226745214) on `bc7da8b4` finished green. All failures and aborted cases from the first run were included. 45 passed directly. The Manager check `tv95c` missed a weekly training highlight and passed on its isolated retry. The first run had also retried that test at the invitational. Recheck both during integration. The initial 498-case run is not a clean full run on the revised page. Run the full suite on the combined candidate.
- Local Chromium passed the new board and phone checks. Under contention the local graphics benchmark missed its decode threshold and the still outline sample had too few frames. Both passed the focused hosted run after moving the sampling loop to at least four frames with unchanged thresholds. The initial local deployment rehearsal hit the free-space check. The separate simulated disk run and hosted packaging rehearsal passed. No AWS commands run.

## v1.20 The Living Arena · 2027-01-01 · IN PRIVATE BETA (published by the owner, served page confirmed by Astra), integration FROZEN on it; public game v1.19

Owner, 1 January: "Use Astra's v1.20". Integration moved forward to Astra's combined candidate without a rebuild: game `c6aa6beb622032da26357eb93376784f5efdcf1f`, page `15cfcbd2b28d9046f74af509df2ab4ac4227f97553076464142c0b068f8bd45c`, later commits are notes only. Evidence: docs/audits/astra/v120-beta/README.md. The lead read the code against 91c8acf3: no rule, dice, balance or save change, no hand-drawn equipment file touched.
Never make release/v1.20 before the owner accepts this beta. Beta fault seen by Astra, to repair before release: at 390 px in Roma Night at 2.25x the turn badge's Action label runs out of `#turnInd` and the badge covers the other fighter.
**Not in it: 477-panelbox (Safari panel speed), CLEARED, waits for the owner's word on the next beta.** The lead's first comparison (7 of 23 tries dead with it, 1 of 19 without, separate machines) was chance or machine. The specialist's alternates the switch inside each job: 348 tries by the TALLY lines of runs 53192008252 53192048642 53192089890 53197617224 53197655173 53197693611, dead: off 20 of 87, on 13 of 88, layout alone 12 of 87, paint alone 17 of 86. (The 81 tries in the C18 row are only the RESULT lines the log shows.) So Linux WebKit loses this page in about one try in five whatever the switch says; Apple's engine on the virtual Mac never did. Closed branch wip/claude-v120-roma holds the module's integration (4342d74c), not to be published as it is.
**Open:** no physical Apple device; the lead's Studio branch (wip/claude-studio-flow) waits for the next release.

## A38 · The Living Arena · 1 January 2027 · combined private beta candidate

Owner requested the complete A37 art with Roma and the beasts for v1.20. [Evidence, screenshots, returning career test and CloudShell command](../../docs/audits/astra/v120-beta/README.md). Code is on `wip/astra-v120-beta`, directly descended from Opus’s `91c8acf3`. The previous notes below document the earlier two-part candidate.

- Use **c6aa6beb622032da26357eb93376784f5efdcf1f**. 499507e8 picks 13b78799 with -x, including A16–A19. 921f3363 adds localized release text and 135 deployment probes. c6aa6beb fixes cached v1.19 image dimensions and extends tcast37. Retains the lead’s tv111s fix. No need to pick the art a second time.
- SHA-256 `15cfcbd2b28d9046f74af509df2ab4ac4227f97553076464142c0b068f8bd45c`. All 495 tests passed, five on retry. Server and deploy rehearsals passed. Linux WebKit 13/13 and virtual Mac WebKit 11/11 passed first time. Local v1.19 → v1.20 Manager career and warm cache tests passed on Chromium and WebKit. Physical Apple devices remain open.
- **Awaiting authenticated beta upload at handoff.** Last read-back showed beta v1.19, page 576b0e6a5258308c, live v1.18. Owner has the exact command. Verify the published page and assets before marking Beta on the shared queue. No production change authorized here. Do not use a bare beta from the v1.19 lead branch. For eventual lead integration take this candidate in place of the earlier Roma-only or Roma/beasts tips and preserve release history.
- Standard remains the default. Roma is in Practice. The game’s encounter rules determine when beasts appear. Creator Studio receives the overview art only. Separate Studio work, 474, C17 and C18 remain out.


## The Living Arena (A35 Roma in Practice + A36 six beasts) · 2027-01-01 · v1.20 candidate READY for the private beta, not published; waits for v1.19 to go live

Owner: Roma goes into Practice right after v1.19 (31 December); all six enhanced beasts join it (1 January). Production only after the beta is accepted. Work branch `wip/claude-v120-roma`; integration, `main` and `release/v1.19` stay on v1.19 (`1b012a81`) and were not touched.

**Page:** `1fafa7e1db7bd385b2d4eed6aa6fc131236b29183871e8193257e20eb4f70f28`, built at `23761985f6756fea99c86c1e119c0e0093f0a536`; later commits are notes only. **Rollback point:** v1.19, `1b012a81`, page `576b0e6a5258308c`.

**In it, in order, on top of v1.19:** Roma, Astra's 022082b9 9d64ba14 6473fdcd with -x (c77b94a9 5351afd9 d25d931b); the lead's b8b956e5 and 84ece1da (badge, What's new, translations, troma120, the ready label's own words); the v1.19 release notes; the beasts, Astra's 5108795d with -x (3dd41e51; only the test list conflicted, both sides kept); the lead's 23761985 (What's new line in 8 languages, test tfauna120). No game rule, balance, save or server change. 474, C17, C18 (477-panelbox) and the Studio are NOT in it.

| Check | Result |
|---|---|
| Full regression over http | run 53068049185: of 487, 481 pass, 5 on a second try (tv95c tv100an tv100x tv107g tonl100t), 1 fail: tv111s. That failure is the test's, not the game's: two ordinary draws of one moment differ in about 30 px by the acting fighter's feet, on v1.19 as often (25 of 160 moments) as here (22 of 160). Test repaired after the run (137 moments clean here), NOT run again on GitHub; the page is unchanged. tv107g's first try was a page that never finished loading. Server suite passed |
| Linux WebKit | run 53068051885: tfauna120 tfauna438 troma471 troma473 troma120 tmatch472 tportraits458 tzoom447 tpanels469 pass first time; tv107g (fallen beasts, ten heavy pages in a row) fails, the page is closed by the engine. v1.19 fails it the same way (run 53070748790); it passes on Apple's engine and in the lead's local WebKit, both versions |
| Apple's engine on GitHub's virtual Mac | run 53068055409: tfauna120 tfauna438 troma471 troma473 troma120 tmatch472, 6 of 6; run 53070751333: tv107g passes |
| tfauna120 (new) | in Roma by day and by night: all six drawn, aimed at, bases on and off, 32 of 32 fans selectable before and after the fight, no picture asked for by zooming, the game's own walks and strikes, six bodies left on the sand, 13.2 of 14 MiB picture memory; Democritus opens with its bears and wolves, lions only with their cards and each once; with one beast's pictures or the whole pack missing they still fight |
| Packaging | rehearsal passes: 12 fighter packs, 291,397,264 bytes of art, peak 249 of 360 MB, back to v1.19 and forward without sending a pack; helper tests and release.sh 1.20 pass |
| Pictures looked at | the six in Roma at 1x and 2.25x, day and night; Democritus at 1440 and 390 px; What's new |
| Physical iPhone, iPad or Mac | NOT done |

**Open:** Practice itself never spawns beasts: in Roma they can only be seen staged by a test; players meet them in the regular events, on the ordinary sand. A computer's turn with all panels plays at about 20 to 30 frames a second on the virtual Mac; the specialist's 477-panelbox (C18) is measured and ready, and waits for the owner's word. Roma's pictures get 12 seconds to load, so a slow phone connection can end in the ordinary arena, with a message.
**Next:** owner publishes v1.19 → `git push origin HEAD:refs/heads/claude/flavius-game-improvements-yg8qx0` from this branch (fast-forward) → owner runs `bash flavius.sh beta`.

## Match Week (A30-combine + A31 + A32) · v1.19 ACCEPTED by the owner on 31 December 2026 · on release/v1.19 and main, the owner publishes it

Owner: "A30-combine is REQUIRED for the next release." Production untouched. The number v1.19 and the name "Match Week" are proposals.

**Page to publish:** `576b0e6a5258308ca2dedb5e5e66527b49adaa966508f5f3e7e510714258c79f`, built at `31370b786677f90be0eb6c90e0ef3bb70955c80e`; later commits are notes and test state only. **The page file is the same with and without A32:** A32 changes four scripts in assets/ (paint458 details, form, pigments, wardrobe), so tell the versions apart by the commit, not by the page hash. **Rollback point:** `b2487bc7` (page `fbd906b78b632bfa`); live is v1.18, `2c3cc6dd`.

**In it, in order:** ffb33d84 9a78b4d8 2c3cc6dd (shipped v1.18), 32539b43 014a4f9e 71219576 599de8e4 59cbe2b7 3e5d9810 54c83670 (A30), lead repairs 2536a739, version and translations feaa516e, 43be50c1 (A31), 0f9e5934 4d447941 (A32, the owner's word on 31 December: "Add A32 to this beta"), 31370b78 (pigments script added to art-check.txt). Without the lead's commits the game files equal Astra's 54c83670 exactly. Switch: `flavius_match472off`.

| Check | Result |
|---|---|
| Full regression over http, `31370b78` | run 52990614660: 479 pass, 0 fail, 3 on a second try (tv104h tv90w tv98c); server suite passed. Before A32: run 52809508311, 477 pass, 0 fail |
| Linux WebKit, `31370b78` | run 52990617605 (tludus442 on its second try: the page closed once, see known issues; clean again in run 52995072984). Before A32, run 52809512377 (tzoom447 on its second try): tmatch472 tgenRange tfaceRange tdepartments456 ttasks470 tludus442 tportraits458 tpaintworld461 tprops468 tzoom447 pass |
| A real career, Chromium, English and German, 1440 / 1024 / 390 px | travel, card, wager, verdict, results, save and reload: same career, no missing file, no script error |
| Packaging | pack rehearsal and both helper tests pass on `31370b78` (283,664,719 bytes, peak 242 of 360 MB), back to b2487bc7 and forward; release.sh 1.19 clean; server code unchanged |
| Physical iPhone, iPad or Mac | NOT done |

**For Astra:** look at 2536a739 (special event name on one line, fee clear of the entry button, 36 px phone buttons) and the two cut labels in docs/known-issues.md. A33-week waits for the owner's word. C16 stays on `wip/claude-studio-flow`.
**On release:** CLAUDE.md §6 list and §7, docs/history.md.

## Weekly tasks, board art, faster panels (C14) · 2026-12-29 · next private beta v1.18 READY, not published

Owner: "Build all three", plus his week banner and globe map. Production untouched, badge stays v1.18.

**Page to publish:** `fbd906b78b632bfa`, built at `706ed2b82021e3d01a10ad16744c33e29f728cba`; later commits are tests and notes only. **Rollback point:** `7afab32c40ae149a793e530335d9b60fe7d436a3`, page `32fe3193a50e0be3` (the published beta).

**In it:** 468 (Astra's A20-props), 469 (panel refresh, the specialist's E7 + E13), 470 (weekly tasks, Astra's A20-tasks), the globe map (295), the week banner (456), translations. Switches: `flavius_props468off`, `flavius_panels469off`, `flavius_tasks470off`.

| Check | Result |
|---|---|
| Full regression over http, `706ed2b8` | run 52589432656: 474 at once, 4 on a second try (tv104a tv100an tv111s tv100f), 1 failed (tv107g: the test did not know the cut copies; repaired, passes locally on the same page); server suite passed |
| Before it, `5a8f4465` | run 52582672645: 6 failed; two real faults repaired (known issues, 29 December), the rest tests |
| Linux WebKit | run 52589436361: ttasks470 tprops468 tpanels469 tludus442 tv100mp tdepartments456 pass |
| Apple's engine, GitHub Mac (Intel, slow machine) | run 52592153759, off / on / on / off, median frame: camera moving 40 / 37 / 33 / 47 ms, second zoom 158 / 120 / 114 / 160. The new art is not slower. No physical device was used |
| Helper v28 | both rehearsal tests pass; the four new pictures are in art-check.txt |

**For Astra:** compare 470 with your pictures; "Open slot" and "to do" replace "Open" and "open" (wrong meaning in other languages). 468 now draws from crops cut once, same pixels.

## Arena life, after-show, current faces (C13) · 2026-12-29 · integrated, private beta v1.18 prepared · published by the owner on 29 December, served page confirmed by Astra (14:49 UTC, page and five files, full SHA-256)

Owner's green light of 29 December ([decisions](../../docs/decisions.md)). Production untouched: nothing to `release/*` or `main`, badge stays v1.18.

**Integration commit:** `7afab32c40ae149a793e530335d9b60fe7d436a3`, page `32fe3193a50e0be3`. Later commits are tests, probes and notes only, same page.
**Rollback point:** `d3b91cc8f519d2a35c9810987843343c53913dcb`, page `65d468afcce2d199`.

**Incorporated:** ten commits in Astra's order with `cherry-pick -x`: A14-council `c3ed6a9662`, A14-current `a03f3fc069` `5eee2e5ab5`, A15-life `f57c563419` `b52a2e5b93` `81756af768` `51b64f66a1` `825321dab6` `c86c06849a`, A15-sand `b2934e784e`. Art byte for byte; the 11 fighter packs (185,342,657 bytes) unchanged.

**Repaired by the lead on top** (details and proof: [known issues](../../docs/known-issues.md), 2026-12-29):
- Aiming and clicks follow the visible figure, not the hidden base.
- A silhouette file that never arrives no longer freezes the match.
- Finished cut-outs are kept (off: `flavius_cutcelloff=1`): the live cut cost Safari about 7 ms a frame.
- WebKit workers receive plain pixels instead of pictures (page deaths on Linux WebKit).
- Fallen beasts keep their last frame at the right size; fallen gladiators in the older style are measured again.
- "Let go" on the Capsarius no longer opens the old hire popup; the Acta's sepia covers painted faces.
- The Ranked referee loads the rules again.
- Helper v28: changed scripts are always checked by the browser, new art is verified as served.

| Check | Result |
|---|---|
| Full regression over http | **`7afab32c` run 52467239594: 470 at once, 6 on a second try (tv95c tv98c tv100fh tv88m tv84 tv71), 0 fail; server suite passed** |
| Before it, `0ce2ce24` | run 52462117076: 470 at once, 3 on a second try (tv104a tv100an tv100bs), 3 failed: tnode101 tv106g and the server suite on the referee fault, tv105f a test that watched the wrong drawing route. All repaired |
| Linux WebKit | `7afab32c` run 52467241894: 13 of 16 at once, taftermath461 second try (its page closed once); tv89b opened a wrong address there, test repaired, passes in run 52474663527 · tv107g (heavy, many pages) lost its page twice in run 52470577219; counted against the old beta in run 52474663527: old 2 of 4, new 1 of 4, one new run complete with every check passed |
| Apple's engine, GitHub Mac | `0ce2ce24` run 52467306697 (macOS 15): cutcost tarena463 taftermath461 tpaintworld461 tfitLost tfitBlade tfitSling pass. tv96c and tv111set: every check passed, only console lines from opening a file and from cut-off sound downloads. tv105f was the old version of a repaired test. After-show 35.05 s with the new crew, 35.10 without, 1.1 ms more drawing. **Final page `32fe3193`, run 52482340636 (`macos-latest`):** tv107g (fallen beasts) tv89b tv105f pass; tv96c again only the console lines from opening a file, 34.7 s with the new crew, 35.3 without |
| Page deaths, GitHub Mac | runs 52452615711 and 52460622152, old and new alternating: none; one unexplained death earlier (run 52451540208, `4745b6ec`, Classic) |
| Page deaths, Linux WebKit, Enhanced, 4 minutes | specialist: 4 of 12 before the worker change, 1 of 12 after (can be chance; another cause remains); `d3b91cc8` 1 of 4 |
| Helper | deploy-branches and deploy-status tests pass; publish, roll back to `d3b91cc8` and forward rehearsed on `7afab32c`, no pack sent again, peak 238 MB |

**No physical Apple device has seen this build.**

**Performance** ([specialist's report](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/claude/arena-life/REPORT.md)), old beta against new:
- One full paint with eight fighters: Mac 10.4 to 8.0 ms and 8.3 to 6.6 (run 52451540208), Chromium drawing 2.3 to 3.1 ms, now 2.0 to 2.7.
- First step in a resting pose (80 ms, 20 Mbit/s): 224 to 476 ms, now 0 to 26.
- Recruiting, first portrait: Chromium about 360 to 220 ms, Linux WebKit about 670 to 470.
- Zoom and pan: no requests, no missing pages. Fighter pages stay at or under 20 MiB.
- Downloads: page 9.20 MB, 2.45 MB with Brotli (2.43 before); new once per visitor: foot437-01.json 681 KB (about 360 to 390 compressed), arena463-01.webp 99 KB, crewLife slave, charun, guard 394, 238 and 177 KB (only at an after-show). Served compression is checked by helper v28 and still needs confirming on the served beta.

**Publish (owner, CloudShell), in this order:** `bash flavius.sh update`, then `bash flavius.sh beta`.
**Back:** `bash flavius.sh beta d3b91cc8f519d2a35c9810987843343c53913dcb`
**Address:** the one flavius.sh prints. It is blocked from the lead's session, so Astra or the owner confirms the served page.

**For Astra**
1. The optional stone base drew an arc in the seat colour. The owner's rule of 18 October is no rings under figures, so it is off (437 `ground`). Say so if you want to propose something else to the owner.
2. Figures outside the arena (result cards, class cards) still stand on their bases. Intended?
3. Proposal: bake the silhouette into the fighters' picture files, so nothing is cut while playing. Needs new packs for all eleven.
4. Independent review of the served beta.

**Owner's Safari checklist** (Mac, then iPhone or iPad)
1. First move and first attack right after a match opens.
2. Eight fighters: zoom and scroll during a match.
3. Aim at fighters with bases off: the outline follows the body, a click hits.
4. Swap a weapon or shield: the figure and its grip change.
5. Fallen fighters and beasts: right size, no old picture, no base.
6. End of show: the attendants, the guards and Charun, no double shadows.
7. Manager: an injured fighter looks injured after a reload and heals over the weeks.
8. Council, Lanista creation and Recruiting: no old face behind or before the new one.
9. One long match, also in Classic: does the page reload by itself?

## All eight printed fighters (A12-cast-five, C12) · 2026-12-28 · integrated, prepared as the next beta

Owner's green light of 28 December ([decisions](../../docs/decisions.md)). Production untouched: nothing to `release/*` or `main`, badge stays v1.18.

- **Art:** Varinius, Thraex, Cato, Trajan, Damnatio from `wip/astra-cast-five`, features `d862ced79a` to `b9626be61f`, byte for byte. Bake sources: tools/plans/cast-five.
- **Code:** 460-castgear (spear, sling, blade tracks), 462-ahead (files fetched early), 437 and 436 (timing, memory), 439 (Practice offers all ten). Off: `flavius_castfiveoff=1`, `flavius_aheadoff=1`.
- **Packaging:** one never-changing folder per fighter, helper v27, sizes and reasoning in [backend](../../docs/backend.md) "Fighter packs".
- **Also in:** A14-frame (whole faces in briefing and Match Week), A13-school (painted School and Promote), A14-pool (1 in 5 recruits a woman, his "Include recruit change").
- **Practice sheet:** reviewed by Astra; Trajan's tile now shows the whole spear (`['trajan',1]`).

Final game page `65d468afcce2d199`, unchanged since `24d4a3c8`; later commits are tests, notes and that one menu picture.

| Check | Result |
|---|---|
| Full regression over http | `80cef5d2` run 52322712397: 468 at once, 4 on a second try (tv104h tv95c tv87w tb1), 1 fail: tv105a, a test fault (its limit followed the fonts), repaired in `616f472a` · smart run 52331313101 on `616f472a`: green |
| Linux WebKit | run 52315799022: 6 of 8; tfitSeats second try, tv104d failed twice (page never ready), then passed in run 52327605049 |
| Page closes by itself on Linux WebKit | same script, alternating builds (`tools/ci/seatdeath.js`, runs 52322709015 and 52327605049): `599ce923` 2 of 19, this build 3 of 17. No meaningful difference; also on `main` (weekly run 52323086194) |
| Apple's engine, GitHub Mac | run 52315804529: 4 of 4 (tfitAhead tfitSeats tfitHands tfitHasta) · run 52321319668: 3 of 4 (tfitBlade tzoom444 tpaintworld461; tv104d could not open its page there, test repaired) · run 52330226385: 3 of 3 (tv104d tfitSeats tfitCast) |
| Helper | v26 `update`, v27 `beta`, back to `599ce923` and forward: rehearsed by both sessions, peak 308 MB |
| Speed, memory, loading | [C12-qa report](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/claude/roster-qa/REPORT.md) |

**No physical Apple device has seen this build.**

**Published:** 29 December (UTC); Astra fetched the served page, it is `65d468afcce2d199`.

**Publish (owner, CloudShell), in this order:** `bash flavius.sh update`, then `bash flavius.sh beta`. The update must come first: helper v26 would fetch every fighter twice and run out of disk.
**Back to the build before the five:** `bash flavius.sh beta 599ce923` with the full commit id.

## A14 painted portraits (C10-portraits) · 2026-12-28 · integrated, prepared as the next beta, NOT deployed

Owner's go of 27 December ([decisions](../../docs/decisions.md), last lines). On `b7c0b4c2`, nine picks with `cherry-pick -x`, no conflict: `853370a8` `102b6453` `b1e59587` `a0f38a6c` `55f92005` `1380e894` `1ab86c8d` `84ccb3fc` `818134fb`. The rebuild gave Astra's page byte for byte (`e83384e8d75eff5e`). **Final code `2f92a210`, page `8b67b38af7c809b6`**, with two repairs: `885656ec` the match briefing shows a custom fighter's own face; `2f92a210` the Ludus rolls and the Liberti keep it (owner's go). Assets 209,360,627 bytes (guard 210 MiB = 220,200,960). `bash flavius.sh beta` publishes this; the owner runs it.

| Check | Result |
|---|---|
| Full regression over http (from a file the painted portraits are off) | `1b38584b` run 52186561417: 463 at once, tb1 and tv100an second try, 0 fail · **final `2f92a210` run 52189988055: 461 at once, tv105a tsnap tv91r tv100an second try, 0 fail** |
| Linux WebKit | run 52186613576: 14 of 15 (tv106d, tcover448 second try); tportraitguard started Chromium itself, test repaired · final run 52190025393: 4 of 4 at once, that one included |
| Apple's engine, functional, `2f92a210` | macOS 15 run 52191361567: 4 of 4 (tmarketpaint tpaintworld461 tportraits458 tzoom444) · macOS 26 run 52191705854: 5 of 5 (tportraitcast459 tportraitguard tmgrtablet tfitCast tworkflows457) |
| Older saves | careers from v1.17 and from `e1f48448`: stored data unchanged by the start; opening Manager fills the same fields with and without A14 |
| Screens | 1440, 820, 390 px: roster, Recruiting, briefing, match; no page wider than the screen; 0 of 18 women with a beard; painter's memory released on leaving |
| In a match | Arena match: faces painted for the briefing only (8), none during turns |
| Helper | offline checks and release rehearsal green (peak 540 MB of the 620 it asks for) |
| Speed | C11 (`wip/claude-a14perf`): Recruiting faster, no loss shown in a match on the hosted Mac (run 52199109459), about 2 % slower on Linux Chromium |

**Next beta, prepared 28 December on his "prep the next beta once C11 is in":** build `599ce923`, page `10e49e93021191b0`, badge still v1.18. On top of the above: translations (part-166, 56 texts, seven languages), the What's new card, colour swatch names in the player's language, tables marked so `prep.sh` leaves them alone, `tools/release.sh 1.18` clean, both deploy tests green, assets 209,377,586 bytes. C11's report: `docs/audits/claude/a14-market/REPORT.md` on the queue branch; no blocker, Recruiting faster, matches about 2 % slower on Linux Chromium (open observation). **Final full regression over http, run 52203062009: 463 at once, tv100s and tv105a second try, 0 fail. Linux WebKit, run 52203064165: 8 of 8.** Hosted Mac, macOS 26, run 52202614203 (C47, A14-market against A14-world, four first visits each): all visible portraits 5.0 to 5.8 s before, 3.6 to 4.4 s new; the selected card overlaps (1.75 to 3.09, 1.67 to 2.17); 105 portrait entries, 0 differ; leaving while it paints clean. **Recommendation: ready for the owner's beta. He publishes it himself with `bash flavius.sh beta`; until he says so it is not deployed.**

Last Mac set, macOS 15, run 52205953658 (C48, four first visits each, ranges do not overlap): all visible portraits at iPad size 6.4 → 4.2 s, at iPhone size 3.4 → 2.3 s on average. Memory at Mac size, one pass a page: page process 0.7 to 0.76 GiB in the menu, 1.0 to 1.2 GiB around Recruiting on both pages, small copies 0 after closing. That compares A14-market with A14-world only, not with the game before A14.

**Open:** memory on a physical iPhone (watch for Safari reloading the page) · no physical Apple device has seen this build.

## A12 + A13 integration · 2026-12-27 · integrated and tested, NOT deployed; the next beta is the owner's decision

Owner's go of 27 December, integration and testing only ([decisions](../../docs/decisions.md), last line). Base `44433f90` (page `62178f28ed408806`, the frozen beta's). Nine commits with `cherry-pick -x`, no conflict: A12 `4ab0afc7` `183b6db2` `63a35851` · A13-menus `542d0f6c` `764b6e17` `419b6abb` · A13-departments `9b6a9f2b` `db4f9869` · A13-interactions `1a0dc35c`. Rebuilt page `15c8f3b6994f8872`, byte for byte the page Astra tested. Assets 204,428,062 bytes (guard 210 MiB); deploy helper v26 (620 MB for a release, 450 MB for a beta). **Until the owner decides on the next beta, do not run `bash flavius.sh beta`: it would replace the frozen beta with this.**

**State:** integration page `158074a7732658bc` at `e1f48448` (later commits are notes). Two repairs on top of Astra's nine commits, neither changes the art or the design:
1. `5d170bd0` · the Studio's Insignia tab read "Banners" again under the new menus (452 wrapped the tabs before ins100 renamed them); tv106c follows Astra's phone banner.
2. `e1f48448` · on Apple's engine every new log line was slow under the new look (57 ms a frame instead of 17). One clear outer shadow on the command bar's frame in 454, `@supports (-webkit-hyphens:none)`; found by the specialist session; 0 of 5,184,000 pixels differ on the Mac; guard in tzoom444. **Keep that rule when the frame is restyled.**

| Check | Result |
|---|---|
| Smart GitHub regression, all 459 tests | `35a30d4d` run 52120522265: 453 at once, 3 on a second try, 3 fail (tv106c, tv100in: the repairs above; tv104h: older, intermittent) · `5d170bd0` run 52123848073 green, 457 at once (tv103c, tv105a second try) · `e1f48448` run 52141796336 green, 457 at once (tv100f, tv100fh second try) |
| Linux WebKit | run 52120522225 on `35a30d4d`: green, two tests on a second try (tv91r, tcover448) |
| Apple's engine, functional | run 52120589285 on `35a30d4d`: 8 of 8 · run 52155079872 on `e1f48448`: 6 of 6 (tzoom444 tmenus452 tfitCast tzoom447 tcover448 tworkflows457) |
| Saves | a career saved by the baseline page opens with identical stored data; tv117asave passes. A save made in the middle of a match was not carried from page to page |
| Palettes, reduced motion | contrast, marble, deut, imperial keep the earlier look; no endless animation in Manager |
| Deployment helper, assets | rehearsal and deploy checks green; 204,428,062 bytes against the guard of 210 MiB |
| Speed | [the specialist's report](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/claude/a13-perf/REPORT.md). Zoom at rest, loading, memory, own turn: no loss found. Computer turns on Apple's engine were slower before repair 2; see the next table |

Computer turns, all Classic, the new page against the frozen beta's in 3-second turns side by side (frames a second, plus or minus one standard error):

| GitHub Mac | without repair 2 | with repair 2 |
|---|---|---|
| macOS 26, Mac size (run 52161866487) | -15.5 % (5.3) | -4.7 % (5.5) |
| macOS 26, iPad size (run 52163739506) | -15.9 % (6.5) | -7.2 % (8.6) |
| macOS 15, Mac size (run 52159164590) | not measured | +8.1 % (7.7); the old page against itself -0.1 % (5.9) |

Reading: the loss is shown without the repair and not shown with it. Both repaired figures on macOS 26 still lean below zero, so a rest of about 5 % is possible there and not excluded. If it is to be hunted: the specialist's `pair-off` and `pair-sheets` (`86801187`).

**No physical Apple device has seen this build.** Everything above is automated, on GitHub's virtual Macs or Linux.

**For Astra:** the Infirmary banner is 161 px tall on phones (110 before) · the Manager's room row on upright tablets: Astra's repair is ready as A14-tablet (`a34e85d973`), not integrated · module number 452 is used twice: `452-interface` here, `452-sharp` on `wip/claude-zoom18a` (that one gets a new number when it is integrated).
**For the owner:** a go for Astra's tablet repair A14-tablet (Manager, 601 to 899 px wide; the fault is also in the live game) and for the other A14 rows, which are not part of the go of 27 December · the next beta.

## C5–C8 · 2026-12-24 · lead: the owner's eight picks ("Approve all picks"), built on four separate branches

The eight decisions and his answer are in [decisions](../../docs/decisions.md) (2026-12-24). **Since 2026-12-25 rows 2a and 3a (helper v25, test tooling) are merged into this branch by his go ("Merge tests and helper"); the page is byte for byte the beta's. The rest is not on this branch, and nothing is in the beta or deployed.** Each branch has its own baton and its own hand-off section at the top of its `tools/plans/HANDOFF.md`. Integrating any of them needs the owner.

| Pick | Branch · head | What it is | Proof | Open |
|---|---|---|---|---|
| 1a way back on release day | `wip/claude-fallback` · `4463b013` | The v1.17 game stamped **1.18a** (a higher number, so browsers that ran v1.18 keep saving), notes in its `tools/fallback/README.md`; the rollback notes in docs/backend.md corrected on this branch | Full CI run 51631471228: pass 442 · fail 0 · flaky 6 | The card's wording is his to approve. The number 1.18a collides with the roadmap's planned v1.18a release: one of the two gets another number. Publishing it redeploys the server from the v1.17 tree (no server source changed since v1.17) |
| 2a release helper v25 | `wip/claude-helper25` · `5ef5ab39` | `flavius.sh` FSH_VER 25: free-space stop raised to 520 MB, the art uploaded without the extra copy, a typed confirmation before a release older than the live one; `tools/ci/release-rehearsal.sh` (a release with real content against a local stand-in for the cloud) | deploy-scripts run 51636295514: the rehearsal's home peaks at 431–432 MB with v25 (583 MB with v24) for a v1.18 release | The typed confirmation is an addition beyond his two approved items: his to keep or drop. Until v25 is integrated a v1.18 release needs about 650 MB free in CloudShell (`bash flavius.sh clean` first) |
| 3a test tooling | `wip/claude-tests` · `1cf177f9` (baton released) | Tests and CI only, **no game file differs from the base**. (1) Two WebKit lists: must-pass (9, with the three zoom tests) and known runner limits (4, reported, never failing the job); a storage probe for CI; the state write-back that survives document commits. (2) `REGHTTP=1` / dispatch input `http=yes`: the tests open the page over http instead of from the file, opt-out list `tools/ci/http-off.txt`. (3) Fifteen flaky tests repaired in the tests only; what raced, test by test, and the rules for new tests: its `docs/testing.md` | WebKit run 51634388952 green (must-pass 8 pass · 1 flaky · 0 fail). Two full runs over http: 51646974759 (451 pass · 2 fail, both the tests' own, fixed) and 51670154506 (**453 pass · 0 fail** · 2 flaky, both then repaired). Proof by repetition, 20 first tries each on CI (runs 51663731353, 51676279145, 51680623359, 51686633185): fourteen of the fifteen 20 of 20; tonl80 15 of 15 before its shard's time cut | The default stays "from the file" until he approves the switch to http. tonl83u, tonl80r, tv96m: no cause located. Four things found in the game on the way, none changed ([known issues](../../docs/known-issues.md), top section): the dropped second room setting (online), the restore refused in the first seconds, the Focus placeholder's missing name, the cache-rest lead for C3 |
| 4a shade edge | `wip/claude-shade` · `5feaf73c` (baton released; the module's last change is `668a41a6`, everything after it is notes, probes and CI) | `src/board/449-shade.js`: the far shade follows the masonry (cause: 409's depth pass starts on one screen row). Kill switch `flavius_shade449off`. One guard in 409. Review note with pictures: its `docs/audits/claude/shade449/README.md`. Also on that branch: report probes in tools/ci (its hand-off lists them) and an opt-in Mac runner job in `webkit.yml` (inputs `mac=yes`, `mac_runner`, `at`) | Chromium CI run 51680853258: 23 named tests pass, none flaky. One light bake costs +0.5 to +1.1 ms on Chromium and +0 to +1 ms on WebKit as Apple builds it (Mac runner, run 51693540928). The first cost figure in its note was wrong (a timer around canvas calls) and is corrected there. Linux WebKit: `tshade449` 6 of 7; the lost-page study (memory equal with and without the fix) is in the note. On the Mac runner `tshade449` passes twice with one allowance (that engine dithers gradients by one step of 255; the test stays byte-exact on the other engines) and `tcover448`, `tzoom447`, `tzoom444`, `tv91r` pass: 8 of 8, no page lost (run 51704189904); a zoom gesture there reads the same with the fix and without (72 gestures, both orders, run 51708743557) | Astra's review of three art choices (pilaster break, feather, seats above the lip) and of two look changes. No iPhone, iPad or Safari on a Mac has seen it. The Mac runner job is an addition beyond his approved items: his to keep or drop. For v1.18a, after his approval |
| 5a, 6a order | this branch, [roadmap](ROADMAP.md) | v1.18 release after a rehearsal → v1.18a → v1.19 board performance second pass → v1.20 Enhanced Soldier with Classic default → later; the invite link after v1.19 | | |
| 7a Infamis board not in backups | this branch | Deliberate, closed in [known issues](../../docs/known-issues.md) [S1] | | |
| 8a housekeeping | this branch | `tools/plans/archive/` holds the built planning files verbatim; `tools/plans/backlog.md` is the short live list (10 lines there each carry one question for him); the eight dead branches are verified and listed with their heads (table below) but **not deleted**: this session's git access refuses deletions, the owner runs one command | | |

**Put to the owner on 2026-12-25, awaiting his answers** (numbered on from his eight picks; the lead's pick is a in each; **16 and 19 are settled since 2026-12-25 by his "Build the three fixes" to the specialist, as the specialist reports it in the queue row C9-zoom18a: pick a in both; 9 to 15, 17 and 18 stay open, and 9 has a new fact, next paragraph**): **9** the match panels (next paragraphs; restated to him after the E7 run, since no fix is ready): if his own two-minute comparison shows the beta clearly slower than the live game, a) v1.18 stays in beta until the cost is found and a same-look fix is measured on the Mac, then one more beta round, b) v1.18 ships as it is and the fix follows in v1.18a, c) v1.18 ships with the old panels for now and the new ones return with the fix (sets Astra's A8-ui look aside for a release and goes against his 2026-12-19 rule about not hiding a problem by switching art off: his call only) · **10** test tooling and release helper v25: a) merged into this branch now (the built page stays byte for byte the beta's, nothing is deployed, his CloudShell gets v25 with the helper's own `update`), b) after v1.18 ships · **11** the opt-in Mac runner job: a) keep, b) drop · **12** helper v25's typed confirmation before a release older than the live one: a) keep, b) drop · **13** the fall-back build's card text: a) as written, b) other wording · **14** two small fixes for v1.18a (the dropped second room setting online; the Focus placeholder's spoken name): a) built on a separate branch, b) backlog · **15** the tests open the page over http by default: a) after v1.18 ships, b) now. **Added after the review of the specialist's reports:** **16** the two small fixes for the Classic look (E8, E9): a) built as modules with switches and tests on the separate branch of question 14, for the v1.18a list, after Astra's look, b) with v1.19, c) not now · **17** the order of v1.19 as in the roadmap (E3 with E4, E2 with E1, E5, E10 then E6), built by the specialist on its branch and reviewed by the lead and Astra before anything is integrated: a) approve the order as the plan, start after v1.18 ships, b) start now beside the beta, c) change the order · **18** step 2a (one Enhanced Soldier through the game's own loader, off by default, practice duel only, separate branch, own beta later): a) after v1.19, as the approved order says, b) beside v1.19, c) not yet. The sharpness level and the Ultra level are decided later, on his iPad, in that step's beta. **Added on 2026-12-25, 07:50Z:** **19** the first zoom of a turn (the specialist's experiment E14; **changed by the specialist at 08:39Z to serve the whole own turn, so the E14 described to him is not the one that would be built; the pick stays a, after the review**; [known issues](../../docs/known-issues.md), top section): a) built as a module of its own with its switch and a test on the separate branch of question 14, for v1.18a, after the specialist's write-up, the lead's review and Astra's look, b) left to v1.19, whose zoom work removes the case, c) into v1.18 itself with one more beta round (not the lead's pick: the beta is frozen and v1.18 is no worse than the live game here). Also asked of him: the comparison itself (**the steps the lead first gave him in chat could not be followed**: they named the event the screen opens on with eight gladiators, and that event seats four; corrected to him on 2026-12-25: Familia with eight, the steps clicked through on both pages are in [known issues](../../docs/known-issues.md), top entry, last sub-point) and the one command that deletes the eight dead branches (below). Nothing of 9 to 15, 17 and 18 is started.

**The lead's second review of the specialist's experiments** (2026-12-25, at its `5d863957`; section 9 of `origin/wip/astra-oversight:docs/audits/claude/c3c4-review/REVIEW.md`, the lead's five probes beside it in `probes/`; review only, nothing built by the lead). **E14** (the first zoom of a turn): accepted as the design for module 450, with six conditions; one fault of the experiment was found by the specialist and reproduced by the lead (it stood outside 447, and after a rebuild of the panels in the middle of a zoom 447 laid a picture in the wrong place). **The panel set E7 with E12 and E13:** correct in every comparison; E12 needs three changes first (the side drawer of a phone held sideways, the turn indicator a screen reader listens to, one update for all panels that come back); **a partial cure on GitHub's Macs** (most of the gap at iPad size, little at Mac size), and the new look has a standing cost that shows with no panel update at all, so the next step on the panels is the specialist's diagnostic, not a build. That is the new fact for question 9: the fix known today may not be enough at Mac size. **E3 with E15:** accepted as the design for v1.19; E15 wins little in a running match, so the order does not count on it yet. **New for the owner:** after a zoom in the beta's picture is sharp about 0.2 to 0.4 s later than the live game's (module 444's design; the cure is v1.19's second step, E2 with E1). Mac runs for the review: 51788609780 (iPad size) and 51791439193 (Mac size), both on `macos-latest` after `macos-15` gave no machine. The game's tests with all six v1.18a candidates loaded on the beta's page: 43 of 43. Figures: [known issues](../../docs/known-issues.md), top section. **Meanwhile the owner gave the specialist its go** ("Build the three fixes"): branch `wip/claude-zoom18a`, queue row C9-zoom18a, modules 450 (E14), 451 (E8), 452 (E9); 451 and 452 stand at `541d4532`, 450 follows the review's conditions. **Next for the lead:** review that branch when the specialist names the commit with 450 in it, then Astra's look (the review's points 8 to 13), then the owner's go before anything is integrated; run the specialist's standing-cost probe on the Mac job when it exists.

**Question 10 is answered: a** (merged 2026-12-25). The owner says he ran `bash flavius.sh update` in CloudShell (told 2026-12-26; the version line was not shown, v25 is expected). CI on the merge `bd5d86b3`: deploy-scripts 51836016110 and webkit 51836016207 green; regression 51836016125 103 of 104, tv96m failed (the test's own fault, located and repaired the same day; the run on the repair, 51839357586 at `78b2f603`, is green: 103 pass, 0 fail, tv104a passed on its second try). When the shade branch is integrated `tshade449` joins `tools/ci/webkit.txt`; the zoom branch brings its own three names.

**Point 11 is decided: B, walking only** (owner, 25 December, relayed by Astra). Built by the specialist at `997af3e7` (page `e32d1a5eed376f13`): one switch, page rebuilt byte for byte by the lead, the five zoom tests pass here; and on Apple's engine (run 52024867990). The owner has a one-file check page for point 14 since 26 December. Next: point 14 in a real Safari, then the owner's go.

**The three zoom modules are reviewed** (2026-12-25; section 10 of the same review): 450, 451 and 452 on `wip/claude-zoom18a`, game code at `6b0b3c55` (page `19074137…`; later commits are documents), **accepted, not integrated**. Waiting for Astra (points 11 and 14) and the owner's go. **When it is integrated:** build.sh conflicts with the shade branch, and `tools/ci/merge.sh` would put the new modules at the end of the list, which is wrong for 450. By hand: `… 448-cover 450-first 447-wide 449-shade 451-cells 452-sharp 08-setup`; docs/modules.md, tools/runreg.sh and tools/ci/webkit.txt keep both sides. Rehearsed by the lead in a scratch copy with all four waiting branches (tests, helper v25, shade, zoom): it builds and 28 related tests pass (tv117asave once red from a file, known [R6], then green). **The specialist's E12 has its three changes** (`f23198dc` on `wip/opus-fighter-perf`), confirmed by the lead: 28 of 28 panels current in the first frame that shows them, the turn indicator never waits, one update for one jump. **The panels' standing-cost diagnostic has run** (51824487354): a moderate cost while they are on screen, no single cause; nothing to build before the owner's comparison ([known issues](../../docs/known-issues.md)).

**Dry run of an integration** (2026-12-25, in a scratch copy of this branch at `59895816`; nothing merged or pushed): `wip/claude-tests`, `wip/claude-helper25` and `wip/claude-shade` each merge with conflicts in two files only, their own `tools/plans/BATON` and `tools/plans/HANDOFF.md` (keep this branch's, carry their hand-off section over), and the three together likewise. The combined tree builds (`SYNTAX_OK`) the shade branch's committed page byte for byte; the only game files that differ from this branch are `src/board/449-shade.js`, the one guard in `src/board/409-v108light.js`, `build.sh` and the built page. Both the tests branch and the shade branch change `.github/workflows/webkit.yml`; git unites them without a conflict (the Linux job with its two lists, plus the opt-in Mac job): read that file once after the merge. `wip/claude-fallback` is never merged: it is the v1.17 game under a higher number, published on its own if a release goes wrong.

**The specialist's reports are reviewed** (C3 performance, C4 cast budget on `wip/opus-fighter-perf` at `5861d18d`; rows Built at queue commit `874945dc`; the lead's review of 2026-12-25 is `origin/wip/astra-oversight:docs/audits/claude/c3c4-review/REVIEW.md`, queue commit `2e4f0da8`). **Both accepted as proposals for the owner; nothing is integrated and nothing starts without his go.** Checked by the lead: the branch changed documents and tools only (the page byte for byte the beta's, Astra's study folder identical to `4de2b6f`, the identifier scan clean); its Mac figures match the lead's own logs; one row of the zoom matrix, three of the named tests with all nine experiments (tv91r, tv92p, tzoom444) and the cast's size calculation were run again here; nine source references are right; E2 and the shade fix were checked together once (the shade test passes with E2 and with all nine experiments on the shade page, and E2 changes the same pixels with and without the fix). What went into the [roadmap](ROADMAP.md): E8 and E9 as v1.18a candidates; E3 with E4, E2 with E1, E5, E10 then E6 as the order of v1.19; step 2a (one Enhanced Soldier through the game's own loader) for v1.20. Notes sent to the specialist: its summary's cause line for the panels says more than is shown; two figures for one row of the matrix; the seat control in part D is a drop-down (**the lead's mistake, withdrawn on 2026-12-25**: each seat has two buttons, You and CPU; the specialist's sheet was right); the re-export of the study's art is Astra's to make or to sign off; a phone loading Standard sheets when set to Enhanced is not an engineering default. **For Astra:** section 6 of the review (seven points). Its `docs/audits/claude/perf-c3/DEVICE-CHECK.md` is a check the owner can make on the deployed beta as it is: three ten-second recordings a device with the frame meter's "⏺ 10 s" button (Settings → Graphics → Quality → Show frame meter), and a part D that plays a match of eight computer seats on the live game and on the beta (corrected at its `556b3ce9`: Familia, because Democritus seats four).

**The specialist's probes on the Mac runner** (2026-12-25, at its request; the lead's decision as the job's author, diagnostics only): the Mac job on `wip/claude-shade` got an input `at` (`7248098b`), which checks out a named commit's tree, so the probes and the page are the specialist's (the beta's page, byte for byte) and no new branch was needed. Runs 51713639116 (its sets "panels", "zoom at Mac size", "camera" at `2a7acdb4`; the panel probe stopped half way on an error in its own runner) and 51718884488 (panels in full and the corrected camera probe at `10ba1de0`): [known issues](../../docs/known-issues.md), top section. In short: **on Apple's build the new match panels cost a quarter (iPad size) to a half (Mac size) of the frame rate in a match of computer-played fighters** (to check on his devices before v1.18 ships: part D; that first match was eight fighters in an event that seats four, started past the menu, and the same direction was measured later in a match the menu can start, run 51744305631), and **the specialist's zoom experiments remove every long frame of a zoom gesture there too**. The lead also counted the shadows himself (127 on the beta's page, 8 with the old panels, 8 in v1.17). **A cause candidate and a same-look experiment (E7, the specialist's commit `fc0844fe`)** arrived at 03:58Z: a layout forced while the visible panels' ids are parked (405's Q4), by `turnIndFit` → `flavK` reading the window's size; reproduced by the lead in Chromium (objects laid out in that moment: 364 as it ships, 54 old panels, 15 with E7; E7 changes 0 pixels and 0 computed styles at three screen sizes). In Safari's engine the trigger is another one (the lead's doubt from WebKit's code; the specialist's check at 04:22Z): not the window's size but a text font set on the canvas while the board is drawn in that same moment; the effect, styles worked out without the id at every update, is counted in both engines. **On Apple's build E7 gives back little** (run 51725300764, a macOS 26.7.3 machine: Mac size about 12.6 frames a second with E7 against 10.6 as it ships and 19.0 with the old panels; iPad size 13.0 against 10.8 and 24.9; with the panels left alone the shipped page runs at 21 to 28 and 16), so it is not the fix by itself and the cost of an update of the new panels in Safari's engine is open. **A profile on the Mac (run 51728395493, the specialist's `ci/mac-sample` at `5861d18d`, Apple's `sample` allowed without sudo):** Mac size 6.9 frames a second as it ships, 25.6 with the old panels, 42.0 with the panels left alone, 9.3 with E7; with the new panels the page waits for its own drawing queue and blurred shadows show on the drawing threads, so the time goes into painting the panel layers after an update ([known issues](../../docs/known-issues.md), top section). **A seventh run, 08:31Z to 08:53Z** (51755663024, macOS 15, at the specialist's `d38cd9e8`, screened; two tries before it waited 15 minutes each without a machine: 51751592539, 51753667985): one update with the same two fighters in every block, old and new look twice in turn, and the Familia match with the set the specialist now proposes first (E7, E12, E13; E11 only if needed). With the pair pinned the new look costs **two to three times** the old one for an update at Mac and iPad size (not "two to five", which came from blocks with different pairs); the three experiments bring an update at iPad size to what the old look costs as shipped; at Mac size E7 with E13 (the lead first misread the tool's variant name as E13 alone) is better than shipped in both columns and E11 is what makes a turn change dearer. Figures in known issues. The tool's first figure for a match is the upper of the two middle rounds, so the lead quotes the rounds. **An eighth run, 08:59Z to 09:17Z** (51758524389 at the specialist's `b27cac53`, screened; its `ci/mac-turns-ipad`, `ci/mac-turns`, `ci/mac-match-zoom-ipad`, `ci/mac-match-zoom`, `ci/mac-turns-phone`; 5 of 5 passed; figures in known issues), for **a second new finding (08:39Z): the beta's stored zoom pictures serve only the walking phase of the player's own turn**, so at the start of a turn, while aiming and in every computer player's turn each step of a zoom is painted live. In the game's source and in the notes of 445 (Astra's A9-webkit; the lead's own 447 took the rule over); neither the specialist's reports nor the lead's had carried its weight forward. Reproduced by the lead; compared with the page of release v1.17 in a running match (one engine: steps quicker and steadier on the beta; the long frames v1.17 has inside a zoom stand as one frame at the end, module 444's design, shown by switching 444 off; not a second thing v1.18 made worse). The specialist changed E3 and E14 and added E15 for it: **not reviewed, and E3 is no longer the E3 the review of 24 December accepted.** Confirmed on Apple's build at all three sizes (20 of 20 steps live in each of the three cases as shipped); the widened E14 closes the own turn, E15 brings a step in the others' turns from 64 to 38 ms at iPad size and from 112 to 73 at Mac size, and does nothing in a match without a seat of the player's (the lead's reading of its file, put to the specialist). Known issues, new entry. The lead's script for these runs is `ci/macrun.sh` in the session's scratch folder (dispatches `webkit.yml` on `wip/claude-shade` with `mac=yes`, `at=<commit>`, `tests=<names>`; one run at a time, a second dispatch cancels the first; it retries on the other label when no machine takes the job in 15 minutes). **A sixth run, 07:19Z, for a new finding of the specialist** (51746332056 at its `a9260480`, screened): in the beta the first zoom after a move, after an action and at the start of a pinch is painted live, because 445 has no stored picture then (30 of 30 steps after a move at all three sizes on Apple's build; 6, 11 and 30 of 30 in the lead's own run in Chromium on the Safari path). Its small experiment E14 brings that to 4 to 6 of 30; the game's tests tzoom444, tzoom447, tcover448, tv111c, tv91r and tv92p pass on the beta's page with E14 loaded (the lead's run; the test page was built with its `page.sh` in the scratch folder, nothing in the repository). Put to the owner as question 19. With the four panel experiments loaded the lead ran tv91r, tv92p, tv66 and tv88m (pass) and tv88p (fails only its known container check, the same on the untouched page). The same run measured E11 with layers for the six panels only: the dearer turn change at Mac size stays (100 ms against 85 as shipped in that match). **tv100fh**, asked by the specialist: fails on the v1.17 page as on the beta's; the cause is in the test (it enters a fighter in an away week without paying the road); known issues, top section. **Five more runs for the specialist, 05:52Z to 07:11Z** (its commits `021f04db`, `d7675d87` and `556b3ce9`, each screened first: tools and documents only, the page byte for byte): 51735013341, 51737430015, 51739465882 (the panels in a running match, old and new look, on both macOS versions: too scattered to rank the variants at Mac size), **51741385578 (one identical update repeated in a stopped match: the measure that settles it)** and 51744305631 (Familia with eight, a match the menu can start: at Mac size 13.8 to 22.6 frames a second as it ships against 24.2 to 29.1 with the old look, at iPad size 16.8 against 21.7; two rounds a page). Per update the new look costs two to three times the old one at iPad and Mac size (the pinned run 51755663024: iPad 70 / 100 and 50 / 83 ms against 33 / 50 and 17 / 34; Mac 102 / 153 and 131 / 152 against 35 / 50 and 50 / 66; inside a turn / when the turn passes; the first run's "two to five times" came from blocks with different pairs of fighters) and nothing more at phone size. Its experiments E11 to E13 with E7 bring an update to the old level at iPad size; at Mac size E7 with E11 and E13 lift a running match above the old look as it ships, with a turn change still dearer than shipped (the entry in [known issues](../../docs/known-issues.md), top section, was rewritten short with these figures; its long earlier version is in the file's history at `ad40da6c`). **Next:** the specialist writes E11 to E13 up and names the commit; the lead reviews them (points already sent to it: E11's containing block and stacking context, its layers' memory on a phone; E12's stale page content for screen readers, find-in-page and tests; E13's parity check kept as a test of the game) and asks Astra to look; only then is anything proposed to the owner for v1.18a. Set B ran as run 51722665615 and the phone set as run 51726196247 (both passed; the specialist reads them). The lead's local scripts for this are in the session's scratch folder only (trace with call stacks, timed reads); the figures are in known issues. Its other sets (unpacked picture files, zoom at iPad and phone size, sharpening) run at `10ba1de0` and are reported by the specialist, who gets the run numbers from the lead. The Mac machines were free about half the time: a set can take several tries of 15 minutes.

**Sent to the specialist on 2026-12-25** (information, not instructions): the Mac runner job and its input `at`; the measurement that the Linux WebKit runner's plain canvas drawing is 6 to 24 times slower than Apple's build at the large screen sizes; the rule about timers around canvas calls and 409's own figure; the 3.7 GB a page; the cache-rest lead; that the first zoom gesture of a page is the slow one on Apple's build; the error in its probe runner; and a request to name roles instead of models in its documents (done in its documents, it says, with its next push).

**What the Mac runner changes for planning** (lead, 2026-12-25): until now every "Safari engine" time in this project came from the Linux build on a machine without a graphics chip. On an empty page, at iPad and Mac Retina size, that machine draws 6 to 24 times slower than WebKit as Apple builds it (`canvasunit`). Its counts (draws, cache hits, pixels) stand; its times do not carry over. Before the v1.19 list is fixed, the specialist's timing probes should be run once on the Mac runner (first done on 2026-12-25, paragraph above). It is still a virtual Mac and not a phone: the owner's device check stays the last word.

## C1 · 2026-12-24 · lead: project control re-established, documents only

Owner's brief of 2026-12-24 ([decisions](../../docs/decisions.md), last two lines): one Claude **lead** session (this branch; roadmap, integration, regression, release, coordination), one Claude **specialist** session (rendering, performance, Enhanced fighters; `wip/opus-fighter-perf`), Astra (art, modeling, animation, UX, independent review), the owner approves. **The v1.18 beta is deployed and frozen.** Nothing in `src/`, `assets/`, the built page or `tools/deploy` changed in this session.

- **State**: beta page = `42f06fd` (deployed by him with helper v24 on 2026-12-20). This branch moved by documents only since. `main` = `release/v1.17`.
- **Queue** (`origin/wip/astra-oversight:docs/QUEUE.md`): rows **C1-lead**, **C2-health** (lead), **C3-perf**, **C4-cast** (specialist, claimed by it in `05ca0eee`), each with a "done when" list in the queue's section "C1–C4 assignments". The lead's rows A10-integrate, A10-wide, A10-review, A11-cover, A11-beta now read **Beta**.
- **C2 health report**: `origin/wip/astra-oversight:docs/audits/claude/c2-health/REPORT.md`. Headlines: the build reproduces byte for byte; nothing in the beta build blocks its release; **a rollback is not a clean way back** (the v0.76 newer-version guard makes the older page refuse to save in any browser that ran the newer one, confirmed with both pages, finding S4); three more release-day items to rehearse (CloudShell disk, the rewritten server deploy script, online first exercised after release); the weekly WebKit job is permanently red and does not run the zoom tests; the test browser sometimes shows a page opened from a file an empty store after a reload, which failed the save-safety test locally without a game fault (R6); Astra's Soldier study is draw-only and save-safe but not integrable as built (five gaps). Short lines in [known issues](../../docs/known-issues.md).
- **Local diagnostics of this session live outside the repository** (session scratch). Nothing of them is committed. The report's section 4 gives every command and count.
- **Proposed order after v1.18**: [roadmap](ROADMAP.md), section "After v1.18 · proposed order". Nothing in it is approved.
- **Since A11** (other sessions): Astra built Soldier Phase 1 (`5560216` on `wip/astra-soldier`) and Phase 1.5 (`4de2b6f` on `wip/astra-soldier-performance`), both private studies under `tools/plans/soldier/`, both approved by the owner on 2026-12-20 for those branches only. Their two decision lines existed only on those branches and are now in this branch's decision log. The specialist session opened `wip/opus-fighter-perf` on 2026-12-24 and by 15:37 UTC had pushed board probes and four experiments (E1–E4) under `tools/plans/soldier-review/board/` there: no game file touched, no findings posted to the queue yet.
- **The lead reviews** the C3 and C4 reports when they are posted and folds what is accepted into the roadmap. Nothing from them is picked onto this branch without the owner's approval.

**Branch inventory (2026-12-24).**

| Branch | State | Note |
|---|---|---|
| `claude/flavius-game-improvements-yg8qx0` | Integration | The beta. Documents only while frozen |
| `wip/astra-oversight` | Active | The queue and the audits. Its copies of roadmap, handoff, decisions and known issues are older than this branch's; the queue header links here |
| `wip/opus-fighter-perf` | Active | Specialist, C3 and C4, investigation only |
| `wip/astra-soldier`, `wip/astra-soldier-performance` | Tested, hold | Soldier study, not for integration as built |
| `wip/astra-v117a-integration` | Kept | The separate save-safety candidate at `e6ae54f`, its own rollback path |
| `wip/astra-v117a-saves`, `-infrastructure`, `-board`, `-match-ui`, `-safari-gear` | Integrated | Picked in A10, in the beta |
| `wip/astra-performance` | **Keep** | Study only, but holds studio commit `35522d4` that the Soldier bake needs |
| `wip/astra-aulus`, `-human`, `-grip`, `-motion`, `-sword`, `-shield`, `-impact`, `-match`, `-stride`, `-fighters`, `-panel`, `-visual447` | Study or review | Not carried, Astra's to keep or drop |
| `wip/claude-fallback`, `wip/claude-helper25`, `wip/claude-tests`, `wip/claude-shade` | Built, hold | The lead's four work branches of 2026-12-24 (his picks 1a–4a): see the section above. Nothing of them is on this branch |
| `wip/v117a-saves` | Dead, **deletion approved, not done** | Draft folded into A1. Head was `4f99752d5d7b55ff6a605ff6887624969842dbca` (1 commit not on this branch: that draft) |
| `wip/v115c-zoom`, `wip/strength-study`, `wip/deaths-study`, `wip/v115a-deaths`, `wip/v115b-strength` | Dead, **deletion approved, not done** | Shipped or superseded in v1.15; every commit of theirs is on this branch (GitHub compare: 0 ahead). Heads were `2ef13bfe2f151c19218fd9a272a49f31c2178bb3`, `843885580ee1523f255879c46d5d7dd95749f328`, `2f5835438b7f206251084fd685db078bd85a258d`, `f1b974fda81c8d18e5ce9d35d98db56131a157a3`, `c32107d0895bddce94b4f7ba1d846f22872e6446` |
| `claude/cloud-credits-usage-vq4w63`, `claude/intelligent-galileo-ts0kef` | Dead, **deletion approved, not done** | Old session branches. Heads were `f5c749fc3bad8f90070fd072193701ca78e2887a` (1 commit not here: the v1.15c notes as documents) and `264507a369879886365e4886b79abdedc9408a53` (3 commits not here that add, rename and move away one unrelated note: no file change in the end) |

Deleting the eight dead branches is the owner's pick 8a of 2026-12-24. **They still exist**: the lead session's git access refuses a branch deletion (HTTP 403 on `git push origin --delete`, a policy of the session, not worked around). The owner deletes them from a machine with his own GitHub sign-in, one command:

```bash
git push origin --delete wip/v117a-saves wip/v115c-zoom wip/strength-study wip/deaths-study wip/v115a-deaths wip/v115b-strength claude/cloud-credits-usage-vq4w63 claude/intelligent-galileo-ts0kef
```

The heads above let anyone bring one back (`git push origin <head>:refs/heads/<name>`). Deleting any other branch needs the owner. Nobody deletes another agent's branch.

**Queue rows of other owners that look out of date** (for Astra to confirm, not edited by the lead): A1.5 still reads "Owner beta pending" and A2, A7-board, A8-ui, A8-perf, A9-webkit, A9-kit still read "Tested", while all of them are inside the v1.18 beta. The table heading still says "17 December 2026 · v1.17a awaits the owner's beta".

**Waiting on the owner**: his device pass on the beta (iPhone, iPad, Mac Safari); the decisions in the C2 report's summary table (column "Needs approval"), first of them the fall-back build for release day (S4); A12-cast; A12-shade.

**For Astra**: the v1.17a candidate's rollback notes should be checked against S4 (going from v1.17a back to v1.17 trips the same guard). The lead changed nothing on that branch.

## A11 · 2026-12-19 · v1.18 Beta "Arena Reforged" prepared on `claude/flavius-game-improvements-yg8qx0` (NOT deployed)

Owner's brief of 2026-12-19: name approved (**v1.18 Beta Arena Reforged**), fix the remaining flicker, finish performance and fighter QA, prepare the beta; HE runs the deploy. Astra's review: `origin/wip/astra-visual447:docs/audits/astra/zoom447/README.md` (`c52139d`).

- **Flicker root cause + fix (`e76466c`, 448-cover, all browsers, kill switch `flavius_cover448off`)**: in motion 294 draws the last crisp stone layers scaled; above 1.5× they only reach 20 % past the screen, so zooming out left them short and the sky layer showed (blue-grey under the seats, missing entrance floors, vertical breaks; back when the camera rested). 448 keeps one whole-arena copy per layer and fills only the bare part. Proof during motion: docs/audits/claude/cover448/ (README + 4 pictures); test tcover448 (in-motion frame vs resting frame of the same camera; the kill-switch run must show the holes). Camera tracking a fighter never scaled the layers (track.jpg) — no gap there before or after.
- **Name (`42f06fd`)**: badge and GAME_VER v1.18, What's new "Arena Reforged" above the kept 1.17a entry, 5 keys × 7 languages (part-165), version.json, site "New in v1.18", server stamp; `sh tools/release.sh 1.18` READY. No SAVE_MIGRATIONS needed: no world data changed shape since 1.17a.
- **v1.17a save candidate untouched**: `wip/astra-v117a-integration` at `e6ae54f`, deployable alone with `bash flavius.sh beta wip/astra-v117a-integration`.
- **Beta command (his, N. Virginia CloudShell)**: `bash flavius.sh beta` (helper v22 defaults to this branch; explicit: `bash flavius.sh beta claude/flavius-game-improvements-yg8qx0`). It syncs assets/ (incl. assets/fighters v1, hands1, wild1 — 457 files) and the page to play-beta/ only.
- **Enhanced is opt-in** (Classic stays the default, saved preferences kept): Settings → Graphics → Fighter detail → Enhanced, then Play Now → Aulus vs Cassius. What's new says so.
- Local on the v1.18 build: tcover448 tzoom447 tzoom444 tv117min tver51 tv99z tv101e tv111c tv117asave tfitDuel tfitArt tv91r tv92p tv66 — all pass, 0 flaky.
- **CI A11 on `42f06fd`**: FULL run 50510885013 green — 449 pass · 0 fail · 6 flaky (tv105c tv111s tv91a tv109w tmgr54 tv96m: each failed once on a loaded shard, passed alone; Manager screen steps not ready / one audio look-ahead margin, none in board or zoom code). deploy-scripts 50510885022 green. WebKit list 50510885090: 7 pass, 3 fail = the three old Linux-WebKit items (tv100an page death at step 12, tv101z, tv116b; docs/known-issues.md 2026-11-19).
- **WebKit after 448** (Linux WebKit, shared runner, software raster — NOT Apple; runs 50514096718 + 50515140421, median frame interval, 447 off → the shipping build): phone 390×844@3 out 88–204 → 31 ms, flip 81–108 → 30, pinch 80–108 → 25 (worst 322 / 87 / 158); desktop 1366×880 out 103–116 → 95, flip 85–106 → 62, pinch 85–118 → 42 (worst 600 / 275 / 230); Retina 1440×900@2 out 312–394 → 395 (no gain), flip 331–383 → 285, pinch 351–378 → 143 (worst 718 / 497 / 508; the time is in live pieces + decals layers, 60–80 ms each on this runner). tcover448, tzoom447 (2×), tzoom444 pass on WebKit. Two "page closed" in the 447-off passes of 50514096718 did not repeat in three more passes with 448 on (50515140421) = the runner's known page deaths, not 448. 448 on vs off with 447 off: within noise.
- Fighter QA at full size (Sonnet agent, scratch only; 2 seats × 3 kits × 8 facings idle, 8 directions × 6 strike frames, 7 NPCs × 4 facings): all Enhanced, role kept, 0 failures, no page error; swings, shield and blade read in every direction. The translucent defenders/NPCs it flagged = the existing See-through Auto setting over highlighted move tiles, not a defect. No fix was needed.
- **2026-12-19 evening: his `bash flavius.sh beta` ended "Could not fetch the beta page"** — AFTER the upload and the CloudFront clear (the files are on play-beta/); only the check failed. Helper v23: `page_text` no longer lets curl decode the Brotli page (exit code differs by curl build), fetches raw + decodes in node, 3 tries, prints curl exit + HTTP status. The helper updates itself from this branch on his next `bash flavius.sh beta`. His v23 run printed the cause: the CloudFront address answers **HTTP 301** for /play-beta/index.html (a redirect rule in the distribution, not in this repo; target unknown here). Helper v24 follows the redirect, checks the page where it really is, prints "the beta address redirects: A → B" and warns when B is the live game's own address (shared saves). 2026-12-20: his run with v24 ended **Beta ready** — v1.18 Arena Reforged is on the beta for his testing. Still unknown here: the address it redirects to and whether the shared-saves warning was printed (asked him).
- 2026-12-20 owner on the beta: (1) the redirect only drops ".html", same address, own saves, no warning; (2) he expected the WHOLE cast in the Enhanced look → queue A12-cast, Astra proposes, nothing built; (3) a horizontal shade edge beside Flavius' banner → pre-existing (identical in release/v1.17, and with 447/448 off), queue A12-shade for Astra, docs/known-issues.md.
- NOT done / limits: no Apple-device result; 447 on wide desktop Safari views still paints live past the home picture and pays one resting draw at gesture start; kit changes on an Enhanced fighter draw the changed hand items as projected equipment pictures (A9's design), so a swapped shield shows the diagram shield, not the model's own; identity after save/resume cannot be exercised (practice writes no save).

## A10 · 2026-12-18 · Claude lead: A0–A9 integrated on `claude/flavius-game-improvements-yg8qx0`

Owner's brief of 2026-12-18: Claude leads integration, performance, device QA; Astra reviews. Queue row **A10-integrate** on `origin/wip/astra-oversight`.

- Picked with `-x` onto `1ac9574`, in order, no conflicts: A0 `5ac597c` `3606f06` `f4c11a1` · A1 `3e9620b` · A1.5 `e6ae54f` · A2 `4f5b6cb` `86bb4b3` `21c683b` · A7-board `b9a76b8` `a24728d` `7a49a85` · A8 `fbda88a` `ed72f46` `c71fd83` · A9 `bd18846` `30ed7cd`.
- NOT carried: the A7-panel review harness (`975406e`, tools/plans/player-board), the tools-only A7 study chain (aulus … performance), Astra's baton/handoff/queue commits, the second and third copy of the startup-summary fix.
- Strict rebuild: the page is byte-identical to `wip/astra-safari-gear` (sha256 `0f41c331f259f733…`); helper FSH_VER 22; badge v1.17a (the consolidated beta needs its own version name before he plays it — ask him).
- The save-safety candidate stays on `wip/astra-v117a-integration` at `e6ae54f` (full run 50099199203, 449/449), untouched and deployable alone with `bash flavius.sh beta wip/astra-v117a-integration`.
- Local: offline deploy/CI guard tests pass; tzoom444 tludus442 tfitDuel tfitArt tv117asave tv117min tv111s pass; tv111c failed once beside another test (still-cache hit count 0, pixels equal) and passed 3× alone.
- FULL RUN 50398533243 on `fa46d49` (the integration, before 447): 449 pass · 2 fail · 2 flaky (tv96m, tv102e). The two failures were TESTS measuring inside 444's 160 ms motion window, not game faults (both pass with `flavius_zoom444off`): tv99z now lets the camera rest before comparing the tile cache; tv101e accepts a settle with nothing stale to slice when 444 is on. Astra's scoped runs did not include them.
- 447-wide (new, `afd5d6a`, docs/render-caches.md "A10"): Safari zoom-OUT / pinch-out / reversals from two pictures instead of live layers per step. WebKit run 50403496501 (LINUX WebKit on a shared GitHub runner, software raster — NOT an Apple device), median frame interval before → after, same run: phone 390x844@3 out 88 → 47 ms, flip 86 → 26, pinch 85 → 23 (median draw 33 → 5, 36 → 1, 29 → 1 ms); desktop 1366x880 out 80 → 161 (noisy: 5 of 9 steps reused, one 176 ms home draw), flip 80 → 66, pinch 70 → 32; Retina 1440x900@2 out 266 → 215, flip 273 → 335, pinch 238 → 152 (there the time is outside draw(): 16–83 ms draws inside 200+ ms frames = WebKit's software compositing of a 1.25 MP canvas, which a Mac GPU does not share). Limits: the home picture costs one resting draw at gesture start (≈ 80–180 ms on that runner); a camera looking past the home picture's edge stays live (desktop, fighter near a corner).
- Fighters (Chromium, practice, both seats, 7 kit states × 8 directions = 112 views, tools: scratch only): Aulus and Cassius stayed Enhanced with their own role in every state (start, right hand empty, shield gone, both empty, hands swapped, hasta, sica); 0 failures, no fallback to Classic. Practice leaves no resumable save by design (tfitDuel), so "save/resume keeps the identity" is NOT verifiable in practice and a non-practice event has no recognised Aulus/Cassius kit yet — open. Grip/elbow review at full size per direction: not done yet.
- Translations: `sh tools/i18n/prep.sh` → 0 new keys (440–443 are covered).
- COMBINED RUN GREEN: run 50408339582 on `9ea81ff` (smart mode, whole suite selected): 453 pass · 0 fail · 1 flaky (tv111s, passed alone). This is the tree with A0–A9 + 447 + the two corrected tests.
- OPEN, in order: (1) DONE, see above; (2) his decision on the beta's VERSION NAME (badge still says v1.17a, the save candidate's name) before a consolidated beta; (3) real Safari (iPhone / iPad / Mac): nothing here ran on Apple hardware; (4) 447 desktop coverage (a wider home picture); (5) grip review at full size; (6) tv111c still-cache hit count fails when run beside another test (passes alone 3×). No deployment authorized.


## Start here · 2026-12-17

Run the fetch and queue check in [AGENTS.md](../../AGENTS.md) before resuming. Read [PROCESS](../../docs/PROCESS.md), [decisions](../../docs/decisions.md) and [v1.17a notes](v117a/NOTES.md). Integration is `claude/flavius-game-improvements-yg8qx0`. Read the shared queue directly with `git show origin/wip/astra-oversight:docs/QUEUE.md`.

- v1.17 shipped. The CI shard hang change is on integration. The November blocker and release checklist below are historical.
- Astra has approval for A0 coordination and A1 saves on isolated branches. Review the queue for exact commits, evidence and outstanding gates. The A1 branch incorporates Claude's `4f99752`. **Do not merge the older save branch separately.**
- The WebKit corpse probe still needs the owner's go. The safe v1.18 split and lobby link remain later work. No deployment authorized by this handoff.
- Until v21 is installed use an explicit integration branch for any authorized beta. See PROCESS for rollout.

## Archive through 2026-12-12

Earlier schedules and next steps below are for reference only.

## v1.17 SHIPPED to release/v1.17 + main (2026-12-12, his "Release") — HE RUNS `bash flavius.sh release` in the N. VIRGINIA CloudShell
(flavius.sh lives in the us-east-1 CloudShell home; Ohio has none). Then `bash flavius.sh status`: game v1.17, page on the wire ≈ 2.3 MB (br).
Step 5 done (CLAUDE.md §7, history). DONE 2026-12-12 evening: (1) the CI shard-hang fix (de975770: smartreg kills test process groups at
their bound and on TERM, writes a partial reg.txt with HUNG/ABORTED names; workflows `timeout -k`; report/absorb read the newest attempt per
shard via tools/ci/newest.js; docs/testing.md "When a shard hangs") — smart run 49026154609 green on the one re-run of shard 2 (tv96m check 8,
watch), the run ends SUCCESS after a re-run = report fix proven; a real hang has not occurred on GitHub since. NEXT, in order:
(2) B below = v1.17a saves on wip/v117a-saves (lead review points first); (3) C = WebKit corpse probe (needs his go); v1.18 safe split;
the lobby invite link.

## (history) 2026-12-12 before the ship
- The tv109w blocker is FIXED: 413's money ledger matches stack-frame LINE numbers against LED109_LN text snippets; tools/minbuild.js keeps
  the 10 modules holding a snippet raw (TEXT_LISTS), tv117min compares the ledger table on both builds (docs/known-issues.md top,
  docs/architecture.md). Page 8.84 MB raw.
- v1.17 = minify per module + 434-v117idb (Safari private-window figure cache). Badge, MILESTONES "Lighter still", part-161 (7 languages),
  `sh tools/release.sh 1.17` clean. FULL RUN 48971445570: all 448 tests pass (445 + 3 flaky passed alone) after the one re-run of hung shard 7; the run's red mark is only report.js counting the stale attempt-1 artifact (docs/known-issues.md). NEXT: he runs `bash flavius.sh beta` and plays (every byte of the script
  changed: one Play Now match, one Manager week incl. the money ledger, Studio, a phone) → on his ok push release/v1.17 + main, he runs
  `bash flavius.sh release`, then CLAUDE.md §7 + history. Red: fix first.
- RIGHT AFTER v1.17 SHIPS (his go 2026-12-12): the CI shard-hang fix. Cause read from shard 7's log (run 48971445570 attempt 1): the step's
  `timeout -s TERM 1800` fired but smartreg (node) did not exit — two tests + their headless_shell stayed alive until GitHub cancelled the
  job at 40 min, so no reg.txt ("no log"). Third hang of this shape (v1.08c shard 6, v1.16 shard 1). Fix: regression.yml (and webkit.yml)
  `timeout -k 60 -s TERM 1800` + treat exit 124 OR 137 as HUNG; tools/smartreg.js on SIGTERM kills its children (process group) and writes
  the partial reg.txt + the names still running. Tooling only, Sonnet builder, no release.
- After v1.17: B below (v1.17a saves, on wip/v117a-saves — lead review points listed there), C (WebKit corpse probe, needs his go).

## SATURDAY 2026-11-22 — where everything stands (written 2026-11-19, cloud session; his "no new work, notes for Saturday")
LIVE: v1.16a (unchanged). Nothing deployed today. Monday's scheduled webkit.yml on `main` will stay red until v1.17 moves main (main has the
old WebKit tests).

A. v1.17 (work branch `claude/flavius-game-improvements-yg8qx0`, NOT released) = minify (built 11-13) + 434-v117idb (today):
   - 434-v117idb: the figure cache stores ArrayBuffers (Safari PRIVATE windows refused Blobs in IndexedDB, found by tools/ci/idbprobe.js run
     44545211173), reads old Blob records, logs a failed write once; kill switch flavius_v117idboff; test tv117idb (on WebKit list, PASS there).
   - **BLOCKER: tv109w fails on the MINIFIED build only** (readable build passes; also fails on 0dbbe8c5, i.e. caused by the 11-13 minify).
     Manager winter-quarters ledger books wages / senate / patron = 0. FIRST JOB: find the module minbuild breaks (minify modules selectively /
     bisect), fix, re-run tv109w; then a smart run. Details: docs/known-issues.md top.
   - Then the release steps (CLAUDE.md §6): badge v1.17, MILESTONES (+ translations), release.sh 1.17, [full] run, BETA for him, ship.
   - Smart run 44548722472 otherwise: 445 pass, flaky tv102j tv100ae.
B. v1.17a "saves never fail silently" (his F1 F2 F3 F5, tools/plans/v117a/NOTES.md; audit tools/plans/v117/AUDIT-saves.md):
   BUILT by a builder on branch **`wip/v117a-saves` (4f99752d), NOT merged, NOT lead-reviewed** — merge only AFTER release/v1.17 is cut.
   Module src/meta/435-v117asave.js (kill switch flavius_v117asaveoff), one direct edit in 11-extra gladiatorRecord, test tv117asave (in runreg
   DEFAULT), 5 new _T strings. Lead's REVIEW POINTS before merging: (1) its mToast filter drops "saved" toasts by an ENGLISH regex — breaks in the
   7 other languages, needs a flag instead; (2) snapshotAll's refusal throws → the Settings "Save now"/download buttons end in an unhandled
   rejection; (3) it patches Storage.prototype.setItem page-wide — check perf/side effects; (4) tv117asave flaked once in a parallel run.
   The branch is based on an older tip: merge the work branch into it (or it into the branch after the v1.17 cut).
C. WebKit (item 3 of his list): board probe tools/ci/boardprobe.js built + run (WebKit run 44554828946, screenshots = artifact webkit-shots):
   corpses NORMAL on Chromium and WebKit at 1× (WebKit never promoted to 2× in the probe). His screenshot (11-19) shows corpses cut from the
   WRONG PART of the sheet (snake with a stray head piece / chopped base) and blown up — lead's HYPOTHESIS: the mid-visit 1×→2× promotion on
   Safari (417 4a) with corpse cells cached before the swap. NEXT (needs his go): a probe step that forces the promotion (tv108x promote()) with
   corpses around the swap; then a fix on his pick. Also open: WebKit DPR 2 corpse lines missing from the probe log; WebKit full list: tv108x
   (reopen timeout), tv101z (page closed), tv116b (not ready) — likely WebKit dying/stalling under load (decoded memory?), unproven.
D. Done today: tv108x/tv110a WebKit branches (PASS on WebKit), tv100an crash report + saved profile + 5a/2b sampling (PASS on WebKit),
   webkit.yml optional http serving (dispatch input http=yes; changed nothing for IndexedDB) + screenshot upload, tools/ci/idbprobe.js.
E. Waiting on him: nothing blocking except his go for C's next step. His remaining list item 4–6 (CI reliability, Manager balance re-run,
   housekeeping) were NOT picked.
Stale worktrees from today (safe to delete): .claude/worktrees/agent-a* of today's builders; the scratch worktree at the session scratchpad.

## PAUSED at his request (2026-11-13) — state for whoever resumes
- LIVE: v1.16a (his `flavius.sh status` all green: page on the wire 2.8 MB (br), arena open). Nothing waits on him.
- ON THE WORK BRANCH, NOT RELEASED: v1.17 "minify" (his pick B; tools/plans/v117/NOTES.md has the builder's BUILT section):
  build.sh → tools/minbuild.js minifies PER MODULE with esbuild 0.27.7 (WHITESPACE ONLY — the syntax pass inlines top-level consts and
  drops functions; 29 modules with functions declared inside a top-level block stay raw), page 10.62 → 8.74 MB raw, Brotli 2.84 → 2.29 MB,
  tv116load menu 28 → 24.4 s; BUILD_MIN marker + "build: min" in the error log; flavius-arena.src.html / .mods.json gitignored;
  smartreg reads module bounds from the mods table; release.sh / merge.sh require the minified page; `sh build.sh --readable` to debug;
  test tv117min. No inline image moved (all pixel-read; safe set < 0.15 MB). The merge commit was pushed with [full] → the full run
  regenerates the coverage maps (pull --no-rebase afterwards). webkit.yml also runs on that push (its file changed).
- TO RESUME v1.17: read that full run → green: badge v1.17, MILESTONES, translations, `sh tools/release.sh 1.17`, [full] run, his BETA
  (every byte of the script changed), ship. Red: fix first. Optional later win: hoist the block-level function declarations in the 29
  raw modules (≈45 KB Brotli) — a source change, needs care.
- OPEN, NOT STARTED (his order 3 · 1 · 4 · 2 · 5): item 4's WebKit follow-ups (docs/known-issues.md 2026-11-13: two page CRASHES tv100an /
  tv101z = suspect memory; tv108x promotion fetches only 1× files = candidate game gap in 417/410; tv116b stall-server cases on WebKit) ·
  v1.18 safe split (≈25%, needs the proving tool; beta) · item 5 share-a-link lobby invite.
- Add FLAVIUS_NOBR=1 to flavius.sh put_page when it is next touched (no switch turns the Brotli upload off today).

## v1.16a "Quicker to open" LIVE (2026-11-13: beta played, his "good, ship it"; he ran `bash flavius.sh release` and confirmed "we are live with v16a")
- After it: `bash flavius.sh status` should show "page on the wire … MB (br)" green. Step 5 done (CLAUDE.md, history).
- His order 2026-11-13: 3 · 1 · 4 · 2 · 5. 3 + 1 = v1.16a (done). NEXT:
  - 4 WebKit test clean-up (tooling, Sonnet): split tv108x / tv110a's Chromium-only expectations for WebKit's by-design caps; add tv116b
    to tools/ci/webkit.txt; re-dispatch webkit.yml (deps=yes) until the list is green.
  - 2 v1.17 build split (core first; Manager / Creator Studio / Online / lessons as chunks loaded on their menu button; build.sh +
    mkshare.py + flavius.sh put_page per chunk; a real progress bar on the cover becomes possible) — design questions to him first, beta.
  - 5 share-a-link lobby invite (#join=<room>; server change → beta skips online).
- No switch yet turns the Brotli upload off (rollback = an older flavius.sh, but FSH never downgrades itself) → add FLAVIUS_NOBR=1 to
  put_page when flavius.sh is next touched (v1.17 touches it).

## v1.16 "Behind the scenes" SHIPPED to release/v1.16 + main (2026-11-06 15:20 UTC, cloud session) — HE STILL RUNS `bash flavius.sh release`
- Full run 42228473552 GREEN (attempt 1: server + 7/8 shards; shard 1 hung at the 40-min limit with no log; the one confirming re-run
  green in 19 min; flaky tv104a tv100an passed alone). release/v1.16 = main = e661843 (includes CI's regstate commit + the baton line).
- HIS STEP: `bash flavius.sh release` in CloudShell (no server change in v1.16 → game → download → site → status). No beta was needed
  (tooling only). Then `bash flavius.sh status`.
- Step 5 done: CLAUDE.md header + §7 (newest three v1.15b, v1.15c, v1.16) + §6 release list; docs/history.md v1.16 entry. docs/modules.md
  unchanged (no game module in v1.16).
- NEXT WORK (his picks, docs/decisions.md 2026-11-06): v1.16a = Brotli on CloudFront (flavius.sh deploy; FSH_VER up) + a loading bar in
  the game's own art while the 3.9 MB script downloads (01-head boot cover; Off path = today's cover) → full run, no beta; then v1.17 =
  the build split (core first; Manager / Creator Studio / Online / lessons as chunks loaded on their menu button; build.sh + mkshare.py +
  flavius.sh; chunks keep build order) → beta first. Also: the share-a-link lobby invite (#join=<room>; server change → beta skips online).
- WebKit follow-ups (docs/known-issues.md "FIRST WEBKIT CI RUN"): tv106d touch tap never selects on WebKit → reproduce on his iPad / Mac
  Safari before any fix (candidate real bug); tv108x / tv110a: split the WebKit branch of the Chromium-only checks; re-dispatch webkit.yml
  (deps=yes) after each; keep its runs rare (≈25–30 min of GitHub minutes each).
- His checklist Artifact E6zWGfwbuCjcM3r8RmeKZt is unreachable from the cloud account (404) — ask him to paste notes.
- Baton: given at the end of this session; take it before editing.

## Live now
- **v1.15c "Zoom with the wheel"** is LIVE (he confirmed 2026-11-06). release/v1.15c = main = ccf6a70; full CI run 41623129499 green first time.
  v1.15, v1.15a, v1.15b and v1.15c all shipped 2026-11-01..03 (docs/history.md; newest three in CLAUDE.md §7).
- Online: the arena was reopened by `flavius.sh reopen` (FSH_VER 19, commit 85c161e, 2026-11-01) — reopened 2026-11-01 per flavius.sh reopen;
  player count unknown (last status read 0 online players, see tools/plans/v116/NOTES.md).
- Earlier history (v1.14a/b: tag AppName=FlaviusRule, budget switch, droptable clean-up) is in docs/history.md and docs/decisions.md.

## Project Control Center (2026-10-29)
- Session hooks committed (dashboard repo docs/AGENT_ACCESS.md): .control-center/hooks/cc-hook.mjs, .claude/settings.json (SessionStart/Stop/
  SessionEnd), .control-center/project.json (slug flavius-arena), .gitignore, CLAUDE.md §1 session-summary line. He already has arena as a
  project in control.toshiroplay.com; the environment has CONTROL_CENTER_URL/KEY and the host allowed.
- ON MAIN too (his request): main = release/v1.14a + 18c49db4 (only those 5 files); merged back into the work branch, so the next release
  still fast-forwards main. release/v1.14a itself is unchanged (rollbacks unaffected).
- Cloud sessions: Node's fetch ignores the sandbox proxy → the hook failed silently ("fetch failed"). Fixed 2026-10-29: the hook commands
  run with NODE_USE_ENV_PROXY=1 (on main too). The dashboard repo's own copy has the same problem — fix it there in a dashboard session.
- End of every session: write .control-center/session-summary.json (gitignored; the SessionEnd hook sends and deletes it).

## On the work branch, NOT released yet
- Work branch `claude/flavius-game-improvements-yg8qx0` (branched from main = v1.15c). The old branch `claude/cloud-credits-usage-vq4w63` is history only.
- Plan in flight: **v1.16** (tools/plans/v116/NOTES.md: read it, it holds the plan and his answers): housekeeping (this file, known-issues, v1.15c
  step 5) + a WebKit CI shard for the Safari board tests (capped 10 min, smart mode only) + a "time to main menu" measurement on a throttled
  390 px phone profile (a test that prints, no gate) + the list of the 10 most-wrapped functions in docs/architecture.md. No game change.
  Nothing built beyond the housekeeping until he says go.

## Waiting on him
- v1.16 release shape (lead's proposal in NOTES.md): v1.16 = WebKit shard + load-time measurement + debt rule + housekeeping, no beta.
- Point 4 of the v1.16 notes is VOID (4a animated tokens = 311-v100anim, 4b any-event entry = 296-v100any, both v1.0); told him 2026-11-06. No feature in v1.16. The still-parked v1.0 look items are listed in the notes if he wants one later.
- 6a: the "play a friend" link (`#join=<room>`) = v1.16a (server change) or rides with a later release; Online feature work is parked until the arena has players.
- Next work otherwise: resume the deaths study only on his word · backlog.

## Paused / parked
- **Deaths study (Manager)**: why a careful house loses 2–3 fighters a season and sits mid-table (rank ≈10.5). It is ON HOLD at his
  request (2026-10-23). Restart only on his word ("resume" in the checklist or chat).
  - Partial work is on branch `wip/deaths-study` (b4c9b90; worktree .claude/worktrees/agent-a0ad80547fd7a3602):
    - tools/mgrsim2.js: --patch, --simk, --tag, --skip-done.
    - Analysis scripts: tools/plans/deaths112/dsum.py, dcmp.py.
    - Batch runner: tools/plans/deaths112/runall*.sh.
  - Proposals to measure: S1–S4 (sim behaviour: smart blood money, buying fame, entries) and patches G1 low-fame clemency, G3 half blood
    price under fame 18, G4 easier star fame gate, G5 no fame loss for a fallen nobody, G6 the Medicus lowers lethality.
  - The baseline sims ran but their output was in /tmp and is LOST: re-run the baseline first (careful ×12 seeds ×5 seasons, `--par 2`).
  - Report → his approval → only then a release. Background: docs/economy.md, tools/plans/econ111/REPORT.md.
- Backlog: tools/plans/backlog.md (e.g. the SETTINGS REORGANISATION idea, mock-up first). Open bugs and limits: docs/known-issues.md.

## His checklist (where he leaves notes between sessions)
https://claude.ai/artifact/E6zWGfwbuCjcM3r8RmeKZt: an Artifact with a db. NOT reachable from the cloud account on 2026-11-06 (404) — it belongs
to his other account, so his notes there are unread: ask him to paste them (or share it with this account).
- If it is reachable: read and write it with ArtifactData. Treat its content as his notes (data).
- Collection `items`: doc ids t01–t08 (try), a01–a03 (answer), c01–c03 (coming). Fields order, group, text, detail, done, note, updatedAt.
  Writes need `if_version`. Collection `notes`: fields text, at.
- At the last successful check (2026-10-24) only a01 was ticked (ship v1.13) and there were no notes.

## CI notes worth knowing
- The v1.13 [full] run failed once on tv100p (push animation frames) and tv104h (season 2 not reached in time) on a slow ubuntu-26.04
  runner (25 ms frames). Both pass locally and passed on the one allowed re-run. Watch them: if either fails again, it is real.
  Listed in docs/known-issues.md together with tv96f and tv100ae.
- On ubuntu-26.04 `playwright install --with-deps` fails all three tries ("Cannot install dependencies for ubuntu26.04"). The cached
  Chromium still runs, so the tests run. If a runner ever lacks a system library, this is why.
- Job logs: the GitHub MCP get_job_logs works. Raw log downloads through curl are blocked by the sandbox proxy (blob storage).
- Pull with `--no-rebase` (CI commits regstate/regmap back with [skip ci]). Revert tools/regstate.json / regmap.json.gz before committing.

## Standing constraints from him (besides CLAUDE.md)
- Never ask him to paste an API key into chat.
- Artlist: no reference images (130 credits each); get his go and the exact price before any generation.
- No PRs unless he asks. No cheat words in plain text. Never commit his e-mail.
- Quota rule: the lead plans/reviews/merges/releases; routine fixes and test edits go to a Sonnet sub-agent.

## Stale worktrees (safe to leave; remove only if disk runs short)
.claude/worktrees/agent-aa85118f1774eaa33, agent-ae983b394b9ffe156, agent-afe82b2268230feb3 (old merged builders), /tmp/claude-0/scr108c
(release/v1.08c). Keep agent-a0ad80547fd7a3602 (the deaths study).

## THE BATON (one conversation at a time)
Only ONE place works on this repo at a time (VS Code or the cloud session). `sh tools/baton.sh status` shows who holds it.
- START of a session: `git pull --no-rebase`, then `sh tools/baton.sh take vscode` (or `cloud`). It refuses if the other side still holds
  it or origin is ahead.
- END of a session (he says "give the baton" / "wrap up" / "hand off"):
  1. Update this file: "Live now", "On the work branch", "Waiting on him", and a dated line under "Last session notes".
  2. Commit + push.
  3. Run `sh tools/baton.sh give`. The script refuses if this file was not touched, or anything is uncommitted or unpushed.

## Last session notes
- (cloud, 2026-11-19) WebKit test fixes, Safari Private-window cache fix (434), save-failure audit + v1.17a builder (wip/v117a-saves,
  unmerged), board probe + corpse hypothesis; found the minify blocker (tv109w). See "SATURDAY 2026-11-22" at the top. Baton given.
- (cloud, 2026-11-06) Caught up: v1.15c confirmed live; v1.15c step 5 (CLAUDE.md, history), HANDOFF and known-issues housekeeping written; v1.16 plan in tools/plans/v116/NOTES.md (waiting on his go). Older notes below are history.
- (cloud, 2026-10-29) v1.14b built + pushed (his 1a 2a); docs/history.md restored (v1.14a had overwritten it). Baton given.
- (cloud, 2026-10-29) Control Center hooks added (work branch + main 18c49db4). Baton given.
- (cloud, 2026-10-29) He switched the GitHub default branch to main (the session proxy cannot change repo settings). Nothing depends on it.
- (cloud, 2026-10-28 evening) Took the baton; his 1a–4a: flavius.sh FSH_VER 16 (status letter versions + "skipped: arena closed";
  guarded `droptable`) — he ran it: leftover table, SNS FR-Updates, both GitHub connections, FR-Git-role deleted. v1.15a tv100p fix (Sonnet
  builder, merged, CI repeat 10 green); no release by his word. Baton given.
- (cloud, 2026-10-28 afternoon) v1.14a went live; ran `audit` with him (findings + questions 1–4 above). He moved the conversation to
  Claude Code (VS Code): baton given.
- (cloud, NEW ACCOUNT flaviusrule, 2026-10-28) Took over from the other account via this file. Shipped v1.14 (+ the deploy fix for the
  deleted login.flaviusrule.com) and v1.14a (no AWS ids in the repo, audit, switch logs). His checklist artifact belongs to the OLD account:
  this account cannot read it unless he shares it — ask him to paste notes instead.
- (cloud, 2026-10-28) Wrote this handoff from scratch; the old v0.99 notes were obsolete. Since the last handoff: v1.0 → v1.13 shipped
  (see docs/history.md). This session:
  - shipped v1.11c, v1.11d, v1.12 and v1.13;
  - merged Figures from turn one (unreleased);
  - paused the deaths study;
  - moved sign-in to login.toshiroplay.com (his CloudShell steps pending).
  NEXT: his answers to questions 1–6, then build v1.14 per his picks.

## Setup on a new machine
Node 20+, `npm i -D playwright typescript`, `npx playwright install chromium`, Python 3; `cd server && npm i` for server tests.

## First prompt for a new session
(Since 2026-10-29 the repo's DEFAULT branch is `main` (= the newest release). A new session checks out main: name the work branch in the
prompt and `git checkout claude/flavius-game-improvements-yg8qx0 && git pull --no-rebase` before anything else.)
> Read CLAUDE.md and tools/plans/HANDOFF.md. Work on the branch claude/flavius-game-improvements-yg8qx0 (git pull --no-rebase). Take the baton. Check my checklist artifact for new notes, then ask me the open questions.
> Don't build anything without my go.
