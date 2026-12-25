# Tools for C3-perf (the board) and C4-cast (the Enhanced fighters)

Measuring tools and experiments of `wip/opus-fighter-perf`. **Nothing here is part of the game.** No file is loaded by it, built into it or
shipped. The reports are in [docs/audits/claude/perf-c3](../../../docs/audits/claude/perf-c3/README.md).

## Before the first run

- Chromium and Playwright are installed in the cloud container. Every tool takes the page as its first argument and opens it over loopback HTTP.
- `PW_BROWSER=webkit` uses WebKit. Without a WebKit from Playwright, set `WK_EXE` to its `pw_run.sh` (next section).
- **One browser at a time**, or the times are worthless. `matrix.sh` holds a lock; put other runs behind the same lock:
  `flock <results dir>/browser.lock node …`. The game's own tests do not know that lock.
- `EXP=e1-amph.js,e3-wide.js` loads experiments from `board/experiments/` after the game, in the order given. Each has an off switch in its header. `e15-back.js` goes before `e3-wide.js`.

### WebKit 26.6 without Playwright's download server

The container cannot reach Playwright's CDN. The official image can be read from `mcr.microsoft.com` (`playwright:v1.63.0-noble`). WebKit is in the
layer `sha256:1b189482e65c68c496123723f1afe2a8ba010018cad8549e4dbdb99230111863` (110,524,265 bytes; check the digest). Unpack it into an empty
folder and point `WK_EXE` at `ms-playwright/webkit-2359/pw_run.sh`. It needs these Ubuntu packages:

```sh
apt-get install -y libavif16 libenchant-2-2 libevent-2.1-7t64 libgstreamer-plugins-bad1.0-0 libgstreamer-gl1.0-0 libmanette-0.2-0 libwayland-server0 libgles2 libegl1 libegl-mesa0 libgl1-mesa-dri gstreamer1.0-plugins-base gstreamer1.0-plugins-good
```

On GitHub `webkit.yml` brings its own WebKit (26.0). The files in `board/ci/` are made for it:

```sh
gh workflow run webkit.yml -R Dsoto1/arena --ref wip/opus-fighter-perf -f tests="../plans/soldier-review/board/ci/phone ../plans/soldier-review/board/ci/ipad"
```

**On a Mac of GitHub's:** the lead's branch `wip/claude-shade` has an extra job in `webkit.yml` (input `mac=yes`) with WebKit as Apple builds it. It is not on this branch,
because whether it stays is the owner's decision. Its input `at` takes the probes and the page of another commit. These files are made for it. Each prints several probes under one name and stays below its time limit:
`ci/mac-panels.js` (new panels, the same with E7, old panels), `mac-retina.js`, `mac-ipad.js`, `mac-phone.js` (the zoom, shipped against experiments), `mac-pan.js` (the gliding camera, shipped against E10),
`mac-unpack.js`, `mac-settle.js`, `mac-move.js`, `mac-move-ipad.js`, `mac-move-phone.js` (the first zoom of a turn), `mac-turns.js`, `mac-turns-ipad.js`,
`mac-turns-phone.js` (zooming at four moments of a match), `mac-match-zoom.js`, `mac-match-zoom-ipad.js` (zooming while the others act), `mac-zoom117.js`, `mac-zoom117-ipad.js` (the live game's zoom against the beta's; they fetch `release/v1.17` themselves), `mac-sample.js` (Apple's own profiler on a match, through `mac-sample.cjs`; Macs only), `mac-cost.js`,
`mac-cost-ipad.js`, `mac-cost-old.js` (the panel experiments in turn in a running match), `mac-real.js`, `mac-real2.js`, `mac-real2-ipad.js` (the same in a match the menu can start), `mac-real3.js`, `mac-real3-ipad.js` (the new panels with E7, E12 and E13 against the old ones, in turn), `mac-step.js`, `mac-step-ipad.js`,
`mac-step-phone.js`, `mac-step2.js`, `mac-step3.js`, `mac-step3-ipad.js` (the same update again and again in a stopped match).

## board/

Screens: `phone` 390×844 @3 · `ipad` 820×1180 @2 · `retina` 1440×900 @2 · `big` 2560×1440 @2 · `desktop` 1366×880 @1 · on their side: `phoneL` 844×390 @3, `ipadL` 1180×820 @2.

| Question | Tool |
|---|---|
| How long do the frames take while zooming? | `frames.js`, all 72 combinations: `matrix.sh`, as a table: `table.cjs` |
| What does each layer cost once its pixels are painted? | `raster.cjs`; all four gestures: `ALL=1`, the gliding camera: `PAN=2.4`. In Classic it also counts the paints that 346 asks for (REPORT 4.8) |
| Which views can no stored picture fill? | `coverage.cjs` |
| Which picture files are unpacked in the middle of a gesture, or in a match? | `unpack.cjs` (WebKit; `MATCH=60`) |
| How often is the board painted, and which module asks for it? | `paints.cjs`: trackpad, mouse wheel, zoom button. A count, so it holds on any machine |
| And the first zoom of a turn, right after a move or an attack? At the start of a turn, while aiming, in a computer's turn? | `first-zoom.cjs` (`KINDS=again,action,move` or `drawn,choice,aim,other`, with `DIR=out` also `button`, `ROUNDS`, `DETAIL`): steps painted live, worst frame, coming to rest. A pinch with two real fingers: `pinch.cjs` (Chromium). Is every picture of a gliding zoom in its place, frame by frame against a live one: `move-look.cjs` (the same `KINDS`) |
| And zooming while the others act? | `match-zoom.cjs`: Familia with eight at normal speed, the wheel turns in and out while the match runs. `OWN=3` puts three zooms in your own turn first, `SECS=0` leaves the others' turns out, `WATCH=1`: nobody here plays. `SPECT=auto` or a number fills the stands (every probe that plays a match; empty otherwise) |
| Is the beta's zoom better or worse than the live game's? | the same tool with the other page (`git worktree add <folder> origin/release/v1.17`); one zoom module off: `LS='flavius_wide447off=1'` |
| Is E15's stored scenery ever out of date? | `back-fresh.cjs`: in a running match, every pixel against a fresh one (`KILL=1`: a spectator dies · `OUT=<folder>`: a picture of every difference). How often does its look change, and why: `look-why.cjs` |
| Is the picture at rest after a zoom the same as the next drawing of that view? | `rest-look.cjs`. Run it on the untouched page as well: in Chromium that differs too |
| Does Flavius's box travel with a zoom? | `late-box.cjs`: a zoom that begins before E3 has its picture of the scenery, then one out |
| What does a stored picture show when the board changes in the middle of a zoom? | `stale-look.cjs`: a log line, a wound, a net and a change the pictures' key does not know |
| How long until the picture is sharp again? | `settle.cjs`; on GitHub's machine: `ci/settle.js` |
| How smooth is the camera's way to the next fighter? | `pan.cjs`; which stored picture was used, built or resting in each frame: `glide-rest.cjs`; are those pictures the same as the live drawing: `glide-parity.cjs` |
| Are the stored pictures used as often as before? | `reuse-path.cjs`: the same camera path with and without an experiment |
| And a whole match of eight computer players? | `match.cjs`; the page around the board: `page-cost.cjs`, `page-who.cjs`, `panel-render.cjs`, `panel-same.cjs` (how much of a panel an update really changes), `panel-trace.cjs` (style, layout, paint and raster of an update, Chromium), `panel-parked.cjs` (are the styles worked out while the panels have no id, any browser), `panel-parity.cjs` (every pixel and computed style with and without E7) |
| What do the panels cost, and what do E7 and E11 to E13 give back? | `panel-step.cjs` (one update, always the same, in a stopped match: the one to trust for small differences), `panel-cost.cjs` (a running match, all variants in turn after a warm-up; `EV=familia` is a match the menu can start). Is anything different to look at? `panel-parity.cjs` (every pixel and computed style at rest, `FILE=…`), `bar-parity.cjs` (E13: the patched command bar against one built anew, every element and pixel), `unseen-check.cjs` (E12: is a panel up to date in the frame that first shows it?), `hover-parity.cjs` (E11: tooltips and hover effects at up to 30 places) |
| Which cache holds how much memory? | `memory.cjs`; over many matches: `events.cjs` |
| How much is painted per draw, in any browser? | `work.cjs`; which function: `profile.cjs` |
| Why did the browser close by itself? | `ci/closed.js`: memory once a second, the browser's last words, the kernel's log. With and without 423's worker: `ci/closed-ship.js`, `ci/closed-nowk.js` |
| What is the least this machine needs? | `floor.cjs`; when nothing happens: `idle.cjs` |
| Does an experiment change a pixel? | `parity.cjs` (`DETAIL=classic NPCS=1` for Classic with all beasts, `TWICE=1` compares the shipped page with itself, `PATHX=own` for Chrome's own path; without it Chromium takes the game's Safari path), `layers.cjs`; while moving: `look.cjs`; the hairline: `seam.cjs` |
| Do the game's tests pass with the experiments? | `page.sh` builds such a page; give it to a test in `tools/tests/` |
| How far are this machine's times from the owner's real Mac? | `replay-mac.cjs` replays his seven recordings of October in the same old versions |
| What will the owner's recording look like? | `device.cjs` rehearses it, `read-perf.cjs` reads the files |

## fighter/ (Astra's Soldier study)

They need the study built from `4de2b6f` (its README says how) and take its folder as the first argument.

| Question | Tool |
|---|---|
| Where does the time go before the first moving frame? | `stages.cjs`, step by step: `hitch.cjs` |
| Does memory climb over many actions? | `soak.cjs`, `leak.cjs` |
| What does preparing poses in a worker change? | `experiments/ready.js` (`READY=…`); same pixels: `same-poses.cjs` |

## gear/ (what the whole cast would weigh)

| Question | Tool |
|---|---|
| How large is the library, what does a match download? | `budget.cjs`. Every assumption is a line you can change |
| How many of a body's pictures does a match show? | `used-poses.cjs`: eight computer players to the end |
| How many pictures does a rigid piece need? | `bake-gear.cjs`, then `reuse.py`; what is hidden behind a hand: `hidden.py` |
| What does each layer weigh, in which format? | `parts.py`; how fast it decodes: `decode.cjs` |

Run the Python files with `python3 -I`. Pictures they write are not committed.
