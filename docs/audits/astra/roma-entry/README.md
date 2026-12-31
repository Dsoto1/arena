# Roma · the first exchange

[Watch Aulus take on Cassius in Practice](https://raw.githubusercontent.com/Dsoto1/arena/wip/astra-roma-entry/docs/audits/astra/roma-entry/roma.mp4) · [Full match interface](game.jpg) · [Arena selection](selection.jpg)

Aulus crosses the sand, Cassius catches the axe on his shield, and the spectators nearest the strike move first. Watch the fans in the lower stands as their neighbours start to react. At about six seconds Aulus steps around to attack from the side. Cassius answers with his gladius.

| Day | Night |
| --- | --- |
| [![Daylight in Roma during the block](day.jpg)](day.jpg) | [![The same exchange under torchlight](night.jpg)](night.jpg) |
| [![Aulus swings towards the shield](axe.jpg)](axe.jpg) | [![Cassius counters with his gladius](sword.jpg)](sword.jpg) |
| Aulus attacks at night | Cassius counters at night |

**How to try it.** Serve the checkout over HTTP with the game assets. With the stands and arena art enabled, choose Play Now → Aulus vs Cassius → Arena → Roma Day or Night. Pick Aulus and leave CPU on Auto. Standard is still the default. Roma is available in this Practice flow only.

**Recording.** Two local Chromium Practice games with the same opening, seed 793 and Enhanced fighters. Playwright operated Aulus and the game played Cassius. The board canvas was sampled with a controlled clock at 24 fps. The dissolve between day and night at roughly three seconds is an edit. Lighting is chosen before play. The close shot uses the game's 2.52× zoom and switches See-through off for clarity. No extra crowd, lighting or combat effects were composited into the frame. The video shows the motion and timing of the art. Use the live tests below to assess frame pacing.

## What changed

- Selecting Roma starts the four requests in parallel. The selected plate and two sprite sheets decode one at a time. The preview uses the plate itself. Picking early holds the choice in the picker until the first Roma frame can be drawn. Changing arena cancels it. Returning to the menu releases the art. A failed download or a 12-second timeout allows the same Practice match to proceed on Standard.
- Roma Day requests 2,520,550 bytes and Night 2,508,172 bytes before HTTP compression. These are the existing A28 files. No extra image download for A34. Standard requests none of these files.
- The night plate gets a soft cool wash over the center once at decode time. Six braziers and ten gate lights share a 96 × 96 glow sprite. Roma releases retained Standard canvases after its first draw. The day and night recordings retained all 32 seats and showed zero for both sampled Standard lighting canvas widths throughout.
- The renderer reads resolved combat events. A shield that takes the entire strike can earn the defender a cheer. Allegiance, mood, personality, distance and the outcome affect the timing and gesture. Leaning, flinching, cheering and sustained cheers reuse the existing poses and wrist anchors. Hit targets stay fixed. In the opening block sample at 2.04 s, 9 cheered, 20 flinched and 3 leaned in. This mix belongs to that match.
- [Thraex at his starting angle](thraex.jpg) reproduces the owner's close-up. His legs line up in the underlying idle artwork at facings 3 and 7. A wider or staggered stance would help in a separate fighter art pass. This branch preserves the existing fighters.

## Scoped checks

Feature 173a27457a0c44f0ed8bf580db450144210abdff followed by a3d29f5a646b50148cb6e3624c23bc8a7da1ed4d on b89cf5d2. Strict build and syntax passed. Page SHA-256 is 4a0dfac5ee0795ad0f298c24159529ba5cd452871707668015a5c567578501d5.

| Check | Result |
| --- | --- |
| troma471 · Chromium and Linux WebKit | Passed. Delayed plate, early pick, changing selection, first paint, separate lighting, 32 seat targets, real movement, block reactions, motion off, CPU turn, bears, simulated HTTP 503, same dice and save checks, exit. |
| troma473 · Chromium | Passed. After warming Standard, 3,824,156 cached pixels were released once, about 14.6 MiB of RGBA at 1280 × 820. This counts the whole cache release including C15. Settled frame hashes matched at rest and after zoom. Standard rebuilt matching layers on return. The comparison waits for the fighter requests and three stable frame samples to exclude transient startup frames. |
| tfitDuel and tv92c · Chromium | Passed over loopback HTTP. The local browser blocks file URLs, so tv92c ran from a scratch copy with only its navigation URL changed. |
| Offline deploy helper smoke | Passed in dry-run fixtures. No deployment. |
| Combined suite and Apple hardware | Pending. Smart regression was planned with --dry, not run here. |

## Live zoom

One 60-step manual zoom in and back out per scenario at 1280 × 820, using ROMA471_PROFILE=1 with troma471. Times below are browser frame intervals in milliseconds. The Standard comparison is a simulated failed day download with the same 32 fans. The capture clock was off.

| Linux engine | Arena | Median | p95 | Over 50 ms |
| --- | --- | ---: | ---: | ---: |
| Chromium | Day | 20.9 | 36.4 | 1 |
| Chromium | Night | 20.2 | 56.5 | 5 |
| Chromium | Standard | 40.2 | 83 | 19 |
| WebKit | Day | 18 | 310 | 11 |
| WebKit | Night | 17 | 556 | 19 |
| WebKit | Standard | 17 | 466 | 18 |

A separate paired Linux WebKit check loaded Night directly, waited 2.25 seconds, then made two consecutive sweeps on each built page. Both pages used the same art, opening and 60-step zoom from the prerequisite's troma471. This was a focused timing probe with a fresh page per build.

| Night build | Pass | Median | p95 | Over 50 ms |
| --- | ---: | ---: | ---: | ---: |
| 173a2745 · A28 and C15 | 1 | 22 | 232 | 18 |
| 173a2745 · A28 and C15 | 2 | 18 | 154 | 18 |
| a3d29f5a · A34 | 1 | 18 | 248 | 10 |
| a3d29f5a · A34 | 2 | 19 | 133 | 17 |

WebKit still has long pauses. The two A34 sweeps had fewer intervals over 50 ms, but the first p95 was worse. These samples do not establish a reliable speedup. Repeat on Apple hardware with the full interface visible, checking a cold entry, a warm repeat and the live CPU response during zoom. Check C17 separately. Neither the v1.19 candidate nor the deployed game was changed.
