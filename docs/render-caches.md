# Render caches — map + v1.10 proposal

What the board keeps between frames, what each cache is keyed by, who throws it away, and the one-owner proposal for v1.10 A.
Source: tools/plans/v108c/NOTES.md item 7 (his 5a, 2026-10-21), checked against the code at v1.08c (file:line below = `src/board/…`
unless named). **Proposal only — nothing in §3 is built.** Read this before adding a cache or a hand-written invalidation.

## 1. The caches

| # | cache (module) | holds | key / identity | thrown away by | history |
|---|---|---|---|---|---|
| 1 | `AR91.L` under / deco / top / light / sky (192; key via 208) | stone layers; LIGHT (+ 409 grain / planks / depth by day) | `ar91Key` (208:15): canvas w×h, dpr, TW, 208 ref-frame id, type, ROT89, N, material, tiers, ludus, night, **`AR91.ver`**, texture, lite84 | key; `AR91.ver++` on a stone image load (192:99), 277 `A100X.set` (277:176), 304 `ins100ArenaBump`, 409 `v108Sig` (409:60) | 208 (OX/OY in the key → repaint every camera frame → ref frame), 294 (ref per 0.18 screen), 330 (2nd slot `ZB101.alt`), 403 (board column width → every size-keyed layer rebuilt) |
| 2 | `WEAR91_C` (194) | sand wear, blood trickles, stains, settled rubble (one board-sized canvas) | 194:220: S id, TW, ROT89, **dpr**, lite, gore, `w.ver`, rotation, blood count + last seeds, still rubble, drains, stone, theme | key; `w.ver++` per wear step | — |
| 3 | `TILES96` (235) | the 169 sand tiles | `tiles96Key` (235:46): transform, iso projection, theme, S id, zones, scars, sand, ROT89, lite84 | key | 260 (camera in the key → rebuild per zoomed frame), 330 (ease frames overwrote the unzoomed cache) |
| 4 | `Z99` chunks / `Z100` scaled-last / `ZB101.alt` (260 / 294 / 330) | zoomed whole-board tiles in pieces (ImageBitmaps, `z99Bits`); scaled stand-ins while the zoom eases; the idle pre-bake second slot | `Z99.key` + chunk x,y (260:101); zoom, size, theme, zones, state; `Z100.hold` settle timer | key; settle draw (`z100Settle`, 294:39) | see 3 |
| 5 | `NIGHT91.cache` (189) | night grade (+ 409's pools baked in) | `night91Bake` (189:80): Wd, Hd, **dpr**, TW, OX, OY, STANDS, N | key; **409 clears `NIGHT91.key` / `.cache` by hand** (409:60, :133) | 409 F1: re-baked every zoom frame → last sharp grade scaled, re-bake after 160 ms |
| 6 | `L106.layer` (399) | static shadow layer: pillar / jug / chest casts + contacts | `l106Key` (399:129): mode, night, TW·ds 3 % step, orientation, pillars (+ jugs, moving), chest, rubble | key; **409 nulls it by hand** (409:60) | 401 P2 split into aligned pieces |
| 7 | l106 cell / sprite caches (399 `l106Mk` / `l106Cell`, `L106.cc`) | per-cell shadow sprites (`_l106` canvases) | name·q·sun az·el / id·fx·fy·q | key (LRU) | — |
| 8 | `V108.tl` / `V108.tb` (409) | torch shadow layer, built over several frames | 399's key + `'|v108'` **and** `tl.src===Ly0` identity (409:252) | 399 rebuild; `v108Sig` | v1.08 beta disc shadows (casts paired by identity; Safari still open) |
| 9 | `AN100CC` (311 `an100CellCanvas`) | pre-scaled figure cells, LRU 400 | image id (`AN100CCID` WeakMap) + set·name·i + source rect + 3 % step of scale × ds (311:391) | LRU; a new image (2× swap, 410) = a new id | — |
| 10 | sh103 (346) | **in-place** unsharp mask of those cells (and 312 / 334 beast cells) | flag `c._sh103` on the canvas (346:54–57), no revision | never (one-way mutation of the cached canvas) | **403 F4**: aim outline built from the unsharpened alpha (key lacked `_sh103`) |
| 11 | `BS101.cache` (321) | bases-off / thin-base processed cells | WeakMap per **source canvas object** → Map (≤ 80) of mode·rect·fam·anchor·ppm (321:177) | the Map's 80 cap; GC of the source | Safari: 28 ms per getImageData (v1.08c 0b → 412 below). Stale if 346 sharpens the source **after** 321 processed it (key has no `_sh103` / revision) |
| 12 | `RB108` jobs + `recent` (412, v1.08c, WebKit only) | cells in flight to the worker; the last ≤ 48 base-less cells drawn (interim stand-ins) | in flight: source object + 321's key; recent: family + base point + px/mm, ≤ 90 draws old | worker reply → written into #11; 4 s stale timer | new in v1.08c |
| 13 | `an100Bm` rows (311 + 401 P1) | ImageBitmap per action row (off-thread decode) | per sheet object `o.bm[name]` | 311 `an100Trim`; 410 `an100X2Fail` closes them | v1.07: main-thread decodes 100–150 ms (fixed by 401) |
| 14 | `BST100.cc` (312 `bst100CellCanvas`) | pre-scaled beast cells, LRU 480 | `im.src` length + tail · face · row · 3 % step of scale × ds (346 passes ds) (312:102) | LRU; **410 `x108Back` clears it whole** (410:73) | — |
| 15 | `G6.cache` / `B103.cache` (334 / 346) | base-less beast cells (1× sheet coords) | `im.src` tail · face · row (334:110) | never (Map, `G6.max`) | 410: beasts drawn with bases off stay 1× (the pixel rules are tuned on 1×) |
| 16 | W3 (406, WebKit only) | ImageBitmap copy of an in-memory cell | canvas identity + **`__v107` content revision** bumped by every mutating 2D call / resize (406:78–84) | any mutation; 600 unused board draws → closed | the ONLY content-revision counter in the pipeline |
| 17 | `AIM106.oc` / `.figs` / `.tmap` (396 + 403) | outline sprites LRU 8; per-frame recorded target figures | ops (img id, rects, transform) + `img._sh103` (403:36); figs reset per `drawLayers93` (396:244) | LRU; every frame | 403 F4; tv106d CI misses (NOTES item 1) |
| 18 | `CV107.lie` / `.sane` / `.face` (404) | lying-corpse canvases LRU 64; die-frame sanity per (kind, facing) | `'b:'+k` / `'g:'+cls` · source x · 3 % step of s × ds · side · flat (404:43) — **no image identity, no 1× / 2× mark** | LRU | bear corpse 2–3 tiles on Safari (0a, open) |
| 19 | `X108` (410) | 1× ↔ 2× sheet per class / beast | per sheet `o.k`; `BEAST100_META[k]` swapped to the 2× meta (`BST108X1` keeps the 1×) | load / fail → `x108Back` (meta back, 2× images dropped, `BST100.cc.clear()`) | readers must use `bst100Scale(M)·M.px` |
| 20 | `LAYERS93` (219) | watcher: hit / miss / key / ms per layer + sub-layer | reads `AR91.L[s].key` / `WEAR91_C.key` | — | the decided owner (§3) |

Checked against NOTES item 7: rows 1–11, 13, 16–20 as written there, with these corrections — #2's key also holds the device ratio,
gore, stone and theme; #11 is not "GC only" (an 80-entry Map per source) and can go stale after a later sharpen; #14, #15 and #12 were
not in the table. Device ratio: every per-object cache (#9, #14, #18, #11 through px/mm) carries the board's ds in its key, and every
board-sized one (#1, #2, #5, #3 via the transform) carries dpr or the canvas size — the v1.08c check of a 1.5 → 1 drop (406 W1)
found no cache drawn at its old size (tools/bench/dprdrop.js, tools/plans/v108c/BASELINE.md).

## 2. Who must follow whom

- **BOARD STATE** (pieces, pillars, rubble, blood, zones) → #2, #3 (S id), #6 static → #8 torch layer; per frame → #17 figs.
- **VIEW** (canvas size, dpr, TW, OX/OY, ROT89, zoom ease) → #1 via 208's ref, #3 / #4, #5 (raw OX/OY), #6 (3 % step) → #8, #9 / #14
  (3 % step) → #10 sharpen → #16 W3 → #17 outline; #11 (px/mm); #18 (scale step).
- **LIGHT** (Lighting pref / mode, night, V108 items, lite84) → #1 LIGHT, #5, #6, #8 — today kept in step BY HAND (409:60 bumps
  `AR91.ver` and clears `NIGHT91` + `L106.layer` + `V108.tl/tb`).
- **ASSETS** (image load, 2× swap, sharpen, bases-off clean-up) → `AR91.ver` (stone textures only), #9 (new image id), #10 (mutates, no
  revision), #16 (`__v107`), #17 (`_sh103` special case), #18 (no identity at all), #11 (source object, no revision), #14 (src string;
  cleared whole on a 2× fall-back), #15 (src string).

## 3. v1.10 A proposal — one owner (his 5a): LAYERS93 generations + a universal per-canvas revision

No new system: 219 LAYERS93 is already the decided owner (v0.93 "LAYER MANAGER … each with its own cache key + Off path", his yes
2026-10-07; built as a watcher only). Two additions:

1. **Four generation counters** `LAYERS93.gen = {board, view, light, asset}`, each bumped in ONE place:
   - `board`: BUS `turn.begin` / `hit` / `elim` / `state` + pillar / rubble / spear moves (218's emitters; no new hooks);
   - `view`: one setter called from 07's canvas sizing + 208 / 294 camera (size, dpr, TW, OX/OY, ROT89, zoom);
   - `light`: the Lighting setting, night, V108 items, lite84 (today 409's `v108Sig`);
   - `asset`: image load (192 `ar91Img`, 311 `an100Sheet`, 312 `bst100Img`), 2× swap / fall-back (410), bases setting (321).
2. **`__v107` everywhere**: 406's per-canvas content revision (bumped by every mutating 2D call and resize) installed on every cached
   canvas, not only on WebKit's in-memory cells. A cache built FROM another canvas keys on that canvas's revision, never on a flag.

Each cache's key = the generations it depends on (§2) + its own parameters. It would **replace**:

| ad-hoc key / bump today | where | becomes |
|---|---|---|
| `AR91.ver` (+ its four bumpers) | 192:99, 277:176, 304 `ins100ArenaBump`, 409:60 | `gen.asset` (stone images) + `gen.light` |
| `NIGHT91.key=''; NIGHT91.cache=null` | 409:60, 409:133 | #5 keyed on `gen.light` (no hand clear) |
| `L106.layer=null`; `V108.tl=V108.tb=null` | 409:60 | #6 / #8 keyed on `gen.light` + `gen.board` |
| `tl.src===Ly0` identity pairing | 409:252 | #8 keyed on #6's revision |
| `o.img._sh103` in the outline key | 403:36 | the source cell's `__v107` |
| `c._sh103` one-way flag as a cache key | 346:54–57 (read by 403) | stays as the "done" flag; consumers key on `__v107` |
| W3's private bump (WebKit only) | 406:78–84 | the universal `__v107` (W3 keeps only its bitmap) |
| 404's identity-less corpse key `'b:'+k·sx·q·side` | 404:43 | + the sheet's `gen.asset` and `M.x2` (1× / 2×) |
| `BS101.cache` source-object key without revision | 321:177 | + the source's `__v107` (fixes the sharpen-after-clean-up staleness) |
| `BST100.cc.clear()` on a 2× fall-back | 410:73 | `gen.asset` in #14's key (no global clear) |
| `CV107.sane` / `G6.cache` / `B103.cache` keyed by `im.src` | 404, 334:110, 346 | + `gen.asset` |

**Before building (v1.10 A):** measure the universal `__v107` cost — it wraps the mutating 2D calls of every cached canvas (W3 does
this today on WebKit only; ≈ 10 wrapped methods). Use tools/bench/board.js `--flush` and live.js on the v1.08c baseline configs
(tools/plans/v108c/BASELINE.md); the budget is set by v1.10 D. Migrate one dependency group at a time (LIGHT first: it removes every
hand clear in 409), each with its kill switch and the replay / pixel tests (tv91r, tv92p, tv106l, tv108l).

Rejected alternatives (Q5): b) a dirty-region model (per-tile rects — a rewrite of every painter); c) keep per-module keys and only
document them (this file) — the stale / over-invalidation history in §1 is what it costs.

## A8 · Camera motion and settle (444)

Wheel and pinch update the camera immediately. A pending paint belongs to one match. Any intervening draw consumes the request, and later events in that burst use the latest camera. A change in projection restarts 294's hold interval. A torch, combat or cursor redraw at the same scale leaves the deadline alone. On release 321 progressively repaints layers at the final scale. New motion cancels an unfinished settle.

- 444 borrows the existing unzoomed tile canvas only while moving, when zoom chunks are unavailable. It validates 235's key in the original geometry, restores the live projection in a finally block and checks dimensions. The original renderers handle unsupported modes and cache misses. The borrowed projection never gets stored under a zoomed key.
- 294 can scale stone, chunks and wear across the full legal gesture range while moving. 419 covers newly exposed strips. 399 checks the light, device scale, scene and geometry before scaling static shadows. The fighters, moving pieces and effects still use the live view. 419 retains the source scale of the glow cells and refreshes the composite after motion.
- Set `flavius_zoom444off=1` before loading to compare the previous path. `tools/tests/tzoom444.js` exercises native practice, an eight-move pinch, button handoff, motion samples and the settled home view. Run with `ZOOM_REPORT=1` for two passes per path in one Chromium tab. Compare the time inside draw separately from the interval between frames. Timings are diagnostic and depend on load.

## A9 · WebKit zoom (445)

- 294 and 401 call 445 only during active WebKit zoom. Avoid recording 111's padded pan images at a changing scale. Crop the visible source rectangles with a two-pixel filter border and mask only visible shadow chunks near highlighted cells. Ordinary pans and settled renders use the existing paths.
- For a quiet human move in a local game, a wheel or pinch can reuse a completed board while the new view is fully covered. One temporary canvas is limited to 3 million pixels (about 12 MB at four bytes per pixel). Sampling always starts from the original image. Exposing an edge draws the live layers. A turn, fighter, camera, effects or input change can invalidate reuse. HUD render, new event, resize, pointer down, key down, blur and settle discard it. No readback or second clock. Aiming, online play, CPU turns and combat stay live.
- Compare with `flavius_webkit445off=1` before loading. Run `PW_BROWSER=webkit WEBKIT_REPORT=1 node tools/tests/tzoom444.js flavius-arena.html` on a WebKit test host. Check frame intervals as well as JS draw times, especially when zooming out into previously invisible stands. This is a diagnostic, not a fixed FPS gate. Physical Safari devices still need a pass.

## A10 · WebKit zoom-out (447)

- 445 only reuses a picture that still COVERS the view (zooming in). 447 adds the other direction for the same quiet local movement turn: `near` = one copy of the canvas when the gesture begins away from home (rim feathered once, so its close-up lighting fades into the home lighting), `wide` = one ordinary `draw()` at the home scale with `CAM.z` held null and `Z100.force` set (a resting frame: full light, shadows, every wrapper), copied once. A step paints `wide` cropped and magnified (`WK445.put`) and `near` on top, both at their exact projections.
- Keys: 445's signature plus the canvas size; the same quiet conditions plus "not the duel zone"; canvases over 3 MP keep the live path. Dropped on render, event start, resize, pointerdown, keydown, blur, a signature change and when the camera rests; a gesture that continues afterwards takes new pictures.
- Not covered: a camera that looks past the edge of the home picture (a fighter near a corner on a wide desktop view) — those steps stay live. The home picture costs one resting draw at the start of the gesture.
- Compare with `flavius_wide447off=1` before loading; `node tools/ci/zoomprobe447.js flavius-arena.html` prints before/after per screen (`PW_BROWSER=webkit` on a WebKit host; in Chromium it is the Safari code path, not the engine).

## A11 · Whole scenery while the zoom moves (448)

- Cause of the entrance-floor / blue-gap / vertical-cut flicker (owner + Astra's zoom447 review, 2026-12-19): 294's "last crisp layers, scaled" has only 208's 20% margin above 1.5×, so a zoom-out from 2.4 leaves the four stone layers short of the screen from scale 0.68 down; `sky` (destination-over) fills the hole. Independent of 447.
- 448 holds `Cover448.home[name]` = that layer painted at `Z100.u` (unzoomed) with a margin, keyed by the look part of 192/208's key (fields after the five geometry fields) + canvas size + `Z100.u`. `ar91Blit` (outermost wrapper) draws it first, clipped to the canvas minus the scaled layer's box, with the same composite op. Freed on event start.
- Measure: `node tools/tests/tcover448.js flavius-arena.html` prints, per gesture step, the share of the picture that differs strongly from a resting frame of the same camera (desktop: 7.6% without → under 1% with; phone Safari path + 447: under 2%).

## A12 · Beast cells at the sheet's own size (451)

- Safari path only. `Cells451.cells`: one canvas per (sheet, facing, row) that was drawn, 0.1 to 0.9 MiB each, 12 MiB in all. It sits between the picture file and #14 (`BST100.cc`, the scaled copies): 312 asks `bst100Cut` for a cut only when a size is new, and 451 answers from the cell. The first cut of a cell still reads the file.
- Key: 312's own key without the size (length and tail of `im.src`, facing, row), so 410's swap between single and double sheets makes new cells and the old ones age out. Nothing to throw away by hand: a sheet never changes.
- Order: when 12 MiB are full, the cell whose scaled copies were drawn longest ago goes first, read from the order of #14. Its canvas is set to 0 x 0 at once. `Cells451.clear()` does that to all of them (nothing calls it yet; meant for v1.19's memory release).
- **Exception:** a size smaller than the cell with exactly the same factor in width and height. Apple's build cuts a piece out before it scales it, but not then: it scales the whole sheet and shows a part (WebKit, `GraphicsContextCG::drawNativeImage`, `shouldUseSubimage`), and a copy does not give the same pixels. At rest 451 cuts such a size from the file. While the view moves it takes the copy and notes the key in `Cells451.loose`; the first drawing at rest throws those scaled copies out of #14.
- The cell is cut on a multiple of 16 sheet pixels with a margin of 16 to 31, because Skia (WebKit for Linux) scales down in halving steps. The canvases are made inside 401's and 405's wrappers, so they stay in memory (no read-back from the graphics chip).
- Compare with `flavius_cells451off=1` before loading. `node tools/tests/tcells451.js flavius-arena.html` prints the cuts from a file during a zoom: 0, and 81 with the switch.

## A13 · The first zoom of your turn (450)

- Safari path only. One canvas the size of the board, copied from the board when a zoom begins while you may walk: 445 has no picture after a `render()`, after a touch and while the view glides. Before coin or card and while you aim nothing is stored (`First450.all=true` would).
- Key: turn, seat, phase, `S.mode`, rotation, stands, moves, attacks, focus, canvas size, number of lines in `S.logLines`, `RNG.s`, every gladiator's place, state, weapons and hit points by body part, every beast's place, state and hit points. Checked at every step. A `render()` ends the copy whatever the key says, so in the middle of a zoom a change that the key does not know costs one painted step, not a wrong picture. What the canvas holds (`held`) outlives a `render()`, because a `render()` does not paint the board: that is what makes the first step after an attack cheap. The price: a change that the key does not know and that nothing has painted before the zoom begins shows when the zoom rests, not in its first step. Known: the outline of the tile under a mouse pointer (445's key does not hold it either). Every action of a player writes a line into the log.
- Order: 445 < 450 < 447. 447 notes after every pass what the canvas holds (`seen`) and copies it for its zoom out, so 450 has to be inside of it. 447's painting of the whole arena (`Z100.force`, camera at 1) passes through 450 and is neither a step nor a board to copy.
- While `CAM.raf` runs, the resting frame lays the copy again and asks for another turn (`Z101.stale=1`), so the sharp layers are painted once, where the view ends.
- Freed (0 x 0) at `event.over`, at `event.start` and when the page is hidden. Compare with `flavius_first450off=1` before loading.
