# Roma · Aulus and Cassius

A21-roma · 29 December 2026 · Standalone art and movement prototype for owner review.

Serve this directory over HTTP. From this directory run `python3 -m http.server 3000 --bind 127.0.0.1`, then visit `http://127.0.0.1:3000/`. The page needs its sibling files. No game build, account, storage or network service is involved.

### Watch and direct the exhibition

* Select **Ringside** to follow the action. Drag to pan, pinch or scroll to zoom and use the fit control to return. **Day** and **Night** switch the lights without restarting the exchange.
* Tap Aulus or Cassius on the board or in the header. Each new cue replaces the next request. The current move finishes first. A repeated attack alternates between an overhead strike and a rising cut.
* Select a spectator on the two red benches or use the arrows. Read their allegiance, lead a cheer, toss a Health Elixir or throw a stone. A throw starts once the recipient reaches the section’s quadrant. Look for the catch above the shield, the recoil and the response from Flavius.
* Space plays or pauses, S cycles speed, period steps 1/30 second, A and C cue attacks, N changes lighting, Z follows the action, Escape fits the arena, arrows select a spectator and R restarts. Reduced motion starts paused and removes the contact shake. Sound effects are optional.

### Inspect the foreground seating

Append `?view=stands` to open the south aisle close up, or `?view=stands&light=night` to inspect it by torchlight. Fit the arena to return to the whole board.

The near terraces now rise away from the arena rail on both wings. The red rows, six steps in each flight, stone supports and 16 near spectator positions share the projection in terraces.js. The back row is higher than the front one. Draw the upper bench lip in front of the lower spectators before drawing the back row and its standards. The two base paintings still contain the earlier foreground underneath. Use the assembled scene for thumbnails and captures. The terrace geometry is drawn once at load for each lighting setup.

### Art and action

The original paintings establish the daylight, night illumination and gallery. The upper crowd is fixed. The two active rows on all four sides remain clear of painted spectators. Each of the eight sections has four named people with separate poses, timing, hand positions and loyalty. The seated silhouettes are roughly three fifths of the height of a standing fighter. A raised arm can extend above that. The far balustrades and near standards cover the seated figures at the front edge.

The two printed kits use the existing Flavius articulated models. The pose source, offline 3D raster pass and packing scripts are in [source](source/README.md). Each fighter has ten clips with 144 pose samples. The two atlases store 262 distinct images. Tracks include a wind-up, fast weapon travel, a shared contact pose, a brief hold, recoil, a planted recovery and cloth follow-through. The weapon sweep samples the tip and grip. Sparks use the shield contact point, which can be short of a sword's tip. The standing height in stage coordinates is 127. The lighting changes the surrounds, fire, shadows and reflected light on the figures.

This is a **choreographed exhibition**. It illustrates a selection of crowd actions, not the entire spectator turn. No decisions about movement, economy, seating changes, targeting rules, damage, healing or Crowd Favor are written back to a match. The painted labels, grid and spacing are visual guides. Actual board projection, entrances, every legal seat, sight lines, occlusion and hit testing would have to follow the rules engine in a playable implementation. Only one facing pair and these two kits were baked. Nothing here is imported by the game or its release helper.

### Reproduce the checks

With Playwright and its browsers available, leave the local server running and use

```sh
node check.cjs chromium http://127.0.0.1:3000/
node check.cjs webkit http://127.0.0.1:3000/
```

Both passed in Linux. The smoke test checks uphill elevation, its projected direction, symmetry and two seats per tier. It exercises the UI, lighting switch, camera, pause, restart, all 32 seat hit tests, 64 throw paths checked for target, quadrant and receiving pose, four paired contacts on frame 10 and 50 seconds of simulated choreography. It checks page errors and duplicate IDs. Separate visual checks included desktop, portrait and landscape layouts. The offline pose check evaluated 288 frames. All passed the elbow check. The game build passed its syntax check, the regression selector ran in dry mode and the mocked deployment tests passed. No release or broad game regression was requested.

### Cost and limits

The complete browser files total 6,945,343 bytes including the optional sound effects. The two whole fighter sheets would occupy about 55.6 MiB decoded, plus about 12.7 MiB for the seats. We copy distinct poses into small surfaces once to avoid repeatedly sampling large sheets. The fighter and seat crops contain about 58.5 MiB of raw RGBA pixels combined. The original sheets and scratch surfaces can overlap during startup. The two paintings, cut rail masks, Flavius, active throw cache, viewport, browser overhead and GPU copies are additional.

Linux headless tests still showed uneven frame pacing, especially in WebKit. Neither 60 fps nor physical Mac, iPhone or iPad performance is established. Judge the stand scale, character of the animation and response timing here. Re-test frame pacing, worst-case decoded memory and zoom on target devices before considering game integration.

### Asset provenance

* Pinned rig source for the offline bake is `wip/astra-fighters` at `02126c571045a21212c4cf39231195e6131af1a2`. Point `source/build.sh` at a separate checkout of that revision. This prototype branch contains the rendered sheets for playback.
* Run `node source/bake-fans.cjs` from a copy of this directory with the dependencies named in the source notes to regenerate the crowd atlas and metadata in fans.js. Flavius is a separate illustrated figure in box.js.
* The marble pillar, vessel, effects and fonts match the game's assets. See the [Marcellus SC](../../../docs/licenses/marcellus-sc-LICENSE.txt) and [Alegreya Sans](../../../docs/licenses/alegreya-sans-LICENSE.txt) font licenses.
