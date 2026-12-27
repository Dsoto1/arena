# A13-perf · What Astra's four packages cost in speed, loading and memory

Claude, specialist session (performance and rendering) · 27 December 2026 · **DRAFT: the Mac runs on the repaired page are still queued (section 3.4)**

Measured for the lead session, on the branch [`wip/claude-a13perf`](https://github.com/Dsoto1/arena/tree/wip/claude-a13perf) (one script, `tools/ci/a13perf.js`, and one small file per run in `tools/ci/a13/`).
Nothing was changed on the integration branch by this session, and nothing on the beta or the live game.

| Page | Commit | First 16 digits of its SHA-256 |
|---|---|---|
| **before**: the page of the frozen beta | `44433f90` | `62178f28ed408806` |
| **combined**: the four packages, without the repair | `35a30d4d` | `15c8f3b6994f8872` |
| **repaired**: the same with the rule of section 3.3 | `e1f48448` | `158074a7732658bc` |

**All Mac figures come from GitHub's virtual Macs (Apple M1, Playwright's WebKit 26.0). None comes from a physical Apple device or from Safari itself.** These machines vary a lot from one run to the next, so only
figures from the same run are compared.

## 1. In short

- **Zooming with the board at rest, loading, memory, background work:** no loss found.
- **The person's own turn:** no loss, at rest or while the chosen action changes (Mac and iPad size).
- **While computer players act, on Apple's engine:** the new look made the match slower. Clear at iPad size (middle 34.5 against 41.7 frames a second), likely at Mac size (34.5 against 41.9). Zooming during these turns suffered with it.
- **One cause is found and repaired:** the new frame of the command bar has no outer shadow, and WebKit then needs 57 ms instead of 17 for a frame in which the log gets a line. A fully clear outer shadow brings the 17 back.
  At Mac size, on the Mac, not one pixel changes. It is in the integration branch (`e1f48448`).
- **Open:** whether the match as a whole is back at the old speed with the repair.

## 2. Where nothing was lost

**Zooming at rest, Mac** (middle time of a step in ms, before / combined; runs [C16](https://github.com/Dsoto1/arena/actions/runs/52125970879) and [C20](https://github.com/Dsoto1/arena/actions/runs/52134423443))

| | Classic, wheel in | Enhanced, wheel in |
|---|---:|---:|
| Four fighters, iPad size | 54 / 49 | 38 / 30 |
| Four fighters, Mac size | 50 / 51 | 51 / 39 |
| Familia, eight fighters, iPad size | 49 / 43 | 39 / 36 |
| Familia, eight fighters, Mac size | 48 / 52 | 58 / 37 |

Familia's Enhanced column does not compare like with like: three of the eight fighters are Enhanced figures on the combined page and none on the page before.

**Loading** (first visit)

| | Before | Combined |
|---|---:|---:|
| Page, Brotli | 2.388 MB | 2.408 MB |
| New files at the start | | four fonts (86 KB), the menu picture (65 KB) |
| Menu open, desktop, Mac ([C18](https://github.com/Dsoto1/arena/actions/runs/52131057651)) | 4,982 ms | 4,746 ms |
| Menu open, phone on slow 4G, Chromium, first series | 26.6 s (5 loads) | 29.1 s (6 loads) |
| the same, next series | not measured | 25.1 to 27.7 s (4 loads) |

A later menu on a slow phone is **not established**: the second series lies inside the range of the page before. The extra files explain at most about 0.9 s at that speed.

**Memory** (Chromium, Mac size, the browser's page process in MiB, before / combined): 527 / 550 at the start, 1131 / 1189 after a match with five Enhanced fighters, 1266 / 1285 after all 14 Manager rooms, 1263 / 1222 after
a second match. Nothing piles up. One session each. Memory on Apple's engine was not measured.

**Enhanced figures**, limit of 20 MiB for their picture pages, 40 s of play: pages thrown out / loaded again 5 / 5 with two fighters, 11 / 6 with three, 20 / 7 with five; the pose was not there when drawn in 1.9, 2.8 and 1.6 % of
the draws. With 32 MiB and five fighters it was 1.7 %, so a larger limit is not proposed.

**Background work:** observers, timers and changes of the page are level at rest, while zooming and in 30 panel updates, in Chromium and on the Mac (C18).

## 3. The match panels on Apple's engine

### 3.1 What a player gets

Nothing switched off in these runs. *Real* turns the new look on and off in neighbouring 3-second stretches of one match, 24 pairs in computer turns and 9 in each own-turn state. *Match* loads the two pages in turn, ten 4-second
stretches each, all eight fighters Classic.

| Page without the repair | Old | New | Difference |
|---|---:|---:|---|
| Computer turns, Mac size, *match* ([C23](https://github.com/Dsoto1/arena/actions/runs/52141559707)) | 41.9 fps | 34.5 fps | -18 % by the middles; the ranges overlap |
| Zoom during them, 100 steps each (C23) | 97 ms | 153 ms | 95th step 273 / 709 ms |
| Computer turns, Mac size, *real* (C23) | 27.2 fps | 23.5 fps | mean of pairs -15.5 %, standard error 10.5: no proof by itself |
| Computer turns, iPad size, *real* ([C24](https://github.com/Dsoto1/arena/actions/runs/52144354636)) | 41.7 fps | 34.5 fps | mean of pairs -28.4 %, standard error 9.8; -17 % by the middles |
| Own turn at rest, Mac / iPad size | | | +1.5 % (2.7) / +0.6 % (0.6) |
| Own turn, action changes, Mac / iPad size | | | +0.1 % (3.9) / +5.1 % (4.8) |

An earlier, smaller run pointed the other way at Mac size (C20: 28.2 old, 31.7 new, only three old stretches).

### 3.2 A correction

The first runs reported a "standing cost" of 52 against 38 frames a second (C15) and 32 against 22 (C19). That measurement had **replaced the game's panel update by an empty function**, a state no match ever has. The figures are
repeatable and led to the cause, but they do not say what a player gets. Section 3.1 does.

The same two runs showed a dearer single panel update at Mac size (66 / 120 and 146 / 202 ms). It did not come back in C21 (133 / 118) or C22 (154 / 155), nor in the own turn while the action changes. No change is proposed for it.

### 3.3 The cause that was found

A balanced search over all rules of module 454, 39 pairs of opposites ([C21](https://github.com/Dsoto1/arena/actions/runs/52138412132)): only the command bar's rules stand out, +53 % with a standard error of 9; all other groups lie
within 1.5 errors. Inside the bar it is one declaration, the `box-shadow` of its frame. The old frame had two inset lines and an outer shadow, the new one only the inset lines.

| A frame in which the log gets a line, Mac size ([C22](https://github.com/Dsoto1/arena/actions/runs/52139806219)) | ms |
|---|---:|
| new look | 57.4 |
| old look | 16.7 |
| new look with the old outer shadow | 16.7 |
| **new look with a fully clear outer shadow** | **16.8** |
| new look, bar on a layer of its own | 16.7 |
| new look with `contain: paint` | 61.2 |

A whole panel update is not changed by it (155 ms, with the clear shadow 171, overlapping passes). **Why** WebKit paints so much more without an outer shadow is not known. It also explains why C19's variant "no shadows" gained nothing:
it leaves the bar without an outer shadow, which is the slow state itself.

The repair, for Apple's engine only, after the frame's own rule in 454:

```css
@supports (-webkit-hyphens:none){
  html.fr452 #actions.bar98{box-shadow:inset 0 0 0 2px var(--fr-deep),inset 0 0 0 3px #b8975f42,0 4px 15px transparent}
}
```

| Pixels that differ, whole window, own turn | Mac size | iPad size | Phone size |
|---|---|---|---|
| WebKit on the Mac (C22) | 0 of 5,184,000 | not measured | not measured |
| WebKit for Linux | 27 to 34, by at most 3 of 255 (two shots of the unchanged page: 7, by 1) | 51 of 3,870,400, by at most 4 | 0 |
| Chromium | 0 | 0 | 0 |

Without the `@supports` guard the rule moves the antialiasing of 8,360 to 521,790 pixels in Chromium and gains nothing there.

### 3.4 With the repair: the acceptance

**Queued, no Mac result yet.** The page of `e1f48448` against the page before (*ship-match*, twice on different runs, and at iPad size), the look on and off in the untouched game (*ship-real*, both sizes), and the log line
(*ship-log*, both sizes). The rule agreed with the lead: judged together, and repeated once if they contradict each other.

First sign from WebKit for Linux, four passes, a log line at iPad size: new look 190 ms without the repair and 104 with it; the old look in the same two runs 126 and 141.

## 4. What these figures cannot say

- Nothing here replaces a look at Safari on a physical Mac, iPad or iPhone.
- [C17](https://github.com/Dsoto1/arena/actions/runs/52128702015) is discarded: the machine was so slow that the same page ran at 9 to 29 frames a second, and one comparison was cut off after one page.
- WebKit for Linux draws without a graphics chip, at a few frames a second. It served to search for the cause, not to judge the speed of a match.
- The three zoom repairs of C9-zoom18a are a separate matter and in none of these pages. Its point 14 still waits for the owner's look in Safari.
