# Live backlog (parked and open ideas; nothing here is built until Virgilante pulls it into a release)

Cut down on 2026-12-24 (decision 8 of that date). The full earlier list, every line as it was, is kept in `archive/backlog-2026-12-24.md`.
Shipped items were removed from this file only; the plan of record is `ROADMAP.md`.
Rule: an item leaves this file only when it ships or the owner drops it.
Module comments in src/ that cite a section of this file by name (for example "PUSH ANIMATION", "v1.0 HIT FEEDBACK") mean the archived copy.
Each line: idea · where it came from · date.

## Approved, not built
- Lobby invite link `#join=<room>` into the existing lobby · approved 2026-11-06 (his 6a), scheduled after v1.19 (decision 6 of 2026-12-24).

## Parked by the owner
- Online: Stakes matches, referee replay, more events (only after the Classics play well online), reclaim a seat a CPU took (partly built v0.84) · v0.79+ · PARKED until the arena has players (his 6a, 2026-11-06).
- Online Ludus: real per-lanista draft over the network before the horns (his pick C, v0.98) — Ludus is kept out of online until then · 2026-10-08 · PARKED until the arena has players (his 6a, 2026-11-06).
- Player listings in Flavius's Auction (only if the economy is healthy; cooldown, floor price, Flavius' cut) · v0.84 decision.
- Babylon.js arena: any Babylon work is a LATER release; the look-only prototype stays in tools/plans/babylon100/ · his notes 2026-10-11.
- The safe build split (≈25% that moves without changing wrapper order; the full core + lazy chunks split was dropped as risky) · his pick B 2026-11-13; moved to a later version 2026-12-19.
- Perf, later list: Manager morph-patching, arena panel render rate, wrapper-drop review · his B, 2026-10-11 (script split = the build split above).

## Ideas never approved
- Event Designer: water / doors / more than 3 rounds / zone sizes other than 13·9·5 (the custom event data has no fields for them) · v0.94 report · 2026-10-07.
- Event Designer full step-by-step wizard (deferred v0.54) · old.
- Hot seat: Guest in Manager bouts (the later hot-seat list) · tools/plans/hotseat-next.md.
- Armor/avatar: bonus-AP links, severed-limb drop · open since v0.73.

## Unclear (one question each for the owner)
- Play Now setup: city/modifier header aligned to the map width · old. Q: the Play Now screen was rebuilt in v1.0 and v1.05; is this still wanted, or drop it?
- Leftovers from the October 2026 3D builder round (2026-10-12): forum gladiators could use 311's class sheets (313 rendered its own stand-ins); boar and crocodile are not rendered (not NPCT); Commodus spawn strike has no attack pose; wrapped net drawn in the fx layer (over pieces in front); sheets on the site ≈ 11 MB (maybe lower quality); on-device Studio/online sheets not tried on a real GPU/Safari. Q: any of these still bothering you, or drop the list?
- Token modeller polish: emblem / damage / wraps / lacing extras in 3D; 3D token ~20% shorter than flat tokens (may be a fix — check in play) · v0.93 follow-ups · 2026-10-07 (his call 2026-10-10: v1.0). Female body, gripping hands and severed sheets shipped in v1.0. Q: are the extras still wanted?
- Online: pose step inside the online creator; Domus showcase/slot cards show the 3D token · v0.94 report · 2026-10-07 (his call 2026-10-10: v1.0). Q: seen in the game, or still missing?
- 3D poser + equipment overhaul: five releases after v1.07, order + checkpoints decided (p1a–p6a, q1a q2a q3a; tools/plans/poser) · his brief 2026-10-17. Q: Astra now makes the Enhanced fighters (A12-cast, proposed 2026-12-20), which overlaps the poser releases not yet built: drop those, or keep them?
- Domus slots: a coin-only 5th slot (proposal: also needs Domus rank Ludus Magnus 3000) · his A2, 2026-10-11, he asked for thoughts. Q: yes or no?
- Studio designers frame job (267-v99designers): restart now or v1.0? · v0.99. Q: still wanted?
- Match Week "This week" card with 3 bout tiles: asked in v0.98, never answered (walk button + road strip built instead) · Q: drop it?
- Online 9b/9c: re-test the frozen client / results waiting with two real windows · 2026-10-09. Q: done?
- Profile page blank in his build (v0.99): could not be reproduced; the page now shows a reason and a reference code instead · v0.99. Q: seen again since?
