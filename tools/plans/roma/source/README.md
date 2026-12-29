# Roma duel artwork

Two original, horizontal combat tracks for Aulus and Cassius. This offline bake poses the game's articulated humans, garments and attached gear in 3D. It uses the rig from the Flavius source tree with tools/plans/poser/aulus, including match-raster.cpp, match-cape.js, the model assets and src/board/311-v100anim.js.

## Build

Run with a trusted source tree. Dependencies are Node 24, @napi-rs/canvas 0.1.100, sharp 0.35.5 and a C++17 g++. Run `bash build.sh /path/to/flavius-source /path/to/empty/output`. To run the pose checks without rendering, append `check`.

The output directory contains intermediates. Only duel.json, aulus.webp and cassius.webp go into the prototype. Both mattes are transparent. Provide ground shadows separately. At full resolution both atlases occupy about 55 MiB decoded, excluding any additional browser surfaces or device texture copies.

## Draw a frame

Use a common height parameter H for both actors. For actor a, clip name and zero-based frame index i, follow this convention.

```js
const f = a.clips[name][i];
const s = H / f.unit;
ctx.drawImage(atlas, f.x, f.y, f.w, f.h,
  X - s*f.ax, Y - s*f.ay, s*f.w, s*f.h);
const at = ([x, y]) => [X + x*H, Y + y*H];
```

(X, Y) is the ground pivot, with positive Y down. Apply at to f.tip, f.grip, f.shield, f.chest and f.catch. The first two coordinates of each f.feet entry give its ground projection and the third is its sole clearance in metres. Aulus faces right, Cassius left. Keep the other fighter a distance of duel.spacing times H away horizontally during shield contact. Draw the defender last on the contact frame.

The attack and attack2 tracks meet the synchronized block at a.contact, frame 10. The former strikes from overhead, the latter sweeps out of a crouch. Use f.tip for trails, then at(a.impact) on the attacker for shield sparks. The sword edge contacts before its exact point. The separate hit clip is a full-body recoil. Frame 6 of catch takes an offering on the raised shield so neither hand needs to release its grip. The taunt lifts the weapon overhead. Idle and walk loop without a repeated endpoint. Launch and stop bookend a walk cycle.

## Verification

The bake checks wrists, elbow direction, garment clearance, attached gear, body collision and a grounded foot. 288 evaluated frames produced 262 distinct atlas entries after exact duplicate removal. The atlas packer leaves gutters around each frame. Combat timing, effects, gifts and scene lighting belong to the prototype.
