# Device check: a few ten-second recordings on your iPhone, iPad and Mac

For the owner. It uses the beta exactly as it is deployed (and the live game once, in part D): no new build, nothing
to install. About five minutes a device for parts A to C, and five more on the Mac for part D.

**Why it matters.** No agent can run Safari on your devices. The machines we can reach are virtual ones, GitHub's Mac too. They show which steps do too much work,
but not how long that work takes on your hardware. There is no recording from an iPhone or iPad at all. From your Mac there are seven from October, of older versions and
without zooming. So these files decide what v1.19 has to fix first.

## Before you start

1. Close other tabs and apps. On iPhone and iPad, turn Low Power Mode off (it holds Safari at 30 frames a second).
2. Open the beta in **Safari**, at the address you always use for it.
3. **Settings → Graphics → Quality → Show frame meter.** A small box with "fps" appears in a corner. If it covers something, tap it once
   and use its ⇱ button to move it.

## Parts A to C: zooming, three recordings on each device

The box has a button **⏺ 10 s**. It records for ten seconds, then Safari offers to save a file named `flavius-perf-<date>.json`.
On iPhone and iPad tap **Download**. The file lands in Files → Downloads.

| | What to open | What to do while it records |
|---|---|---|
| **A** | Play Now → **Aulus vs Cassius** → play Aulus. Wait until it is your turn to move and nothing is moving. | With the whole arena in view, **walk your fighter one square, then pinch in** (Mac: scroll) to a close-up. That first zoom after a move is the hardest one. Then out again, and go on, slowly at first, then fast. Change direction in the middle at least twice. |
| **B** | The same duel, zoomed in close | Walk your fighter four or five squares and attack once. |
| **C** | Play Now → New event → **Familia** → **8** gladiators (the pad of numbers under "Who · the gladiators"), you on the first seat → Begin Event. Wait for your turn. | The same as A. **Then end your turn and pinch in and out once more while the others act. On the iPhone, do it once more with the phone on its side, the way the game asks you to hold it.** |

After each recording, look at the box: it shows one line such as `58 fps · slowest 41 ms · 0 long tasks`. If you saw a flicker, a blank patch
or a jump, write down which recording it was and roughly when.

## Part D: do the new panels slow a match down? (Mac; iPad too if you have the time)

While computer players act, the panels round the board are brought up to date three times a second. On GitHub's Macs, with Safari's own engine, one such update costs two to three times as much with the redesigned panels of v1.18
as with the old ones. In exactly this match they showed 16 frames a second instead of 23 at Mac size, and 13 instead of 19 at iPad size. Those Macs are small virtual ones without a real graphics chip, so yours may not mind.
The live game still is v1.17, so you can compare the two directly. Keep the window the same size.

1. **Live game:** Play Now → New event → **Familia** → scroll down to "Who · the gladiators" and tap **8** on the pad of numbers → press **CPU** on the first seat (the others already are) → Begin Event → Enter the arena.
   Speed **Normal**, the whole arena in view. Switch the frame meter on there too.
2. When everybody is walking and fighting, press **⏺ 10 s**. This is recording **D1**.
3. **Beta:** exactly the same. This is **D2**. Names and classes will be different, that does not matter.

(Corrected on 25 December. An earlier version of this page said Democritus with eight, but Democritus seats only four. The steps above were run through in both versions.)

The box shows the frames a second. **If the beta's number is clearly lower than the live game's, tell us right away**, even without the files.

One more look, on the Mac only: open **Activity Monitor → Memory** and find the line that shows the beta's address. Write down its size at the main menu
and again after the match. Our WebKit needs 2.5 GB at the menu and up to 3.8 in play, and we cannot tell whether Safari does too.

## Sending the files

Attach them to a message to the specialist session or the lead session, and say which device and iOS or macOS version each one came from. Nothing in the file
identifies you: it holds frame times, the screen size, the browser and graphics chip names, and the state of the board.

## What we do with them

`node tools/plans/soldier-review/board/read-perf.cjs <files>` prints one line a file. We read it like this:

| On the device | Means |
|---|---|
| 95 of 100 frames under 20 ms, none over 50 | Smooth. The item is closed for that device. |
| Some frames over 50 ms, the time outside JavaScript | Copying and uploading pictures is the cost. E3 and E1 come first in v1.19. |
| Some frames over 50 ms, the time inside `draw` | Repainting the scene is the cost. E2 and E3 come first in v1.19. |
| The page reloads by itself | Memory. E5 comes first in v1.19. |
| Part D: the beta clearly slower than the live game | The new panels. The panel experiments (E7, E12, E13, and E11 if it helps there) come first, already in v1.18a. |
| Part D: both alike and smooth | The new look costs nothing you could notice. The panel experiments can wait. |
| Part D: both alike and choppy | The updates cost too much in both versions. The panel experiments help both. |
