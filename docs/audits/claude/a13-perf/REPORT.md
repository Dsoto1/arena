# A13-perf · What Astra's four packages cost in speed, loading and memory

Claude, specialist session (performance and rendering) · 27 December 2026 · complete

Measured for the lead session, on the branch [`wip/claude-a13perf`](https://github.com/Dsoto1/arena/tree/wip/claude-a13perf) (one script, `tools/ci/a13perf.js`, and one small file per run in `tools/ci/a13/`).
Nothing was changed on the integration branch by this session, and nothing on the beta or the live game.

| Page | Commit | First 16 digits of its SHA-256 |
|---|---|---|
| **before**: the page of the frozen beta | `44433f90` | `62178f28ed408806` |
| **combined**: the four packages, without the repair | `35a30d4d` | `15c8f3b6994f8872` |
| **repaired**: the same with the rule of section 3.3 | `e1f48448` | `158074a7732658bc` |

**All Mac figures come from GitHub's virtual Macs (Apple M1, Playwright's WebKit 26.0). None comes from a physical Apple device or from Safari itself.** These machines vary a lot from one run to the next, so only
figures from the same run are compared. All runs up to C24, C30, C36 and C37 were on macOS 26, C31 and C33 to C35 on macOS 15; both used the same WebKit build.

## 1. In short

- **Zooming with the board at rest, loading, memory, background work:** no loss found.
- **The person's own turn:** no loss, at rest or while the chosen action changes (Mac and iPad size).
- **While computer players act, on Apple's engine:** without the repair the combined page was about 16 % slower than the page before, at Mac and at iPad size (standard errors 5 and 7), on macOS 26. Zooming during these turns was slower too at Mac size.
- **One cause is found and repaired:** the new frame of the command bar has no outer shadow, and WebKit then needs 57 ms instead of 17 for a frame in which the log gets a line. A fully clear outer shadow brings the 17 back.
  At Mac size, on the Mac, not one pixel changes. It is in the integration branch (`e1f48448`).
- **With the repair no loss is shown** in the match, at either size, on macOS 26 or macOS 15. On macOS 26 both figures still lean below zero (-4.7 and -7.2 %, inside their errors), so a rest of about 5 % is possible.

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

**The log line is cured on the page itself** (ms a frame)

| | New look, before the repair | New look, repaired | Old look, repaired page |
|---|---:|---:|---:|
| Mac size, macOS 26 (C22, [C30](https://github.com/Dsoto1/arena/actions/runs/52147290583)) | 57.4 | 18.0 | 16.7 |
| iPad size, macOS 15 ([C31](https://github.com/Dsoto1/arena/actions/runs/52152284195)) | 46.3 | 18.6 | 17.7 |

**The match, the deciding measurement (*pair*)**: two pages open side by side, all eight fighters Classic, computer players act, nothing switched off. One page plays for 3 seconds while the other is held, then the other way round, so a
slow spell of the machine meets both. It was built because in C30 the old page alone went from 27 to 39 frames a second within one run.

| Against the page before, frames a second | Without the repair | Repaired |
|---|---:|---:|
| **Mac size, macOS 26** ([C36](https://github.com/Dsoto1/arena/actions/runs/52161866487)) | **-15.5 %** (error 5.3, 41 pairs) | **-4.7 %** (5.5, 36 pairs) |
| **iPad size, macOS 26** ([C37](https://github.com/Dsoto1/arena/actions/runs/52163739506)) | **-15.9 %** (6.5, 36 pairs) | **-7.2 %** (8.6, 28 pairs) |
| both sizes together, macOS 26 | -15.7 % (4.1) | -5.4 % (4.6) |
| Mac size, macOS 15 ([C35](https://github.com/Dsoto1/arena/actions/runs/52159164590)) | not measured | +8.1 % (7.7, 35 pairs) |
| the page before against itself, macOS 15 (C35) | -0.1 % (5.9, 39 pairs) | |

"Error" is one standard error. The repaired half of C37 met a very slow spell of the machine (12 to 13 frames a second).

**Supporting runs on the repaired page**

| Loaded in turn (*match*), ten stretches and 100 zoom steps each | Before | Repaired | Zoom step, before / repaired |
|---|---:|---:|---:|
| Mac size, macOS 26 (C30) | 33.8 fps | 29.5 fps | 149 / 179 ms |
| Mac size, macOS 15 ([C33](https://github.com/Dsoto1/arena/actions/runs/52157610721)) | 29.6 fps | 30.4 fps | 194 / 172 ms |
| iPad size, macOS 15 (C31) | 40.6 fps | 42.1 fps | 123 / 106 ms |

| The look on against off (*real*), macOS 15, mean of pairs (standard error) | Mac size (C33) | iPad size ([C34](https://github.com/Dsoto1/arena/actions/runs/52160768822)) |
|---|---:|---:|
| Computer turns | -7.9 % (12.0) | +1.8 % (6.0) |
| Own turn at rest | -1.1 % (1.9) | +0.7 % (0.9) |
| Own turn, action changes | +1.7 % (2.8) | +2.8 % (1.6) |

**What this shows, and what it does not**

- The loss without the repair is shown on macOS 26, at both sizes. On macOS 15 only the slow log line was measured without the repair, not the match.
- With the repair no loss is shown anywhere. That is not the same as "none": two standard errors still allow about 14 % for both sizes together on macOS 26. The best single guess there is about 5 %.
- That the repair makes the match itself faster is **likely, not shown**: from -15.7 to -5.4 % is just short of two standard errors. That it makes the log line quick again is shown, on both systems.
- Zooming while computer players act was measured on the repaired page in single runs that point both ways. No loss is shown, and none is ruled out.

**If the rest is to be hunted:** *pair-off* and *pair-sheets* are ready (both sizes). They separate the look from the fighter modules 436/437 and from the four style sheets of 453 and 455 to 457. To see a loss of 5 % clearly takes an error
of about 2.5 %, that is about five times as many pairs as one run gives.

## 4. What these figures cannot say

- Nothing here replaces a look at Safari on a physical Mac, iPad or iPhone.
- [C17](https://github.com/Dsoto1/arena/actions/runs/52128702015) is discarded: the machine was so slow that the same page ran at 9 to 29 frames a second, and one comparison was cut off after one page.
- WebKit for Linux draws without a graphics chip, at a few frames a second. It served to search for the cause, not to judge the speed of a match.
- The three zoom repairs of C9-zoom18a are a separate matter and in none of these pages. Its point 14 still waits for the owner's look in Safari.
