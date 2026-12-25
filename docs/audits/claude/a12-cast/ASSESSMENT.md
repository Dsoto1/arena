# A12-cast — technical, performance and cost assessment of the Enhanced cast

Claude, 2026-12-20. For the owner and Astra. **Assessment only**: no game code, asset, prototype, build, beta or AWS change was made.
Queue row: A12-cast (stays **Proposed**). Proposal assessed: `docs/QUEUE.md` → "A12 cast proposal" (Astra, `55cd00bb`, ownership `a386cb4d`).
Code read at `claude/flavius-game-improvements-yg8qx0` (page commit `42f06fd4`, v1.18 beta). No earlier assessment existed.

> **24 December 2026 · figures marked REPLACED below are no longer valid.** Astra's Soldier study could be measured, and the C4 report took over
> those figures. The value to use is in [C4](https://github.com/Dsoto1/arena/blob/wip/opus-fighter-perf/docs/audits/claude/perf-c3/CAST.md), sections 7 and 11. Struck text is kept only to show what was
> assumed. Everything not marked still stands.

Every number carries one of four labels:
**[M]** measured on the existing build or files · **[C]** calculated from existing assets · **[P]** projected · **[U]** unknown until an approved prototype.

---

## 1. Executive summary

1. **The proposal is technically sound and fits the code we already have.** The page cache built for Aulus and Cassius (436/437) already shares
   one decoded page among every fighter that uses it and already counts pending decodes. Four shared bodies cap body memory at four bodies no
   matter how many gladiators stand on the sand. That is the right foundation.
2. **The 26 MB target is optimistic.** ~~Plan for about 42 MB, with a hard ceiling of 60 MB, for one quality level.~~ **REPLACED (C4): about 51 MB, range
   32 to 100, one quality level.** Three things in the proposal
   cost more than budgeted: a posture per class (a posture is new poses, and poses are pictures), more than one attack family, and bodies that
   must be split into depth layers so armour can sit between a far arm and the torso. Section 4 shows where each megabyte comes from and what
   Astra can decide to stay near 26.
3. **Players never download the library; they download what a match shows.** Today an Enhanced duel needs 0.17 MB to become playable [M]. A
   full eight-gladiator event with different gear is projected at 3–6 MB to start and 6–10 MB over the match [P]. The app's first download does
   not grow.
4. **Memory fits the existing limits (10 / 20 / 36 MiB humans, 14 MiB NPCs) if equipment is composed once per pose and cached**, not redrawn
   piece by piece every frame for every fighter. ~~One new small cache (about 8 MiB) is needed for equipment and composites [P].~~
   **REPLACED (C4): no extra cache, one limit holds pages and finished poses.**
5. **Cost is not a constraint.** At this project's scale the cast adds about nothing to the AWS bill and needs no new service (figures in
   Appendix A). One deploy change is needed later: fighter files must be uploaded as "never changes" so returning players do not re-ask
   for them (section 7).
6. **The real risk is Safari frame time, not bytes or dollars.** In Chromium two Enhanced fighters cost the same to draw as two Classic ones
   (about 0.7–1.6 ms) [M]. On Linux WebKit the fighter layer alone took 60–80 ms in slow zoom frames with only two fighters [M, CI runner, not
   Apple hardware]. Nobody has a number from an iPhone, iPad or Mac. Eight composed fighters cannot be promised until that is measured.
7. **Recommendation: proceed, in gates.** First the owner's device results from the v1.18 beta, then one small technical prototype (one body,
   one class, a handful of items) measured on his devices, then Astra's art milestone. Do not start volume art production before the prototype
   has passed on an iPhone and an iPad.

---

## 2. What exists today (the baseline)

### 2.1 Files [M]

| Set | What | Files | On disk |
|---|---|---:|---:|
| `assets/fighters/v1` | Aulus + Cassius with their starting kit baked in, three quality levels | 201 | 53.9 MB |
| – standard | 33 pages a fighter | 66 | 5.8 MB (2.9 a fighter) |
| – enhanced | 33 pages a fighter | 66 | 10.4 MB (5.2 a fighter) |
| – ultra | 33 pages a fighter | 66 | 37.5 MB (18–19 a fighter) |
| `assets/fighters/hands1` | the two bodies with empty hands, Enhanced resolution only, + hand sockets | 68 | 8.1 MB (3.84 / 4.13) |
| `assets/fighters/wild1` | 11 NPCs (beasts, Tholo, Commodus…) | 188 | 8.3 MB |
| `assets/anim100_*` | the Classic figures of the 8 printed classes (1× and 2×) | 160 | 9.6 + 19.8 MB |

"62 MB" = v1 + hands1. **60 % of it is the Ultra level of two fighters.**

One fighter = 69 poses × 8 directions in 33 pages: 1 idle page (all 8 facings) + stride, attack, block, recover × 8 directions.
Frames per clip: idle 1, launch 6, walk 8, plant 8, stop 8, stance 11, attack 15, block 15, hit 8 (436-fighterpages).
Share of one Enhanced body's bytes by group [M, hands1]: stride 40 %, recover 22 %, attack 19 %, block 18 %, idle 1.5 %.

### 2.2 Decoded size [C from the manifests, 4 × width × height]

| Set (one fighter) | Compressed | Decoded, all 33 pages | Largest page | Ratio |
|---|---:|---:|---:|---:|
| standard | 2.9 MB | 23 MiB | 1.3 MiB | 8× |
| enhanced | 5.2 MB | 49 MiB | 2.8 MiB | 10× |
| enhanced, empty hands | 3.8–4.1 MB | 46 MiB | 2.4 MiB | 12× |
| ultra | 18–19 MB | 80 MiB | 4.5 MiB | 4.5× |
| one NPC | 0.5–1.05 MB | 8–23 MiB | 0.7–2.4 MiB | 15–27× |

A whole body never fits the cache and never needs to: the cache holds the pages in use.

### 2.3 How it is loaded and drawn [M, code]

- A page is fetched, decoded with `createImageBitmap`, and kept in an LRU with a hard byte limit: 10 / 20 / 36 MiB for Standard / Enhanced /
  Ultra, 14 MiB for NPCs. In-flight decodes are counted. Idle pages are pinned. At most two decodes run at once. Evicted pages are closed.
- Drawing a fighter is **one `drawImage`** from the page (plus one more during a hit flash). No copy per zoom step is kept.
- A fighter whose kit changed draws the empty-hands body and its hand items as **vector shapes** (446-handgear) placed by a socket: a 3×3
  matrix + origin per hand and per pose (`hands1/sockets.json`, 45 kB for two fighters). Depth is one front/back sign per hand. There are no
  depth masks and no sockets for worn armour.
- Only practice Aulus / Cassius (or their exact signature kit) qualify. Excluded today: lost limbs, sculpted classes, custom classes with a
  token, online looks. Everything else draws the Classic figure.
- The Classic figure is the in-house rig (rig92, three.js, one skeleton): pre-rendered sheets for the printed kits; any other loadout is
  **rendered on the player's device** in a Worker and stored in IndexedDB (24 records). So "equipment-driven generation" already exists — at
  Classic quality, costing seconds per fighter on first sight.
- Aulus and Cassius were baked offline by `tools/art/arena/bake-bodies.js` (Playwright on the study rig → C++ rasteriser → packer). The
  bake time is not documented [U].
- A Manager gladiator's look is `glad.look = gladPortrait(id, class)`: a hash with its own generator, **no seeded game RNG**, stored on the
  record; the seat carries `mgrGid`. It is used for portraits only today. `gLook` writes lazily, so a renderer must use a read-only derivation
  (Astra's note is correct).

### 2.4 Measured cost of the existing Enhanced pair [M, this session, headless Chromium, practice duel, median / worst of 40 draws]

| Screen (canvas) | Level | Whole draw | Fighter layer | Draw at 2.4× | Fighter layer at 2.4× | Cache in use |
|---|---|---:|---:|---:|---:|---:|
| Desktop 1366×880 (896×550) | Classic | 2.6 / 4.5 ms | 0.7 / 1.2 | 3.5 / 7.1 | 1.0 / 1.7 | — |
| | Enhanced | 2.8 / 4.0 | 0.7 / 1.6 | 3.5 / 5.4 | 1.0 / 1.3 | 2.7 MiB, 4 pages |
| | Ultra | 2.1 / 3.8 | 0.5 / 1.7 | 2.7 / 4.9 | 0.7 / 1.2 | 3.6 MiB |
| Phone layout, Safari path (582×476) | Classic | 3.6 / 5.7 | 1.5 / 2.6 | 8.1 / 220 | 3.8 / 5.3 | — |
| | Enhanced | 4.0 / 6.6 | 1.6 / 2.7 | 6.2 / 202 | 3.0 / 4.4 | 2.7 MiB |
| Retina layout, Safari path (1455×855) | Classic | 4.4 / 8.6 | 1.6 / 3.9 | 16.9 / 23 | 4.0 / 7.0 | — |
| | Enhanced | 3.8 / 5.1 | 1.5 / 2.4 | 17.2 / 39 | 4.2 / 7.1 | 2.7 MiB |

Reading: **in Chromium the Enhanced pair is free compared with Classic at every level.** First playable download: 7 files, 0.17 MB.
From `tools/art/arena/README.md` [M, Astra]: the duel with bears requested 0.65 MB, 1.47 MB after a walk and a strike; decoded peak 12.1 MB
for gladiators, 3.2 MB for NPCs.

**The opposite signal** [M, Linux WebKit on a shared CI runner, software raster, run 50514096718, two fighters]: slow zoom frames on the
1.25 MP Retina canvas spent 60–80 ms in the fighter layer alone and 55–70 ms in decals. This is not Apple hardware and the runner is noisy,
but it is the only WebKit number that exists.

---

## 3. Astra's proposal against the code

| Proposal point | Verdict | Why |
|---|---|---|
| Four shared animated bodies | **Fits as designed** | Pages are already keyed by body, action and direction and shared by every fighter that uses them. |
| One compatible skeleton | **Fits** | rig92 and the study rig have one skeleton; sockets are per pose. Hand anchors must be identical in rig units across the four bodies. |
| Eight art-directed classes | **Fits with a limit** | Palette, trim, starting kit: data. A class **posture** is new poses = new pictures (section 4.3). |
| Independent physical traits | **Fits with new plumbing** | Face and hair as a head piece on a head socket; skin and cloth colour need a material mask (4.5). |
| Modular armour and equipment | **Needs the largest new work** | Today: 3 sockets (two hands, shield), vector shapes, no armour. Needed: ~14 bone sockets, image pieces, a draw order per pose, depth layers. |
| Persistent identity for Manager gladiators | **Fits, no save change** | Derive from `mgrGid` / `glad.look` read-only. No new saved field, no seeded RNG. |
| Equipment changes the visible figure | **Fits** | 446 already listens for kit changes; the composite of the changed fighter is rebuilt, nobody else's. |
| Offline generation with the in-house modeler | **Fits** | Same pipeline as Aulus / Cassius. Bake time and automation level unknown [U]. |
| Reusable poses, bounded runtime composition | **Required, see 5** | Composition must be cached per pose, not repeated every frame for every fighter. |
| Enhanced kept through equipment changes | **Fits** | It is the reason for the bare body + modular gear. |
| All gladiators, including custom characters | **Partly** | Custom weapons and armour are the player's own drawings: they can only be projected flat onto a socket. Sculpted and token classes keep their own figure. Lost limbs need limb masks (4.6). |

Equipment the system must cover [M, game data]: **29 weapons and shields, 32 armour pieces** (9 head, 9 chest, 6 arm, 8 leg; padded pieces
stack; arms and legs are left/right), plus anything a player draws in the Creator Studio.

---

## 4. The art budget, validated

Astra's targets are for **one quality level at Enhanced resolution**. That must be said aloud, because today's 62 MB is three levels.

### 4.1 Line by line

| Line | Astra | Finding | Revised expected | Range |
|---|---:|---|---:|---:|
| Four bodies, 69 poses × 8 | 16–18 MB | **Realistic for flat bodies**: the two empty-hand bodies measure 3.84 and 4.13 MB [M]. Not realistic once bodies are split into depth layers (4.4). | ~~22 MB~~ **REPLACED (C4): 21** | ~~16–26~~ 18.5–23.6 |
| Class detailing | 0.8 MB | **Underestimated if "posture" means poses.** As palette + trim data it is right. A class guard (idle + 11 stance frames × 8) is ~~≈0.5 MB a class [C]~~ **REPLACED (C4): 0.8 to 1.0 MB.** | ~~4 MB~~ **REPLACED (C4): 6.2** | ~~0.8–16~~ 3.2–8.2 |
| Faces, hair, palettes | 1 MB | **Plausible**: ≈25 head/hair pieces at 8–16 views. Skin tone by tint, not by extra heads. | ~~1.5 MB~~ **REPLACED (C4): 0.4** | ~~1–3~~ 0.4–3.0 |
| Modular equipment | 4 MB | **Tight.** 61 items; chest pieces differ per body family. ~~Holds only with ≤16 views an item or vector pieces.~~ | ~~7 MB~~ **REPLACED (C4): 14.8**, chest pieces 9.4 of them | ~~4–10~~ 10–48.5 |
| Extra animation / attachment | 2 MB | **Underestimated.** One attack family is 19 % of a body ≈ 0.75 MB [M]. Five families on four bodies = +12 MB. | ~~7 MB~~ **REPLACED (C4): 8.0** | ~~2–12~~ 0–15.4 |
| Sockets, order, manifests | (in the 2) | 14 mounts × 4 bodies × ~100 poses: ≈0.5 MB as JSON, less as binary [C]. | 0.5 MB | 0.3–0.8 |
| **Total, one level** | **26 MB** | | ~~42 MB~~ **REPLACED (C4): 50.9 MB** | ~~26–60~~ **32–100** |
| Optional Standard level (derived by downscaling) | — | Standard is 56 % of Enhanced bytes today [M]. | +15–20 MB | |

### 4.2 What 26 MB requires (decisions for Astra and the owner)

26 MB is reachable only with **all** of: one quality level · shared posture (class identity through palette, trim, kit and head) · the base
attack and block plus at most one more family · ~~equipment at ≤16 views or vector~~ (REPLACED, C4: 16 views are visibly wrong, about 48 chosen ones are needed) · no depth-layered bodies.
Each of these is a visible trade-off, so they are choices, not engineering.

### 4.3 Posture per class — the largest hidden cost

"Squared shoulders", "forward lean", "long open stride" are different poses. On pre-rendered bodies a different pose is a different picture.
- A full posture per class = a body set per class: 8 × 4 MB = 32 MB — and 128 MB if every class must exist on all four bodies.
- **Recommended:** a class owns only its **guard** (idle + stance, 12 poses × 8 directions, ~~≈ 0.5 MB~~ **REPLACED, C4: 0.8 to 1.0 MB**) on its one canonical body. Walk, strike,
  block and hit stay shared. Generated gladiators use the body's default guard with the class palette and trim. ~~≈4 MB for eight classes.~~ **REPLACED (C4): 6.2 MB.**

### 4.4 Depth — the second hidden cost

Today depth is one front/back flag per hand. Armour on a far arm must sit over that arm and under the torso. A single flat body picture
cannot be drawn "between". Options:
- **Depth-layered bodies** (far limbs / trunk and head / near limbs): correct in every pose; +30–50 % bytes, and up to 3× decoded memory if
  stored as separate pages (pack the three crops in one page to keep it near 1.5×).
- **Order list only** (flat body, pieces sorted per pose): free in bytes; wrong whenever a far-side piece should be hidden by the torso.
  Acceptable for helmets, chest pieces and near-side pieces; visibly wrong for the far arm and far leg in side views.
- **Hand overlays**: small finger sprites drawn over a shaft so the hand closes over it (Astra's requirement). Cheap: a few kB a pose.

Recommended: depth-layered bodies + hand overlays. This is why the body line moves from 16–18 to about 21 MB (C4).

### 4.5 Colour variation

Skin, cloth and house colours should be **tints at composition time**, never extra bodies. That needs a material mask per body (skin / cloth /
fixed). As a second small page set it adds ≈15–25 % of body bytes [P]; it is only read when a composite is built, never per frame.

### 4.6 Other underestimated items

- **Soft garments** (capes, skirts, long tunics) cannot be rigid pieces. Each one baked per body is another 1.2–2 MB a body [C]. Keep the cast's
  soft cloth inside the four bodies, tinted; reserve separate soft layers for at most one or two signature garments.
- **Lost limbs**: Enhanced is switched off today for a maimed fighter. With depth-layered bodies a far or near limb layer can be left out, which
  covers most cases; a limb-stump mask is extra art. Until then: Classic fallback for that fighter.
- **Left/right asymmetry and stacking** (padded under plate, belts): doubles the fitted views for arm and leg pieces; counted in the equipment line.
- **Directions**: eight is right; the board never shows more. Mirroring left/right facings would save ≈35 % but breaks asymmetric gear and
  shield arms — not recommended.

### 4.7 The existing 62 MB — what can go, honestly

| Asset | Size | Can it be retired? |
|---|---:|---|
| v1 Ultra (two fighters) | 37.5 MB | Only by an owner decision to drop Ultra, or to keep Ultra for the two practice fighters only. The cast at Ultra would be ≈4× the library. |
| v1 Standard + Enhanced | 16.2 MB | Stay while Aulus and Cassius remain distinct practice identities (the proposal keeps them). |
| hands1 | 8.1 MB | **Yes, later**: once the shared-body system handles a changed kit for the two as well. |
| Classic sheets (anim100) | 29.4 MB | **Stay**: Classic remains the default and the fallback (file://, low-end, sculpts, tokens, online looks). |
| NPCs (wild1) | 8.3 MB | Stay; unrelated. |

Realistic consolidation: **8 MB soon, up to 45 MB if the owner retires Ultra.** Storage of unused files costs cents (Appendix A); what matters is
that a player only downloads the pages a match shows.

### 4.8 The eight requested footprints

| Footprint | Today [M] | Projected for the cast [P] |
|---|---|---|
| Compressed library on the server | 62 MB humans + 8 MB NPCs | ~~+42 MB (26–60)~~ **REPLACED (C4): +51 MB (32–100)**, one level |
| Initial application download | page 2.4 MB (Brotli) + art | **unchanged**: nothing of the cast loads before an Enhanced event starts |
| First match, to playable | 0.17 MB (duel) | 2 fighters ≈1–2 MB · 4 ≈2–4 MB · 8 with different gear ≈3–6 MB (manifests ≈0.25, idle bodies ≤0.3, the rest is gear and heads). **Confirmed (C4): 0.9 · 1.7 · 3.3 MB; 1.2 for eight if an item's guard views get their own sheet** |
| First match, whole | 1.5 MB after a walk and a strike | ~~6–10 MB expected, ≤22 MB if every body, action and direction is touched~~ **REPLACED (C4): about 22 MB** when eight different classes fight to the end (72 % of each shared body's pictures shown, two matches measured), at most 29 |
| Subsequent matches | ≈0 when the HTTP cache holds | ≈0–1 MB (new gear, new directions); see the cache-header finding in 7.1 |
| Decoded image memory | 2.7 MiB at rest, 12 MB peak (Astra) | ~~bodies 9–13 MiB peak (section 6.2)~~ **REPLACED (C4): 11 MiB for eight fighters, everything included**, inside the 20 MiB limit |
| Temporary rendering memory | none for fighters | ~~composites + equipment cache ≈8 MiB, new limit~~ **REPLACED (C4): inside the same limit** |
| CPU / GPU | 1 `drawImage` a fighter | 1 `drawImage` an idle fighter; ≈13–15 for a fighter that is being composed (section 6.3) |
| Persistent browser cache | HTTP cache only | ≈10–20 MB after a few events, ≤ the library; no IndexedDB needed |

---

## 5. Architectures compared

| | A. One pre-rendered set per gladiator | B. Shared bodies + equipment layers drawn every frame | C. Rendered on the device by the modeler | **D. Shared baked bodies + composition cached per pose** |
|---|---|---|---|---|
| Visual fidelity | Highest (today's Aulus / Cassius) | High; seams at joints if depth is weak | Lowest of the four: device-side toon render, the Classic look | High; same as B, plus tints |
| Keeps Astra's style | Fully | Largely | No — it is the Classic renderer | Largely; everything is Astra's baked art |
| Storage / transfer | 4–5 MB **per gladiator and per kit**: unbounded | ~~≈42~~ ≈51 MB total (REPLACED, C4), on demand | Almost none | ~~≈42~~ ≈51 MB total (REPLACED, C4), on demand |
| CPU / GPU a frame | 1 draw a fighter | 13–15 draws **a fighter, every frame** | 1 draw after seconds of rendering | 1 draw an idle fighter; composition only when a pose is first shown |
| Memory | Explodes with roster size | Bounded bodies; every item of every fighter must stay decoded | Sheets per fighter in memory + IndexedDB | Bounded bodies + small composite cache; gear needed only while composing |
| Phones / Safari | Good to draw, bad to load | Risky: 8 × 15 transformed draws a frame during zoom | Seconds of work per new look on a phone | Best chance: the frame cost equals today's |
| Equipment / animation accuracy | Perfect, for the baked kit only | Good with depth layers | Exact for any kit | Good with depth layers |
| Build complexity | Low code, impossible art volume | Medium | Exists already | Highest: B plus a cache and its invalidation |
| Maintenance | Every new item = rebake everyone | New item = its own pieces | None | New item = its own pieces |
| Scales with items / characters | No | Yes | Yes | Yes |
| Existing creators and saves | Poor | Custom gear as flat projection | Full (already used) | Custom gear as flat projection; Classic remains the fallback |

**Recommendation: D, which is B with a per-pose composite cache — and C kept as the Classic fallback, not removed.**

Reasons:
1. It meets the owner's rule directly: a new helmet is one item's pieces plus manifest rows. No body and no other item is rebaked.
2. It keeps the per-frame cost of the board where it is measured today (one draw a fighter), which protects the zoom work in 444–448. A
   composite is stored at page resolution, so zooming, pinching and reversals never rebuild it — Astra's "no equipment rebuilding during a
   camera gesture".
3. It bounds memory twice: bodies by the four families, composites by a byte limit.
4. It degrades safely: a missing piece falls back to the bare body, a missing body to Classic, exactly as 437 does today.

A stays valid for **signature identities only** (Aulus and Cassius), which is what exists.

---

## 6. Device performance and memory

### 6.1 What must hold

Unchanged targets (CLAUDE.md): about 16 ms a frame on a mid-range laptop, 30+ fps on a mid-range phone at Normal speed, zoomed and not.
The board already holds, besides fighters [C]: 448's four layer copies ≈11 MB on a phone canvas and ≈31 MB on a 1.25 MP Retina canvas; 447's
two pictures ≈2–10 MB; the stone layers themselves.

### 6.2 Decoded memory by scenario [C from today's page sizes, depth-layered bodies assumed at 1.5×]

**REPLACED (C4, section 7).** Calculated from the study's measured pictures: 10.5, 10.6 and 11.0 MiB for 2, 4 and 8 fighters during a strike and a
walk, finished poses and shared equipment included, at Enhanced. Standard 4.6 to 4.9 MiB. The table, the new 8 MiB cache and the 0.35 MiB an item below are the earlier estimate.

The game is turn-based: one gladiator moves or strikes at a time. So the peak is "everyone idle + one exchange", not "everyone animating".

| Scenario | Pinned idle bodies | One mover (stride page) | One exchange (attack + block or recover) | **Body peak** | Fits |
|---|---:|---:|---:|---:|---|
| 2 gladiators, same body | 1.0 MiB | 3.6 | 4.2 | **≈9 MiB** | Standard 10 (at Standard resolution ≈4.5), Enhanced 20 |
| 4 gladiators, 2–4 bodies | 2.1–4.2 | 3.6 | 4.2–8.4 | **≈10–13 MiB** | Enhanced 20 |
| 8 gladiators, 4 bodies, all different gear | 4.2 | 3.6 | 4.2–8.4 | **≈12–16 MiB** | Enhanced 20; Standard only at Standard resolution (≈6–8) |
| + NPCs | — | — | — | NPC cache as today: 3–9 MB typical | 14 MiB, unchanged |

Body memory does **not** grow from 4 to 8 gladiators once all four bodies are present. Identical or different equipment changes only the
equipment cache.

**The existing limits stay viable** — with two conditions: (1) a Standard level at lower resolution exists, or Standard devices are limited
to fewer simultaneous pages; (2) the largest layered page stays ≤3 MiB decoded so that "pinned idles + two largest pages" always fits.
Ultra (36 MiB) is viable only if Ultra art exists; otherwise it should show Enhanced art.

~~New cache [P]: equipment pieces and per-pose composites, ≈8 MiB Enhanced, 4 MiB Standard.~~ REPLACED (C4): none needed. ~~An item must stay ≤0.35 MiB decoded
(for example 16 views of 72×72) or the cache cannot hold one exchange of two fully armoured fighters.~~ REPLACED (C4): ≤0.6 MiB, about 48 views.

Peak fighter-related memory, Enhanced [P]: ~~best 15 MiB · expected 25–30 MiB · worst 42 MiB (20 + 14 + 8, every cache full)~~ REPLACED (C4): about 20 MiB
with eleven NPCs, worst 34 (20 + 14).
With the board's own pictures the page's graphics peak is ≈40–85 MiB [C+P], which is inside what the game already uses at 2× art.

### 6.3 Frame cost

| Step | Status | Estimate |
|---|---|---|
| Idle composed fighter | [P], equals today's measured path | 1 `drawImage`: ≈0.1–0.4 ms a fighter in Chromium; 8 gladiators ≈ the 1.5–4 ms fighter layer measured today on the phone and Retina layouts, scaled ×2–4 |
| Composing a pose (3 body layers + ~10 pieces + tint) | ~~[P], unmeasured~~ | ~~≈0.3–1 ms desktop~~ **REPLACED (C4), measured on the study once sheets are read on arrival: 0.3 ms typical in Chromium, 1 in WebKit, 1 to 2 ms at the 95th percentile.** Phones stay unmeasured (estimate 1–4 ms), once per new pose of the one or two animating fighters; a 15-frame strike = 15 compositions unless cached from an earlier strike |
| Decode of a new page | [M] today 100–150 ms on the main thread before 401; now off-thread | ~~first walk or strike of a body in a direction shows the previous pose for 1–3 frames, as today~~ **REPLACED (C4): 250 to 310 ms unprepared, 10 to 14 ms when prepared in thinking time** |
| Equipment change mid-match | [P] | one fighter's composites dropped and rebuilt: one frame of ≈2–5 ms on a phone; no other fighter touched |
| Zoom, pinch, reversal, tracking | [M] for today's pair | unchanged by design (composites are zoom-independent); the 444–448 path sees the same single draw per fighter |

### 6.4 By device — planning estimates, not promises

| Device class | Evidence | 2 gladiators | 4 | 8 + NPCs | Confidence |
|---|---|---|---|---|---|
| Desktop Chromium | [M] 2.1–4.5 ms a draw with the pair | 60 fps | 60 fps | 60 fps expected; 45–60 during a strike | High |
| Mac Safari, non-Retina | [M] Linux WebKit only | 60 expected | 60 expected | [U] | Low |
| Mac Safari, Retina | [M] Linux WebKit: slow zoom frames 150–400 ms with 2 fighters | [U] — the open v1.18 question | [U] | [U]; the highest risk on desktops | **None until the owner's beta result** |
| Current iPhone / iPad (A15+ / M-series) | none | 30–60 fps [P] | 30–60 [P] | 30+ [P], [U] during zoom | Low |
| Older iPhone / iPad (A10–A12, 2–3 GB) | none | 30 [P] | 20–30 [P] | should default to Standard or Classic | Low; memory eviction by iOS is the danger, not fps |
| Android phones / tablets, mid-range | Chromium path [M] on desktop only | 30–60 [P] | 30–60 [P] | 30+ [P] | Medium (same engine as measured) |
| Low-end Android (≤3 GB) | none | Standard [P] | Standard | Classic recommended | Low |

Loading [P]: cold start of the app unchanged. First Enhanced event on a 20 Mbit/s line ≈1–3 s of background loading for eight different
gladiators, during which each fighter shows a cheap same-identity guard (Astra's requirement) or its Classic figure; on Slow 4G (≈1.5 Mbit/s)
≈15–30 s for the same, playable throughout. Repeat visits ≈0 s with correct cache headers.

Long Manager sessions: every event already disposes its fighter cache (`dispose()` closes all pages). The new cache must do the same; a test
must assert that memory returns to baseline after 20 consecutive events. Risk: low if copied from 436.

### 6.5 What only a prototype can answer [U]

1. The fighter layer on a real iPhone, iPad and Retina Mac with 2 / 4 / 8 composed fighters during zoom and pinch.
2. The cost of one composition on those devices (tint + 13–15 transformed draws).
3. Whether iOS Safari keeps 25–40 MiB of `ImageBitmap`s alive alongside 448's layer copies without killing the tab.
4. Astra's bake time per body and the degree of automation (decides the art calendar).
5. Whether depth-layered bodies compress as assumed (+30–50 %).

---

## 7. Delivery and caching

Cost is not a constraint on this work and is no longer part of the main assessment: at the scale of this project the Enhanced cast adds
about nothing to the AWS bill, and no new service is needed. The projections the brief asked for are kept in **Appendix A** for reference.
What matters for delivery is how the files are cached.

### 7.1 Versioning, invalidation and one finding

- **Finding [M, `flavius.sh`]:** art is uploaded with `aws s3 sync` **without a cache header**, and every release clears `/play/assets/*`.
  For the page and small art that is fine. For a 40 MB fighter library it means returning players re-validate every page and a release can
  push re-downloads through the CDN.
- **Requirement for the cast (later, not now):** fighter sets live in versioned folders (as `v1`, `hands1`, `wild1` already do), are uploaded
  with `Cache-Control: public, max-age=31536000, immutable`, are excluded from the release invalidation, and an art update publishes a **new
  folder name** listed in the manifest. Then a returning player costs zero bytes and zero requests, and a major update costs only the changed
  pages. Invalidation is free either way.
- Rollback: because old folders stay on S3, `flavius.sh release <older>` keeps working without re-uploading art.

---

## 8. Proposed technical art specification (for Astra's review — not implemented)

These are constraints proposed by engineering. Where one forces an artistic compromise it is marked **[art decision]** for Astra and the owner.

**Bodies**
1. Four body families on one skeleton; identical bone names, identical hand, head and limb anchor positions in rig units.
2. One body = today's 69 poses × 8 directions, same clip names and frame counts (idle 1, launch 6, walk 8, plant 8, stop 8, stance 11,
   attack 15, block 15, hit 8), contact frame 6. Hit timing is fixed by the game; a clip may not change length.
3. Compressed size per body: **target 5.5 MB, ceiling 6.5 MB** with depth layers (4.5 MB flat). Idle page ≤100 kB.
4. Bodies carry no removable item: no helmet, shield, weapon, armour, belt.
5. Depth layers: far limbs / trunk + head / near limbs, cropped and packed in the same page. **[art decision]** if Astra prefers flat bodies
   with order lists only (saves ≈5 MB, far-side armour will sometimes sit wrong).
6. Material mask per body (skin / cloth / fixed), same layout as the colour page, 8-bit.

**Pages and images**
7. Format: WebP, lossy colour with alpha (quality as in `pack-variants.py` today); masks lossless. ~~AVIF is not recommended: slower to decode
   on phones for no size the budget needs.~~ **REPLACED (C4): AVIF recommended for the final set, 18 to 27 % smaller, WebP as fallback.**
8. Page ≤2048 px on each side (already enforced); **decoded page ≤3 MiB** (4 × w × h), so pinned idles plus two pages always fit 20 MiB.
9. Cell height at Enhanced: as today (bodies rasterised at widths 320 / 368 / 416). A derived Standard level at ≈0.65× linear is produced by
   the packer, not by hand. **[owner decision]** whether an Ultra level of the cast exists (≈4× the bytes).
10. Page naming stays `<set>-<body>-<group>[-<direction>].webp`; one manifest per set with `pages` and `cells`
    `[page, x, y, w, h, anchorX, anchorY, unit]`, validated by the existing `FighterPages.validate`.

**Motion families**
11. Launch scope: the base cut + block, and **at most two** more attack families (suggested: thrust, and unarmed / throw).
    **[art decision]** each further family (dual wield, ranged…) costs ≈0.75 MB a body ≈3 MB. Block is one generic clip per body.
12. A class may own its **guard only** (idle + 11 stance frames × 8 directions, ≤0.5 MB) on one canonical body.
    **[art decision]** a full posture per class is 4–5.5 MB a class.

**Equipment**
13. Every item is its own piece set: rigid, mounted on one bone. ~~Views: 8 yaw × 2 pitch = 16 views, ≤72 px on the long side at Enhanced
    (long weapons ≤160 px on the long axis, narrow). Decoded ≤0.35 MiB an item, compressed ≤80 kB (shields and chest pieces ≤120 kB).~~
    **REPLACED (C4): about 48 chosen views, ≤0.6 MiB an item at Enhanced. Astra judges 48 against 96. Belts and straps are drawn per pose.**
14. Chest pieces: up to four fits (one per body family); every other piece one fit, scaled by the socket.
15. Sockets: 12 numbers (3×3 + origin, as `hands1/sockets.json`) for each of ≈14 mounts — head, chest, pelvis, upper and lower arm L/R, hand
    L/R, shield, thigh and shin L/R — per pose and body; all finite, |n| < 5 (existing check).
16. Draw order: per pose and direction, an ordered list of mounts with the body depth layer each sits in front of. Data only.
17. Hand overlay: a small finger sprite per hand per pose, drawn after a held shaft.
18. Soft cloth stays inside the bodies. **[art decision]** at most two separate soft garments in the whole cast (each ≈1.2–2 MB a body).
19. A fully equipped fighter composes from **≤16 pieces** including body layers and head.
20. Custom (player-drawn) items get no fitted art: the game projects the flat drawing on the hand or bone socket.

**Variation**
21. Faces and hair: head pieces on the head socket, ~~≤16 views~~ **REPLACED (C4): 32 to 48 views**, ≤40 kB each; **≤24 heads and ≤12 hair shapes** at launch.
22. Skin, hair, cloth and house colours are palette entries applied through the material mask — never separate art.
23. Generated gladiators: body, head, hair and palette are a pure function of the existing identity (`mgrGid` / `glad.look`), with no new
    saved field and no call to the seeded RNG.

**Budgets and acceptance**
24. Library ceiling, one level: ~~42 MB target, 60 MB hard ceiling~~ **REPLACED (C4): 51 MB expected, 60 MB ceiling kept, 40 MB for the eight printed
    classes**; first playable for eight different gladiators ≤6 MB.
25. Memory per visible fighter: ≤1.1 MiB pinned while idle (shared per body, not per fighter); ≤0.5 MiB of composites; the event's fighter
    caches never exceed their limits (10 / 20 / 36 + 14 ~~+ the new 8 MiB~~, REPLACED by C4), pending decodes included.
26. Performance acceptance, measured on the owner's iPhone, iPad and Retina Mac and in CI: eight Enhanced gladiators + NPCs — fighter layer
    ≤4 ms median on a phone canvas, no frame over 50 ms caused by fighters during zoom, pinch or reversal; one composition ≤4 ms on a phone;
    memory back to baseline after 20 consecutive events; Classic unchanged; Animations Off and Reduce motion keep an Off path.
27. Delivery: a versioned folder per set, never edited in place; manifests list the folder; immutable cache header on upload.
28. Each delivered set passes `FighterPages.validate` and the packer's size report before it is integrated.

---

## 9. Effort, dependencies and milestones

Effort is in working sessions of the size used on this project (one session ≈ one focused day), not calendar promises. Astra's art time is
Astra's to estimate; the volume is what can be stated.

| Work | Owner | Volume / effort | Depends on |
|---|---|---|---|
| Art: four bodies | Astra | ≈2,200 cells (69 × 8 × 4), ×3 depth layers, + masks; + ≈450–900 cells for two extra attack families | spec agreed; bake time [U] |
| Art: 61 items ~~× 16 views~~, chest ×4 | Astra | ~~≈1,400 small renders~~ **REPLACED (C4): about 48 chosen views for each rigid piece, 96 for a chest plate, every pose for belts and straps** | sockets frozen |
| Art: heads, hair, class guards, palettes | Astra | ≈36 head/hair pieces, 8 guards (≈770 cells) | bodies |
| Loader and manifests: profiles → bodies, identity mapping | Claude | 3–4 sessions | spec |
| Composition + cache + invalidation on kit change | Claude | 5–7 sessions | prototype art |
| Equipment coverage: all slots, stacking, left/right, lost limbs, custom-item projection | Claude | 4–6 sessions | item art in batches |
| Character creator and Studio previews | Claude | 2–3 sessions | composition |
| Generated gladiators (Manager, recruits, opponents) | Claude | 2 sessions | identity mapping |
| Animation and visual verification sheets (per direction, per kit) | Claude builds the harness, Astra judges | 2–3 sessions + Astra's review | each art batch |
| Performance work and device passes | Claude + the owner's devices | 3–5 sessions | prototype |
| Regression tests, deploy change (cache headers), release preparation | Claude | 3–4 sessions | all |
| **Engineering total** | Claude | **≈25–35 sessions**, in three or four releases | |

Parallel work: Astra can build body 1 while Claude builds the loader against the existing empty-hand Aulus body as a stand-in; item art and
equipment coverage proceed slot by slot; class guards and heads are independent of equipment.

**Smallest representative prototype (not authorised — proposal only):**
one body family · Soldier as the class · two generated Soldiers with different heads and palettes · 1 helmet, 1 chest piece, 1 greave, 2 weapons,
1 shield · idle, walk, the base strike and block · behind a kill switch, off by default, in a **separate beta** after v1.18 is decided.
It answers every [U] in 6.5 and tests shared pages, identity persistence, composition cost, and a kit change, at roughly a tenth of the art.

Astra's proposed first art milestone (Soldier, Amazonia, Slave, two generated gladiators of one class, Aulus and Cassius as references) is the
right **art** gate. It needs two bodies and three class guards, so it should follow the technical prototype rather than be it.

Suggested order of gates:
- **G0** the owner's v1.18 beta results on iPhone, iPad and Mac (already in progress; answers the Retina question for two fighters).
- **G1** this assessment reviewed by Astra; spec agreed; owner decisions in section 11.
- **G2** technical prototype on the owner's devices → go / adjust / stop.
- **G3** Astra's art milestone → owner's art review.
- **G4** remaining classes, items and generated gladiators, released in two or three steps, Classic still the default until he decides otherwise.

---

## 10. Risks and mitigations

| # | Risk | Severity | Mitigation |
|---|---|---|---|
| 1 | Safari / iOS frame time with eight composed fighters is unknown; Linux WebKit shows a slow fighter layer already with two | **High** | G0 and G2 before art volume; composites keep the per-frame path identical to today's; Standard and Classic remain |
| 2 | Art budget grows past the ceiling (postures, attack families, soft cloth) | **High** | the [art decision] list in section 8; the packer's size report on every delivery; 60 MB hard ceiling |
| 3 | iOS evicts the tab under memory pressure (bitmaps + 448's copies) | Medium–High | limits already hard; the new cache is capped; older devices default to Standard or Classic; measure in G2 |
| 4 | Armour looks wrong at joints or on far limbs | Medium | depth-layered bodies; per-direction verification sheets judged by Astra |
| 5 | Bake time or manual steps make the art calendar long | Medium | measure on body 1; automate the bake before bodies 2–4 |
| 6 | Custom items look flatter than fitted ones | Low–Medium | accepted and documented; same as today's changed-kit look |
| 7 | Returning players re-download or re-validate art | Low | immutable cache headers + versioned folders (7.1) |
| 8 | Regression in Classic, saves, online lockstep | Low | rendering only: no saved field, no RNG, no network change; kill switch; existing tests + new ones |

---

## 11. Recommendation and decisions needed

**Proceed — in gates, with D (shared baked bodies, modular equipment, per-pose cached composition), and with a budget of ~~about 42 MB~~ about 51 MB (REPLACED, C4) rather than 26.**
The architecture is sustainable, cost is not a factor, and the code base already contains the hard parts (shared page cache, sockets, kit-change
handling, identity that needs no save change). What is not yet known is whether Apple devices draw it fast enough, and that can be learned
with a tenth of the art.

Decisions for the owner (each changes the budget):
1. Quality levels for the cast: Enhanced only · Enhanced + derived Standard (recommended) · also Ultra (≈4× bytes).
2. Class posture: guard only (recommended, ≈4 MB) · full posture per class (≈32 MB or more).
3. Attack families at launch: base + two (recommended) · all five (+≈6 MB).
4. Keep Ultra for Aulus and Cassius (37.5 MB on the server, downloaded only by those who choose it) or retire it.
5. Approve the technical prototype (G2) once the v1.18 beta has been judged.

Questions for Astra:
1. Is the bake automated end to end, and how long does one body take?
2. Depth-layered bodies or flat bodies with order lists?
3. Can chest pieces be limited to four fits and every other piece to one?
4. Which garments, if any, must be separate soft layers?
5. ~~Are 16 views a piece enough for your quality bar at close-up zoom?~~ REPLACED (C4): 16 are not enough. Are 48?

---

## 12. Handoff for Astra's independent review

Please check, and correct on the queue where you disagree:
- **4.1** the revised budget lines — especially bodies at 5.5 MB with depth layers and the attack-family cost of ≈0.75 MB a body.
- **4.3 / 4.4** that a class posture and far-side armour cost what is claimed.
- **6.2** the peak-memory arithmetic (page sizes ×1.5 for layers; one mover and one exchange at a time).
- **8** every numbered constraint; mark each accept / change / reject. Items 5, 11, 12, 13, 18 are artistic trade-offs.
- **9** the art volume counts.

How the numbers were made (reproducible, read-only):
- file sizes and page dimensions: `assets/fighters/{v1,hands1,wild1}` and their manifests; decoded = 4 × w × h per page;
- code facts: `src/board/436-fighterpages.js`, `437-fitted.js`, `438-wild.js`, `446-handgear.js`, `311-v100anim.js`, `tools/art/arena/README.md`,
  `tools/art/rig92/README.md`, `src/manager/17-manager.js`, `src/ui/11-extra.js`, `tools/deploy/flavius.sh`;
- draw timings: a scratch Playwright script on the built v1.18 page (practice duel, 40 draws at home zoom and at 2.4×, each detail level,
  three screen layouts); not committed, not a test;
- WebKit numbers: CI runs 50514096718 and 50515140421 (Linux WebKit, shared runner);
- item counts: the game's own `W` and `ARM` tables;
- AWS: public list prices from memory, no account data.

Nothing here authorises work. A12-cast stays Proposed until the owner decides.

---

## Appendix A. AWS cost projections (reference only — not a constraint)

Kept because the brief asked for it. Read it as: **money does not limit the Enhanced cast.** The top-right figure of the table is a ceiling
of a hypothetical — 100,000 monthly players who each download the entire library with nothing cached, while the free allowance is already
used — not a forecast.

### A.1 Architecture and prices used

The game is static files: one S3 bucket behind one CloudFront distribution; `flavius.sh` uploads; the server (Online) is not involved in
art. **No billing data was read**: this session has no AWS access, and none was requested. Prices are public list prices as I know them and
must be checked against the current AWS price list before budgeting: CloudFront data out ≈$0.085/GB (North America / Europe, first 10 TB),
HTTPS requests ≈$0.01 per 10,000, with a standing free allowance of 1 TB and 10 million requests a month; S3 Standard ≈$0.023/GB-month; S3 →
CloudFront transfer free; S3 GET ≈$0.0004 per 1,000 (edge cache misses only); 1,000 invalidation paths a month free, a wildcard counts as one.

Not needed: any new AWS service, any server, any asset-generation infrastructure (bakes run offline on Astra's side, as today).
CI: the repository is public, standard runners are free; a larger asset tree adds seconds to a checkout. $0.

### A.2 Per-player transfer for the Enhanced cast (incremental, compressed)

| Case | Low | Expected | High |
|---|---:|---:|---:|
| New player, first sessions (a few events, default gear) | 3 MB | 10 MB | 25 MB |
| Returning player, cache intact | 0 | 0.5 MB | 2 MB |
| Player seeing many different events in a month | 8 MB | 20 MB | ~~42~~ 51 MB (REPLACED, C4: the whole library) |
| Major art update (changed files only, versioned folder) | 5 MB | 20 MB | 60 MB |
| **Planning figure per monthly active player** | **3 MB** | **12 MB** | **45 MB** |

Enhanced is opt-in today (Classic is the default). If it stays opt-in, multiply everything by the share of players who switch it on.
The table assumes **everyone** uses it.

Requests: ≈100–400 page requests a player-month once cached correctly; without long cache headers every page is re-asked on each visit
(a small "not modified" answer) — more requests, almost no bytes.

### A.3 Monthly incremental cost

Two columns because the free allowance may already be used by the game itself: the game page is 2.4 MB compressed and a new player loads
perhaps 15–30 MB of existing art [C]. At 100,000 players the base game alone would pass 1 TB.

| Monthly players | Transfer, low / expected / high | Cost **if the free allowance has room** | Cost **at full marginal price** (allowance already used) | Requests | Storage |
|---|---|---|---|---|---|
| 100 | 0.3 / 1.2 / 4.5 GB | $0 / $0 / $0 | $0.03 / $0.10 / $0.40 | $0 | $0.01 |
| 1,000 | 3 / 12 / 45 GB | $0 / $0 / $0 | $0.26 / $1.02 / $3.83 | $0–0.40 | $0.01 |
| 10,000 | 30 / 120 / 450 GB | $0 / $0 / $0 | $2.55 / $10.20 / $38.25 | $0–4 | $0.01 |
| 100,000 | 0.3 / 1.2 / 4.5 TB | $0 / $17 / $298 | $26 / $102 / $383 | $10–40 | $0.01 |

Expected incremental total, transfer + requests: **≈$0, ≈$0–1, ≈$0–14, ≈$20–140 a month** (left figure: the free allowance has room; right: it is already used). Storage of the whole new library plus two older versions is under
0.2 GB: about half a cent. Even the worst line (100,000 players re-downloading everything) is under $450 a month.
