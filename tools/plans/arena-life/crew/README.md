# Arena crew

The three workers use the athlete skeleton, hands, boots, face sculpts and offline renderer from the printed cast. The attendant wears an ochre sash, iron collar and linen wrap. The guard has a bronze galea, horsehair crest and segmented cuirass. Charun wears a horned funeral mask and indigo mantle.

The original motion targets come from `tools/art/clean96/crew.js`. The baker solves hand placement in the skeleton’s coordinate frame, builds each two-handed prop through the palm sockets and places the working edge against the ground. The game still paints the cart, ropes, carried objects and effects. Its cleanup phase order, tick and movement code are unchanged.

## Rebuild

Run these commands from the repository root. The bake needs the three Git objects pinned in `rebuild.sh`, Node with Playwright Chromium, C++17 with OpenMP and zlib, and Python 3 with Pillow. All modelling happens offline. The temporary directory holds the extracted source and eight-view strips.

```sh
scratch=$(mktemp -d)
bash tools/plans/arena-life/crew/rebuild.sh "$scratch"
node tools/plans/arena-life/crew/check.cjs
```

The generated output is the three `assets/crewLife_*.webp` sheets and the matching rectangle table in `src/board/238-v96clean.js`. Keep the four files together. The original crew96 images remain available for historical builds. The current game draws each new role as its sheet loads. No runtime rig or mesh data is required.

## Checks

The renderer rejects clipped geometry. Packing verifies elbow validity, cart handle alignment, rake contact, the mallet strike, pose order and saved alpha. The browser check renders every packed cell, checks its bounds and transparent gutters, verifies motion modes and cold-load behavior, and ensures transient crew records neither cast pillar shadows nor invalidate the static lighting cache.

| Worker | Poses | Views | WebP bytes | Sheet |
| --- | ---: | ---: | ---: | --- |
| Sand attendant | 11 | 88 | 394,220 | 809 × 1,071 |
| Charun | 5 | 40 | 237,712 | 1,001 × 682 |
| Guard | 4 | 32 | 177,056 | 640 × 649 |

Total transfer is 808,988 bytes, up from 239,978 bytes. Tight packing reduces the RGBA footprint from 9.04 to 7.49 MiB at 72 pixels per metre. This estimate excludes browser decode workspaces and GPU copies. Run the existing `tools/tests/tv96c.js` against the rebuilt standalone page for whole-show timing.
