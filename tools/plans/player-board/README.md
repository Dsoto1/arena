# Player board review

This is a private design study for the owner of Flavius Rule Arena. The owner drew the avatar and armor on an iPad. Preserve that artwork, how the pieces fit and every existing body location. The new arch, wreath, lettering and controls belong to the surrounding player board.

## Try it

- Open the generated site over HTTP. Choose Aulus or Cassius. A narrow window shows one board at a time. Switching between Original and Revised keeps the same equipment.
- Use the toolbar to put on or take off the helm, hit or repair the chest, and break or refit the right bracer. Hover over a location or tab through the revised rows to find the matching body area. Sound is optional. Reset restores the selected fighter.
- The two comparison panels are examples from the same rendered seat. Their printed game controls are inert. The toolbar changes detached samples only. Its examples do not grant actions or items in Arena.
- **Play practice** starts a fresh, unrecorded duel with the selected fighter. Open `practice.html` directly for the seat picker and optional bears. Use the ordinary game controls inside the match. Reloading discards the practice session. Use the browser's Back button to return to the comparison.

## Build and verify

Use the A7-board branch's build prerequisites from [CLAUDE.md](../../../CLAUDE.md). Run these commands at the checkout root in a shell with Node 24 and the build tools available. Choose a fresh private directory outside the checkout. Keep the generated site on its own local origin.

```sh
BUILD_REQUIRE_MIN=1 sh build.sh
scratch=$(mktemp -d)
npm install --prefix "$scratch" --ignore-scripts playwright@1.62.1 \
  @fontsource/marcellus-sc@5.3.1 @fontsource/alegreya-sans@5.3.1 @fontsource/ibm-plex-mono@5.3.2
export NODE_PATH="$scratch/node_modules${NODE_PATH:+:$NODE_PATH}"
"$scratch/node_modules/.bin/playwright" install chromium
node tools/plans/player-board/pack.js "$scratch/site"
python3 -m http.server 8545 --bind 127.0.0.1 --directory "$scratch/site" &
server_pid=$!
node tools/plans/player-board/check.js http://127.0.0.1:8545/ "$scratch/shots"
# Stop the local server after review
kill "$server_pid"
```

Use `node tools/plans/player-board/pack.js "$scratch/site" --skin` to refresh just the review pages, styles, scripts and frame art after a full build. Rebuild fully after game or capture changes. Keep the generated game copy, samples, fonts, licenses, asset copies and screenshots out of Git.

## Implementation boundaries

- `pack.js` copies the built game and assets. Only the copy gets temporary browser storage, disabled IndexedDB and BroadcastChannel, a same-origin connection policy, Enhanced graphics and a practice shortcut. The two original seat captures exclude the review script and styles. The comparison uses the game's desktop sidebar rules inside separate frames so the SVG clip paths stay local. The phone comparison is a narrow view of this sidebar.
- `panel.css`, `arch.svg` and `wreath.svg` style the existing player panel. Only weapon label text moves within the avatar. `panel.js` watches completed renders, pairs locations and animates changes with no writes to game state. It honors reduced motion and the game's animation setting. The comparison has its own optional sounds. Practice follows the game audio settings.
- `check.js` compares the two panels across the eight loadouts for each fighter. It checks the source images, transforms, stats, keyboard and pointer behavior, motion, layer cleanup, narrow layouts and equipment changes during practice.
- Keep the review wrapper and example controls out of the shipped game. Before integrating any panel treatment, review it with the owner, test more fighters and longer translations, check mobile drawers and accessibility on devices, and profile redraws in real matches.
