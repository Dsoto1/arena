# Board art for Aulus, Cassius and the arena cast

This branch targets the v1.17a candidate. The older [fighter study](https://github.com/Dsoto1/arena/tree/35522d40f4bb61c9ef0827fd9330d970f79cf1c8/tools/plans/poser/aulus) is a source of artwork. Its preview harness, automatic moves and storage overrides are absent from the game.

## Try it

Build with `BUILD_REQUIRE_MIN=1 sh build.sh` and serve the repository over HTTP. Open `flavius-arena.html`. Under Settings → Graphics → Pieces, leave bases on and select Enhanced in Fighter detail. Open Play Now → Aulus vs Cassius, optionally select Add two bears, then choose either fighter. You go first. The opponent uses the normal CPU. Leaving practice restores the previous menu and keeps the previous match available. No practice entry goes to the seed cache, career, autosave or table save.

Open [the comparison viewer](compare.html) on the local server to inspect every NPC beside its previous version. Use the arrows to rotate or advance one frame at a time.

Classic is the default. The HTML share and local file mode retain the original figures. The setting is a local graphics preference. It has no bearing on a roll, a turn, a saved character or an online command. `flavius_fittedoff=1` in local storage disables the art after reload. `flavius_duel439off=1` independently hides the practice option.

## What the board draws

- The two practice roles identify Aulus and Cassius in either seat. Outside practice the starting axe and Thracian shield identify Aulus, the gladius and Shield of Achilles identify Cassius. The first matching pair can also introduce a fighter later. The renderer remembers the profile for that player object through disarms, throws, empty hands, trades, shield breaks and quality changes. A fresh non-practice save without any identifying kit may still need a match before the renderer knows who it is. Costumes retain the study's armor and colors.
- The original paired images return with the signature loadout. For any other hands see [Changing hands](#changing-hands).
- A lost limb, personal sculpt, transmitted online look, or disabled bases uses the native path. The original board also draws the piece while the first image loads. The equipped shield's actual use count distinguishes saving the shield from blocking, including the last use. The hit event aligns contact after a choice.
- The native event controls movement, targeting, glides, damage and death. The new pages supply poses and eight viewing directions. The board keeps its original lighting pass and contact shadows. The NPC directional shadows use the existing silhouettes, so outlines can differ at high zoom. The separate equipment diagram and character portraits retain their original art.
- Leo and Leaena, Ursa and Brutum, Valencia and Moechus, Glykon and Arenosus, Zora, Tholo and Commodus have 20 poses each. One standing pose, six walking frames, five attacks, three reactions and five falling frames give 1,760 views. The spider swarm remains an effect. Studio creatures keep their own art.
- Fighter and NPC loaders share the existing board clock. The next move and adjacent combat pages can load while a turn proceeds. A cold or evicted pose may show the guard briefly. A missing first image keeps native art available. A failed quality change keeps the previous working set. An idle board needs no new animation loop.

## Costs

All files are checked in and load from the existing relative asset root. The three original fighter sets together occupy 53,910,360 bytes. The shared hand variants add 8,072,114 bytes on disk. The NPC set adds 8,342,161 bytes. Classic requests none of these sets. The hosted game requests a manifest and the relevant views as they are needed. It does not unpack the full roster. Standalone packaging skips this directory.

| Detail | Fighter cache | Additional shared NPC cache |
| --- | ---: | ---: |
| Classic | 0 | 0 |
| Standard | 10 MiB | 14 MiB |
| Enhanced | 20 MiB | 14 MiB |
| Ultra | 36 MiB | 14 MiB |

Limits include decoded RGBA area and in-flight reservations per active cache. They exclude browser overhead, transient buffers, the existing board and its original art. A switch briefly retains the previous fighter cache while new guards decode. NPCs share one quality across the three fitted levels. Idle views stay resident. Other views are evicted in order of last use. Old bodies use a resident final pose or the existing lying still. Inspect `Fitted437.stats()` and `Wild438.stats()` in the browser for this match. A request count or memory bound is not a frame rate measurement.

## Changing hands

The original rig renders 69 different strips per fighter without the two hand props. Each strip has eight directions. A transform for each hand and the shield travels with the pose. Standard, Enhanced and Ultra share this single set at Enhanced resolution. Load the manifests and the idle images for eligible fighters with the original guard images. Request the relevant action and direction on demand. All pages share the existing memory and concurrency bounds. On a missing pose the idle grip matches the displayed idle image. If the alternate guard cannot load, use native art for changed hands.

446 maps built-in items to vector silhouettes. Custom equipment can share a family shape. Long weapons may cross a forearm at extreme angles because depth is resolved per hand. Swapping gear keeps the fighter's own movement style. There are no separate swing clips for each weapon. No changes to the equipment diagram or save fields.

To regenerate, point `study` at `tools/plans/poser/aulus` in the original study checkout at `35522d40f4bb61c9ef0827fd9330d970f79cf1c8`. Use the study's Playwright/Chromium setup, libwebp, Node and Python with Pillow. Keep the working strips outside the game.

```sh
g++ -std=c++17 -O3 -fopenmp "$study/match-raster.cpp" -lwebp -o "$scratch/raster"
node tools/art/arena/bake-bodies.js "$study" "$scratch/raster" "$scratch/strips"
node tools/art/arena/check-bodies.js "$study" "$scratch/strips"
python3 tools/art/arena/pack-variants.py "$scratch/strips" "$scratch/hands1"
diff -qr "$scratch/hands1" assets/fighters/hands1
```

## Reproduce the art and verify the game

The fighter study's pack step produces a directory with `manifest.json` and WebP pages. Import from that folder using `node tools/import-fighters.js /path/to/packed`. The importer refuses to overwrite different art in v1. When publishing replacements, use a new directory name in both the packer and loader so old HTML keeps working.

NPC baking uses the in-house Three rigs in `tools/plans/look100` and the shared CPU rasterizer. Run from the repository root with Playwright Chromium, a C++17 compiler with OpenMP, libwebp and Python Pillow. Use an empty staging directory. Pass NPC keys after the binary path to redo specific characters. Pack the complete eleven-character source folder together.

```sh
workdir=$(mktemp -d)
g++ -std=c++17 -O3 -fopenmp tools/art/arena/match-raster.cpp -lwebp -o "$workdir/raster"
node tools/art/arena/bake-npc.js "$workdir/poses" "$workdir/raster"
python3 tools/art/anim100b/pack-npcs.py "$workdir/poses" "$workdir/wild1"
node tools/import-fighters.js --check
BUILD_REQUIRE_MIN=1 sh build.sh
node tools/ci/testlist.js
node tools/smartreg.js --dry
node tools/smartreg.js -j 1 tfitArt tfitDuel tv101f tv100bs tv107p tv115s
```

The bake rejects clipped poses. The packer validates all images before publication. Compare the staged pack to `assets/fighters/wild1` before updating the runtime reference. On a Linux image with only the libwebp 7 runtime, use `-l:libwebp.so.7` in the compile command. The browser needs none of the bake tools.

For integration, check a low-memory phone and WebKit with bases on and off, a long mixed roster, repeated quality changes, a shield break, and a resume after leaving practice. Keep Classic as the default pending owner review.

## Local board checks, 18 December 2026

Chromium exercised the minified game over HTTP. Opening the Enhanced practice duel with both bears requested 645,765 bytes of new art (two manifests and six WebP files). Taking Aulus from (7, 2) to (6, 5) and striking Ursa brought that cumulative file size to 1,470,831 bytes. The walk crossed two viewing directions. The attack and all three hit poses appeared. Decoded page peaks were 12,058,964 bytes for gladiators and 3,242,504 for NPCs. The cache recorded 11 fighter and 5 NPC lookups while pages were still cold. Those lookups can show a standing pose during part of the first movement. No image requests failed in that run.

These are file sizes for this route and sums of image dimensions multiplied by four. They exclude the main game, headers, older assets and the rest of browser memory. They give no guarantee about device FPS. One older cold-walk scene showed four distinct walk frames after preloading the active seat. The overlapping movement, effect and projectile check removed 17 duplicate paints while all three effects finished.

The preview uses the built game, temporary browser storage, Enhanced detail and the Add two bears box selected. It lets the owner choose either seat, then zooms toward the duel on desktop. The branch retains the normal menu, save storage, Classic default and unchecked box.

A separate render-only fixture showed two, four and eight gladiators with all eleven NPCs simultaneously. The fighters repeated the two eligible kits with independent equipment. The number of resident fighter pages stayed at eight in that fixture. NPC idle views peaked at 9,223,196 bytes. This verifies image sharing across seats. More unique costumes will require their own measurement.
