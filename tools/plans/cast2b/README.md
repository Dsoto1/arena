# Tullia Maxima and Don Retiarius · Phase 2B

**For owner review.** Five miniatures at equal scale on a captured practice board. Aulus and Cassius use their existing Ultra pages during motion. Decimus uses the Phase 2A gladius and scutum proof. Tullia and Don are new articulated figures on the same studio rig. The page rehearses motion with its own clock. It has no turn logic, game registration, save access, production asset changes or deployment step.

## What to look at

- **Amazonia** has a distinct athletic build, swept auburn hair and circlet. The layered cuirass follows the crossed bands on the armor token. Her right fist has the cestus and carries the axe. Watch the opposing arm make room as the cut comes through.
- **Slave** has an iron helmet, ochre veil, a fitted galerus and a long right-hand trident. The fork is turned across the grip so you see three points in front guard. Compare the thrust from the side. The net is a separate card.
- **Digital kit** opens with the game's final starting loadouts for the two new figures. **Printed kit** adds Tullia's left-hand falcata and exchanges Don's lower-leg wraps for upper wraps. The distinction matters after the late overrides in 315-v100bal and 103-v74. The comparison leaves the original three in their reference equipment. The owner's illustrations and game data are unchanged.
- **Board** shows tile scale. **Lineup** brings the same five closer. Tap any miniature or name to inspect it. Drag or use the arrows for eight angles. Try Walk, Turn, Strike, Guard and Hit. Change speed, pause, or drag through contact. Reopen with `?board`, `?printed` or `?fighter=don` / `?fighter=tullia&printed`. Use `?printed&strike` to pause the group at contact and `?fighter=don&strike` for the reach of the trident.

## Scope and next decision

The new models use a custom grip frame on the original hand bones, an axe arc and a trident extension. Pose IDs and phase lengths come from 436. The final turn faces the adjacent direction. The off-hand blade and leg variants are separate, depth-tested masks in the same page as the underlying pose. The close inspection idle uses a larger render. On playback the viewer loads just the chosen motion, direction and required transition sheets. The generated study folder includes every direction for review. Its total size is not a shipping budget.

These are reference fits. They do not equip arbitrary loot or change generated fighters. The practice steps show a short illustrative travel distance. Manager, a production loader, arbitrary swaps, real match performance and physical Apple-device checks remain separate. Keep the beta frozen. Wait for the owner before further art or integration.

## Equipment plan for the lead

The eight digital starting kits share 18 armor designs and nine held designs. The complete regular catalog has 32 armor designs (9 head, 9 chest or belt, 6 arm or hand, 8 leg) and 25 held items (22 market plus 3 Arena Chest). Count a design once even if it can be worn on both sides. Two severed-limb items and the lyre need separate handling. The Chariot card is UI only.

1. Compare these two against Decimus at board scale. Check the new reach, hand silhouettes and leg differences with the owner. Use the existing printed art and current game IDs as the references.
2. Propose Hero (Thraex Murmillo, sica and Thracian shield) and Royalty (Varinius Gracchi, pugio) next. Their initial kits add four armor and three held designs beyond the first three printed classes. Their guards also test curved cuts and a short grip. A scutum is an optional fit.
3. Follow with Veteranus, Venatore and Damnatio. Finish the remaining starter fits, then cover the other 14 armor and 16 held items plus exceptions. The estimates count distinct designs. Some reference pieces already exist.
4. Use one board fitting per design wherever body, side and silhouette allow. Refit chest, shoulders, hair clearance and any visibly different grip. Share motion by reach and grip, keep hand and forearm occlusion and validate swaps in the actual animation. Preserve the owner's drawings on the player board and in the equipment UI. Reuse the fitted library for generated fighters. Avoid exporting an atlas for every outfit. Measure the active kit, changed pieces, warm zoom and a crowded board on iPhone and iPad before adopting a runtime scheme.

## Rebuild offline

Use the full topic checkout. The unchanged Phase 2A tools live next door in [soldier](../soldier/README.md). Dependencies are Node with Playwright Chromium and WebKit, Python 3 with Pillow 10.3+, ImageMagick 6, g++ with OpenMP and zlib, and the pinned Aulus studio. Run from the game root.

```sh
git worktree add --detach ../cast-studio 35522d40f4bb61c9ef0827fd9330d970f79cf1c8
study=tools/plans/cast2b
scratch=$(mktemp -d)
sh "$study/make.sh" ../cast-studio/tools/plans/poser/aulus "$scratch"
python3 -m http.server 3734 --bind 127.0.0.1 --directory "$study/public"
```

In a second terminal run

```sh
node tools/plans/cast2b/verify.cjs http://127.0.0.1:3734/ chromium
node tools/plans/cast2b/verify.cjs http://127.0.0.1:3734/ webkit
```

The floor script starts a local practice duel, hides its transient layers, captures the arena and records projected tile centers. The verification script accepts an optional existing output directory for screenshots. Keep screenshots local. Generated pages stay in the ignored public directory.

## Verification on the review branch

- Both new rigs completed all 69 keys in eight directions, giving 1,104 motion views and 16 additional high-resolution idle views. The renderer checked all frame boundaries. During baking, the hand checks covered both of Tullia's mounts and Don's trident. All elbow checks passed. Peak absolute wrist flexion and deviation were 2.2° and 2.3° on Tullia, 4.1° and 3.1° on Don. The most positive arm collision depths were −0.059 and −0.053 respectively. These checks do not measure collisions between different fighters.
- The new pages round-trip losslessly. The review maps 70 keys per fighter across five fighters and eight directions. All mapped rectangles fit the 283 image pages. The initial lineup uses five detail images totaling 663,950 bytes. With the close arena, code, metadata and three fonts the initial file set is about 1.56 MB before HTTP compression. All directions and clips together use 15.17 MB for Tullia and 14.78 MB for Don. These are offline visual references. Loading an entire class library up front would be too expensive.
- The game baseline at `e3c22e8f3d` rebuilt byte-identically in a separate local directory with `BUILD_REQUIRE_MIN=1 sh build.sh` (8,969,265 bytes). The smart dry run selected 104 of 455 tests. Scoped Chromium tests `tfitArt` and `tfitDuel` both passed serially on loopback HTTP. The offline deploy-helper test passed with its mocked services. No full release suite ran.
- The viewer passed in Playwright Chromium 156 and WebKit 26.5 on Linux, including both equipment sets, idle rotations, movement, turn, strike, guard, recoil, playback, inspection links and viewports from 320 to 1440 pixels. The first WebKit resize run lost the nameplates at tablet width. Percentage placement and an explicit resize repaint corrected it on retest. Physical Safari and match performance are unverified.
