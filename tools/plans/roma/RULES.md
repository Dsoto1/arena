# What a wounded gladiator can still do

A24-limbs · 29 December 2026. Reference for the Roma prototype and a future game integration. Printed page numbers refer to David Soto’s *Flavius Rule, Magnus Edition* (2026), supplied by the owner. Only the small printed player tracker is used in this scene. The PDF stays outside the repository.

## Read the resolved action

In the recorded Last arm duel, Aulus throws Vesper on turn 2. His right hand is empty, but he still has a right arm. Cassius has no legs, yet moves one tile and fights with his right hand. The last hit on turn 19 leaves Aulus with head 2, chest 6 and two legs at 5 each. His last arm reaches zero. He falls with **18 HP elsewhere**. Cassius is the sole survivor.

The same seed without those initial injuries gives a different result. This scene uses a replay of the engine, including its carry-in option. Neither the artwork nor the viewer chooses who wins.

| Printed rule | Implication for the board | Source in the game |
| --- | --- | --- |
| Health, severance and elimination, p. 13 | Wait for the Health Elixir decision. Show the limb loss only after damage resolves. A head **or** chest at zero, or both arms lost, causes elimination. Leg loss alone never does. | `src/core/03-engine.js` · `hurt`, `isDead`, `eliminate` |
| Movement and actions, pp. 13–15 | One base move remains with no legs. Use the actual movement result including gear and event modifiers. A lost limb precludes tunneling, pushing and toppling. The study's Move button previews a single tile. | `mvMax` and the existing action checks |
| Attacks, pp. 13, 16–19 | Use real available attack sources and hand sockets. No weapon, armor or shield may float at a lost limb. A surviving empty hand can punch. An attached Thracian shield can defend and has no shield attack. | `src/core/04-rules.js` · `attackSources` and `armUses` |
| Drops and player tracker, pp. 13 and 21 | Drop the item and the corresponding limb card through the existing game logic. The player tracker on the tile and the trophy awarded to a victor have different purposes. One corpse pile owns the drops. The body is visual, with no second object to loot or block movement. | `eliminate` creates a pile with `owner`, `sev`, `r`, `c` and `retiredOut` |
| Regrowth, pp. 13 and 20 | Blessings of Hygeia regrows a previously lost limb. Rebind the new hand without restoring the dropped item or removed armor. | `src/core/328-v101fx.js` · `FXF.hygeia` |
| Fate and missio, pp. 54–57 | An eliminated fighter can appear again under the relevant conditions. Reconstruct injuries from the next event's actual entry state. | Existing event setup and persistence remain authoritative. |

## Where the renderer needs work

1. The fitted path in `src/board/437-fitted.js` currently excludes any loss. The older path in `src/board/311-v100anim.js` rejects a second missing limb for animation. Feed the resolved limb flags into a supported pose set before choosing that fallback. Use the recorded armament separately. Left and right are the fighter’s anatomical sides, even when the camera turns.
2. Keep a character’s position, collision, available actions and legal target highlights tied to the game. A seated lunge or hop is a pose offset within an action. It cannot buy another tile of reach. Keep crowd and combat feedback at the actual hit and hand anchors.
3. When the game eliminates a fighter, play one collapse with the final limb pattern. Keep the pose on the correct tile and use that pile’s `sev` through `src/board/404-v107corpse.js` and the existing decal layer. Honor retirement and removal separately. Reuse the game's own tracker and cleanup timing. The prototype shows one example mosaic for either side.
4. The game must also handle new gear, shields breaking, card saves and regrowth, online views, changing facing, and the other fighters. The scene proves two kits and one injured duel. Its separate pose sheets are unsuitable for multiplication across the whole cast and all gear. Share the body animation and bind compatible equipment, cap residency, then profile on physical Apple hardware.

## What was verified

The offline checker runs the recorded CPU duel, checks the uninjured seed 6 baseline and exercises the game on detached copies of its initial state. None of these tests writes a save.

* For each of Aulus and Cassius, 12 combinations can live and four are eliminated. All 32 were checked for attachment, armor, movement, legal attack sources, severed equipment drops, active status and winner eligibility.
* For each of the 24 living cases, separate head and chest hits take the corresponding location to zero. Together with the eight armless cases this gives 56 checks for exactly one corpse on the right tile with the correct anatomy.
* Each fighter keeps each possible final hand in turn. A lethal hit with a Health Elixir available saves the last arm. The Hygeia effect restores the other arm at 4 HP with no armor or weapon and an available punch. These are engine checks. The duel contains no card save or regrowth animation.

With the game built, run the following from the repository root. Both comparisons must be identical.

```sh
D=tools/plans/roma
node "$D/source/limbs/check-limbs.cjs" . | cmp - "$D/limbs.json"
node "$D/source/limbs/check-limbs.cjs" . --record | node "$D/source/featured.cjs" | cmp - "$D/last-arm.json"
```

For the offline 3D pose source, see [condition poses](source/limbs/README.md). For the browser tests and memory budget, see the [Roma notes](README.md).
