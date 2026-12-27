# Soldier Phase 2A · Art handoff · 26 December 2026

**Review status.** The owner approved Soldier art only. This topic starts at integration `be110e2`. Commit `0af143a` brings the isolated Phase 1.5 art study forward unchanged. Use the [rebuild instructions](README.md) for this phase. The next engineering step is separate. Hold the other seven classes and Manager integration for owner approval. The v1.18 beta remains frozen.

## Art delivered

The reference rig now follows all nine production clips. The 34 added keys cover five push-offs, seven planted turns, seven straight stops, nine recovery poses and six hit reactions. In total the rig supplies 69 pose keys in eight directions. The guard and held contact can share rendered pixels while retaining their original timing and identifiers. The last beat of the turn uses the next facing, matching 437. The rehearsal uses a fixed illustrative gait duration, independent of match speeds and rules.

Decimus retains his individual printed face. The generated head has its own scalp, short hair, and four selectable overlays for a beard, longer locks, healed scar and blue paint. The head bone drives each of them. Only visible samples survive the skull depth test. Rear views naturally omit some scar and paint layers. Printed faces, equipment, and hair have separate color treatments. The two example recruits use fixed outputs of the game's pure portrait generator. Identity persistence, save handling and Manager recruitment belong to the later engineering trial.

The rigid lorica takes its scale pattern, shoulder bridges and rolled edging from the owner's Scaled Chest Armor token, cell 8. It rides the chest bone. The chest straps come off with the plate on, and the belt sits behind its lower edge. Gladius and pugio share the calibrated right-hand grip. The scutum follows the braced left hand. All of these are visual options in a study. No equipment rules are inferred from them. The class card and original equipment files are unchanged.

## Recommendations for Claude

- Keep pose-specific art for the reference. On the specialist's [reuse comparison](https://github.com/Dsoto1/arena/blob/wip/opus-fighter-perf/docs/audits/claude/perf-c3/reuse.jpg), the 48-view helmet and head look close enough to test. The shield's rim changes width, the sword tip shortens and a greave turns sideways in the worst comparisons. For those, use 96 candidate orientations with the original hand and forearm occlusion retained. Compare blades at contact before accepting any reuse. Keep flexible straps, tassets and belts pose-specific. No 48- or 96-view substitution was baked into this reference.
- Fit the chest to each of the proposed four torso shapes unless two share the actual surface and socket positions. There is one tested shape here. Avoid stretching a rigid breastplate across different builds. Measure it on the other shapes before choosing a cheaper layout.
- The 104 px/m set corresponds to the highest native tier. Only the still inspection set uses 298 px/m. Keep the chosen quality on phones. Leave the review-only detail pictures and reference fighters out of the production budget.
- The next isolated trial should first check the fixed-kit control against the same views in Lineup. Then compare the layered export using a separate proposed composed-actor validator and loader. Check first appearance, first attack, cached drawing, memory after repeated matches, and zoom on actual Apple hardware before recommending any rollout. Maintain Classic as the default. Preserve the owner's original token and avatar art.
- The approved Soldier set covers these two one-handed blades, the tested scutum, and the fitted armor shown. Other weapon families, throwing, left-hand attacks, injury variants and additional body shapes are open. A single layer order cannot represent every possible interleaving of two optional pieces. Inspect the sword crossing the shield, far forearm and belt at close zoom.

## Measurements

**Images.** All 552 directional views rendered without a clipping exception. The 69 keys resolve to 66 distinct source poses. The 129 motion pages are 9,716,700 bytes. With the compressed proposed manifest (130,004 bytes) that makes **9.85 MB** for this Soldier study with all its pictured options. This does not include the separate detail pictures, references, stage, viewer or proof. A match would request a subset. This bake includes pose-specific equipment, so do not extrapolate the full cast by multiplying this number by eight. The largest individual page takes 2.36 MiB decoded. Idle plus the two largest transient pages totals 6.70 MiB.

**Fixed control.** The independent print proof generated 33 lossless WebPs for Decimus plus scutum. All 552 decoded cells match their Pillow composites exactly, with at least 46 pixels of free margin before cropping. Production `FighterPages.validate` accepted the supplied profile and Ultra sheet. This separate 14,902,197-byte diagnostic is deliberately lossless for comparisons. The reference copier checked both existing fighters against 436 and preserved the two original sets of 69 × 8 rectangles, mapping by clip position.

**Codec trial.** On a single 12-view plate at 104 px/m, rendered straight from source, including idle, attack, raised shield, profile and face details, I compared the raw plate to three encodes against sand. At quality 80 the crest and fine scales held up well. AVIF is worth a device test. Keep the WebP reference for now. The peak alpha change needs checking on stacked parts.

| Encoding | Bytes | Mean absolute RGB error on covered pixels | Peak alpha error |
| --- | ---: | ---: | ---: |
| WebP 92 | 124,802 | 4.353 | 0 |
| AVIF 75, 4:4:4 | 97,166 | 2.970 | 15 |
| AVIF 80, 4:4:4 | 107,517 | 2.633 | 15 |

**Viewer.** [Final measurements](checks/phase2a.json) are single sequential runs over local HTTP on the Linux x86-64 Cloud computer at 390 × 844, DPR 2. Chromium 156 and Linux WebKit 26.5 each exercised all 69 pose keys in the lineup, verified 16 distinct generated feature combinations from the front, swapped kits, rotated, sparred and exercised the 2/4/8 benchmark. Zero live compositions during playback in both. The idle pair of inspection views initially requested 183,902 bytes of Soldier images. The measured Soldier peak was 9.08 MiB of source canvases plus temporary decode reservation and 6.87 MiB of composites. The lineup loads reference sheets separately and is for visual comparison only.

| JavaScript work | Chromium | Linux WebKit |
| --- | ---: | ---: |
| Eight cached draws p95, 60 samples | 0.20 ms | 1.00 ms |
| Pose composition p95, 245 samples | 24.70 ms | 29.00 ms |
| Slowest composition | 84.80 ms | 761.00 ms |
| Time before actions in this test | 110–709 ms | 260–758 ms |

New-pose work remains too slow for the middle of a turn. Include preload, decoding and full-frame measurements in the loader experiment. The WebKit 2/4/8 benchmark still observed 6, 2 and 3 frame intervals over 50 ms. A separate run under contention saw an individual WebKit composition take 1,944 ms. These are study timings on a virtual Linux machine. They cannot establish physical Safari performance.

**Verification.** The minified game page was byte-identical to integration. Smart regression dry plan reviewed, fighter regressions `tfitArt` and `tfitDuel` passed 2/2 with two workers via local HTTP. Chrome blocked the initial file-URL duel run. The offline deployment-helper test passed with mock clients. No full game regression, deployment, Manager or real-device test was performed. Visual checks covered board and close views, the turn, strike, block, recoil, plate, and generated faces on phone and desktop layouts. No original asset changed.
