# Beasts of the arena

[Watch Ursa, Leaena and Moechus in Roma](arena.mp4) · [Full board](roma.jpg) · [Night](night.jpg) · [Previous art](before.jpg) · [Same scene with the new pack](close.jpg)

![Aulus and Cassius with all six animals on the sand](close.jpg)

## What changed

The cats gather low and reach forward. The bears shift their weight back to raise their forequarters before a swipe. The wolves take a quicker, narrower stride and snap forward. Different coats, a layered mane, articulated jaws and the placement of the ears and tails help identify each animal on small tiles. Shadows travel with planted paws. The health bar clears the highest shoulder during the whole attack.

![The six new sprite sets at rest, walking, striking and fallen](gallery.jpg)

Each animal has one rest, six walking poses, five attack poses, three hit reactions and five fall poses, with eight views of each. The sheet shows individual crops enlarged for inspection. Use the board views for relative sizes. The animation uses the existing game clock and combat events. No new gameplay action, turn, spawn, attack, targeting, damage, save or network rule.

## What the recording shows

The lineup is staged in a disposable local build of Roma Practice with the real board, 32 interactive spectators and the six named animals. The fixture placed Aulus and Cassius, made the defenders CPU-controlled and selected three attackers in sequence. A regular Practice duel does not spawn this lineup. The game ran pathfinding, attacks, defenses and damage through its own `npcAct` function.

| Game clock | Actor | Result |
|---|---|---|
| 1.20 s | Ursa | Hit Cassius for 3 |
| 2.95 s | Leaena | Hit Aulus for 6 |
| 4.65 s | Moechus | Missed Cassius |

The camera moves from 1× to 2.25×. All three activations completed with walk frames and attack0 through attack4. The 7.5-second H.264 capture has 150 frames at 1648 × 1134. The fixture stepped the clock, allowed page decodes to finish and recorded the game canvas. Playback speed cannot establish hardware frame rates. No deployed build or saved match was used.

## Art and memory

`tools/art/arena/fauna.cpp` constructs the articulated meshes and bakes the eight facings with the fighter camera and lights offline. [Rebuild instructions](../../../../tools/art/arena/pack-fauna.py) reuse the existing NPC packer. The browser draws a cropped sprite. Paws are already transparent around the edges, bypassing the old plinth cuts and their scratch canvases. Players can still turn the stone bases on. Stills and menu fronts use the matching idle view.

| Measured from the two packs | wild1 | fauna-bec0920f |
|---|---:|---:|
| WebP files for the six animals, all directions and poses | 4,390,122 B | 4,417,030 B |
| WebP files for the six idle pages | 228,070 B | 246,316 B |
| Six decoded idle pages, RGBA | 5,280,880 B | 3,707,612 B |
| All 11 idle pages plus two largest action pages, RGBA | 14,231,804 B | 11,479,176 B |

The new folder is 4,506,082 bytes including one 89,052-byte index. It is additive on disk so older builds can still resolve wild1. Matches fetch the shared index and the pages they need. The six idle pages save 29.8% decoded memory with an 18,246-byte increase in compressed idle art. The full set of 102 WebPs grows 0.6%. The other five records retain their original URLs and metadata. The snake-specific renderer, Zora, Tholo, Commodus, custom creatures and Classic assets are unchanged. Existing directional sun and torch shadow sheets are also unchanged. The local paw shading is new.

The 14 MiB limit covers decoded NPC pages. It excludes retained corpse crops, browser decode overhead, the arena, human fighters and GPU allocations.

## Checks for the lead

[Standard Democritus opening in WebKit](standard.jpg) uses the actual feature branch, seed 438, with no actor overrides. Each browser requested the index, two wolf pages and two bear pages. The two snakes remained on their existing 468 path. No lion page was needed before a card release. After the initial load, ten zoom changes from 1× up to 2.1× and back caused zero further requests for this pack and no page errors in Chromium or Linux WebKit. Peak usage in this opening was 2,221,472 bytes.

The local strict build, pack digest and manifest checks, test registry, offline deploy helper tests and seven targeted Chromium tests passed. The latter were tfauna438, tfitDuel, tfitArt, tfitCast, tfitSeats, tfitGear and tfitAhead. The new tfauna438 fixture exercised all six actors and Tholo, checked targeting, optional bases, walking, attacking and taking hits, and peaked at 14,610,404 of 14,680,064 bytes in both Chromium and Linux WebKit. This is a cache stress test. Mac Safari and physical iPhone and iPad performance remain unmeasured.

An early local run was stopped to replace the first art pass. This environment blocked the file URL in tv107g. The [targeted GitHub run](https://github.com/Dsoto1/arena/actions/runs/53037190965) on 5108795d passed all 11 tests on the first try, including tv107g, tv100bs, tv106d and tprops468. This is separate from a full release run.

### Reproducing the captures

Use a local checkout with the usual Playwright setup. Run the first two checks on the feature build. The last two need the combined Roma Practice build, Chromium and ffmpeg. The captures here used the gameplay code of 84ece1da plus the two new runtime modules from 5108795d and its art, built in a temporary directory. The capture scripts exercise a disposable local game. No Roma code is part of the beast feature.

```sh
checks=docs/audits/astra/fauna/checks
out=$(mktemp -d)
OUT="$out" node "$checks/opening.cjs"
OUT="$out" PW_BROWSER=webkit node "$checks/opening.cjs"
OUT="$out" DPR=1.6 FRAMES=150 FPS=20 node "$checks/roma.cjs" /path/to/combined/flavius-arena.html
node "$checks/review.cjs" "$out/day/sequence.json"
OUT="$out" DPR=1.28 LIGHT=night node "$checks/roma.cjs" /path/to/combined/flavius-arena.html
```
