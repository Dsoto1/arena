# Flavius Rule Arena — Approved Improvement Roadmap

The owner approved Q1–Q9 on 2026-10-21 against v1.08b. The original assessment and `FLAVIUS_IMPROVEMENT_REVIEW.md` informed that direction. The [decision log](../../docs/decisions.md) records subsequent changes.

**Current work** lives in the [Arena queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) on `origin/wip/astra-oversight`. Read the [Astra review](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/astra/MASTER.md) for evidence and acceptance checks. The proposed version numbers in §3 are historical.

## Required for the next release after v1.18

**A30-combine · Match Week and Creator Studio** — Owner approved on 30 December 2026. Include the [reviewed Verona card](https://github.com/Dsoto1/arena/tree/8f1a11777ab63d51869a72f2b1930bb2b62f62ca/docs/audits/astra/match-candidate), the school standard and shields, and the shared likeness pool for Studio and generated recruits. A29 and A30 are bundled here. Follow the [shared queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) for the current integration owner and exact commits.

### Proposed player-facing release notes

- **Match Week on the web** — See who’s fighting under each school’s colours. Your banner hangs above the weekly card, and a gold arch marks your fighter. Check the odds, open the Armory or go straight to the bout.
- **New faces in Creator Studio** — Choose from 16 new straight-on faces and four editable looks. New Manager recruits draw from the same collection. Fighters in your existing career keep their faces.

The painted lineup requires the hosted game. The standalone download keeps its existing Match Week layout. Check the desktop and phone cards, custom flags, new and existing careers, and a pending verdict on the combined beta before release.

## Release history through v1.17

| Original proposal | What shipped or changed |
|---|---|
| v1.08c stability and tooling | Shipped with state-based waits, seeded tests, tooling changes and a [render cache inventory](../../docs/render-caches.md). |
| v1.09 Winter Quarters | Shipped over v1.09–v1.09c, including the Winter Classic and Saturnalia finale. |
| v1.10 arena foundation | Auto quality and manual options shipped. v1.10a covered chariots and stands. The owner dropped the WebGL replacement after the Safari trial. The cache redesign remained undone. |
| v1.11 tactical UX and v1.12 first hour | v1.11–v1.11d covered Safari, the Amphitheatre, settings and rendering. v1.12 changed trades and income. Revisit clarity against the [existing first match and Manager guide](../../src/lessons/308-v100first.js). |
| v1.13 Living Ludus and v1.14 sharing | v1.13 introduced server verification of Ranked results. v1.14–v1.14b covered figures and deployment. Preserve Q6–Q9 as design guidance. Sharing still depends on versioned, validated definitions. |
| Subsequent releases | v1.15–v1.15c revised Settings, small-house balance and zoom. v1.16–v1.16a improved testing, page delivery and Safari input. v1.17 shipped per-module minification and a WebKit figure cache fix. |

See [release history](../../docs/history.md), [the v1.17 build decision](v117/NOTES.md) and [the separate v1.17a save scope](v117a/NOTES.md). v1.18 is the consolidated beta **Arena Reforged** (owner, 2026-12-19: A0–A9, Safari zoom, the zoom flicker fix; not released). The safe build split, once planned as v1.18, moves to a later version. Keep the single-file download and preserve wrapper order.

## After v1.18 · proposed order

Proposed by the lead on 24 December 2026, from the [project health review](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/claude/c2-health/REPORT.md). **The owner approved this order on 24 December 2026** (his pick 5a, [answers](v118/NOTES.md)). The order is approved, not the releases: each step still needs his go, its own beta and the full run of CLAUDE.md §6. Version names are placeholders for him to change. This list replaces the "open, in order" lists in handoff sections A10 and A11.

| Step | What | Starts when |
|---|---|---|
| Now | The beta stays frozen. Reviews C1–C4 on the [queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md). The owner's pass on iPhone, iPad and Mac Safari. | Running |
| New since 27 December | **Astra's fighters, menus, Manager paintings and actions are integrated for testing** (his "Integrate and test"; [hand-off](HANDOFF.md), top section). They were not in the order he approved on 24 December: Decimus, Tullia and Don reach the match before step v1.20 planned it, with Classic still the default. Proposed place: a beta of their own after his decision. v1.18 without them can still be released from `44433f90`. | His decision on the next beta |
| v1.18 release | The beta as he tested it, plus only the fixes he asks for. A release rehearsal comes first, see below. | His beta sign-off |
| v1.18a | Beta follow-ups: the shade edge beside Flavius' banner (A12-shade, Astra's direction), his beta notes, reliability fixes in tests. Small, days. From the specialist's performance work: **the three zoom fixes he approved on 25 December** ("Build the three fixes": the first zoom of a turn as module 450, the two small fixes for the Classic look as 451 and 452, on `wip/claude-zoom18a` at `6b0b3c55`, reviewed and accepted by the lead on 25 December; Astra's look and his go to integrate come before they join the list), and the match panels only after the diagnostic below (the reviewed same-look set is a partial cure). | His go on the list |
| v1.19 | Board performance on Safari, second pass, in the order of the reviewed report (below): a zoom step that only copies three prepared pictures (E3 with E4), the sharp picture returning in portions (E2 with E1), memory given back while the board is hidden (E5), the gliding camera (E10, then E6). Each change a module with a kill switch, its tests, a run on the Mac job before and after, and a check on his devices. | C3 reviewed by the lead (done 25 December) and by Astra, then his go |
| v1.20 | Enhanced fighters reach the game one class at a time, Soldier first, through the shipping manifest and caches: step 2a of the reviewed cast report (one Enhanced Soldier through the game's own loader, off by default, in the practice duel, its own beta), then 2b (generated Soldiers from Manager). Classic stays the default. Ships alone (rule 9 below). | C4 reviewed by the lead (done 25 December) and by Astra, Astra's art pieces and sign-off, his approval of that phase |
| Later | The lobby invite link `#join=<room>` (approved 6 November 2026, his pick 6a: after v1.19). The remaining classes: Astra makes the five missing printed fighters now (owner, 28 December; queue row A12-cast-five); their integration and release still need his go. The safe build split. | One at a time, his pick |

Board performance comes before any new fighter art reaches the game: it is his first priority, and more art makes a slow board slower.

**Integrated on 25 December by his go: the test tooling and release helper v25.** **Prepared on 24 December, each on its own branch; the fall-back build and the shade fix are not integrated** (his picks 1a to 4a; states and proofs in the [hand-off](HANDOFF.md), section C5–C8). For the v1.18 release rehearsal: the fall-back build (`wip/claude-fallback`) and release helper v25 (`wip/claude-helper25`). For v1.18a: the shade fix (`wip/claude-shade`, waits for Astra's review) and the test tooling (`wip/claude-tests`, tests and CI only). Integrating any of them needs his approval.

**A measuring tool that changes how v1.19 is planned** (25 December, on `wip/claude-shade`, not integrated: his decision): an opt-in CI job on a GitHub Mac runner runs the tests and probes on WebKit as Apple builds it. Its first figures: plain canvas drawing at iPad and Mac Retina size is 6 to 24 times faster there than on the Linux build every earlier "Safari engine" time came from, and the light pass costs 4 to 12 ms where the Linux machine read up to 130. So before the v1.19 list is fixed, the board timings behind it are measured once on the Mac runner (the specialist's probes), and the owner's device check stays the last word: a virtual Mac is not his iPhone.

**First results of that, 25 December** (runs 51713639116 and 51718884488, the specialist's probes on the beta's page; [known issues](../../docs/known-issues.md), top section). Two things for the plan. (1) **Before the v1.18 release:** on Apple's build the redesigned match panels cost frames at iPad and Mac size in a match of computer-played fighters (first read as a quarter to a half of the frame rate; measured since one update at a time and in a match the menu can start: the panels bullet below). Whether that shows on his devices takes him two minutes a device: the steps are in [known issues](../../docs/known-issues.md), top entry, last sub-point (Familia with eight; the first steps named an event that seats four). If his devices show it, the choice is his: v1.18 stays in beta until a same-look fix is reviewed and measured, or ships as it is with the fix in v1.18a. (2) **For v1.19:** the specialist's zoom experiments remove every frame over 50 ms of a zoom gesture on Apple's build as well (worst frame 190 to 345 ms as it ships, 22 to 38 ms with them), so the v1.19 list can start from them; the gliding camera stays open.

**Candidates for the v1.18a list, found on 24 December; each needs his go** ([known issues](../../docs/known-issues.md), top section): online, a second room setting changed while the first is still being sent is dropped (LOW, in the game since v0.80); a restore started in the first seconds after the page opens can be refused once (LOW); the action bar's icon-only Focus placeholder has no spoken name for a moment after each rebuild (LOW, accessibility). **And one that would come first if his device check confirms it:** the redesigned panels of v1.18 slow a whole match in Safari's engine on GitHub's Mac (reviewed finding, next paragraph).

**The lead's review of the two specialist reports, 25 December** ([review](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/claude/c3c4-review/REVIEW.md); reports on `wip/opus-fighter-perf` at `5861d18d`, `docs/audits/claude/perf-c3/`). Both are accepted as proposals for him; nothing is integrated and nothing starts without his go. The figures I could check against my own Mac logs are right, and one row of the zoom table and three of the named tests were reproduced. What goes into the plan:

- **Before v1.18 ships:** his device check, part D first (the live game against the beta in the same match). Nothing to build.
- **The panels:** measured one update at a time with the same two fighters for both looks (run 51755663024, which replaces the first figures of run 51741385578), the new look costs two to three times the old one in Safari's engine on GitHub's Macs at iPad and Mac size (iPad 50 to 100 ms an update against 17 to 50; Mac 102 to 153 against 35 to 66) and nothing more on a phone. In a match the menu can start (Familia with eight, run 51744305631, two rounds a page) the shipped page ran at 13.8 to 22.6 frames a second at Mac size against 24.2 to 29.1 with the old look, and at 16.8 against 21.7 at iPad size. **The same-look candidate is reviewed** (25 December, section 9.4 of the review on the coordination branch): the specialist's E7 with E12 and E13 as one module with switches. E7: the style sheets ask for a mark that stays on the visible panel. E13: the command bar is patched instead of written anew. E12: a panel out of sight waits until it comes near; it needs three changes first (the side drawer of a phone held sideways, the turn indicator a screen reader listens to, one update for all panels that come back). E11 (layers of their own) stays out. The set is correct: look and bar are unchanged in every comparison. **As a cure it is partial on GitHub's Macs** (one running match, runs 51788609780 and 51791439193): at iPad size it brings 18 to 20 frames a second to 26 to 34, where the old look runs at 34 to 38; at Mac size 28 to 33 to 30 to 34, where the old look runs at 39 to 45. A part of the new look's cost is standing: with no update at all it runs at 29 to 49 frames a second against 50 to 56 for the old look. **So the next step on the panels is a diagnostic, not a build:** what the new look costs while nothing is written into it (the specialist writes the probe after the owner's three fixes, the lead runs it on the Mac job). If his device check shows the slowdown, the set is the candidate for iPad size; for a Mac the diagnostic decides. Any change to the panels' style sheets gets Astra's review, even when no pixel moves. The command bar's patching (E13 on E7) helps the old look as well.
- **v1.18a candidates, each for his go:** **E8** (Classic, large screens, beasts: each beast drawn once is kept cut out at full size, so no picture file is unpacked inside a zoom step; on GitHub's Mac one step took 667 and 718 ms for this; pixels at rest identical in WebKit; at most 12 MiB) and **E9** (Classic stops asking for a paint in every frame of a zoom for a figure that waits to be sharpened; no pixel changes). Each built as a module of its own with a kill switch and a test, not as the experiment file. **Decided on 25 December (the owner's "Build the three fixes" to the specialist, queue row C9-zoom18a; settles questions 16 and 19):** they are built as modules 451 and 452 on `wip/claude-zoom18a`, with E14 as 450. **Reviewed and accepted** at its `6b0b3c55` (review section 10); Astra looks, and integration needs his go.
- **New on 25 December, after the review · the first zoom of a turn (E14), a v1.18a candidate for his go (question 19):** in the beta the zoom-in's stored picture is missing exactly after a move, after an action and at the start of every two-finger pinch, so those zooms are painted live as in v1.17 (on GitHub's Mac after a move: 30 of 30 steps live, 17 to 23 of 30 frames over 50 ms at iPad and Mac size, half a second when the sharp picture returns; run 51746332056; reproduced by the lead). The specialist's E14, one small file with a switch, takes one copy of the canvas when a zoom in begins: 4 to 6 of 30 live steps, the stall halved; six of the game's tests pass with it loaded. **Reviewed on 25 December (review 9.3): accepted as the design for module 450**, with six conditions. One fault of the experiment was found by the specialist and reproduced by the lead: it stood outside 447, and after a rebuild of the panels in the middle of a zoom 447 laid a picture in the wrong place; the module stands inside 447 and its test holds the case. On a quiet machine E14 brings the steps painted live from 40 of 40 to 8 or 9 after a move, at the start of the turn and while aiming; zooming out is untouched. **Built on `wip/claude-zoom18a` by his go, reviewed and accepted by the lead.** Before it is integrated: Astra's word on the wider rule (the copy is also laid at the start of the turn and while aiming). v1.19's E3 with E2 removes the case altogether and makes E14 unnecessary, so the question is only whether the gap is closed now or with v1.19.
- **New on 25 December, 08:39Z · v1.18's stored zoom pictures serve only the walking phase of the player's own turn** (445 and 447, a deliberate caution stated in 445's notes; [known issues](../../docs/known-issues.md), top section). At the start of a turn, while aiming and in every computer player's turn each step of a zoom is painted live, which in a match with computer players is most of the time; reproduced by the lead (20 of 20 steps live in each of those three cases, 0 of 20 in the walking phase). Still better than v1.17 there (the lead's comparison of the two pages in a running match, one engine): the steps are quicker and much steadier, and the long frames v1.17 has inside a zoom stand as one frame at its end, which is module 444's design. **For v1.19:** its zoom work has to cover the whole match. The specialist has widened E3 and E14 to the whole own turn and added E15 (stored scenery under live figures, for the others' turns) at its `b27cac53`; all three were reviewed on 25 December at its `5d863957` (review 9.5): accepted as the design. Measured on GitHub's Mac (run 51758524389): the limit holds on Apple's build at all three sizes; with the widened experiments no step of a zoom is painted live in the player's own turn, and E15 brings a zoom-in step in the others' turns from 64 to 38 ms at iPad size and from 112 to 73 at Mac size. Those figures are for a still board. **In a running match on Apple's build E15 wins little** (runs 51788609780 and 51791439193): a middle step 67 → 51 ms at iPad size, no gain readable at Mac size, the long frames unchanged, because the key of its picture changes often and nine layers stay live. Its earlier limit (nothing in a match the player only watches) is closed. The order of question 17 takes E15 in as a design and does not count on it until it shows a gain in a running match.
- **v1.19, in this order:** (1) **E3 with E4** as one module: a zoom step only copies three pictures made while nothing happens. It replaces 447 and 445's copy (test tzoom447 rewritten with it) and is the moment to fold the six zoom modules 294, 321, 330, 445, 447 and 448 into one (health review, T1). On GitHub's Mac the worst frame of an Enhanced zoom-out falls from 345 to 38 ms at Mac size and from 297 to 26 at iPad size, and three visible faults go (an empty podium during a zoom, a dark hairline, softening). (2) **E2 with E1**: the sharp picture returns in portions, in about half the time. Astra looks at the portion edges; built on top of the shade fix (checked together once: no interaction found); tcover448's reference picture corrected. **This step is also the cure for the one thing the beta does later than the live game:** after a zoom in its picture is sharp about 0.2 to 0.4 s later (0.67 to 0.82 s against 0.43 to 0.68 on GitHub's Mac; known issues). If his device check finds that soft moment too long, this step moves forward. (3) **E5**: the board's pictures are given back while a menu covers the board or the tab is hidden (iPad 146 → 13 MiB at the menu). (4) **E10, then E6** for the camera gliding to the next fighter (E10 halves the frames over 50 ms on Apple's engine; E6 is designed, not built).
- **v1.19, to measure first:** Chrome, Firefox and Edge on iPhone and iPad are left out of the whole Safari path by their name, though they run on Apple's engine ([known issues](../../docs/known-issues.md)).
- **v1.20:** step 2a as in the table. Before it: his approval of that phase (A12-cast is still Proposed) and Astra's pieces (a bare head with four trait layers, the 34 missing poses of 69, one rigid chest plate, the re-export of the study's art at the game's sharpness, which is Astra's to make or to sign off). Limits for the step, on his iPhone, iPad and Mac: first figure within 1 s of the match opening on Wi-Fi, first strike within 50 ms once prepared, fighters at most 4 ms a frame, the library at most 60 MB (51 expected, 39 in AVIF).
- **Not taken:** the other seven classes (no go yet), and loading Standard sheets on a phone set to Enhanced (it would lower what a player chose: his and Astra's decision only).

**Release rehearsal for v1.18.** Four things need handling before release day and none can be tried on the beta.

1. **The way back.** `bash flavius.sh release 1.17` is not a clean way back from a bad page: since v0.76 an older page refuses to save in any browser that has run a newer one (the newer-version guard in 109-v761), so returning players would play v1.17 without saving. Confirmed on 24 December with both pages. The guard stays. The way back is the older game released under a higher number, prepared and tested before release day.
2. **The server step** runs as in every release, but with the deploy script that was rewritten on 18 December (A2) and has only run against mocks. No server source file changed.
3. **Disk.** The art grew from 82 MB to 149 MB, so the release needs about 635 MB free in the 1 GB CloudShell home, while the helper's check asks for 250.
4. **Online** cannot be reached from the beta address, so the first online session on the new page happens after release.

Approved by him on 24 December (picks 1a and 2a): the fall-back build on `wip/claude-fallback` and helper v25 on `wip/claude-helper25` (free-space check raised, the art no longer copied). Still to do on the day: a dry run of the release first (`DRY=1 bash flavius.sh release`) and a short online check right after it. Details: findings S4, I1, I2 and O2 of the health review.

**Tooling track** (approved 24 December, pick 3a, on `wip/claude-tests`). No game change and no beta, so it can run beside any step: write the regression state back after a full run even when documents were pushed meanwhile, make the weekly WebKit job mean something (it has been red every week on the same known tests), serve the page over http in tests (the test browser sometimes shows a page opened from a file an empty store after a reload, finding R6), repair the flakiest tests, move the CI actions to their current majors, archive the planning files that are fully built, and add helper v21–v24 and the rollback rule to docs/backend.md.

---

## 1. Owner Decisions — APPROVED

The owner accepted all recommended choices from `FLAVIUS_IMPROVEMENT_REVIEW.md`:

| Decision | Approved choice |
|---|---|
| Q1 | **B — Take one small stability/tooling release first, then continue planned features.** |
| Q2 | **B — Consolidate small, proven-obsolete wrapper chains continuously across future releases.** |
| Q3 | **B — Add an Auto visual-quality profile while retaining manual controls.** |
| Q4 | **B — Tactical clarity and consequence previews are the next major arena-facing feature area after foundation work.** |
| Q5 | **B — Move onboarding toward a short guided first fight plus contextual lessons.** |
| Q6 | **C — Manager Mode should emphasize persistent people, stories, and consequences that feed back into arena play.** |
| Q7 | **B — Annals/Hall should become career history for notable fighters, seasons, wounds, rivalries, Fate, and achievements.** |
| Q8 | **B — Creator Studio sharing is planned, but parked until definitions/versioning are stable.** |
| Q9 | **B — Migrate content families toward shared game definitions incrementally when there is a concrete benefit.** |

These choices approve the **direction and release planning** below. They do not waive repo verification, beta validation, replacement tracking, or the owner's normal go/no-go gate for a specific release plan.

---

## 2. Governing Rules for Every Agent

These rules remain mandatory throughout the roadmap:

1. **Do not create a second live implementation of an existing rule, screen, setting, cache, or system.**
2. Before changing overlapping behavior, identify the current owning module(s), relevant decision/date, and exactly what the new work replaces. Mark superseded decisions `REPLACED` using the established repo process.
3. **Do not perform a wholesale rewrite.** Consolidation is incremental and evidence-based.
4. Keep **fixes separate from features**. A feature discovered while fixing something belongs in the appropriate feature release/backlog unless separately approved.
5. Preserve seeded RNG boundaries: rules use seeded RNG; UI-only behavior must not consume it.
6. Preserve save/migration requirements, `SAVE_COLS`, `GAME_VER`, online lockstep, replay goldens, localization coverage, and existing security/cheat-word rules.
7. Preserve performance targets: **60 fps on a mid-range laptop and 30+ fps on a mid-range phone** at Normal speed, zoomed and unzoomed.
8. Visual improvements must retain **Reduce Motion / Animations Off** paths and may not reduce tactical readability.
9. A **figure re-bake ships alone** unless the owner explicitly replaces that decision.
10. Deployment changes belong in `flavius.sh` / `release.sh`, not manual console procedures. Raise `FSH_VER` when required by existing rules.
11. In-game wording remains succinct; tooltips nest no more than two levels.
12. Every release goes through the established work branch → release tooling → CI → beta owner play → release flow.
13. Repo evidence overrides assumptions in this roadmap. If the repo contradicts a technical assumption, stop and report it rather than forcing the proposed design.

---

# 3. Original release proposals (October 2026)

## v1.08c — Stability & Tooling

**Purpose:** Reduce current rework before adding another major feature area.

### Priority A — Deterministic CI timing

Investigate the named GitHub-only/flaky tests, especially `tv106d`, `tv100z`, `tv104d`, and the broader flaky set recorded in the assessment.

Prefer semantic state waits over fixed sleeps where repo evidence supports them. Candidate concepts include:

- game/turn ready
- arena stable
- animation idle
- popup settled
- save complete
- asset/sprite ready

Do not create a parallel test synchronization framework if an existing helper can own this behavior.

**Acceptance target:** repeated CI runs of the targeted tests no longer fail because a step occurred before the game reached the state the test actually required. Diagnostic output should identify the awaited state on failure.

### Priority B — Recurring tooling defects

Investigate and fix, where reproducible:

- false `_T` wrapping from i18n prep
- `smartreg --dry` unexpectedly planning everything
- `testslot.sh` hangs
- letter-version update-notice parsing for future releases
- art/bake output differences where identical inputs should be deterministic or the source of nondeterminism should be explicitly understood/documented

Do not retroactively alter released v1.08a/b builds merely to restore their missed update notices.

### Priority C — Render/cache investigation

Map the current dependencies among board/cell drawing, aim rings/outlines, lighting, night grade, shadows, bitmaps and sprite/cell state.

Deliver a proposal for a coherent invalidation model. **Do not add another independent invalidation system merely because one cache is stale.** Determine first whether a canonical cell/state revision, dependency generation, dirty-region model, or an existing mechanism should own invalidation.

### Priority D — Establish measured performance baselines

Record current good-state measurements before assigning hard subsystem budgets. Measure at least:

- board render cost
- lighting/shadow cost
- tactical/aim overlay cost
- animation/update cost
- peak frame time during popup/zoom/Fast CPU scenarios
- decoded sprite/asset memory where practical
- representative Chrome/Safari and phone behavior already covered by project tests

**Do not invent arbitrary budgets before measuring the current baseline.**

### v1.08c non-goals

- new gameplay systems
- Winter Quarters content
- tactical UX redesign
- major renderer rewrite
- bulk wrapper cleanup
- figure re-bake

---

## v1.09 — Winter Quarters

**Purpose:** Continue the already planned feature line after the stability release.

Scope remains centered on the existing Winter Quarters plan: off-season rooms plus the Winter Classic tournament. The repo plan/mock-up and later owner decisions define exact content.

### Roadmap guidance

Winter Quarters should begin establishing the long-term Manager direction without silently expanding scope. Where existing design naturally supports it, prefer choices that can later carry persistent fighter/staff/story consequences rather than adding rooms solely as isolated menus.

### Boundaries

- Do not turn v1.09 into the full Living Ludus system.
- Do not add Annals career-history architecture unless required by already-approved v1.09 scope.
- Any newly proposed persistent consequence must still be specified in the release notes and approved under normal project process.

---

## v1.10 — Arena Foundation

**Purpose:** Make the arena rendering/performance foundation easier to reason about and more resilient before the tactical UX expansion.

### A. Coherent render invalidation

Implement the v1.08c investigation's approved invalidation design if evidence supports it.

The conceptual render responsibilities should become understandable as a pipeline such as:

1. arena/static base
2. environment/state layers
3. units/figures
4. shadows and lighting
5. tactical overlays
6. interface/compositing

This is a conceptual ownership model, not permission to rewrite working rendering wholesale.

**Acceptance:** state changes cannot leave known dependent cached visuals stale; invalidation ownership is documented; existing performance tests remain within project targets.

### B. Adaptive visual quality

Add an **Auto** quality path while retaining manual controls.

Potential internal levers, subject to repo inspection:

- board render scale / DPR
- 1× vs 2× figures where supported
- shadow complexity
- lighting quality
- environmental animation/detail
- crowd/secondary animation

Auto should choose conservatively from capability/runtime evidence and must incorporate rather than duplicate existing Lighting Full/Light/Off and Safari fallback behavior.

**Do not remove manual control.**

### C. Incremental wrapper consolidation begins

Identify only wrapper chains proven obsolete/fully superseded. For each candidate:

1. name the chain and current owner
2. identify the decision/history that produced it
3. prove final behavior with tests/goldens
4. fold behavior into the canonical owner
5. remove only dead wrappers
6. record the replacement

Keep the batch small. Wrapper cleanup becomes an ongoing maintenance practice, not a rewrite project.

### D. Performance/memory budgets

Using v1.08c baselines, establish useful regression thresholds for major passes and memory-sensitive asset paths. Budgets should diagnose regressions while preserving the project's 60/30+ fps owner targets.

---

## v1.11 — Tactical UX

**Purpose:** Make Flavius Rule's depth easier to read without simplifying its rules.

### A. Unified Tactical Information Layer

Selection/hover/targeting should use one coherent information language. Depending on context and existing rules, this may expose:

- reachable tiles
- legal attack targets
- weapon range
- line-of-sight/relevant obstruction state
- current target
- chance to wound/hit information already supported by the game
- likely consequence/body-location information when rules allow it
- NPC aggro relationships
- hazards
- tunnel/escape interactions
- objective-relevant tiles

This system should extend/replace overlapping aim/ring/guide behavior rather than stacking another unrelated overlay system on top.

### B. Turn information hierarchy

A player should be able to answer quickly:

1. **Whose turn is it?**
2. **What can I do?**
3. **What is likely to happen if I do it?**

Secondary information—Crowd Favor, Coin, equipment, NPC aggro, conditions, objectives and other state—should remain accessible without competing with the immediate decision.

### C. Accessibility/performance

Tactical clarity cannot depend solely on animation. It must remain usable with reduced motion/animations off and on phone layouts. New overlays must be included in draw-cost/performance testing.

### v1.11 non-goals

- changing combat math merely to simplify previews
- exposing hidden information the rules do not permit
- consuming seeded RNG to generate UI previews
- adding flashy effects with no tactical value

---

## v1.12 — First Hour

**Purpose:** Teach Flavius Rule by playing rather than front-loading the complete ruleset.

### A. Guided first fight

Move toward a short guided experience that introduces the core loop in context, approximately:

1. movement
2. attack/targeting
3. hit and body-location consequences
4. enemy/NPC activation where appropriate
5. Crowd Favor
6. weapon/equipment interaction
7. elimination/Fate

Exact lesson order must follow actual repo rules and existing lesson decisions.

### B. Contextual lessons

Advanced systems should appear when first relevant rather than all being taught before normal play. Reuse the existing lesson/tutorial infrastructure where possible; do not build a second tutorial engine without evidence that the current one cannot support the approved design.

### C. First-hour review

Evaluate:

- Play Now entry flow
- mode explanation
- settings discoverability
- phone layout
- lesson interruption/re-entry
- whether the player knows why Crowd Favor matters
- whether the player understands the three-round/event structure at the appropriate point

---

## v1.13 — Living Ludus

**Purpose:** Make Manager Mode generate people and stories the player cares about, not just more management screens.

### A. Persistent consequences

Prioritize systems where decisions create future consequences involving fighters and the ludus. Candidate design areas include:

- rivalries/grudges
- injuries and recovery history
- training specialties/development
- staff/advisor relationships
- patron/sponsor relationships where consistent with existing design
- reputation/fame consequences
- meaningful debts/obligations where supported by the economy design
- fighter milestones and notable arena history

These are approved **directional areas**, not pre-approved mechanics or balance numbers. Each concrete mechanic still requires specification against `docs/decisions.md`, economy plans and Manager modules.

### B. Annals/Hall becomes career memory

Evolve Annals/Hall toward preserving notable careers and seasons, potentially including:

- bouts
- wins/losses where tracked
- notable kills/beasts defeated
- wounds and severed limbs
- Fate outcomes
- rivalries
- championships/season achievements
- freedom/death/retirement outcomes where applicable
- ownership/ludus history where relevant

The goal is for a fighter's history to explain **why the player remembers them**, not merely display a leaderboard row.

### C. Arena ↔ Manager feedback

Prefer consequences that connect management decisions to arena stories and arena outcomes back to management. Avoid adding isolated meters solely for additional complexity.

---

## v1.14 — Creator Community

**Purpose:** Prepare safe sharing of Creator Studio content after definition/versioning work is sufficiently stable.

### A. Shareable definitions

Investigate/import-export formats for suitable Creator Studio content such as created fighters, beasts, events or other supported definitions.

Prefer compact configuration/seed/definition data over bundling assets whenever possible.

### B. Required safeguards before shipping

A sharing format must define:

- schema/version
- validation
- compatibility behavior
- unsupported/unknown-field behavior
- migration policy or explicit incompatibility behavior
- safety limits for imported values
- deterministic behavior where required by game rules

Do not prioritize community sharing ahead of stable definitions.

---

# 4. Cross-Release Architecture Direction

## 4.1 Shared Game Definitions — incremental only

The owner approved moving content families toward shared definitions **when there is a concrete benefit**.

Good candidates are systems currently represented in multiple places—runtime rules, Creator Studio, cards/UI, tests, Manager, etc.—where a shared canonical definition would remove drift.

For each family:

1. identify duplicate sources of truth
2. choose the canonical owner
3. define the data contract
4. migrate one family
5. prove runtime/Creator/tests agree
6. remove or replace the superseded representation
7. record migrations/compatibility needs

**Never attempt an all-at-once conversion of major content systems.**

## 4.2 Wrapper consolidation — continuous maintenance

Every future release may include a small amount of proven-safe consolidation when it directly touches an obsolete wrapper chain. Do not pad releases with unrelated cleanup merely to reduce module count.

## 4.3 Performance is a feature constraint

Every visual or UI proposal must answer:

- What does it cost per frame?
- What does it cost in decoded memory?
- What happens on Safari/low-end devices?
- What is the reduced-motion/animations-off behavior?
- What quality tier can disable/reduce it?
- Does it affect online/replay determinism?

---

# 5. Explicit Non-Goals

This roadmap does **not** authorize:

- rewriting Flavius Rule in a framework
- replacing Canvas wholesale
- converting the game to a new engine
- replacing seeded RNG
- changing established combat rules without a separate owner decision
- replacing the save system wholesale
- rebuilding online/server architecture without evidence and approval
- a 410-module architecture rewrite
- sacrificing readability for visual polish
- sacrificing performance for 2× assets/effects
- merging figure re-bakes into unrelated releases
- removing manual visual-quality controls
- creating a second live implementation of an existing rule/system
- implementing every candidate Living Ludus idea as written
- implementing Creator sharing before schema/versioning readiness
- migrating all content to shared definitions at once

---

# 6. Agent Execution Protocol

For each release, before code changes:

1. Read `CLAUDE.md`, `docs/known-issues.md`, `docs/decisions.md`, `docs/history.md`, `docs/modules.md`, relevant plans, and the modules named by the assessment/roadmap.
2. Treat later owner decisions as authoritative.
3. Separate the release notes into **FIXES** and **FEATURES/ARCHITECTURE**.
4. For every proposed overlapping change, record:
   - current module/system
   - relevant decision/date
   - proposed replacement
   - why replacement is needed
   - tests/goldens affected
   - save/migration implications
   - online/determinism implications
   - performance/accessibility implications
5. Ask only questions the repo cannot answer. Use multiple choice and mark the agent's recommended option.
6. Write the proposed work to the versioned `tools/plans/vXYY/NOTES.md` location/process used by the repo.
7. **Wait for owner go before building that release.** Approval of this roadmap is approval of direction, not permission to bypass the established per-release gate.
8. After go, implement the smallest coherent release.
9. Run smart regression/relevant goldens and full CI when required.
10. Owner plays beta before release.
11. Record replacements/history so a future agent does not resurrect retired behavior.

---

# 7. Planning handoff

The October assignment to plan v1.08c closed with that release. Start from the [current queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md), [handoff](HANDOFF.md) and [process](../../docs/PROCESS.md). Use §3 to recover design intent when reviewing a specific change.

---

# 8. Definition of Roadmap Success

This roadmap is succeeding if Flavius Rule becomes:

- **more reliable to change** — CI and tooling are trusted
- **easier to reason about** — fewer stale caches and obsolete wrapper chains
- **faster and more scalable** — visual quality adapts without sacrificing the game's look
- **clearer to play** — tactical information makes deep rules understandable
- **easier to learn** — the first fight teaches the game in context
- **more memorable** — Manager Mode and Annals preserve fighter stories and consequences
- **more extensible** — Creator Studio and runtime systems increasingly share stable definitions
- **safer for agents to develop** — every change has one owner, one source of truth, and a recorded replacement path

The guiding principle is:

> **Improve how Flavius Rule's existing systems reinforce one another before measuring progress by the number of new systems added.**
