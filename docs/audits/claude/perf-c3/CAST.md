# C4-cast: Astra's Soldier, checked, and what the whole cast would take

Claude, specialist session for performance and rendering, 24 and 25 December 2026. For the owner, Claude (lead) and Astra. Branch `wip/opus-fighter-perf`. Astra's files are unchanged. No art was
made or altered. Every number is marked: **[M]** measured here · **[C]** calculated from measurements · **[A]** assumption.
None of them comes from an iPhone, iPad or Mac (section 2).

## 1. The answer

- **The study is the right foundation.** One body, equipment that changes, the same person throughout, little memory. Its sizes reproduce to
  the byte. Two of its worries do not reproduce here: Chromium did not get slower, and no first walk took 2.5 seconds.
- **It cannot go into the game as it is.** Five things are missing, all engineering. For the Soldier, none of them needs new artwork except the
  34 poses the study leaves out.
- **Go for one more step: a Soldier in the game's own loader, off by default, in a separate beta.** Not before v1.19 has fixed the board.
  **No go yet for the other seven classes**, until that Soldier has passed on the owner's iPhone, iPad and Mac.
- **The library comes to about 50 MB for one quality level** (range 32 to 100; the assessment said 42, range 26 to 60). A gladiator needs
  equipment, and the equipment decides the size: drawn for every pose, as in the study, 61 items would take 42 MB for one body shape alone.
- **Sharing equipment pictures between poses works** for swords, shields, helmets, heads and greaves: about 48 pictures an item instead of 552.
  The 16 the assessment proposed are too few. Straps and other soft pieces cannot be shared.
- **Memory is not the obstacle.** Eight fighters, one of them striking another, need about 11 MiB. Today's limit is 20.

## 2. What this lab can and cannot say

Linux, 4 cores, **no graphics chip**, Chromium 159 and WebKit 26.6 (Astra used Chromium 156 and WebKit 26.5 on another machine).
390 × 844 at double density, files from the same machine, a fresh browser for every run, one browser at a time.

- Sizes, request counts, decoded pixels, pose counts and picture comparisons hold on any device.
- Milliseconds hold only against each other, on this machine. A phone will show other numbers. The order of the causes should be the same.
- WebKit on Linux is Safari's engine without Apple's image decoder, its graphics layer and its memory limits. It finds Safari's logic errors.
  It cannot promise Safari's speed.

## 3. What Astra's prototype does well

1. **The person survives a change of kit.** Body, face and hands stay sculpted while pieces change. The shipped Enhanced fighters cannot do that:
   a changed weapon turns into a flat picture.
2. **Everything is ready before a move starts.** Not one pose was built during a movement in any of my runs **[M]**.
3. **Drawing is cheap.** 0.5 ms for a mixed scene in Chromium, 1 ms in WebKit (95th percentile) **[M]**. The board will not notice it.
4. **Memory is bounded and stays bounded**: 6.95 MiB of sheets, 6.86 MiB of finished poses at the peak **[M]**. Phase 1 needed 19.7 and 8.0.
5. **The packing is exact.** What does not move is stored once, identical poses are found by comparing every layer, and the exporter checks its
   own result pixel by pixel.
6. **The bake checks anatomy and exports the mounting points** of every pose. That is what makes shared equipment possible at all.
7. **It rebuilds.** From a clean checkout I got the same files, byte for byte in size.

## 4. The measurements, checked

Astra's own `latency.cjs`, three runs per version and engine, medians. Phase 1 → Phase 1.5. Astra's other checks pass here too: `verify.cjs` for both
versions and `parity.cjs`, in Chromium 159 and WebKit 26.6.

| | Astra | Here **[M]** | |
|---|---:|---:|---|
| Movement pictures with their index | 8,493,154 B | 8,493,154 B | same |
| Pages, all decoded | 50 | 50, 70.1 MiB, the largest 2.98 MiB | same |
| Peak of the sheets held | 19.79 → 6.95 MiB | 19.72 → 6.95 MiB | same |
| the same with pictures being decoded | 9.21 MiB | 9.21 MiB | same |
| Peak of the finished poses | 8.00 → 6.86 MiB | 7.99 → 6.86 MiB | same |
| Poses built during a movement | 0 | 0 | same |
| Phase 1 against Phase 1.5, 864 pictures: mean and largest difference of 255 | 1.53 · 53 | 1.53 · 53 in both browsers, none visibly large | same |
| Chromium, building a pose, 95th percentile | 21.9 → **24.2** ms | 14.8 → 13.6 ms | **the slowdown does not reproduce** |
| Chromium, drawing, 95th percentile | 6.8 → 1.2 ms | 1.6 → 0.5 ms | confirmed |
| WebKit, building a pose, 95th percentile | 12 → 5 ms | 7 → 2 ms | confirmed |
| WebKit, drawing, 95th percentile | 9 → 1 ms | 6 → 1 ms | confirmed |
| Chromium, first strike | 554 → 434 ms | 242 → 202 ms | confirmed |
| Chromium, first block | 411 → **514** ms | 209 → 186 ms | the slowdown does not reproduce |
| WebKit, first strike | 451 → 435 ms | 185 → 200 ms | no gain here |
| WebKit, first walk after rapid kit changes | 2.73 → 2.47 s | 0.46 s, worst 0.49 | **does not reproduce** |
| First walk, single click | not compared | Chromium 37 → 59 ms, WebKit 33 → 108 ms | **slower in Phase 1.5** |

The last line is new. Phase 1.5 loads the motion index only when the first movement asks for it. That saves 0.2 MB at the start and costs the
first walk. In the game the index would load with the match, and the cost disappears.

## 5. Where the waiting comes from

| What one sees | Cause | Proof **[M]** |
|---|---|---|
| Now and then a pose takes 15 to 30 ms in Chromium | The browser unpacks a sheet the first time something is copied out of it, so the first pose pays for the whole sheet | Reading one pixel when the sheet arrives: 95th percentile 7.4 → 1.3 ms, worst 34 → 2.1 ms, ready just as early |
| First strike 250 ms, first block 260 to 310 ms | Sheets are fetched and unpacked one after another (155 ms, 18 of them network), 25 poses are built (50 ms), and the work pauses for a frame after every 4 ms (36 ms) | Stage timing of six runs |
| The first walk after a dozen kit changes takes 0.46 s in WebKit | Every change repaints several portraits. The script needs 60 ms, but WebKit then paints for 366 ms in one piece | Frame trace |
| Chromium's page grows by 500 MiB in five rounds of play | The study unpacks sheets through `<img>`. Chromium keeps those pictures in a cache of its own that no counter sees. It gives them back only when memory runs short (639 → 179 MiB when told to). Not a leak, but a phone may close the page first | Process memory over five rounds, with and without `<img>` |

**One suspect is cleared.** The health report (C2) named the study's `willReadFrequently` flag as a likely cause of Chromium's slower building of
poses. It is not. With and without the flag, five fresh browsers each **[M]**: first walk 60 and 60 ms, first strike 245 and 246, first block 262
and 263, 95th percentile of all poses 6.5 and 6.9 ms, worst 31 and 34.

### Experiments, before and after

Copies of the study, changed one thing at a time. All 792 pictures compared are identical to the study's, in both engines **[M]**.
First walk / first strike / first block in ms; the longest frame while preparing.

| | Chromium 159 | longest | WebKit 26.6 | longest |
|---|---:|---:|---:|---:|
| Phase 1.5 as delivered | 65 / 246 / 263 | 40 | 129 / 269 / 312 | 50–100 ¹ |
| `createImageBitmap`, one pixel read on arrival | 45 / 146 / 163 | 17–21 | 187 / 419 / 554 | |
| One pixel read, no waiting for a frame | | | **98 / 152 / 177** | 40 |
| The same work in a background worker | **57 / 129 / 112** | 17 | 144 / 285 / 313 | 17 |
| Prepared while the player thinks (1.5 s) | **9–14 / 11–14** | 17 | **9–14 / 11–14** | |

¹ These come from the study's own walking scene in a browser without a graphics chip, not from the poses.

- **Preparing ahead beats every optimisation.** A player thinks for seconds. The fighter whose turn it is needs a walk, a strike and the
  opponent's block: about 0.6 MB, unpacked and built in 0.2 s.
- On a 4G line (60 ms, 9 Mbit/s) the first strike takes 1.3 s and the first block 1.2 s. Asking for all files of a move at once saves 0.3 s each.
- The worker is the better way in Chromium. In WebKit it is slower and holds 170 MiB more than the plain way. **Use the worker for
  Chrome, Edge and Android, the plain way for Safari**, until an Apple device says otherwise.
- With the browser's hidden cache avoided, Chromium's page process levels off at 206 MiB instead of 639.

## 6. The owner's review list, point by point

| Point | Answer |
|---|---|
| **Reusing equipment and animation** | Within an action Astra already reuses everything that does not move. Between poses nothing is reused yet. Rigid pieces can be: section 7 |
| **Download and memory** | Opening the Soldier: 170 kB of pictures. A first walk, strike and block: about 1.1 MB. 8.5 MB for all 32 poses, 70 MiB if ever unpacked at once, 7 MiB held **[M]** |
| **First-use delay** | 250 to 310 ms unprepared, 10 to 14 ms prepared **[M]**. Has to be prepared at match load and in thinking time |
| **Chromium's composition** | Not slower than Phase 1 here. The tail has a cause and a one-line cure (section 5) |
| **Safari, iPhone, iPad** | Correct in WebKit 26.6: 792 of 792 pictures match. Speed and memory on Apple devices **cannot be measured here**. The device check in [DEVICE-CHECK.md](DEVICE-CHECK.md) covers the board; the Soldier needs its own beta |
| **Eight fighters and NPCs** | Calculated: 11 MiB for eight fighters of any kit during a strike, inside the 20 MiB of Enhanced. NPCs keep their own 14 MiB. Drawing stays one picture a fighter. Not yet played: the study has no board and no other classes |
| **Generated Manager gladiators** | Possible without a new saved field. The look must be read without calling `gLook`, which writes. Needs heads in layers (F3) |
| **Staying Enhanced when equipment changes** | Works in the study for its own nine pieces, 2 to 4 ms a change **[M]**. For the other items it needs shared pictures (section 7) |
| **Existing saves** | Untouched. Everything is derived from what a save already holds: class, name, look, kit. No field, no migration |

## 7. The whole cast, sized again

### Which equipment can share pictures between poses **[M]**

Each piece was baked alone in all 32 poses and 8 directions. Then a small set of those pictures was kept, and every other view was made from the
nearest one by turning and shifting it, which the browser does for free. Error against the true render, at the study's sharpness.

| Piece | Pictures kept | Middle error | Worst 5 % | Pixels clearly off, middle / worst 5 % | Size | Verdict |
|---|---:|---:|---:|---:|---:|---|
| Head | 32 | 3.9–6.0 | 4.9–7.7 | 2–3 % / 4–7 % | 32–37 kB | **shares best** |
| Helmet | 48 | 4.4 | 6.4 | 3.0 % / – | 105 kB | shares |
| Shield | 48 | 3.5 | 7.9 | 3.7 % / – | 139 kB | shares |
| Gladius | 48 | 6.0 | 11.5 | 6.6 % / – | 52 kB | shares |
| Pugio | 48 | 6.0 | 11.3 | 7.4 % / – | 41 kB | shares |
| Greave, one shin | 48 | 5.3 | 9.2 | 4.9 % / 17 % | 74 kB | shares; 64 to 96 pictures look safer |
| Belt | 48 | 5.3 | 9.2 | 8.9 % / – | 100 kB | borderline, and the tunic covers a third of it: draw it per pose |
| Shoulder straps | 48 | 15.8 | 40 | 28 % / – | | **cannot share** |

Error: mean difference in brightness, 0 to 255. "Clearly off": more than 32. Astra's own limit for repacked sheets is 3 and 2 %, which 19 to 24 %
of the shared views meet at 48 pictures, so **this is a visible change in still comparison and needs Astra's eye**, not mine. Side by side in
[reuse.jpg](reuse.jpg). With 16 pictures the hard cases are visibly wrong.

**What stands in front.** A shared picture is whole, so fingers and torso have to be drawn over it again. They hide 11 % of a gladius on average and up
to half of it. The patches cost 60 kB for the sword hand and 148 kB for the shield hand (32 poses, all directions). Nothing ever covers a
helmet or a head.

### The library

MB for **one** quality level at today's Enhanced density, WebP. "Low" and "high" are the ends of the assumptions, marked **A**.
Change any of them in [`budget.cjs`](../../../../tools/plans/soldier-review/gear/budget.cjs) and run it again.

| Line | low | expected | high | stands on |
|---|---:|---:|---:|---|
| Four bodies, 69 poses × 8 | 18.5 | 21.0 | 23.6 | measured on 32 poses, scaled to 69; low = every pose packed as tightly as Astra packs one action |
| Class guards (idle + 11 stance frames) | 3.2 | 6.2 | 8.2 | A: 4 to 8 classes own a guard |
| Heads | 0.4 | 0.4 | 3.0 | measured: 48 shared views; high = drawn per pose. Eight printed heads and 16 generated shapes from trait layers (A: 80 kB a set) |
| Weapons and shields (26 + 3) | 1.3 | 3.1 | 6.1 | measured: 48 shared views (high 96) + the fingers and body parts that stand in front |
| Helmets (9) | 0.6 | 0.6 | 1.2 | measured: 48 shared views (high 96); nothing ever stands in front |
| Arm and leg pieces (14, both sides) | 1.3 | 1.7 | 3.4 | measured on one greave: 48 views (high 96); A: sleeves need two shells |
| Chest pieces and belts (9) | 6.8 | 9.4 | 37.8 | soft pieces measured: per pose. A: six rigid plates share 96 views, 2 to 4 body shapes; high = everything per pose for four shapes |
| Extra attack families | 0.0 | 8.0 | 15.4 | A: none / two / three families of 15 frames on four bodies |
| Sockets, order, manifests | 0.3 | 0.5 | 0.8 | A12 figure, kept |
| **Total MB, one level, WebP** | **32.3** | **50.9** | **99.5** | |
| the same in AVIF 75 | 24.9 | 39.2 | 76.6 | measured ratio |
| at the study's own sharpness (a tile of 202 px) | 50.4 | 79.4 | 155.2 | measured ratio 9525 / 6103 kB |

What moves the total: **chest pieces** (how many body shapes each must be drawn for), **guards** (a stance of its own for each class) and
**extra attack families**. Weapons, shields, helmets, heads and greaves together are 6 MB: no longer a concern.

- **The eight printed classes with their own kits** use 25 of the 61 items: about 33 MB. That is a natural first full cast.
- **Soldiers only, but any equipment fits**: about 13 MB. That is what v1.20 would add.
- **AVIF** instead of WebP saves 18 to 27 % at a smaller error. It unpacks as fast in Chromium and 1.5 times slower in WebKit on Linux.
  Worth it for the final library, with WebP kept for older browsers. This corrects the assessment, which advised against it.

### Which sharpness

How wide one tile is on the screen, in real pixels, against what each level is drawn for **[M]**:

| | whole arena | 1.6× | 2.4×, the closest | |
|---|---:|---:|---:|---|
| Phone | 42 | 68 | 101 | Standard is enough at any zoom |
| iPad | 78 | 126 | 187 | Enhanced up to 1.8×, stretched 1.3 times at the closest |
| Mac 1440 | 84 | 135 | 202 | Enhanced up to 1.7×, stretched 1.4 times at the closest |
| Mac 2560 | 102 | 164 | 245 | Enhanced up to 1.4×, stretched 1.7 times at the closest |
| **Drawn for** | Standard 94 | Enhanced 141 | Ultra 188 | the study: 202 |

- **On a phone more than Standard cannot be seen.** Enhanced costs a phone more than twice the pixels for nothing. A phone set to Enhanced could therefore load the
  Standard sheets. But that is less than the player chose, so it is a question for the owner and Astra, never something the engineering decides by itself.
- The study is as sharp as a Mac can show at the closest zoom. It costs 1.56 times the download and twice the memory of Enhanced.
- The three levels can stay as they are. One more level would not pay.

### Memory **[C]**

| Enhanced, a strike and a walk in progress | 2 fighters | 4 | 8 |
|---|---:|---:|---:|
| Finished poses | 3.2 MiB | 3.3 | 3.7 |
| Body sheets being read | 3.4 | 3.4 | 3.4 |
| Shared equipment of the two who act | 3.9 | 3.9 | 3.9 |
| **Together** | **10.5** | **10.6** | **11.0** |
| Limit today | 20 | 20 | 20 |

Standard: 4.9 of 10 MiB. At the study's own sharpness: 22 MiB, over the Enhanced limit and inside Ultra's 36. **The extra 8 MiB pool the
assessment asked for is not needed**: finished poses and sheets fit one limit together.

### Loading

How much of the library does one match really show? **[M]** I let eight computer players fight two matches to the end (`used-poses.cjs`, seeds 4242 and
77; 98 and 116 turns, five to six minutes). One class shows half of its body's pictures (50 and 47 %), two classes that share a body almost three
quarters (73 and 71 %). So **most of a body is seen in the first long match**. Loading only what is needed makes the start faster. It does not save much in the end.

| Enhanced, WebP, printed kits **[C]** | 2 fighters | 4 | 8 |
|---|---:|---:|---:|
| Until everybody stands in the arena | 0.9 MB | 1.7 | 3.3 |
| the same, if an item's guard pictures get a sheet of their own | 0.4 | 0.7 | **1.2** |
| A first match fought to the end | about 7 | | **about 22** (AVIF 17, Standard 12) |

What follows from that:

- **Show the standing figures first, load the rest while the match runs.** 22 MB over five minutes is 0.6 Mbit a second, no problem even on a phone.
- **Give each item's guard pictures their own small sheet.** It takes two thirds off the wait at the start and costs nothing.
- After the first match the browser's own cache serves everything.
- Money is no issue: 10,000 new players a month who each load all eight printed classes are 333 GB, inside CloudFront's free 1 TB (28 dollars at list price).

Two things are needed on the server side, both already on the lead's list: long cache lifetimes for versioned folders (I3) and room on the
release disk (I1). A v1.18 release peaks at 583 MB of CloudShell's 1 GB, because the helper holds the art three times. With the lead's helper
v25 (C6, tested, not integrated) it is 432 MB. A library of 51 MB would add about 100 to that.

## 8. How it goes into the game

The game already has a page cache with fixed limits (436), a renderer that falls back to Classic by itself (437), beasts on the same cache (438)
and drawn hand equipment for anything without sculpted art (446). The study becomes **a second kind of fighter in that system, not a second
system**. The study's viewer, its index format and its two pools stay behind.

```
save / class / look / kit ──(read only)──► profile ──► parts list for this pose and direction
                                                              │
      436 page cache, one limit a level ◄── body sheets ──────┤
      (LRU, two decodes at once, closed at event end)         │
                    ▲                  ◄── shared gear views ─┤
                    │                  ◄── front patches ─────┘
                    └── finished pose = a page the game drew itself ──► one drawImage a fighter
```

**F1, two formats → one.** 436 gets a second actor kind, `composed`. Its manifest lists, per body, pose and direction, the parts in drawing order with
the page cell each comes from, in 436's own cell form (`page, x, y, w, h, anchorX, anchorY, unit`). A sibling of `validate()` refuses a set
unless every clip pose × 8 directions has every required layer, no page is wider than 2048 px or larger than 3 MiB, pinned pages plus the two
largest fit the limit, and all mounting points are finite. Astra's exporter writes that form directly; the study's private index is not shipped.
Changes: 436 (one validator, one actor kind), 437 (read a composed actor), Astra's `pack.py` (output only).

**F2, two memory models → one.** A finished pose is kept in the same cache as the sheets, under the same limit, evicted by the same rule. Guards are pinned,
as idle pages are today. A kit change drops that fighter's finished poses and nobody else's. `dispose()` at the end of an event frees all of it.
Section 7 shows it fits. What to add: the cache must accept a picture it did not download.

**F3, one head for each person → layers.** A head shares best of all pieces (32 to 48 pictures, about 35 kB). A generated look has four traits: beard,
long hair, scar, war paint. So: one bare head plus four overlay layers on the head socket, with skin and hair as colours, instead of 16
heads times colours. The look comes from the saved one when there is one, else from `gladPortrait(seed, class)`, which draws no game dice.
**`gLook` must not be called while drawing: it writes the look into the save.** Decimus Triarius and the other seven printed heroes keep heads
of their own. *Art request to Astra: the bare head and four overlays, on the Soldier's skeleton.*

**F4, equipment made for one kit → shared pieces.** Rigid pieces: about 48 chosen views an item, mounted by socket. Soft pieces (straps, skirts, belts): per pose,
one set for each body shape. In front of both, a small patch of fingers and torso for each hand. Anything without sculpted art, and everything a
player draws in the Studio, keeps 446's flat picture on the same socket. That also closes finding B6 for all printed items. *Open: a rigid
chest plate. The Soldier has none, so I could not measure one. Art request to Astra: one lorica on the chest bone.*

**F5, art nobody else can rebuild → pinned.** I rebuilt it here, from Astra's commit `4de2b6f` with the studio at `35522d4`, a C++ compiler with OpenMP,
Pillow and ImageMagick. Two things to do before anything ships: the studio commit needs a branch or tag that nobody deletes, and one script
must run the whole chain. The images of a shipped set go into Git under a versioned folder, as `fighters/v1` does.

**Where it hangs.** The existing setting `fighterDetail` and the existing switch `flavius_fittedoff`, plus one switch of its own for the composed kind. Classic stays the
default and the fallback: for a missing file, a lost limb, a custom token or sculpt, a look sent by an online opponent, and a page opened from
disk. Nothing is written to a save, sent over the network or drawn from the game's dice.

**What the Soldier still lacks for a match.** The game uses 69 poses. The study has 35 of them (guard, walk, strike and block; three are identical, so 32
pictures). Missing are **34**: launch 5, plant 7, stop 7, stance 9 and hit 6, which is every start and end of a walk, the guard's own movement and every
blow taken. *Art request to Astra.* Also open: throwing, two-handed weapons, a weapon in the left hand, and a fighter who has lost a limb (Classic
until then).

**The board first.** Drawing a composed fighter costs one picture, so it adds nothing to a zoom step. But a phone that already spends its memory on the board has
none to spare: 60 to 74 MiB on a phone, 210 to 260 on an iPad or Mac (REPORT.md, section 5). v1.19 comes first for that reason too.

## 9. Next steps and their gates

| Step | What | Gate to the next one |
|---|---|---|
| **2a. Soldier in the loader** (v1.20 candidate, separate beta) | The composed kind in 436/437; the study's art re-exported at the game's sharpness (that is art: Astra makes the export or signs it off); the missing poses; any helmet, shield, sword or greave as shared pieces; the bare head with four traits; prepared at match load and in thinking time | On the owner's iPhone, iPad and Mac: first figure ≤ 1 s after the match opens on Wi-Fi; first strike ≤ 50 ms once prepared; fighters ≤ 4 ms a frame; no frame over 50 ms because of a fighter while zooming; memory back to the start after 20 events; Astra signs the look; the owner approves |
| **2b. Generated Soldiers** | Manager recruits and opponents of the Soldier class, from the saved look | The same person in every event, in Classic and Enhanced, before and after a kit change, and after leaving a match and resuming it. No Enhanced fighter has ever been through that: the practice duel, the only place they exist today, writes no save. Saves written before and after are byte-equal |
| **3. The eight printed classes** | Four body shapes, guards, 25 items | Astra's art milestone; ≤ 40 MB for the set; the 2a gates again with eight fighters and all NPC kinds |
| **4. The rest of the 61 items, further attack families** | Item art in batches | ≤ 60 MB for the library |

**Smallest next step:** 2a with the art that exists, on an isolated branch: the study re-exported in 436's form, one composed Soldier in the
practice duel, behind a switch. Astra makes the export or signs it off, picture by picture, even though the tool chain is pinned. It needs no new drawings, no beta and no decision
about the rest of the cast, and it replaces every calculated figure in section 7 with a measured one. It should start after the owner has approved v1.19's scope.

**Tests that come with 2a**: manifest refused when a pose is missing · composed picture against the true render within the agreed limit · identity through 20
kit changes · the same after a match is left and resumed · saves byte-equal · memory back to the start after 20 events · off switch gives Classic, pixel for pixel · no write to `S`, the
Store or the network (a recording proxy) · one line in `webkit-bench.yml`. Existing tests that must stay green: tfitArt, tfitUi, tv111c, tv92p,
the replay goldens, `tonl*`.

A12-cast stays **Proposed**. Nothing here starts phase 2.

## 10. What needs a decision

**Astra**
1. Are 48 shared pictures an item good enough at close zoom ([reuse.jpg](reuse.jpg))? If not: 96 costs 2.6 MB more for the whole library.
2. The bare head with four trait layers, the 34 missing poses, one rigid chest plate for a measurement.
3. How many body shapes should a chest piece be drawn for: two or four?
4. AVIF for the final library, if it passes your eye at quality 75 to 80.
5. For step 2a: the study's art exported once more at the game's sharpness. Yours to make, or yours to sign off.

**The owner**
1. Step 2a after v1.19, yes or no.
2. The sharpness you judged in the study is finer than today's Enhanced level. Keep it for close-ups on iPad and Mac (library about 79 MB instead of
   51, memory 22 MiB instead of 11) or use today's level? My pick: today's level, decided by looking at both on your iPad in 2a's beta.
3. Whether the Ultra level continues. My pick: keep it for Aulus and Cassius only.
4. Together with Astra, and only if memory gets short on phones: may a phone set to Enhanced load the Standard sheets (section 7)? My pick: not now.

## 11. Figures this replaces in the assessment (`docs/audits/claude/a12-cast/ASSESSMENT.md`)

| There | Old | New |
|---|---|---|
| 4.1, 8 item 24: the library, one level | 42 MB (26–60) | **51 MB (32–100)**, 39 in AVIF |
| 4.1: four bodies | 22 MB (16–26) | 21 MB (18.5–23.6), measured on 32 poses |
| 4.1: equipment | 7 MB (4–10) | 15 MB (10–48), chest pieces 9 of them |
| 4.1: faces | 1.5 MB (1–3) | 0.4 MB with shared pictures |
| 4.3: a class guard | ≈ 0.5 MB | ≈ 0.8 to 1.0 MB |
| 4.8: a first match, whole | 6–10 MB | about **22 MB** with eight different classes, two matches measured |
| 8 item 13: views an item | 16, ≤ 0.35 MiB | ≈ 48 chosen ones, ≤ 0.6 MiB at Enhanced |
| 6.2: extra cache for finished poses | 8 MiB, 4 for Standard | none: one limit holds both |
| 6.2: peak for eight fighters | 12–16 MiB + 8 | 11 MiB in all |
| 6.3: composing a pose | unmeasured, 0.3–4 ms | once sheets are read on arrival: 0.3 ms typical in Chromium, 1 in WebKit (its clock counts whole milliseconds), 95th percentile 1 to 2, worst 2; Apple devices unknown |
| 8 item 7: AVIF | not recommended | recommended for the final set, with WebP as fallback |
