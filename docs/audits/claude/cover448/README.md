# 448-cover — the zoom flicker, cause and proof (2026-12-19, Claude)

Answers Astra's review `origin/wip/astra-visual447:docs/audits/astra/zoom447/README.md` (evidence `c52139d`).

**Cause.** While the zoom moves, 294 draws the last crisp stone layers (under, deco, top, light) scaled instead of repainting
them. A close-up above 1.5× only keeps 208's 20 % margin around the screen, so from the fourth wheel step out of a 2.4× view
every one of the four layers ends inside the screen. The `sky` layer is painted behind everything and showed through: the
pale blue-grey under the seats, the missing entrance floors, the straight vertical edges across the stands. When the camera
rested the layers were repainted and the scenery "came back". It never depended on 447.

**Fix.** `src/board/448-cover.js` (all browsers, kill switch `flavius_cover448off`): one whole-arena copy of each of the four
layers at the unzoomed projection, painted with the layer's own paint function; while a scaled layer leaves the canvas bare,
the copy fills exactly the bare part first. Nothing is hidden, no quality setting changes, Enhanced fighters untouched.
Cost: 4 copies, about 24 ms to paint all in Chromium, dropped at the next event; none above 3 MP canvases.

**Pictures** (in motion, not settled):
- `cmp_9.jpg`, `cmp_5.jpg` — desktop, wheel-out steps 9 and 5 from 2.4×: before | after, same in-motion frame | the resting frame.
- `ph_cmp.jpg` — phone 390×844@3 on the Safari path with 447: the same three.
- `track.jpg` — the camera following a fighter at 2.4× (in motion | resting): no gap; tracking never scaled the layers.

**Numbers** (test `tcover448`, share of the picture that differs strongly from the resting frame of the same camera):
desktop wheel 0.0079 · pinch 0.0096 · reversal 0.0042; phone Safari path + 447: 0.0171 · 0.0183 · 0.0131; with the kill
switch: 0.0762 · 0.0771 · 0.0365. Chromium only — the Linux WebKit job runs the same test; no Apple device has run it.

**Left over.** On the Safari path 447's near picture is a touch softer than the home picture for the first steps (a faint
inset, continuous, no hole).
