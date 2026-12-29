# Flavius Rule · art checklist

I would finish the five model and animation jobs and twelve paintings, then stop for a playtest. The last 32 items are optional. A model job includes its poses and directions. A painting can supply several crops.

## Reuse first

- Use the current portraits for Lanista setup, feature samples, the Council and saved careers. Use one neutral seal while loading or after a network error.
- Use the eight current fighter fronts and eleven NPC fronts for selection, briefing and supported board loading states. Keep the settings for image resolution separate from art style.
- Use the existing team, school, promotion, Council and armory scenes in secondary roster, offer, contract and rival-house windows. Use the barracks painting for its advisor.
- Use existing training, sparring, rest and shared-meal art for the four winter camp choices. Reuse icons for weekly tasks without changing task identifiers.
- Keep the owner’s hand-drawn equipment, avatar, printed tokens, cards and rule imagery. Preserve user-created sculpts. No new anatomy, weapons or gear rules are required.

## Models and animation · 5 jobs

Finish the places where current board poses cannot be used directly.

- [ ] **City and yard walkers** (8 class sheets). Re-render the eight fighters without pedestals for the forum and training pair. Keep all eight directions, footfalls, and the player’s own custom tokens.
- [ ] **Main menu show** (22 strips + Zora). Reuse the eight class rigs and six NPCs. Add opening flourishes, kneeling and Commodus raising his weapon. Keep the spear and sling in hand. Give Zora her flight pass. Four beasts also walk in the city.
- [ ] **Injury poses** (1 shared kit). Support left and right arms and legs on all eight printed rigs. Check combinations, grip and stance against the actual injury state. Keep the silhouette and board rules clear.
- [ ] **Arena crew** (3 roles). Create matching movement for the sand attendant, guard and Charun. Preserve the rake, carry, whip and mallet actions.
- [ ] **Spectators and townsfolk** (6 shared looks). Reuse the seated, standing, cheering and walking figures in both stands and forum. Preserve the tunic tint masks. Bake the sheets in advance to keep zoom light.

## Core paintings · 12 paintings

Start with Winter Quarters. Each row is one new source painting. Keep headings, scores, currency and faces live.

- [ ] **Winter courtyard** (Winter Quarters). Snow on the tiled roof, a smoking brazier and a training post. Use it for the overview, navigation and next season.
- [ ] **Laurel ceremony** (Winter Quarters). A wreath about to be placed on a champion. Share it with the awards and renown rooms.
- [ ] **The quaestor’s desk** (Winter Quarters). Wax tablets, a balance and lamplit coins. Share it with the accounts room and the Clerk.
- [ ] **Winter Classic** (Winter Quarters). A cold arena at dusk, braziers and one lit gate. Reuse for the final invitation.
- [ ] **Festival procession** (Event setup). A procession under standards, musicians and spectators. Let the five festival badges determine the specific occasion.
- [ ] **Missio** (Event setup). A lone fighter at the gate before the first trial. Insert the chosen class portrait and current stage over the scene.
- [ ] **Tournament draw** (Event setup). Lots on a table with rival standards behind them. Leave space for the bracket and live entrants.
- [ ] **Victory** (Results). Petals falling onto a raised weapon. Reuse behind a champion, a season win or a record.
- [ ] **The verdict** (Results). The crowd waiting on Flavius. Keep the outcome ambiguous until the game resolves Fate.
- [ ] **Legacy** (Annals). A retired belt, an empty bench and a carved name tablet. Use for retirement, memorials and the close of a career.
- [ ] **The workshop** (Creator Studio). One wide sculptor’s atelier with five focal areas for Overview, Fighters, Gear, Arena and Tools. Reuse crops across the editors.
- [ ] **The gathering hall** (Online). Two houses arriving beneath opposing standards. Make a quiet central area for live player names and connection status.

## Optional expansion · 32 pieces

Order by value to repeat players. Create a pilot for each family before authoring the entire series.

- [ ] **Generated fighter variation** (4 body builds). Two additional male and two additional female builds on shared equipment sockets. Assign by existing identity. Keep named heroes distinctive and avoid a full bake for each weapon combination.
- [ ] **City skylines** (12 panoramas). Syracusae, Verona, Arles, Capua, Thysdrus, Roma, Nemausus, Pompeii, Leptis Magna, Uthina, Pola and Puteoli. Reuse for Imperium, the Road and host weeks. Start with the harbours of Puteoli and the skyline of Roma.
- [ ] **World dispatches** (8 illustrations). Politics, military, economy, famine, earthquake, plague, trade and eruption. Use small ink illustrations across News, the Acta and letters.
- [ ] **Festival emblems** (5 seals). Ludi, Saturnalia, Asclepieia, Vulcanalia and Fors Fortuna. Overlay these on the shared procession scene.
- [ ] **First lessons** (2 introductions). One opening each for arena play and Manager Mode. The steps continue to demonstrate actual gameplay.
- [ ] **Hall of trophies** (1 interior). A bronze-lit gallery behind the existing trophies. Keep their live engraving, metal choices and custom shapes.

## Scope and source checks

- The v1.18 integration branch at d3b91cc8f5 is the inventory baseline. This is a production proposal from source and asset inspection, with targeted browser checks of portrait flows. Unchecked items have no build or deployment approval implied.
- Modules 436–438 and 460 define eight printed classes, Aulus and Cassius, eleven NPCs, and the current weapon motions. 311 and 437 identify the four limb states that still bypass the fitted figures.
- Modules 282 and 402 use 140 menu cells and 576 city cells across 30 existing sheets, about 1.17 MB combined. Those 716 cells are a reference for repacking, not a new illustration count or a delivery estimate. Zora is separate.
- Modules 238 and 313 cover three cleanup roles and six spectator sheets. Keep these pre-rendered. Compare network size, frame pacing and peak memory on Safari before integration.
- Manager artwork already includes 19 department and shared backgrounds, 27 action images, 32 facility views (eight buildings in four states) and four Promote images. Modules 413–415 assemble eleven Winter Quarters rooms. Four new scenes fill the gaps alongside existing department artwork.
- Modules 02, 10, 18 and 32 supply the city, festival, event and Studio group counts. Use native artwork for the thirteen printed event cards and existing animated Flavius reactions.
- Resolve 19 miniature previews and old loading images before commissioning new models. Verify a cold start, a blocked download, a saved career, an equipment change and a mobile resize. A visual check on real Apple hardware remains part of acceptance.
