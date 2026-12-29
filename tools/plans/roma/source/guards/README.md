# Roma shield attacks and evasions

These four tracks use the articulated Roma duel figures. Both fighters brace, drive through the lead shoulder while drawing the weapon arm back, and recover to guard. The dodge shifts the torso off the line of attack while keeping the soles planted. The bake checks elbow direction, wrist angles, mounted gear, garment clearance, collisions and footing.

## Bake

Use the trusted Flavius rig checkout at 02126c571045a21212c4cf39231195e6131af1a2, Node 24, @napi-rs/canvas 0.1.100, sharp 0.35.5 and g++ for C++17. Point the third argument at the existing Roma prototype with duel.json, aulus.webp and cassius.webp. The packer uses its rendered defender poses to compute contact.

```sh
bash build.sh /path/to/flavius /path/to/empty/output /path/to/roma
```

Append `check` to verify the articulated frames without rasterizing. Only guards.webp and guards.json belong in the prototype. The 64 frames share 58 atlas entries, with a combined decoded size of 11.18 MiB in RGBA8.

## Playback

Use the existing Roma duel draw function. Let H be standing height in pixels. For the attacker a = guards.aulus or guards.cassius, play a.clips.bash from frame 0 through 20. Synchronize frame a.contact (10) with the opposing fighter's block[10]. Place the actors' ground anchors a.spacing × H apart during the impact, with Aulus on the left. Draw the defender last. The contact spark belongs at the attacking actor's anchor plus a.impact × H. The packer measures this point along opposing alpha silhouettes in the shield band, allowing a single source pixel of overlap. The separate a.clips.dodge runs from 0 through 10, with deepest evasion at frame 5.
