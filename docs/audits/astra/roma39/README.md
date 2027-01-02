# The Living Arena in a match

A39 · 2 January 2027 · [Review branch](https://github.com/Dsoto1/arena/tree/wip/astra-roma-turn)

These are captures of the game in Chromium, plus the downloadable build in WebKit. The first pair compares the private beta page with the candidate at the same point in a seeded duel. The match images come from the initial integration on this branch. They show the board as it plays, including the existing controls.

## The phone turn indicator

At 390 × 844 and 2.25× zoom, look for Cassius beside the wolf at the upper right. The indicator now sits on the existing toolbar below the sand. The whole phase and the information button stay in reach even when a long fighter name has to shorten. Opening the toolbar temporarily gives the tools the full row.

| Private beta | Release candidate |
| --- | --- |
| ![Action clipped at the right edge, covering Cassius](before390.jpg) | ![Aulus, Action and information below the sand, leaving Cassius visible](after390.jpg) |

In landscape the indicator sits beside the controls at lower left. Only the information button takes taps away from the board.

![568 by 320 landscape phone during the same turn](after568.jpg)

## Manager Mode · Fight

Open the existing Match Week card and choose **Fight**. The game supplies the city, lighting, fighters and crowd. For this check we staged arrival in Roma and assigned a career fighter to a night bout. The earlier bouts ran offscreen without requesting any Roma files. The test checks the four actual entrants and spectators, then stages the end of the bout to verify the return to Match Week.

![The player's night bout in Roma](manager.jpg)

## Manager Mode · Watch

The same arena opens for **Watch**. This is a day bout in Verona with three CPU fighters and 15 selectable spectators. The architecture is shared across cities. The location and crowd belong to this week's event.

![Watching the Verona bout in daylight](watch-clear.jpg)

## Play Now · Local match

Play Now uses the same path automatically on the standard 13 × 13 sand board. This seeded Democritus event uses 96 spectators. The test checks the four camera directions, spectator selection, a departing fan, the smaller safe zone, zoom and a reload with an unavailable picture. The original arena remains available if the artwork fails to load.

![A regular four-player event with 96 spectators](chromium-sand.jpg)

## Single-file download · WebKit

The standalone HTML built from `bc7da8b4` was opened from disk with all HTTP and HTTPS requests blocked. The night board used embedded artwork and showed 18 of 18 spectators at the first turn. The pre-existing Google Fonts request was blocked. The game continued with its font fallback. The screenshot shows the first turn. The download uses the existing offline figure set. Physical phone speed remains unmeasured.

![A night match in the single-file build with networking blocked](offline.jpg)

## Scope and reproduction

- There is no new menu or new option to set. Practice keeps its existing arena choices. Simulated bouts need no artwork. Online play, replay playback, tutorials, custom boards, travel encounters, chariots and naval battles keep their existing rendering. Turning stands off still works.
- Use a clean browser profile with the stands on. Open a local match, rotate, zoom in and out, tap spectators on both tiers, save and resume. Repeat from Match Week with **Fight** and **Watch**. On a phone, check long names and the information button in both orientations.
- Automated cases are in [tturnmobile](../../../../tools/tests/tturnmobile.js), [tromasand](../../../../tools/tests/tromasand.js) and [tromamanager](../../../../tools/tests/tromamanager.js). They run against the built game using a local HTTP server.
- The mobile views are emulated. Playwright WebKit on a hosted Mac does not establish frame rates or stability in Safari on an iPhone or iPad.
