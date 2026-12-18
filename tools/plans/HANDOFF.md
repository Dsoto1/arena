# Arena handoff

## A7-performance · 2026-12-18 UTC · owner review

The owner approved packing, loading on demand, bounded memory, three graphics settings and tests at 2, 4 and 8 players. Astra pushed [35522d4](https://github.com/Dsoto1/arena/commit/35522d40f4bb61c9ef0827fd9330d970f79cf1c8) on `wip/astra-performance` from `02126c5`. All 13 feature files are under `tools/plans/poser/aulus/`. Read the [shared queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) first. To reproduce on an isolated branch, follow A7-fighters below through `514015f`, then apply `35522d4`. Preserve the lead's queue, handoff and baton. No integration, release, deployment or persistent save changes.

- [Build and play](poser/aulus/README.md#fighter-performance--a7-performance). The options button switches fighter detail without resetting play. Changing player count requires a restart. Extra seats use independent event gear with the original stats and the same two fitted looks. The board uses the existing engine, menus and camera. The new code runs on a disposable copy.
- [Measurements and commands](poser/aulus/PERFORMANCE.md). The nine cold Chromium cases and a repeat Enhanced duel all completed with matching damage, no missed pages and a human handoff. Enhanced fetched 215 KB before the event and 1.30 MB through four attacks, down from 14.85 MB up front. Across two runs the median combat interval was 40.6 ms. The previous fitted duel measured 71.3 ms. Eight players on Standard measured 47.6 ms median and 161.7 ms p95. The 10, 20 and 36 MiB caps apply to each tier's decoded pages and reservations. Renderer RSS still approached 1 GiB.
- A clean pack from the raw strips reproduced all 927 site and asset files compared. A final eight-seat Standard replay during repacking reached turn nine without a missing pose. It is excluded from the serial timings. Verified 3,312 reconstructed views, including exact visible RGB on Ultra. Both seat orders passed adapter checks. Cache limits, eviction, duplicate requests, cancellation, bad inputs, failed quality switch, live changes, a manual move and eight-player restart passed. Real Chromium at a phone viewport also checked lead swap and storage isolation.
- Stock minified build, syntax, regression planning, selector search, offline deploy helper and both targeted grip tests passed. Stock `tv101f` missed its first cold walk in the targeted run and automatic retry. A fresh, isolated HTTP run passed with two drawn walking frames and no errors. The test waits for idle and can sample movement before its separate walk images are ready. Retain this as an intermittent stock regression risk. The full 450-test plan was a dry run.
- Owner review next. Prefer Enhanced for the duel and Standard for crowded boards. Measure real phones with cold and warm caches, slow connections, distinct kits and longer play before deciding on integration. The larger matches still show long frames. Do not precache the full 53.73 MB image pack.

## A7-fighters · 2026-12-18 UTC · owner review

The owner accepted A7-stride visually and requested a shared fighter system with Cassius fighting Aulus. Astra pushed [514015f](https://github.com/Dsoto1/arena/commit/514015f33219dc39f09da8cd7782bfaba6cd5483) to `wip/astra-fighters` from `2cc971c`. The 18 feature files are under `tools/plans/poser/aulus/`. Fetch the [shared queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) first. To reproduce on a separate integration branch, follow the A7-match feature order below, then `23e7cce`, `cc1b5c5`, `514015f`. Preserve the lead's queue, baton and handoff. No merge, deployment, save or shipping game changes.

- [Build and review the pair](poser/aulus/README.md#shared-fighters--a7-fighters). Each Studio profile binds its equipment, hand sockets, pose clips and recovery timings. The same rig construction, movement, cape physics and board adapter drive both pieces. Each has 69 distinct strips in eight facings. Cassius wears a shorter silver-edged blue mantle. The asset set is 14.8 MB compressed. Check decoded memory and loading on physical devices before any broader rollout.
- The real Roma event keeps seed 793, both legal loadouts and native damage. Cassius opens by default, three tiles to (7,6). His gladius cuts twice and his shield and armor keep both axe hits off his health. Aulus has paired greaves, so `?lead=aulus` reproduces the four-tile advance and loses one head HP on turn four. The opener gets control on turn five. Try **Take over**, **Replay**, or switch who starts. The page discards all changes on reload.
- Both seat orders passed `check-fighters.js`, including delayed tiles, a wrong fighter strip, native fallback, reduced motion and distinct recovery durations. The rig passed the 72-frame weapon checks and 328 additional samples with no measurable support drift. Cassius's blade stayed at least 54 mm clear of his shield during the sampled exchange. His cape cleared the base by at least 334 mm. All Aulus strips were reused after matching his pose data. Fresh joint, cloth, weapon and manifest checks matched the export.
- Browser recordings at 1440 × 900 verified four attacks, simultaneous contacts, correct reactions to armor and health damage, both fighters returning to guard and live turn five. A simulated 390 × 844 session reproduced Aulus's earlier decisions and damage. Switching leads, taking over and manually advancing Cassius worked. A low-rate poll missed the short launch under load. A draw trace confirmed the full sequence. The preexisting storage sentinel survived.
- Minified build, JS syntax, smart dry plan, selector scan and offline deployment helper passed. Chromium loopback passed `tgripA7` and `tgripRig`. The stock `tv101f` saw one walk sample under load and passed its isolated retry. No browser exceptions in the completed runs. No full suite, hosted CI or hardware phone test. The demonstrated 45° turn has a planted pivot. Other angles still brake straight. Motion and contact are fitted for these two loadouts. Owner visual review next.

## A7-stride · 2026-12-18 UTC · owner review

The owner requested all three refinements after A7-match. Astra pushed [23e7cce](https://github.com/Dsoto1/arena/commit/23e7cce71b5197ecbbdc39cd09e53b43dfb2ef78) and [cc1b5c5](https://github.com/Dsoto1/arena/commit/cc1b5c50c1c9695af529560ae33b81256560d5c4) on `wip/astra-stride`, based on `48c2c83`. The 12 changed files are confined to `tools/plans/poser/aulus/`. Fetch the [authoritative queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) first. For the complete study take the feature commits listed in A7-match below, followed by `23e7cce` and `cc1b5c5`. Preserve the lead's queue, handoff and baton.

- [Build and replay](poser/aulus/README.md#aulus-on-the-move--a7-stride) the same disposable two-seat Roma match at seed 793. Observe the push-off, fourth-tile landing and pivot, the axe follow-through, and the final head hit. Controls pass back to Aulus on turn five. The review uses actual commands, shield choices and damage. Reload discards changes.
- Aulus loads the rear leg, lands, then steps around the planted foot. Damped springs and leg clearance drive the cape and edging. The attack, parry and damaging hit have different recovery times. His guard goes still afterward. Sixty-nine WebP strips were rendered for Aulus. The 34 unchanged Cassius strips were reused after checking both actors' poses. All 103 strips have eight facings. This is a review asset budget.
- The 72-pose weapon checks and 164 extra motion samples passed. The planted feet showed no measurable drift. Hip travel was 110 mm on braking and 34 mm in recovery. The cape stayed pinned above and cleared the base by at least 28 mm in the exported poses. The hem avoids approximate leg volumes. Shoulder attachment can touch the conservative arm envelope, as in the previous study. Other turn angles brake before facing the opponent. Check new equipment, body shapes, moving cloth and other ranges before wider use.
- Minified build, JS syntax, smart dry plan, selector search and offline deploy helper passed. Loopback Chromium ran `tgripA7`, `tgripRig`, `tv101f`. The stock walking trace passed. Projectile cleanup in `tv101f` passed on an isolated retry, leaving two clean and one flaky result. The full suite, hosted CI and physical mobile devices were outside this pass.
- The 434-frame capture at 30 fps reproduced the prior duel’s commands, turns and damage. The last commit holds the walking pose across slow frames during a single command. The final build repeated the same fight with all phases in order. On 29 samples the paint clock differed by 4 or 12 ms, giving a neighboring pose. The last block began one recorded frame later. An inserted idle frame tripped the new recorder check. Chromium finished the opening at a simulated 390 × 844, then ran at 1440 × 900 with 1× and 2.4× zoom. Replay, early takeover and a manual four-tile move passed with one push-off and one landing. Disabling effects skipped the transition. Existing browser storage stayed untouched. Next owner is the game owner for visual review. No release, integration, save or shipping game changes.

## A7-match · 2026-12-18 UTC · owner review

The owner approved A7-impact and asked to see Aulus move and fight in a real match, with a better sword grip and swing. Astra pushed [557dcca](https://github.com/Dsoto1/arena/commit/557dcca575f1116aa5757b843d9913e949ea5f54) on `wip/astra-match` from `905da2c`. All 14 files are under `tools/plans/poser/aulus/`. Check the [shared queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) first. The complete feature order is `d3e2b88`, `6379f9a`, `7754814`, `766f183`, `05f86ab`, `b46be25`, `8db93aa`, `fbb1fcd`, `3339092`, `557dcca`. Keep the lead's baton, queue and handoff.

- [Build and play the duel](poser/aulus/README.md#playable-duel--a7-match). This packages a disposable copy of minified Arena with two Studio loadouts and a clear central lane in Roma. Seed 793 and automatic player choices make the opening repeatable. Aulus moves four tiles, then each fighter attacks twice. Arena validates the moves and resolves the rolls, shield uses, armor and HP. The player can take over either seat or start from the first turn. The review discards all progress on reload.
- Cassius carries the gladius upright with a resculpted 60° grip. The elbow draws back and the blade makes a diagonal cut. The sampled edge meets Sol 506 mm up the blade, within 0.5 mm of the surface. The closest measured clearance to his own shield disc was 54 mm. All 72 poses passed. A deliberate return to 15° failed the mount check. The walk and hit checks passed over 164 samples. The renderer produced 68 strips of eight facings, with fresh foot shadows.
- The native board handles movement, layering and camera. See-through defaults off in the review to keep defenders visible. The scripted shield choice resolves at contact. The recorder checks the opening, both blocks, the final hit and handoff to Aulus on turn five. Tested Chromium at 1440 × 900 and a simulated 390 × 844, at 1× and 2.4× on desktop. Checked replay, early takeover and isolation of a preexisting browser storage value.
- Minified build, syntax, C++ compilation, five renderer input rejections, dry plan, selector scan, offline deploy helper, `tgripRig` and `tgripA7` passed. In the unmodified game, `tv101f` missed 4a on the initial run and in isolation, despite all four clock samples. A concurrent retry also missed 6a projectile cleanup. No browser exceptions. A diagnostic run showed the stock soldier's first walk samples returning no cell while the row decoded. The review decodes every strip up front. Keep first-step loading on the integration checklist.
- Next owner is the game owner for visual review. Poses are specific to the two kits. The board layers separate sprites, so other ranges, impact locations and equipment changes need their own checks. No changes to shipping code, rules, saves or deployment. No full regression run, hosted CI or physical phone test.

## A7-impact · 2026-12-18 UTC · owner review

The owner liked the A7-shield guards and requested more weight on the board. Astra pushed [3339092](https://github.com/Dsoto1/arena/commit/333909243fb4234256a2178b77c9fb682d208246) on `wip/astra-impact`, based on `fcb6ba3`. This affects six files under `tools/plans/poser/aulus/` only. Fetch the [authoritative queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) first. The complete study uses `d3e2b88`, `6379f9a`, `7754814`, `766f183`, `05f86ab`, `b46be25`, `8db93aa`, `fbb1fcd`, then `3339092`. Leave the lead's baton, notes and queue pointer in place.

- [Reproduce the exchange](poser/aulus/README.md#arena-sparring--a7-motion). Use the previous shield bake at `fcb6ba3` for `AULUS_PREVIOUS_DUEL`. The review opens at full speed on the 2.4× board. **Axe recoil** and **Sword recoil** pause at the lowest hip positions in the revised exchange. Switch to **Before** at either stop. Both impact poses and the sampled gladius arc match the previous study.
- Solved joints show 139 mm of rearward travel at the axe block after 167 ms and 104 mm at the sword block after 133 ms. Hip drops were 94 and 96 mm respectively. The attackers' shoulders continued 77 and 70 mm into the exchange over the first two frames. No measured ankle drift. Handles, straps, wrists, feet, sampled blade edges and the simplified sleeve clearance passed across 72 poses. The former animation failed the new axe separation check as expected.
- Checked the prior and new bone and mount transforms frame by frame. Reused the 74 unchanged images from the prior bake including stock comparisons and rendered the other 62 from the revised rig. Minified build, syntax, smart dry plan, selector search, offline deploy helper and loopback Chromium passed for `tgripRig` and `tgripA7` with zero errors. Verified both camera angles and pose switches on the served board, including the new recoil stops, playback, frame stepping, zoom, loop selection, deep links and reduced motion at simulated widths from 320 to 1280 px. Inspected the 14.4 s board film and the 19.2 s side-by-side comparison at normal and one-third speed.
- Next owner is the game owner for visual review. This staged sequence uses two fixed camera angles and a fixed distance. Poses are sampled at 30 fps. Cloth follows the chest, and the checks cannot rule out every intersection. Match events, rules, saves, live art and deployment are unchanged. No full suite, hosted CI or physical phone run.

## A7-shield · 2026-12-17 · owner review

The owner flagged both shield elbows. Astra revised [the sparring study](poser/aulus/README.md#arena-sparring--a7-motion) in [fbb1fcd](https://github.com/Dsoto1/arena/commit/fbb1fcddd90c462dff0567c9a3beba1f4e78ddb2) on `wip/astra-shield`, from A7-sword at `9340719`. Only `tools/plans/poser/aulus/` changed. For the complete study the feature order is `d3e2b88`, `6379f9a`, `7754814`, `766f183`, `05f86ab`, `b46be25`, `8db93aa`, `fbb1fcd`. Fetch the [shared queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) first. Preserve the lead's baton, queue pointer and handoff.

- The former pole lifted the elbows above the fists. Each round shield now follows its own shoulder and forearm angles. Both fists rise behind the discs. The combat mantle clears the shield arm and the left sleeve carries leather tabs. The portrait retains its original drape. To compare against the previous cut, supply the earlier bake via `AULUS_PREVIOUS_DUEL`, pause and toggle **Before** and **Revised**. **Game** uses the original animation keys.
- The 72-frame check passed on both fighters. Aulus kept his elbow 36–207 mm below his shoulder and his wrist 55–130 mm above his elbow. The other fighter measured 109–208 mm and 59–209 mm respectively. The previous pose failed at frame 0 as intended. Handles, straps, elbow bend, shield turn, feet and wrist limits passed. At frames 20 and 52 the measured axe and sword edges overlapped shield detail by 0.5 and 0.6 mm. The sword led with its edge throughout the five approach frames.
- The tightest gap to the two simplified arm volumes was 1.2 mm. The cape is fixed to the chest. Verify clothing on new body shapes, shield types and facings before reuse. Keep this guard specific to these round shields.
- Minified build, syntax, dry plan (450), selector search and offline deploy helper passed. Loopback Chromium passed `tgripRig`, `tgripA7`, `tv100g` and `tv102e`. During concurrent rendering, `tv101f` missed the walking poses in check 4a, including on automatic retry. An isolated run after export saw all four steps and passed with zero errors. No test or game changes for this.
- Inspected both camera angles, the guard, windup, impacts and recovery. Exported a 14.4 s board film and a 12.7 s synchronized comparison. The bake initially rejected a subpixel anchor difference. Packaging now tolerates less than 0.001 px and rejected five mismatched comparison fixtures. The player passed on loopback HTTP at 320–1280 px, including frame stepping, pause, zoom, both loops, all three pose sets, reduced motion and matching frames. The browser timed out using the internal network address directly. HTTP byte checks passed for the player, samples and films on that address.
- Next owner is the game owner for visual review. The staged board and paired renders have no live combat event binding. No stock rig, printed sheets, saved data, gameplay, release or deploy changes. No full-suite, hosted CI or physical phone result.

## A7-sword · 2026-12-17 · owner review

Astra reworked the blue fighter's attack after the owner's sword feedback. [b46be25](https://github.com/Dsoto1/arena/commit/b46be258adfe3e48777503c918749e7e117999d7) on `wip/astra-sword` follows A7-motion at `45fc73e`. [8db93aa](https://github.com/Dsoto1/arena/commit/8db93aae5376bf381fb8caec490b0fe82e007544) opens on the full swing arc. The change is confined to `tools/plans/poser/aulus/`. Keep the previous thrust study on its branch. For the study alone, the feature order is `d3e2b88`, `6379f9a`, `7754814`, `766f183`, `05f86ab`, `b46be25`, `8db93aa`. Preserve the lead's queue, baton and handoff. Fetch the [shared queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) first.

- [Reproduce the study](poser/aulus/README.md#arena-sparring--a7-motion) in a fresh directory. The sword now cuts diagonally against an upward guard with a second beat of shield compression. The player opens on a half-speed sword loop. Full duel keeps the Vesper exchange. Game poses uses the stock slash with each weapon. The original game still chooses its own rows and timing.
- Both models passed all 72 sampled poses with stationary feet, valid elbows and no arm-to-torso flags. Sword wrist flexion peaked at 3.9°. The forward edge led in all five approach frames, with minimum alignment 0.917. At frame 52 the nearest sampled contact on Sol's detail was 482 mm from hilt center, 88 mm back from the point, with a 0.4 mm overlap. The initial reverse test was inconclusive because the pose resets the mount. Deliberately rotating the blade flat after posing failed the edge check at frame 48 as intended. The gladius is double-edged.
- Minified build, syntax, dry plan (450), selector search and offline deploy helper passed. Chromium on loopback passed `tgripRig` and `tgripA7` with no errors. Inspected both angles, camera framing, the strike and the player's loop, speed, pause, frame stepping and layouts on desktop and mobile-sized viewports. No physical phone or full-suite run.
- Next owner is the game owner for visual review. This demonstration uses staged board images, paired renders and sampled contact. It does not test every possible gear intersection or add live event handling. The cloak still follows the chest. If approved, the lead should test per-actor motion synchronized with gameplay at different ranges and facings. No gameplay, saves, printed sheets or deployment changed.

## A7-motion · 2026-12-17 · owner review

Astra staged Aulus with Vesper and Sol opposite a blue-crested sparring partner. [766f183](https://github.com/Dsoto1/arena/commit/766f1831ef237bd52607d9f851ddec8c4432b670) on `wip/astra-motion` follows A7-grip at `0c42667`. [05f86ab](https://github.com/Dsoto1/arena/commit/05f86ab0fa07be54f323d772d37fef8506902fd2) adds headroom on the reverse angle. Only `tools/plans/poser/aulus/` changed. If the lead needs the study, pick the feature commits in order `d3e2b88`, `6379f9a`, `7754814`, `766f183`, `05f86ab`. Keep the lead's baton and notes. Fetch the [queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) before taking work.

- [Reproduce the review](poser/aulus/README.md#arena-sparring--a7-motion). A disposable seeded match supplies the two camera zooms and seat anchors. The player combines that board with a jointly rendered pair. The fitted exchange takes 2.4 s. The comparison runs original slash, thrust and block poses on the same bodies, synchronized for this study. It does not invoke live combat or change match timing.
- The stock slash and thrust left 286 mm and 222 mm of model-space clearance at this spacing. The original sweep bent the wrist 70.7°. The fitted axe met the opposing shield at frame 20, and the sword met Sol at 52. Sampled surface offsets were +2.4 mm and −0.4 mm. Both shields faced the attacker. No foot drift or arm-to-torso flags in 72 samples. Aulus's wrists stayed within 3.1° flexion and 2.3° deviation. The cutting edge followed the knuckles at eight turns per pose. The cloak is attached to the chest. Contact checks sample weapon vertices and do not guarantee cloth or full-mesh clearance between frames.
- Minified build and syntax, selector search, smartreg dry run (450 selected) and offline deploy helper passed. Scoped Chromium `tgripRig` and `tv100g` passed 2/2 on loopback. Separate targeted inspection of normal-speed seeded Arena draws stepped the action clock through four slash, four sweep, four thrust and three block cells, then idle. The first inspection left Calm on and saw idle as expected. No wall-clock performance conclusion. No full suite or physical phone run.
- Both camera bakes completed at 960 × 720. Reviewed the strike and recoil sequence in each direction. The 134 unique plates stayed inside their bounds. Chromium checked both pose sets, both camera angles, three zooms, pause, stepping, speeds, loop, reduced motion, direct links and layouts from 320 to 1280 CSS px. Exported a silent 14.4 second 1280 × 720 MP4 at 30 fps.
- Next owner is the game owner for timing and silhouette review. Before any gameplay proposal, the lead should test individual sheets at all facings and weapon lengths, including the sweep, against actual events. Keep this private visual study separate from the save candidate and deployment. No roster, rules, saves or release changed.

## A7-grip · 2026-12-17 · owner review

Astra corrected weapon holds following the owner's Aulus review. [7754814](https://github.com/Dsoto1/arena/commit/7754814fe37b1d458660aec68e510a120a3f97a8) on `wip/astra-grip` follows A7-body at `bd1cfb1`. For a feature-only integration, the earlier Aulus picks are `d3e2b88` then `6379f9a`. Omit baton and handoff commits. Fetch the [queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) before taking work.

- Removed the 74° presentation roll that put Vesper's edge behind the fighter. Sol's strap post reaches the padded disc. [Reproduce the study](poser/aulus/README.md) and open **Grip** for matching views of the whole axe and fist. The first prototype can still show the old angle when comparing archived renders.
- rig92 uses one set of physical hand assignments for the pose and mounts. Explicit left items get the appropriate angles. A lone bow or lyre uses its draw pose, while mixed kits occupy separate hands. The Labrys and crossbow have fitted supporting hands in either slot. Tile fitting leaves two-hand mounts alone. The Studio resolver honors known forged shapes before name heuristics. The board keeps per-hand adjustments on matching loadout overrides only. Affected caches refresh. Custom heavy weapons use swing rows. Combat rules, saves and roster sheets are unchanged.
- Minified build, syntax, selector search, dry run and offline deploy-branches test completed. The dry run selected 450 tests. Ran scoped Chromium checks using the built page on loopback HTTP. Final tgripRig, tgripA7, tv100g and tv102e all passed cleanly. Coverage includes 52 stock mounts, 24 presets × both axe hands × eight facings, deliberate wrong rolls, five mixed pairs, 12 art choices and 16 loadout snapshots. Support hand center errors were 0.51 mm on Labrys and 1.04 mm on Arcu in either slot. Earlier tv93k and tv106l passed. tv112f timed out under load and passed its automatic retry. tv101f saw all four walk clock steps but missed rendered frames. A separate Chromium run with accelerated 2D canvas disabled passed on retry. Treat both as intermittent and recheck on integration.
- Extra offline sweep over 728 nonempty stock slot pairs found no duplicate hand assignments or discrepancies with the board resolver. All passed standing wrist limits, elbow direction and arm-to-torso checks. The sweep compared joint positions and hand assignments programmatically. Aulus's eight native 178 × 278 cells passed at scale 1. The edge follows the knuckles in every view. Its standing dot products against projected forearm and forward are +0.999 and +0.703. Four board comparisons with the printed Soldier at 1440 and 390 CSS pixels, 1× and 2.4×, changed only the active piece area. Both offline viewer widths, private direct Grip link and download passed.
- Next review belongs to the owner. Check grip angles in the actual attack and shield-block frames before a roster rebake or rollout. Players can intentionally turn or slide their own weapons. The stock two-hand fit applies to the default stance. Secondary contact throughout edited poses and animation is unverified. Aulus is still a private art study. No hosted CI, full release run, physical phone test, merge or deployment.

## A7-body · 2026-12-17 · owner review

Astra rebuilt the base requested by the owner. Review [6379f9a](https://github.com/Dsoto1/arena/commit/6379f9a9f6c6fbd3ac74eb7e3278ce658259ee55) on `wip/astra-human`, based on A7-model `08deaaf`. The study depends on `d3e2b88`. [Reproduce the study](poser/aulus/README.md) and check the shared queue before working. Keep the baton and notes commits out of a feature pick.

- The new athletic frame is opt-in through rig92. The same skeleton and solver drive the training kit and fitted Aulus. This changes the Studio bundle, with no default selection, saved data changes or roster rebake. The regenerated stock body and gear differ only in source hash and date. The original study also passed its quick render.
- Minified build, syntax, selector search, smart dry run and deploy-branches checks passed. Scoped local smart run passed 7/7 (tv93k, tv100g, tv102e, tv82o, tv106d, tv91r and tv92p). Chromium used the built page on loopback HTTP because of local file restrictions. A separate comparison confirmed all 36 stock primitive lists tested against the parent and finite primitives for all nine grip pairs on the athlete.
- Checked joint indices, weights and vertex positions on 147,607 body vertices in the fitted stance, guard and lunge. Only the fitted stance is dressed for the board. Both wrist mounts, flex limits, ankle heights, standard scale and all eight 184 × 279 cells passed. Four comparisons with printed Soldier at 1440 and 390 CSS pixels, 1× and 2.4×, changed only the fighter area. The offline viewer passed both widths. The smaller viewport is a simulation.
- The inspection scene has 602,481 triangles. One sheet took 9.1 s here. Use precomputed art for play. The face, mantle, armor, boots and shield fit are a single character study. No collision or performance guarantee in motion. Next decision belongs to the owner. Before broad adoption, validate moving equipment in a lunge and shield block and simplify the mesh. No merge or deployment.

## A7-model · 2026-12-17 · owner review

The owner approved a single fighter comparison and asked for a different name. Aulus carries Vesper and Sol. [Reproduce the study](poser/aulus/README.md) on `wip/astra-aulus` at d3e2b88. This is tooling only on 3606f06 (Claude integration 1ac9574 plus A0). Leave this study separate from v1.17a and A2. No merge or release requested. Read the authoritative queue on `origin/wip/astra-oversight` for all other work.

- The test page loads the actual rig and gear. The comparison swaps the active idle frame in a paused match. Both mounts, ankles, wrist angles and all eight 176 × 286 cells passed. Half width 87 of 99.8 px, bottom extent 40.2 of 49.9 px, scale 1. All four pairs at 1440 and 390 px, 1× and 2.4×, had identical anchors and zero changed pixels outside the test area. The review worked at both widths in Chromium.
- Minified build and syntax passed with an unchanged game. Smart dry run, selector search and offline deploy-branches test completed. tv91r and tv106d passed. Chromium denied file URLs for tv93k, tv100g and tv92p. All three passed over local HTTP. No full release run, physical-device performance claim or hosted CI on this tools branch.
- This hero costs 191,887 triangles in the test scene. A 2× sheet took 4.85 s here. Precompute and cache artwork. Do not ship the high-detail generator on every player's device without profiling. Only one stance is fitted, with visible stiffness at the joints. No production custom-weapon resolution fix. Owner review comes before testing the lunge and block, lowering cost, extending the art to other fighters or changing the game.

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
