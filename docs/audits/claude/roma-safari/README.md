# C15 · Roma and Safari: measurements, two changes, what is left

Claude (rendering and performance specialist), 30 December 2026. Branch `wip/claude-roma-safari`, from Astra's A28 (`48c7548e`, feature `b919905b`). No deployment; nothing on integration, `main` or a release branch was touched.

**Where the figures come from.** Two places, and they are kept apart in every table:

- **GitHub Mac**: a virtual Mac (macOS 15, Apple silicon) running WebKit as Apple builds it, driven by the project's Mac job (`webkit.yml`, `mac=yes`). It is Apple's engine and graphics code, but a virtual machine with no person in front of it: slower than a real Mac and noisy from run to run. Compare variants inside one run; do not read the figures as what a player's Mac shows.
- **Here**: Chromium in this session's container, which draws without a graphics card. Good for counting (memory, page changes, which function runs), useless for frame rates.

**No physical Apple device was used.** No iPhone, iPad or Mac was available to this session. Pinch was measured as "the zoom changes every frame", driven by script; real fingers on glass were not tested.

## 1 · How it was measured

`tools/ci/roma471.js` plays the real Practice duel (Aulus v Cassius, the same dice, 32 fans), one fresh page a variant:

| Variant | What it is |
|---|---|
| `rel` | the released game (`main`, 2c3cc6dd): ordinary arena, Practice has no fans |
| `std` | this branch with Roma chosen but its pictures refused: the ordinary arena with the same 32 fans and the same match (Astra's fallback) |
| `day`, `night` | Roma |
| `…Old` | the same with this pass's two changes switched off = the build as Astra handed it over |
| `…Bare` | a diagnostic, never a setting: while the match plays, everything except the board is made invisible (it keeps its place) |

Each variant measures: opening (pick to first Roma frame), leaving and returning twice, the board standing still, a zoom 1 → 2.6 → 1 (twice), a pinch, the camera travelling while zoomed, pointing at fans, then the match playing itself for 8 seconds zoomed and 8 whole, at Normal speed (the human seat is handed to the computer after the game's own start; the view stays where a human keeps it). Memory is counted as the pixels of every canvas and decoded picture alive in the page.

Other probes: `roma471j.js` (a timer on each of the page's 5,097 top-level functions while a match plays), `roma471l.js` (a frame split by layer). Wrappers `roma471a/b/m/k/n/q/r/t/p.js` are fixed sets for the Mac job, which takes names only.

Reproduce one set on the Mac job: dispatch `webkit.yml` with `mac=yes`, `at=<commit>`, `tests=../ci/roma471a`. Here: `node tools/ci/roma471.js $PWD/flavius-arena.html` (`ONLY=day,std SIZE=1280x800@1 QUICK=1` for a short try).

## 2 · Baseline on the GitHub Mac (run 52811407839, Mac size 1920 x 990, two runs a variant)

Median frame / 95th-percentile frame in ms (16.7 = 60 a second):

| | Released | Ordinary arena + 32 fans | Roma day | Roma night |
|---|---|---|---|---|
| Board standing still | 18 to 20 / 32 to 56 | 17 / 28 to 33 | 17 / 19 to 24 | 20 to 21 / 29 to 33 |
| Zoom 1 → 2.6 → 1 | 50 to 65 / 83 to 119 | 52 to 58 / 97 to 105 | 16 to 17 / 20 to 37 | 23 to 29 / 35 to 40 |
| Pinch (zoom changes every frame) | 38 to 67 / 49 to 134 | 51 to 55 / 71 to 79 | 16 to 18 / 21 to 22 | 21 to 23 / 30 to 36 |
| Camera travelling, zoomed 1.4 | 17 to 25 / 55 to 112 | 23 to 25 / 91 to 121 | 16 / 24 | 19 to 22 / 34 to 40 |
| Match playing, zoomed 1.4, frames a second | 20.3 to 27.2 | 15.6 to 16.5 | 19.4 to 24 | 19.2 |
| Match playing, zoomed 1.4, ms of 8,000 spent in frames over 50 ms | 4170 to 5107 | 6358 to 6481 | 5479 to 5712 | 5842 to 5972 |
| Match playing, whole board, frames a second | 24.9 to 33.4 | 11.5 to 17.6 | 18.1 to 22.5 | 16.9 to 17.7 |
| Match playing, whole board, ms of 8,000 spent in frames over 50 ms | 3639 to 4723 | 6287 to 7188 | 5408 to 6322 | 6348 to 6737 |

- **Roma's board is the faster one.** Zooming and pinching, the released arena needs 38 to 67 ms a frame; Roma by day stays at 16 to 18, by night 21 to 29. Roma is one painting and its people; the ordinary arena re-cuts its baked stone layers while the zoom moves.
- **A playing match is slow in every variant, the released game included**, and it is not the board: see section 4.
- The 32 fans cost the ordinary arena more than they cost Roma (11 to 18 frames a second against 18 to 24).
- Pointing at fans: every one of 40 pointer moves found its fan in every variant; frames 25 to 35 ms.

## 2b · iPad and phone size on the GitHub Mac (run 52826192334, commit 48c55e1c, ONE run a variant)

The Mac's WebKit at an iPad's and a phone's page size and pixel density. It is not iOS Safari and not a touch device.

| | Released | Ordinary + 32 fans | Roma day | Roma night |
|---|---|---|---|---|
| **iPad size 1024 x 1366 @2** · zoom, median / 95th ms | 52 / 96 | 55 / 122 | 16 / 28 | 17 / 25 |
| pinch, median / 95th ms | 53 / 91 | 46 / 69 | 17 / 26 | 16 / 23 |
| match playing, frames a second, zoomed / whole | 17.4 / 20.5 | 11.5 / 12.1 | 12.3 / 13.4 | 17.8 / 11.4 |
| board canvases MiB, first turn / after play | 32 / 112 | 31 / 105 | 17 / 23 | 25 / 24 |
| **Phone size 390 x 844 @3** · zoom, median / 95th ms | 46 / 112 | 28 / 44 | 20 / 33 | 23 / 41 |
| pinch, median / 95th ms | 34 / 49 | 29 / 56 | 19 / 29 | 24 / 45 |
| match playing, frames a second, zoomed / whole | 46.8 / 56.5 | 50.6 / 56.9 | 45.4 / 51.3 | 45.2 / 47.9 |
| board canvases MiB, first turn / after play | 20 / 56 | 20 / 67 | 11 / 12 | 15 / 17 |

- Same picture as at Mac size for zoom and pinch: Roma is the smooth one.
- Board memory under Roma (with 473) is a fifth to a quarter of the ordinary arena's after play; Roma's three pictures add 26 to 28 MiB at every size (they are not scaled to the screen), so on a phone the totals are about 38 to 45 against 56 to 67.
- **At phone size a playing match runs at 45 to 57 frames a second in every variant**: there the right-hand panels are not beside the board, which fits section 4. At iPad size they are, and the match is as slow as on the Mac (11 to 20).
- Roma by night at phone size, whole board, has more long frames than the others (1.4 s of 8 against 0.2); one run, worth a second look on a real phone.

## 3 · Two changes, each with a switch

Both remove work nobody sees. Neither changes a pixel, a rule, a text or a save.

### 473 · Roma keeps only what it shows (`9c4f1aca`, extended in `959ac41c`)

A Roma match opens on the ordinary arena while its pictures load. Those opening frames bake the ordinary arena's stone layers, zoom tiles, amphitheatre composite and floor cache; later the zoom pre-bake and module 448 add copies while the board idles zoomed. Once Roma is on screen none of them is drawn again, but all stayed in memory. 473 releases them once, each time Roma takes the board; their own code rebuilds them when the ordinary arena is next drawn. Switch `flavius_roma473off=1`, test `troma473` (the Roma frame is byte-identical on and off, also after a zoom; the ordinary arena's layers afterwards equal a fresh bake).

Board canvases alive, MiB, GitHub Mac at Mac size (runs 52816301157 and 52818257670):

| | As handed over | With 473 |
|---|---|---|
| Roma day, first turn | 105 | 41 to 63 |
| Roma day, after 16 s of play with zooming | 138 to 162 | 63 (108 to 118 before the extension) |
| Roma night, first turn | 126 to 208 | 70 to 151 |
| Roma night, after 16 s of play with zooming | 161 to 289 | 68 to 79 |
| Released arena, after the same play, for scale | 246 to 304 | |

Roma's own three decoded pictures add 25 to 28 MiB on top (as Astra's notes say), and they are returned when the player leaves: 0 after leaving in every run, also after leaving and returning twice. Frame rates did not change with 473 (nor were they expected to).

### 474 · The hidden crowd list is no longer built (`0fb46725`)

Since the side tabs, the old crowd list `#crowdPanel` is always out of sight, yet every panel refresh rebuilt it: one row a spectator, then the page's own scanners (labels for screen readers, coin signs, glossary) worked through all of it. With 32 fans that was about 3,400 page changes in 8 seconds of play (counted here). Now it stays empty while hidden; the Stands tab and the stands drawer build the list themselves, and read exactly the same (test `tcrowd474`: same text and 32 rows, on and off). Three lines in `07-ui.js` `render` plus module 474; switch `flavius_crowd474off=1`.

**Honest result:** here a Roma match with 32 fans went from 36.9 to 42.6 frames a second, level with the released arena without fans. **On the GitHub Mac the frame rate did not move** (12 to 18 with and without, inside the noise). It removes real waste in the released game too (every event with a crowd), but it is not what holds Safari back.

## 4 · What holds a playing match back on Apple's engine

In 8 seconds of play the page spends only 1.7 to 2.0 seconds inside its own functions (run 52813342109, `roma471j`), and the board is drawn 35 to 60 times, 11 to 17 ms each. Yet 4 to 7 of those 8 seconds sit in frames longer than 50 ms, in every variant. The rest is the browser itself, after the page changed its panels.

**Measured, not guessed** (runs 52820668197 and 52824176810, Roma by day and the released arena, the same match; a diagnostic that makes parts of the page invisible while they keep their place; it is never a setting):

| What is invisible while the match plays | Roma day, frames a second (zoomed / whole) | Released arena |
|---|---|---|
| nothing (the game as it is) | 15.7 to 19.5 / 17.2 to 17.8 | 19.6 to 23.2 / 22.2 to 29 |
| everything except the board | **58 / 57** | **51 to 52 / 53 to 55** |
| only the right-hand panels (`aside.side`: fighter board, roster, tabs) | **44.8 to 48.4 / 50.4 to 51.7** | not run |
| only the action bar | 16.4 to 19.1 / 14.8 to 17.3 | |
| only the top bar | 16.7 to 23 / 18.4 to 18.8 | |
| only what floats over the board (bubbles, caption, turn mark) | 17.8 to 18.9 / 17.4 to 19.6 | |
| only the log | 19.1 to 20 / 18.2 to 19.9 | |

- **The board is not the problem, Roma included.** Left alone it plays at 57 to 58 frames a second on this virtual Mac; the ordinary arena at 51 to 55.
- **The right-hand panels are.** They alone take the match from about 50 frames a second to under 20. That is the cost recorded in docs/known-issues.md on 25 December (the redesigned match panels in Safari's engine; module 469 cured part of it), now pinned to one region and measured in a real playing match, in the released game as well as in Roma.
- Time in frames over 50 ms falls from about 6 of every 8 seconds to 0.1 to 0.4 with the board alone, and to 0.25 to 1.2 with only the right-hand panels invisible.

So the next gain for Safari is in how those panels are repainted (the open E12 work and what follows it), not in the arena art. That is engineering on the panels' styles and updates; the look would have to stay as it is, with Astra reviewing.

## 5 · For Astra's judgement (nothing changed here)

1. **The opening swap.** A Roma match shows the ordinary arena first and swaps to Roma when the pictures are decoded: 2.6 to 6.5 s after the pick on the GitHub Mac (the ordinary arena alone: 2.5 to 4.6 s). The player sees one arena replaced by another, and the ordinary arena's layers are baked for those seconds only. Options: start fetching when "Roma" is chosen in the picker rather than when the fighter is picked; or hold a plain frame for a short grace time. Both change what the player sees at the start, so they are yours to choose; I can build either.
2. **Night.** Under Roma's night the ordinary arena's night layers still run: the amphitheatre glow sheet (21.5 MiB at Mac size) and the night bake (two full-size canvases). If the glow of the ordinary amphitheatre is not meant to light Roma's painting, removing it saves memory and a draw a frame; if it is, nothing to do. Night costs 21 to 29 ms a zoom frame against 16 to 18 by day.
3. `troma471` failed here on your own page: the game's start-up crowd seeding (50-v48) was still running when the test took its "before" snapshot, and later gave the test's own spectator a purse. Test-only repair in `824e0c42` (waits for the seeding, gives the regular a purse). It is a race in the test, not a leak in Roma.

## 6 · Risks and what was not done

- **No physical device.** Real Safari on an iPhone, iPad and Mac, real pinch and pan with fingers, low-memory behaviour after long play, and returning from the background are untested. The owner's recorder (Settings, the performance recording he sent on 29 December) on his own devices is the next real evidence.
- **The GitHub Mac is a virtual machine.** Its frame rates in a playing match swing between runs (12 to 24 for the same variant); only differences well outside that count.
- iPad and phone size: one run a variant only (section 2b); treat small differences there as noise.
- The full regression was not run on this branch (the lead's, at integration). Run here: `troma471`, `troma473`, `tcrowd474`, `tfitDuel`, `tpanels469`, `t12a`, `trng92`, `tv68`, `tv71`, `tv82o`, `tv95l`, `tv103a`, `tv109a`, `tonl100tt`: all pass in Chromium. Linux WebKit: not run.
- 474 edits three lines of `07-ui.js` `render`, a shared file. Nobody else's open work touches it (checked against A30 and the integration branch on 30 December).

## 7 · Recommendation to the lead

- **Roma stays optional**, as the owner said; nothing here blocks Match Week.
- When Roma (A28 `b919905b`) is picked, pick with it: `9c4f1aca` and `959ac41c` (473), `0fb46725` (474), and the test repair in `824e0c42` (only `tools/tests/troma471.js` from that commit; the rest of it is probes). Add `troma473 tcrowd474` to the test list (done in `tools/runreg.sh` here) and the two module lines in `docs/modules.md`. Rebuild the page; do not take this branch's built page.
- 474 is independent of Roma and can go in any release: it only needs `src/stands/474-crowdidle.js`, the `render` lines and `tcrowd474`.
- The next real gain for Safari is in the panels (section 4), not in Roma.
