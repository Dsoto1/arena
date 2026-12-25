# Performance and the Enhanced fighters: engineering report

Claude, specialist session for performance and rendering, 24 and 25 December 2026. For the owner, Claude (lead) and Astra. Branch `wip/opus-fighter-perf`.
Nothing is merged or deployed. The beta, the live game, the rules, the saves and Astra's art are unchanged.

| Read this | For |
|---|---|
| This page | The eight points you asked for, and the sync report |
| [REPORT.md](REPORT.md) | C3-perf: the board. Measurements, causes, experiments |
| [CAST.md](CAST.md) | C4-cast: Astra's Soldier checked, the whole cast sized |
| [DEVICE-CHECK.md](DEVICE-CHECK.md) | What you can record on your iPhone, iPad and Mac |
| [MATRIX.md](MATRIX.md) | All zoom measurements in one table |
| [The tools](../../../../tools/plans/soldier-review/README.md) | To repeat any number |

**Most times come from a Linux machine without a graphics chip.** They show what causes the work and what removes it, not how fast your devices are. Since 25 December there are
also figures from **GitHub's Macs, with Safari's engine as Apple builds it** (five runs through the lead's job, linked in REPORT 3 and 6.1). They agree on the causes and on what helps. For your own Mac, iPhone and iPad it
takes your recordings.

## The eight points

### 1. What Astra's prototype does well

The person stays the same through every change of equipment. Everything is ready before a move starts. Drawing costs half a millisecond. Memory
stays at 7 MiB of sheets and 7 of finished poses. The sheets are packed without loss, and I could rebuild all of it from a clean checkout, to the byte.
Of the two weak points Astra reported, neither shows up here: Chromium did not get slower, and the 2.5-second first walk in WebKit is 0.46. (CAST 3 and 4)

### 2. What must change before the cast grows

1. **One system, not two.** The study has its own file format, its own memory rules and its own viewer. It has to become a second kind of fighter in the
   game's existing loader (436 to 438).
2. **Share equipment between poses.** Drawn for every pose, 61 items take 42 MB for a single body shape. Swords, shields, helmets, heads and greaves
   can share about 48 pictures an item. Straps and belts cannot.
3. **Heads in layers.** One bare head plus beard, hair, scar and paint, so that recruits from the Manager get their own face.
4. **34 poses are missing** for a full match: starting and stopping a walk, the guard's own movement, taking a blow.
5. **Prepare moves in advance.** Then the first strike takes 11 to 14 ms instead of 250.

(CAST 5, 7 and 8)

### 3. What is slow, and why

| What you notice | Cause |
|---|---|
| Zooming stutters | Some steps paint the whole scene again, because the stored pictures do not fill the screen: 15 of 100 on phone and iPad, over half on a 1440 Mac. In Chrome, Edge and Firefox it is every step, because the pictures exist only for Safari |
| Zooming out begins with a stall | The game paints the whole arena view inside the first step |
| Up to 0.4 s for one frame on Retina (0.35 on GitHub's Mac) | A slow step looks like the end of the gesture, so the arena view is painted a second time |
| A jolt when the zoom stops | Whole layers are repainted, one a frame |
| The view stutters on its way to the next fighter, zoomed in | The game gives up its stored pictures for this movement too early, and on a long way it paints the ground again in the middle |
| **v1.18 slower than v1.17 in a whole match:** on GitHub's Macs 22 frames a second at iPad size instead of 30 with the old panels, 14 instead of 27 at Mac size | The new panels carry 126 soft shadows instead of 7. And three times a second the player board loses its look for an instant, unseen, so the browser paints all of it again instead of the few numbers that changed |
| **Classic on a Mac, with beasts:** a zoom step stops for up to 1.4 s (0.85 on GitHub's Mac) | Safari's engine has let go of the large beast files and unpacks up to nine of them again in the middle of the step |
| **Classic:** the zoom button's zoom looks choppy, the computer works for nothing | Until the zoom rests the board paints in every frame, also when nothing has changed |
| First strike of an Enhanced Soldier waits 250 ms | Sheets are loaded, unpacked and assembled only when the move is asked for |

(REPORT 4, CAST 5)

### 4. Experiments, before and after

Nine for the board, each a separate file with its own switch. Worst frame in ms while zooming out, with all eleven NPC kinds:

| | as shipped | with the experiments |
|---|---:|---:|
| **Mac 1440, Safari's engine as Apple builds it (GitHub's Mac)** | **345** | **38** |
| **iPad size, the same engine** | **297** | **26** |
| **Phone size, the same engine** | **285** | **26** |
| Mac 1440, the same engine, **Classic** figures | **531** | **25** |
| iPad size, the same engine, **Classic** figures | **537** | **34** |
| Phone size, the same engine, **Classic** figures | **281** | **35** |
| Phone size, WebKit on our Linux machine | 190 | **28** |
| iPad size, WebKit there | 189 | **37** |
| Mac 1440, WebKit there | 216 | **47** |
| Mac 1440, WebKit there, **Classic** figures | 785 | **57** |
| iPad size, WebKit on GitHub's slower Linux machine | 624 | **88** |
| Mac 1440, WebKit on the same | 874 | **176** |
| Phone to large Mac, Chromium on the Safari path | 105 to 181 | **19 to 23** |
| Phone to large Mac, Chromium as Chrome runs it | 50 to 261 | **20 to 59** |

On GitHub's Mac the typical frame is then 16 to 17 ms in every gesture. That is the 60 frames a second you asked for. All rows with Enhanced figures unless they say Classic. On a 2560 Mac our Linux
WebKit gets from 300 to 132 and no further: there this machine needs up to 100 ms just to show a picture, which GitHub's Mac does in 17.

After zooming in the picture is sharp again in 0.5 to 1 s instead of 0.9 to 1.7, in portions instead of long freezes. At the menu after a match the board
gives back 130 MiB at iPad size. Two small visible faults of the beta are gone: an empty podium that travels with the zoom, and a thin dark line on the
sand.

**Half solved:** the camera's way to the next fighter. On GitHub's Mac E10 halves the number of frames over 50 ms. On a long way, far zoomed in, one or two of about 200 ms stay.
**Not solved yet:** the panels. E7 takes one cause away without changing a pixel and got back about a fifth of the loss on GitHub's Mac. The cost is in bringing the panels up to date, not in the look standing
there: with the updates switched off the match runs as fast as with the old panels (Mac size). What exactly is expensive, a profile on that Mac has to show. (REPORT 3.3 and 4.6)

For the Soldier, preparing moves while the player thinks takes the first strike from 246 to 11–14 ms, with identical pixels. (CAST 5)

### 5. The whole cast: size and speed

| | |
|---|---|
| All eight classes, generated gladiators, all 61 items, one quality level | **about 51 MB** (32 to 100), 39 in AVIF |
| The eight printed classes with their own kits | about 33 MB |
| Soldiers only, any equipment | about 13 MB |
| Until eight different gladiators stand in the arena | about 3 MB, or 1 MB if each item's guard pictures get their own sheet |
| Their first match, fought to the end | about 22 MB, loaded while playing. Later matches: nothing new |
| Memory, eight fighters, one striking another | about 11 MiB of the 20 allowed |
| Traffic | 10,000 new players a month fit in Amazon's free allowance. No reason to save |

(CAST 7. It replaces figures in the A12 assessment, listed in CAST 11.)

### 6. How it goes into the game

As a second kind of fighter in the existing page cache, under the existing setting *Fighter detail* and the existing off switch. Classic stays
the default and the fallback for everything that has no sculpted art. The look is read from the save and never written. No new saved field, no
migration, nothing sent online. (CAST 8)

### 7. What should come next

1. **Your device check**, part D first. It puts the rest in order.
2. **v1.18a, if part D agrees:** the panels, because v1.18 made them slower: E7, and what the profile finds. The two small fixes for Classic (E8, E9) change no pixel you can see and could come with it.
3. **v1.19, the board:** the zoom pictures (E3 with E4), then the sharp picture in portions (E2 with E1), then the memory (E5), then the gliding camera (E10, E6) as
   its own piece of work. Six zoom modules become one along the way.
4. **v1.20, the Soldier in the game's own loader**, off by default, in a separate beta. First with the art that exists.
5. **The other seven classes** only when that Soldier has passed on your three devices.

(REPORT 10, CAST 9)

### 8. Decisions

**Yours**

| | Question | My pick |
|---|---|---|
| 1 | Device check, parts A to D? | Yes, part D first: it concerns the beta you are testing |
| 2 | If part D shows the same: the panels and the two small Classic fixes (E8, E9) in v1.18a, the rest of point 7 in v1.19? | Yes, after the lead's and Astra's review |
| 3 | Soldier in the game's loader after v1.19? | Yes, in a beta of its own |
| 4 | Sharpness: today's Enhanced, or the finer one you judged in the study (1.6 times the download, twice the memory)? | Today's. Compare both on your iPad in that beta |
| 5 | Keep the Ultra level? | For Aulus and Cassius only |

**Astra's**: whether 48 shared pictures an item look good enough at close zoom ([reuse.jpg](reuse.jpg)) · the bare head with four layers · the 34 missing
poses · one rigid chest plate to measure · chest pieces for two or four body shapes · AVIF for the final library.

## Sync report

1. **What changed since my last session.** v1.17 is live. The v1.17a save fixes and the v1.18 beta were finished by Astra and the lead. The queue has a
   lead, claims and "done when" lists. My old branch `wip/v117a-saves` is superseded and should not be merged.
2. **What is outstanding.** Lead's and Astra's review of these two reports. Your recordings. From my older work: the probe for the wrong snake and corpse
   pictures in Safari, which waits for your go.
3. **What I own.** C3-perf and C4-cast, both delivered here. After approval: v1.19's board work and the engineering half of the Soldier.
4. **Conflicts and blockers.** No conflict with another session. The lead's Mac job on GitHub lets us measure Safari's engine as Apple builds it. An iPhone, an iPad or your own Mac is still out
   of our reach, and that is the one real blocker, for both items.
5. **Next.** The order in point 7.
