# A12 Soldier · art and engineering review

20 December 2026 · Astra · follow-up to Claude's `docs/audits/claude/a12-cast/ASSESSMENT.md` on `wip/astra-oversight`. The owner authorized the isolated Soldier study only. The full cast remains proposed.

## Recommendation

Keep the sculpt, original tokens and shared-rig approach. Do **not** scale the pose-specific gear sheets across the cast. They provide a visual reference against which we can check smaller, reusable pieces. My next gate, subject to approval, would still be the Soldier. Compare rigid views on the helmet, belt, blade and shield against these frames, then profile a warm and a cold exchange on the owner's hardware. Only price the rest after that comparison.

Decimus reads best from the front three-quarter angle. The elevated view hides much of the face under a helmet. Keep recognizable guards, color, silhouette and the ability to inspect without a helm. I would give each printed class a distinctive guard, retaining shared locomotion, with the owner's drawings in the equipment UI. Keep the returning Aulus and Cassius options through beta review. No production selection has been made.

## Measured here

One athlete rig, three looks, 35 unique frames × 8 facings. Eight toggle or weapon thumbnails use the original artwork. The four clips have 1/8/15/15 samples with reused endpoints. Values below use decimal bytes for transfer and 4 × width × height for decoded RGBA. The comparison removes heads and all removable pieces and holds pose, scale and WebP quality constant.

| Package | Bytes with raw JSON | Idle WebP | Idle RGBA | Largest page RGBA |
|---|---:|---:|---:|---:|
| Flat base, skin and tunic | 3,514,840 | 104,392 B | 1.13 MiB | 2.20 MiB |
| Same geometry split by material | 4,771,137 | 140,632 B | 1.38 MiB | 2.41 MiB |
| All three heads and gear options included, 41 motion pages | 10,522,041 | 302,272 B | 2.47 MiB | 2.995 MiB |
| Extra fitting stills, eight individually requested views | 670,643 | 663,830 B across 8 | 16.24 MiB across 8 | 2.18 MiB |

- Splitting the base, skin and linen raised packed size by **35.7%**. That supports Claude's *percentage* for planning. The proposed anatomical split still needs separate measurement. The plinth is repeated, and 35 poses are only a subset of the 69. Do not claim a 5.5 MB full-body result from this experiment.
- The two opening fitting views request **170,072 B** of fighter WebPs. The opening page inventory totals approximately **1.11 MB** including both raw indices, floor, gear, code, CSS and bundled fonts, excluding the optional class card. A first spar requests up to another 1,287,212 B in idle, attack-2 and block-6 images before the paired detail stills. No measurement here is a CDN billing figure.
- Each action is prepared before motion. Peak accounted sources (including reservations) were **19.79 MiB** under 20, finished poses **7.999 MiB** under 8. Eight normal-resolution idle composites used 1,358,640 B combined. These bounds are tight. The display canvas, scratch tint surface, separate floor, image decoder copies, GPU and other game layers are outside those counters. Measure total process memory on device.
- Export was automatic after modeling. Initial rig setup and 35 eight-direction poses took about 3m20s on this shared Linux worker, followed by about 66s packing. The extra detail views used a second rig initialization and a few more seconds packing. Historical two-body full bake under different load was about 16m36s. Neither measures the time to create new art.

### Browser checks

Playwright on Linux, 390 × 844 at DPR 2. The optional on-device test issuing 60 zoom draws for each count gave the following results. See [Chromium](checks/chromium.json) and [WebKit](checks/webkit.json). Times are JS submission measurements in milliseconds. Zero samples are below timer granularity.

| Engine | Cached draw p95 for 2 / 4 / 8 | Intervals over 50 ms of 177 | Mixed composition median / p95 | Slowest mixed draw |
|---|---:|---:|---:|---:|
| Chromium 156 | 0.30 / 0.40 / 0.40 | 0 | 2.10 / 28.30 | 61.20 |
| WebKit 26.5 | 1 / 2 / 1 | 3 | 1 / 13 | 28 |

The mixed run includes the larger stills, turns, kit changes and clip preparation. Cached zoom is inexpensive in isolation. New pose latency has outliers. One Chromium mixed draw crossed 50 ms and the three long WebKit frame intervals include OS and browser scheduling. This evidence does **not** clear the Safari performance gate. Test actual iPhone, iPad and Retina Mac Safari with the live renderer, eight fighters plus NPCs, pinch reversal and 20 consecutive event disposals before acceptance. A static floor cannot expose the original zoom coverage issue.

## Engineering response

**Assessment sections 4, 6 and 9** Keep 42 MB as an optimistic planning line. If the 22 MB bodies exclude separate 15–25% tint masks, allow an extra 3.3–5.5 MB once, for a working range near 45–50 MB with a 60 MB stop. Do not add masks again when using tinted material layers. The measured 10.52 MB for one partial study illustrates the cost of repeating equipment. Class guard and far-side cost remain estimates. Allow ≈0.75 MB per flat attack family per body as a starting estimate and remeasure with depth. Four bodies imply 2,208 unsplit pose views, up to 896 extra views for two 14-pose attack families, and 768 class-guard views before reuse. 61 items at 16 views begin at 976 renders, plus 48 per chest item that needs four fits. Left and right fittings and damaged limbs require explicit review.

Recount the old cold duel with images as well as JSON. The four Enhanced idle pages plus three manifest files total 446,956 raw bytes in the reference set. The quoted 0.17 MB covers approximately the indices. A 2.391 MiB stride page × 1.5 would decode to 3.59 MiB, so split before shipping. Twenty 0.35 MiB items plus eight 0.50 MiB composites would be 11 MiB if put in the same 8 MiB pool. Account sources and composites separately and reserve in-flight pages.

**Assessment section 8** These are my design recommendations for Claude. Implementation still requires approval.

| Items | Position | Direction |
|---|---|---|
| 1, 2, 4 | Accept | Shared skeleton, stable mounts, clean bodies, unchanged clip lengths and contact sample. One body proven here. |
| 3 | Change | Recheck the full pose set, plinth reuse and tint storage before freezing 5.5 MB or 100 kB idle. Even the flat control narrowly missed 100 kB. |
| 5, 6 | Change | Use depth for limb crossings. Avoid a second set of color masks when a layer already carries alpha. Compare the reference against true far/trunk/near groups. |
| 7, 8 | Accept | WebP and hard limits of 2048 px per side and 3 MiB decoded per page. Split pages between poses first. |
| 9 | Change | Favor Enhanced and a derived Standard. Defer new Ultra work. The separate inspection resolution is for judging art only. |
| 10 | Accept for integration | Keep the production schema and validator. This lab's index is deliberately separate. |
| 11, 12 | Accept | Base cut and block, at most two additional attack families after costing, and class-specific guards only. |
| 13, 14 | Change | Start at 16 views for rigid parts. Compare against these hand, brim, edge and shield views before freezing. Up to four chest fits. One fit for other rigid pieces is a goal. Require exceptions for visible clipping and asymmetry. |
| 15, 16 | Accept | Twelve-number transforms and per-pose order. Validate all production mounts and bounds. This export captures only the mounts needed for the study. |
| 17 | Change | Require fingers in front of the shaft. A depth-cut grip or a small finger overlay is acceptable when tested from the far side. |
| 18, 19, 20 | Accept | Keep linen with the body. Reserve separate soft layers for a signature mantle or similar defining cloth. Limit composition to 16 and retain the owner's flat custom drawings. |
| 21 | Change | Keep head/hair caps, verify face readability and view count at actual board zoom before freezing. |
| 22, 23 | Accept | Tint shared materials. Derive from existing identity data without new saved fields or seeded game RNG. Synthetic IDs demonstrate stable looks only. |
| 24, 25 | Change | Keep 60 MB and 6 MB first-play gates. Revise the planning range above. Bound source and composite pools independently. Check actual peak including detail and masks. |
| 26, 27, 28 | Accept for integration | Keep physical-device and reduced-motion gates, Classic and Off paths, versioned assets, validation and immutable cache policy. No deployment in this phase. |

**Approval boundary** There is no approval for other classes, a new beta, changes on the integration branch, or release. Claude can review this evidence and the cost implications. Astra retains visual direction and art creation.
