# Roma unshielded fighters

Aulus and Cassius keep their original weapon timing, foot placement, camera and clothing. The empty arm protects the chest in guard, counterbalances a strike and drops as the weapon is raised in salute. The dodge follows the existing guards track. The visual rig omits the entire shield, its grip and straps. Equipment decisions belong to the game.

## Rebuild

Use the trusted Flavius rig checkout at 02126c571045a21212c4cf39231195e6131af1a2, Node 24, @napi-rs/canvas 0.1.100, sharp 0.35.5 and g++ for C++17. Point the third argument at the existing Roma prototype with duel.json.

```sh
bash build.sh /path/to/flavius /path/to/empty/output /path/to/roma
```

Append `check` to verify all 190 articulated poses without rasterizing. The bake checks elbow direction, wrist angles, mounted weapon, collisions, footing and garment clearance. The packer compares each original clip's tip, grip, chest, feet and scale exactly against duel.json. Only bare.json and bare.webp are needed at runtime.

## Draw

Use the normal Roma scale and anchors. For each fighter, the atlas contains idle (16), attack (21), attack2 (21), hit (11), taunt (15) and dodge (11). Both attacks meet the same blade contact at frame 10. Dodge reaches its deepest evasion at frame 5. The bare hand uses a wrist marker named `hand`. There is no shield or catch marker. The original contact offset is relative to the attacking fighter's anchor. When the defender loses the shield, use the defender's chest to set the distance to the weapon impact instead of the shield spacing.
