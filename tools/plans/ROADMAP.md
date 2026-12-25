# Flavius Rule Arena — Approved Improvement Roadmap

The owner approved Q1–Q9 on 2026-10-21 against v1.08b. The original assessment and `FLAVIUS_IMPROVEMENT_REVIEW.md` informed that direction. The [decision log](../../docs/decisions.md) records subsequent changes.

**Current work** lives in the [Arena queue](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/QUEUE.md) on `origin/wip/astra-oversight`. Read the [Astra review](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/audits/astra/MASTER.md) for evidence and acceptance checks. The proposed version numbers in §3 are historical.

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
| v1.18 release | The beta as he tested it, plus only the fixes he asks for. A release rehearsal comes first, see below. | His beta sign-off |
| v1.18a | Beta follow-ups: the shade edge beside Flavius' banner (A12-shade, Astra's direction), his beta notes, reliability fixes in tests. Small, days. | His go on the list |
| v1.19 | Board performance on Safari, second pass: what C3 finds for zoom-out on Retina-size canvases, the stall at the start of a zoom-out, canvases above 3 MP and decoded memory. Each change behind a kill switch and checked on his devices. | C3 reviewed by the lead and Astra, then his go |
| v1.20 | Enhanced fighters reach the game one class at a time, Soldier first, through the shipping manifest and caches. Classic stays the default. Generated Soldiers from Manager included. Ships alone (rule 9 below). | C4 reviewed, Astra's art sign-off, his approval of that phase |
| Later | The lobby invite link `#join=<room>` (approved 6 November 2026, his pick 6a: after v1.19). The remaining classes in batches, each its own release. The safe build split. | One at a time, his pick |

Board performance comes before any new fighter art reaches the game: it is his first priority, and more art makes a slow board slower.

**Prepared on 24 December, each on its own branch, none integrated** (his picks 1a to 4a; states and proofs in the [hand-off](HANDOFF.md), section C5–C8). For the v1.18 release rehearsal: the fall-back build (`wip/claude-fallback`) and release helper v25 (`wip/claude-helper25`). For v1.18a: the shade fix (`wip/claude-shade`, waits for Astra's review) and the test tooling (`wip/claude-tests`, tests and CI only). Integrating any of them needs his approval.

**A measuring tool that changes how v1.19 is planned** (25 December, on `wip/claude-shade`, not integrated: his decision): an opt-in CI job on a GitHub Mac runner runs the tests and probes on WebKit as Apple builds it. Its first figures: plain canvas drawing at iPad and Mac Retina size is 6 to 24 times faster there than on the Linux build every earlier "Safari engine" time came from, and the light pass costs 4 to 12 ms where the Linux machine read up to 130. So before the v1.19 list is fixed, the board timings behind it are measured once on the Mac runner (the specialist's probes), and the owner's device check stays the last word: a virtual Mac is not his iPhone.

**First results of that, 25 December** (runs 51713639116 and 51718884488, the specialist's probes on the beta's page; [known issues](../../docs/known-issues.md), top section; the specialist's report is still a draft). Two things for the plan. (1) **Before the v1.18 release:** on Apple's build the redesigned match panels cost a quarter (iPad size: 22 frames a second against 30) to a half (Mac size: 14 against 27) of the frame rate in a match of computer-played fighters. Whether that shows on his devices takes him two minutes (part D of the specialist's device check). No fix is ready: the specialist's same-look experiment E7 removes the cause seen in Chromium but gives back little on Apple's build (run 51725300764), and what an update of the new panels costs in Safari's engine is still open. If his devices show it, the choice is his: v1.18 stays in beta until a same-look fix is measured, or ships as it is with the fix in v1.18a. (2) **For v1.19:** the specialist's zoom experiments remove every frame over 50 ms of a zoom gesture on Apple's build as well (worst frame 190 to 345 ms as it ships, 22 to 38 ms with them), so the v1.19 list can start from them; the gliding camera stays open.

**Candidates for the v1.18a list, found on 24 December; each needs his go** ([known issues](../../docs/known-issues.md), top section): online, a second room setting changed while the first is still being sent is dropped (LOW, in the game since v0.80); a restore started in the first seconds after the page opens can be refused once (LOW); the action bar's icon-only Focus placeholder has no spoken name for a moment after each rebuild (LOW, accessibility). **And one that would come first if his device check confirms it:** the specialist's draft finding that the redesigned panels of v1.18 slow a whole match in Safari's engine (its report is not final and not yet reviewed by the lead).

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
