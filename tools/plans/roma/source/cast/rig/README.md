# Roma injury study · offline source rigs

The renderer starts a **fresh Node process per actor**. It reads the original sculpt, joints, hand mounts and motion tracks from three trusted checkouts of this repository. The browser only needs the baked output. Do not include the source rigs, VM, canvas or sculpt checkouts in a web bundle.

## Pinned inputs

Use these Git revisions in separate worktrees. Only read access is needed.

| Variable | Revision | Path relative to that worktree |
| --- | --- | --- |
| `T` | `02126c571045a21212c4cf39231195e6131af1a2` | `tools/plans/poser/aulus` |
| `P` | `3476648a9540934c4589e6fa5c86e2bcca02c51c` | `tools/plans` |
| `C` | `b2487bc736ff33521886167a96b7e3c7663e7d94` | `tools/plans/cast-five` |

`T` must remain in its source tree because the loader also reads that revision’s `assets/three93.js`, `assets/tok93.js` and `src/board/311-v100anim.js`. Keep these revisions pinned. The palette overrides in `actor.cjs` target the declarations in these scripts before the VM runs them.

Test environment was Node 24.22.3 with `@napi-rs/canvas@0.1.100` available to Node. For a clean local test set absolute paths and run from this directory.

```sh
export T=/path/to/fighters/tools/plans/poser/aulus
export P=/path/to/cast2b/tools/plans
export C=/path/to/roma/tools/plans/cast-five
node check.cjs thraex
node check.cjs cornelia
```

The check exercises the profile’s 69 sampled keys and serializes an idle mesh. Each invocation builds a new full-resolution token, so run sequentially on a busy workstation. You can also pass the generated tag of a seat in `../../../cast/manager.json` to check that seat’s source pose, weapon fit and palette.

## Bake interface

```js
const { loadActor } = require('./actor.cjs');
const h = await loadActor('tullia', {
  weapon: 'gladius', skin: '#a86b43', hair: '#e07a2a', dye: '#c0433a'
});
const sample = poseActor('52', { mask: 13 });
equipActor(true, false);
// Resolve support, missing limbs and board facing here.
const mesh = matchMesh(THREE93, h.api);
```

Wrap the example in an async function in a CommonJS file. The VM exposes `THREE93`, `hero` (the same object as `h`), `poseActor`, `equipActor` and `matchMesh`. Use one of these lowercase actor IDs.

| Actor | Right hand | Left hand |
| --- | --- | --- |
| decimus | gladius | free |
| tullia | axe | free |
| don | trident | free |
| varinius | pugio | free |
| thraex | sica | Thracian shield |
| cato | rudis | free |
| trajan | hasta | free |
| damnatio | sling | free |

- `loadActor('tullia', {weapon:'gladius', ...})` uses the Tullia sculpt on the fitted sword grip, with Cassius’s sword motion and an independent free left arm. A plain `tullia` uses the axe timings. Generated portraits contribute six-digit hex colors for skin, hair and dye. The portrait, clothing and hair shape come from the chosen body fit. For the six other classes pass the class’s source actor and `fem:true` to fit the same female sculpt on the class’s own skeleton. The class keeps its hand geometry, equipment, animation and effect sockets.
- `poseActor(key, options)` accepts numeric keys, walk `w0` to `w7`, guard `g*`, hit `h*` and the remaining profile keys. Each new call resets gear visibility. Set `R:false` or `L:false` with that call or call `equipActor(held,guard)` afterward. Hiding Thraex’s board hides the bar in his hand too. The original elbow, wrist, collision and twin socket checks run on his authored pose before the external injury and grounding pass.
- `hero.tip` is local to `hero.right`. For effects, transform that point **after** applying support, body rotation and any other scene transforms. The sample’s `tip`, `grip` and optional `release` are world points at the initial pose, before those transforms. Check the weapon’s visibility before emitting effects. The handedness of the original rig is preserved.
- Trajan and Damnatio’s original hands carry the grip and finger loop respectively. `field.cjs` adds a three-dimensional spear and moving sling for the offline bake. For the spear pass `tiles:1` for the close thrust, `tiles:2` for long reach and the injury `mask` for seated clearance. The original track reserves key 53 for the bent elbow at close range and 52 for the extended arm. Use the matching contact key for both contact cells.
- The loaded sling stone stays in the pouch through key 52. At that key `sample.release` is the stone center. Start projectile motion from the transformed center. On 53 the loose cord opens and the stone vanishes, staying absent through recovery. `spent:true` suppresses the stone from the start. For a dropped or lost sling hide the whole right-hand mount.
- `mask` alone does not remove geometry. The outer bake applies limb masks and balance, resolves falls and selects the tracks. No rules or saves are loaded by these helpers.

## Generated Manager seats

Run from the parent directory. The independent tests and dry run need only Node. They do not load sculpt sources, start workers or render assets.

```sh
node --test rig/manager.test.cjs
node rig/manager.cjs --check
node rig/manager.cjs --check /path/to/another-manager-tape.json
```

To bake, set the three source paths and dependencies above, then point `LIMBS` at `tools/plans/roma/source/limbs` in the Roma checkout. Use the parent renderer’s native addon or export `RASTER` as its fallback executable.

```sh
node rig/manager.cjs
```

The default input is `../../cast/manager.json`. An optional positional path selects another tape. The default output is `../../cast`. Choose a separate `OUT` directory for another tape to avoid stale sheets with the same first name. Use `OVERWRITE=1` when rebaking changed inputs in place.

### Fits and limits

The planner reads two generated seats with IDs 0 and 1. It takes the recorded seat for facing, the creator look for skin and hair, and the player color for cloth. It checks every recorded state before the first worker starts. Names are labels only.

| Manager class | Supported body and action |
| --- | --- |
| soldier | Male Decimus or female Tullia with fitted gladius and sword choreography |
| amazonia | Female Tullia with axe |
| slave | Don or female fit with trident |
| royalty | Varinius or female fit with pugio |
| hero | Thraex or female fit with sica and optional Thracian shield |
| veteranus | Cato or female fit with rudis |
| venatore | Trajan or female fit with hasta |
| damnatio | Damnatio or female fit with sling |

The female fits use Tullia’s body, portrait, ponytail and Amazon outfit in the creator’s colors. The six new fits leave the source class’s weapon sockets, digit spacing, shield bar and strikes in place. Hair swing follows the second strike window used by these classes. The original Soldier and Amazonia fits keep their own timing. A male Amazonia, an inconsistent recorded sex, an unsupported offhand or a different weapon fails planning before workers start. A missing limb or lost item suppresses the corresponding gear. A missing item never triggers a replacement. A creator’s unique face, hairstyle and wardrobe are outside this palette-based fitting step.

### Rig checks

From the parent directory with the pinned inputs, run the six new fits one at a time. No sheets are produced.

```sh
for actor in thraex don varinius cato trajan damnatio
do
  node rig/fit.cjs "$actor" || exit 1
done
```

Use `node rig/fit.cjs thraex --light` for a quicker smoke test. This builds a coarser body surface in the test process. Both modes run all 69 poses with the actual class weapons, check hair motion and all 16 visibility masks, then serialize one posed mesh in memory. Full resolution is the default for the renderer and for `fit.cjs`.

### Output selection

`require('./rig/manager.cjs')(tape)` returns a flat list of jobs with source model, tag and render options. Each job carries a seat `side`, palette, weapon, `guard`, `empty`, `entry` and a deduplicated `order` of masks encountered for that fit.

Mask bits 1 and 2 denote missing left and right arms. Bits 4 and 8 denote missing left and right legs. At entry all missing limbs are treated. Keep a separate running `treated` mask for each seat, initialized from that seat’s first mask. On each recorded state use `treated &= mask`, then `fresh = mask & ~treated`. A regrown limb immediately leaves the treated set. If lost again it receives a fresh dressing even when the other limbs stayed treated. Continue tracking treatment across weapon changes and collapse.

Unique, safe first names become lowercase tags. Duplicate, reserved and unsafe names use a deterministic `generated-…` identifier. Append the applicable suffixes in this order.

1. `-empty` for a dropped right weapon on an intact arm.
2. `-guardless` for a lost Thracian shield on an intact arm.
3. `-fresh<N>` when the fresh loss mask is nonzero. Use decimal for N.

An absent arm needs no equipment suffix. The first occurrence of a tag sets `opts.entry` to the still-treated mask. Because every mask grouped under that tag has the same fresh bits, the renderer can use `mask & ~opts.entry` for all of them. The worker writes one `<tag>-<mask>` JSON and WebP pair per requested mask.

In the included replay Publius enters at mask 9 and later loses his remaining leg. His sheets are `publius-9` and `publius-fresh4-13`. Cornelia starts and stays at `cornelia-13`. A viewer must follow the same treatment history and equipment rules when selecting tags for another tape.

### Worker reuse

The CLI calls `plan.sessions(plan(tape))` to group jobs by seat. Each seat loads its sculpt once, even if both seats use the same model. A multi-variant session puts every sheet job, including the initial one, in `options.variants` as `{tag, opts}`. A single variant keeps the ordinary worker arguments. After loading the actor the worker iterates `options.variants || [{tag, opts: options}]` and draws each variant using its own options. The planner validates all expected output files after each session. `--check` still reports the flat list and starts no workers.
