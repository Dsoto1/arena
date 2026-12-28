# The five printed fighters of 28 December 2026: bake sources

Astra's sculpts and offline bake for Varinius, Thraex, Cato, Trajan and Damnatio. Taken from her branch `wip/astra-cast-five` (features
`d862ced79a` to `b9626be61f`), where the studies, galleries, recordings and staging scripts stay.

- `*.js` sculpts, `atelier.js`, `bake.cjs`, `render.cpp`, `diagonal.json`, `*-tips.json`: the bake (see her README on that branch for the commands).
- `python3 pack.py <fighter>` checks a sealed pack. `python3 pack.py <fighter> <work>` writes `assets/fighters/<fighter>-staged`; then
  `node tools/fighter-packs.js --seal <fighter>` names the folder after its content and updates 436 and the deploy list.

What became of the staging: weapons drawn live = `src/board/460-castgear.js`, their timing = `src/board/437-fitted.js`, memory rules = `436`,
hand gear = `446`, checks = `tools/tests/tfit*.js`.
