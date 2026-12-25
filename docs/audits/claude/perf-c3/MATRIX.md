# Zooming on the v1.18 board: every measurement

Belongs to [REPORT.md](REPORT.md). Claude, specialist session for performance and rendering, 24 and 25 December 2026. Page: `flavius-arena.html` of `42f06fd` (sha256 `62178f28ed408806…`), the one the beta
was built from. Machine: 4 cores, Xeon 2.1 GHz, no graphics chip, one browser at a time. **These are not device figures** (REPORT, section 2).

**How to read a cell:** median / 95th percentile / worst frame of three runs, in milliseconds. In brackets the share of frames over 50 ms, if there
were any. The last column is the longest single frame while the sharp picture comes back after zooming in.

**Gestures:** wheel from 1× to 2.4× in ten notches, back out in ten, twelve reversals (three out, three in, twice), a pinch out in ten moves.

**What the tables show**

- **The number of fighters does not decide anything.** Two, four and eight fighters, each with all eleven NPC kinds, lie within the scatter of three
  runs on every screen. What decides is the size of the picture and which steps paint the scene.
- **Enhanced and Classic zoom alike, apart from the beasts.** In WebKit Classic's worst frames reach 0.7 to 1.4 s at Mac size, and the sharp picture takes longer to
  come back (iPad 929 ms against 598, Mac 2560 1119 against 418), because the beasts' picture files are unpacked again in the middle ([REPORT](REPORT.md), 4.7).
  On Chromium's own path Classic looks slower here only because it was measured later in the evening, when the machine was slower. Three rounds in turn at iPad
  size gave 100 to 147 ms for both. Only the single frames of 440 to 730 ms while zooming in are real: Chromium unpacks the beasts' files there too, but just once.
  **Compare rows of different figures only where they were measured in turn.**
- **Chromium's own path paints in every step**, so its median is as high as its worst frames.
- **These are the kind cases for zooming in.** Every zoom here starts at rest, with nothing happened since the last one. After a move, an attack or a touch of the screen the game has no stored picture
  and paints steps live ([REPORT](REPORT.md), 3.5). That is also why one configuration appears with two figures: iPad, Chromium on the Safari path, 2 + 11, zooming in, is 17 / 20 / 20 in the first table and
  17 / 64 / 78 under "With the experiments". There the first of the three runs painted its first three steps live (1.10× to 1.33×), because the panels had been rebuilt just before. The other two runs are alike in both. The
  lead's own run (17 / 71 / 83) shows the same.
- **They all show your own turn while you may walk.** The stored pictures of 445 and 447 work only then. Before you walk, while you aim, and for the whole of everybody else's turn every step paints
  the scene ([REPORT](REPORT.md), 3.6).

Repeat: `sh tools/plans/soldier-review/board/matrix.sh <out dir>`, then `node tools/plans/soldier-review/board/table.cjs <out dir>`.

## As shipped

72 of 72 combinations.

### Chromium 159, the game's Safari path

| Screen | Figures | Fighters + NPCs | zoom in | zoom out | reversals | pinch out | Longest frame until sharp |
|---|---|---|---|---|---|---|---:|
| phone | Enhanced | 2 + 11 | 17 / 19 / 19 | 17 / 109 / 131 (9 %) | 17 / 67 / 85 (8 %) | 17 / 104 / 115 (9 %) | 301 |
| phone | Enhanced | 4 + 11 | 17 / 18 / 19 | 17 / 104 / 112 (9 %) | 17 / 58 / 61 (8 %) | 17 / 103 / 104 (9 %) | 281 |
| phone | Enhanced | 8 + 11 | 17 / 18 / 19 | 17 / 104 / 105 (9 %) | 17 / 57 / 58 (8 %) | 17 / 118 / 119 (9 %) | 260 |
| iPad | Enhanced | 2 + 11 | 17 / 20 / 20 | 17 / 135 / 142 (12 %) | 17 / 142 / 146 (15 %) | 17 / 145 / 148 (9 %) | 341 |
| iPad | Enhanced | 4 + 11 | 17 / 20 / 20 | 17 / 137 / 148 (9 %) | 16 / 152 / 155 (15 %) | 17 / 150 / 151 (12 %) | 362 |
| iPad | Enhanced | 8 + 11 | 17 / 75 / 76 (9 %) | 16 / 149 / 169 (15 %) | 17 / 157 / 165 (15 %) | 16 / 229 / 276 (18 %) | 444 |
| Mac 1440 | Enhanced | 2 + 11 | 17 / 106 / 149 (33 %) | 20 / 116 / 133 (42 %) | 69 / 224 / 226 (77 %) | 23 / 129 / 145 (45 %) | 272 |
| Mac 1440 | Enhanced | 4 + 11 | 17 / 107 / 160 (33 %) | 28 / 154 / 158 (45 %) | 71 / 200 / 217 (74 %) | 30 / 159 / 179 (45 %) | 271 |
| Mac 1440 | Enhanced | 8 + 11 | 18 / 122 / 211 (33 %) | 26 / 157 / 161 (45 %) | 84 / 216 / 236 (77 %) | 26 / 152 / 156 (45 %) | 324 |
| Mac 2560 | Enhanced | 2 + 11 | 17 / 145 / 154 (9 %) | 23 / 191 / 196 (18 %) | 25 / 194 / 197 (21 %) | 24 / 189 / 190 (18 %) | 398 |
| Mac 2560 | Enhanced | 4 + 11 | 16 / 23 / 24 | 22 / 150 / 176 (18 %) | 21 / 187 / 201 (21 %) | 22 / 153 / 190 (18 %) | 308 |
| Mac 2560 | Enhanced | 8 + 11 | 16 / 88 / 106 (9 %) | 19 / 133 / 186 (18 %) | 17 / 148 / 200 (15 %) | 17 / 143 / 144 (18 %) | 289 |
| phone | Classic | 2 + 11 | 17 / 19 / 25 | 17 / 100 / 137 (9 %) | 17 / 57 / 59 (8 %) | 17 / 136 / 136 (9 %) | 327 |
| phone | Classic | 4 + 11 | 17 / 19 / 20 | 16 / 126 / 134 (9 %) | 17 / 63 / 73 (10 %) | 17 / 118 / 150 (9 %) | 317 |
| phone | Classic | 8 + 11 | 17 / 19 / 27 | 17 / 102 / 110 (9 %) | 17 / 58 / 75 (13 %) | 17 / 135 / 145 (9 %) | 378 |
| iPad | Classic | 2 + 11 | 17 / 20 / 23 | 17 / 166 / 187 (15 %) | 17 / 152 / 209 (15 %) | 17 / 149 / 196 (12 %) | 515 |
| iPad | Classic | 4 + 11 | 17 / 21 / 22 | 16 / 196 / 198 (15 %) | 17 / 147 / 194 (15 %) | 17 / 160 / 181 (12 %) | 456 |
| iPad | Classic | 8 + 11 | 17 / 21 / 21 | 17 / 144 / 146 (9 %) | 16 / 145 / 149 (15 %) | 17 / 149 / 181 (9 %) | 468 |
| Mac 1440 | Classic | 2 + 11 | 17 / 78 / 130 (27 %) | 23 / 143 / 145 (45 %) | 57 / 145 / 161 (59 %) | 19 / 117 / 135 (42 %) | 259 |
| Mac 1440 | Classic | 4 + 11 | 18 / 92 / 134 (27 %) | 19 / 132 / 136 (45 %) | 56 / 209 / 210 (59 %) | 23 / 122 / 131 (45 %) | 289 |
| Mac 1440 | Classic | 8 + 11 | 17 / 93 / 212 (27 %) | 23 / 133 / 145 (45 %) | 62 / 175 / 218 (74 %) | 20 / 140 / 154 (45 %) | 299 |
| Mac 2560 | Classic | 2 + 11 | 16 / 22 / 22 | 17 / 154 / 167 (18 %) | 24 / 158 / 217 (21 %) | 18 / 130 / 146 (18 %) | 401 |
| Mac 2560 | Classic | 4 + 11 | 17 / 22 / 22 | 21 / 172 / 174 (18 %) | 24 / 164 / 169 (18 %) | 21 / 141 / 182 (18 %) | 492 |
| Mac 2560 | Classic | 8 + 11 | 16 / 22 / 23 | 24 / 175 / 197 (18 %) | 24 / 197 / 202 (21 %) | 24 / 186 / 188 (18 %) | 417 |

### WebKit 26.6 for Linux

| Screen | Figures | Fighters + NPCs | zoom in | zoom out | reversals | pinch out | Longest frame until sharp |
|---|---|---|---|---|---|---|---:|
| phone | Enhanced | 2 + 11 | 18 / 26 / 28 | 23 / 152 / 162 (24 %) | 23 / 90 / 171 (21 %) | 24 / 154 / 174 (21 %) | 825 |
| phone | Enhanced | 4 + 11 | 19 / 26 / 26 | 23 / 153 / 158 (18 %) | 22 / 88 / 95 (21 %) | 24 / 163 / 173 (27 %) | 596 |
| phone | Enhanced | 8 + 11 | 19 / 26 / 28 | 23 / 165 / 176 (21 %) | 22 / 98 / 100 (18 %) | 24 / 161 / 165 (27 %) | 616 |
| iPad | Enhanced | 2 + 11 | 35 / 48 / 49 | 39 / 252 / 378 (30 %) | 45 / 287 / 423 (38 %) | 45 / 281 / 286 (36 %) | 598 |
| iPad | Enhanced | 4 + 11 | 33 / 48 / 48 | 42 / 282 / 546 (33 %) | 47 / 277 / 373 (33 %) | 41 / 223 / 306 (39 %) | 572 |
| iPad | Enhanced | 8 + 11 | 27 / 32 / 35 | 30 / 193 / 194 (27 %) | 35 / 208 / 220 (31 %) | 31 / 213 / 218 (27 %) | 392 |
| Mac 1440 | Enhanced | 2 + 11 | 31 / 182 / 274 (30 %) | 55 / 147 / 173 (55 %) | 116 / 207 / 219 (82 %) | 60 / 182 / 194 (55 %) | 339 |
| Mac 1440 | Enhanced | 4 + 11 | 28 / 140 / 245 (30 %) | 68 / 136 / 164 (58 %) | 105 / 201 / 210 (77 %) | 54 / 151 / 212 (55 %) | 308 |
| Mac 1440 | Enhanced | 8 + 11 | 30 / 143 / 229 (30 %) | 55 / 155 / 211 (55 %) | 113 / 225 / 227 (79 %) | 62 / 168 / 172 (58 %) | 300 |
| Mac 2560 | Enhanced | 2 + 11 | 74 / 84 / 87 (88 %) | 84 / 240 / 342 (97 %) | 83 / 262 / 267 (92 %) | 80 / 250 / 253 (91 %) | 418 |
| Mac 2560 | Enhanced | 4 + 11 | 75 / 82 / 82 (88 %) | 85 / 252 / 276 (91 %) | 87 / 275 / 277 (92 %) | 82 / 277 / 287 (91 %) | 463 |
| Mac 2560 | Enhanced | 8 + 11 | 78 / 97 / 103 (91 %) | 82 / 254 / 287 (97 %) | 87 / 271 / 283 (95 %) | 89 / 292 / 309 (91 %) | 438 |
| phone | Classic | 2 + 11 | 18 / 23 / 25 | 19 / 137 / 148 (15 %) | 23 / 94 / 96 (15 %) | 22 / 155 / 157 (24 %) | 668 |
| phone | Classic | 4 + 11 | 19 / 28 / 28 | 24 / 153 / 187 (24 %) | 21 / 82 / 90 (15 %) | 20 / 158 / 424 (21 %) | 677 |
| phone | Classic | 8 + 11 | 18 / 23 / 24 | 22 / 154 / 170 (21 %) | 21 / 86 / 90 (15 %) | 22 / 155 / 165 (21 %) | 586 |
| iPad | Classic | 2 + 11 | 32 / 40 / 46 | 41 / 264 / 374 (39 %) | 43 / 339 / 391 (44 %) | 56 / 252 / 258 (52 %) | 929 |
| iPad | Classic | 4 + 11 | 29 / 36 / 38 | 36 / 210 / 226 (27 %) | 36 / 245 / 341 (28 %) | 30 / 220 / 364 (27 %) | 841 |
| iPad | Classic | 8 + 11 | 30 / 38 / 41 | 34 / 255 / 370 (30 %) | 39 / 265 / 284 (31 %) | 35 / 232 / 410 (27 %) | 985 |
| Mac 1440 | Classic | 2 + 11 | 36 / 295 / 711 (36 %) | 116 / 310 / 716 (73 %) | 134 / 245 / 318 (82 %) | 119 / 246 / 1000 (67 %) | 410 |
| Mac 1440 | Classic | 4 + 11 | 44 / 675 / 1380 (39 %) | 125 / 376 / 1383 (70 %) | 156 / 276 / 415 (87 %) | 142 / 400 / 1285 (76 %) | 527 |
| Mac 1440 | Classic | 8 + 11 | 42 / 488 / 891 (36 %) | 118 / 340 / 859 (70 %) | 144 / 258 / 270 (87 %) | 122 / 295 / 953 (70 %) | 504 |
| Mac 2560 | Classic | 2 + 11 | 95 / 105 / 112 (91 %) | 110 / 345 / 352 (94 %) | 111 / 335 / 346 (100 %) | 104 / 329 / 334 (100 %) | 1119 |
| Mac 2560 | Classic | 4 + 11 | 93 / 109 / 135 (91 %) | 106 / 309 / 342 (94 %) | 110 / 361 / 459 (92 %) | 113 / 326 / 327 (100 %) | 1262 |
| Mac 2560 | Classic | 8 + 11 | 90 / 104 / 110 (91 %) | 106 / 318 / 355 (94 %) | 108 / 316 / 328 (100 %) | 105 / 320 / 340 (97 %) | 1320 |

### Chromium 159, its own path (Chrome, Edge, Firefox, Android)

| Screen | Figures | Fighters + NPCs | zoom in | zoom out | reversals | pinch out | Longest frame until sharp |
|---|---|---|---|---|---|---|---:|
| phone | Enhanced | 2 + 11 | 30 / 36 / 39 | 32 / 50 / 51 (6 %) | 31 / 52 / 56 (5 %) | 33 / 58 / 71 (12 %) | 293 |
| phone | Enhanced | 4 + 11 | 36 / 57 / 57 (24 %) | 40 / 63 / 67 (21 %) | 35 / 62 / 71 (13 %) | 46 / 74 / 79 (42 %) | 339 |
| phone | Enhanced | 8 + 11 | 30 / 35 / 38 | 31 / 48 / 49 | 31 / 48 / 49 | 32 / 50 / 51 (3 %) | 307 |
| iPad | Enhanced | 2 + 11 | 85 / 107 / 109 (91 %) | 93 / 102 / 106 (82 %) | 88 / 123 / 126 (92 %) | 92 / 103 / 107 (91 %) | 207 |
| iPad | Enhanced | 4 + 11 | 86 / 107 / 112 (91 %) | 90 / 105 / 106 (82 %) | 86 / 121 / 123 (92 %) | 93 / 105 / 106 (91 %) | 204 |
| iPad | Enhanced | 8 + 11 | 88 / 109 / 114 (91 %) | 95 / 109 / 113 (82 %) | 92 / 133 / 134 (92 %) | 95 / 109 / 109 (91 %) | 220 |
| Mac 1440 | Enhanced | 2 + 11 | 104 / 128 / 208 (91 %) | 109 / 129 / 131 (82 %) | 106 / 134 / 178 (92 %) | 115 / 159 / 170 (91 %) | 263 |
| Mac 1440 | Enhanced | 4 + 11 | 126 / 223 / 225 (91 %) | 128 / 217 / 222 (82 %) | 119 / 173 / 193 (92 %) | 164 / 221 / 221 (91 %) | 528 |
| Mac 1440 | Enhanced | 8 + 11 | 131 / 221 / 250 (91 %) | 143 / 190 / 229 (82 %) | 143 / 207 / 209 (92 %) | 150 / 218 / 221 (91 %) | 401 |
| Mac 2560 | Enhanced | 2 + 11 | 193 / 301 / 314 (100 %) | 163 / 258 / 305 (82 %) | 179 / 270 / 275 (92 %) | 198 / 290 / 316 (91 %) | 527 |
| Mac 2560 | Enhanced | 4 + 11 | 167 / 237 / 251 (100 %) | 162 / 220 / 242 (82 %) | 201 / 280 / 289 (92 %) | 146 / 269 / 274 (91 %) | 590 |
| Mac 2560 | Enhanced | 8 + 11 | 150 / 230 / 267 (100 %) | 140 / 204 / 235 (82 %) | 137 / 176 / 185 (92 %) | 140 / 171 / 171 (91 %) | 359 |
| phone | Classic | 2 + 11 | 46 / 56 / 57 (21 %) | 43 / 72 / 77 (36 %) | 38 / 102 / 118 (26 %) | 47 / 73 / 77 (39 %) | 527 |
| phone | Classic | 4 + 11 | 35 / 65 / 66 (24 %) | 40 / 55 / 65 (9 %) | 31 / 73 / 93 (18 %) | 47 / 74 / 87 (36 %) | 524 |
| phone | Classic | 8 + 11 | 51 / 88 / 91 (55 %) | 54 / 81 / 95 (55 %) | 42 / 120 / 129 (41 %) | 60 / 94 / 112 (79 %) | 606 |
| iPad | Classic | 2 + 11 | 134 / 169 / 184 (94 %) | 129 / 162 / 180 (82 %) | 126 / 206 / 211 (92 %) | 143 / 174 / 178 (91 %) | 390 |
| iPad | Classic | 4 + 11 | 137 / 241 / 452 (94 %) | 134 / 206 / 217 (85 %) | 115 / 205 / 210 (92 %) | 141 / 187 / 197 (91 %) | 386 |
| iPad | Classic | 8 + 11 | 137 / 205 / 442 (94 %) | 144 / 160 / 164 (82 %) | 131 / 183 / 198 (92 %) | 150 / 188 / 191 (91 %) | 360 |
| Mac 1440 | Classic | 2 + 11 | 168 / 249 / 482 (94 %) | 175 / 235 / 246 (82 %) | 171 / 209 / 212 (95 %) | 166 / 249 / 256 (91 %) | 424 |
| Mac 1440 | Classic | 4 + 11 | 185 / 300 / 533 (94 %) | 192 / 258 / 270 (82 %) | 181 / 255 / 276 (95 %) | 193 / 235 / 299 (91 %) | 434 |
| Mac 1440 | Classic | 8 + 11 | 179 / 293 / 504 (94 %) | 181 / 240 / 271 (82 %) | 169 / 208 / 210 (92 %) | 187 / 252 / 278 (91 %) | 508 |
| Mac 2560 | Classic | 2 + 11 | 199 / 326 / 731 (100 %) | 195 / 268 / 268 (82 %) | 211 / 287 / 287 (92 %) | 197 / 286 / 291 (91 %) | 542 |
| Mac 2560 | Classic | 4 + 11 | 181 / 292 / 671 (100 %) | 171 / 245 / 261 (82 %) | 195 / 284 / 286 (92 %) | 194 / 289 / 329 (91 %) | 542 |
| Mac 2560 | Classic | 8 + 11 | 156 / 281 / 679 (100 %) | 166 / 280 / 315 (82 %) | 159 / 204 / 209 (92 %) | 150 / 261 / 320 (91 %) | 396 |

## With the experiments

As shipped → **with E1 to E5 and E8**. Both halves of a row were measured one after the other on the same evening, at most eight minutes apart (Classic eleven) and in changing order. So a
row can be compared, two rows cannot. E9 does not act in these gestures (REPORT, 4.8).

### Enhanced

| | zoom in | zoom out | reversals | pinch out | Longest frame until sharp |
|---|---|---|---|---|---:|
| WebKit 26.6 · phone, 8 + 11 | 20 / 25 / 28 → **20 / 26 / 27** | 26 / 172 / 190 (27 %) → **19 / 26 / 28** | 24 / 93 / 100 (23 %) → **20 / 30 / 32** | 23 / 159 / 175 (21 %) → **20 / 26 / 31** | 660 → **127** |
| WebKit 26.6 · iPad, 2 + 11 | 24 / 27 / 29 → **24 / 34 / 35** | 30 / 187 / 189 (27 %) → **27 / 36 / 37** | 34 / 214 / 224 (33 %) → **30 / 43 / 47** | 31 / 191 / 217 (27 %) → **32 / 42 / 46** | 363 → **156** |
| WebKit 26.6 · Mac 1440, 2 + 11 | 39 / 225 / 306 (33 %) → **35 / 43 / 43** | 145 / 212 / 216 (70 %) → **36 / 46 / 47** | 141 / 265 / 303 (87 %) → **41 / 52 / 67 (5 %)** | 73 / 215 / 222 (70 %) → **42 / 51 / 53 (6 %)** | 455 → **230** |
| WebKit 26.6 · Mac 2560, 2 + 11 | 80 / 103 / 116 (88 %) → **92 / 101 / 118 (91 %)** | 93 / 268 / 300 (94 %) → **93 / 128 / 132 (82 %)** | 90 / 292 / 305 (92 %) → **99 / 113 / 121 (92 %)** | 84 / 251 / 255 (94 %) → **97 / 114 / 142 (91 %)** | 504 → **257** |
| Chromium, Safari path · phone, 8 + 11 | 17 / 18 / 20 → **17 / 18 / 20** | 17 / 97 / 105 (9 %) → **17 / 19 / 19** | 17 / 58 / 58 (8 %) → **17 / 18 / 18** | 17 / 99 / 112 (9 %) → **17 / 18 / 18** | 314 → **47** |
| Chromium, Safari path · iPad, 2 + 11 | 17 / 64 / 78 (9 %) → **17 / 21 / 24** | 16 / 147 / 181 (12 %) → **17 / 21 / 22** | 16 / 199 / 207 (15 %) → **17 / 20 / 20** | 17 / 144 / 175 (12 %) → **17 / 20 / 21** | 376 → **91** |
| Chromium, Safari path · Mac 1440, 8 + 11 | 17 / 108 / 216 (33 %) → **17 / 22 / 25** | 24 / 142 / 152 (45 %) → **17 / 21 / 23** | 63 / 225 / 235 (74 %) → **17 / 20 / 21** | 25 / 126 / 156 (45 %) → **17 / 21 / 22** | 299 → **138** |
| Chromium, Safari path · Mac 2560, 2 + 11 | 17 / 20 / 21 → **17 / 22 / 26** | 16 / 123 / 154 (18 %) → **17 / 21 / 23** | 16 / 123 / 125 (15 %) → **17 / 20 / 22** | 17 / 124 / 198 (18 %) → **17 / 20 / 22** | 218 → **147** |
| Chromium, own path · phone, 8 + 11 | 30 / 36 / 36 → **17 / 19 / 21** | 32 / 47 / 50 → **17 / 18 / 20** | 31 / 48 / 67 (3 %) → **17 / 18 / 18** | 31 / 46 / 48 → **17 / 18 / 18** | 251 → **27** |
| Chromium, own path · iPad, 2 + 11 | 85 / 109 / 111 (91 %) → **17 / 22 / 25** | 89 / 108 / 124 (82 %) → **17 / 22 / 22** | 89 / 125 / 127 (92 %) → **17 / 21 / 21** | 89 / 102 / 102 (91 %) → **17 / 21 / 22** | 212 → **68** |
| Chromium, own path · Mac 1440, 2 + 11 | 149 / 212 / 242 (91 %) → **17 / 32 / 33** | 139 / 195 / 211 (82 %) → **23 / 51 / 59 (6 %)** | 132 / 178 / 211 (92 %) → **17 / 37 / 45** | 130 / 176 / 190 (91 %) → **21 / 47 / 56 (3 %)** | 394 → **113** |
| Chromium, own path · Mac 2560, 2 + 11 | 157 / 260 / 336 (100 %) → **17 / 29 / 32** | 166 / 255 / 261 (82 %) → **32 / 42 / 44** | 156 / 234 / 266 (92 %) → **28 / 35 / 36** | 150 / 222 / 230 (91 %) → **33 / 42 / 47** | 508 → **121** |

### Classic

| | zoom in | zoom out | reversals | pinch out | Longest frame until sharp |
|---|---|---|---|---|---:|
| WebKit 26.6 · phone, 2 + 11 | 19 / 25 / 27 → **21 / 32 / 35** | 26 / 163 / 184 (27 %) → **22 / 31 / 41** | 25 / 100 / 104 (18 %) → **23 / 31 / 31** | 23 / 176 / 411 (21 %) → **21 / 27 / 30** | 657 → **128** |
| WebKit 26.6 · iPad, 2 + 11 | 35 / 52 / 53 (6 %) → **31 / 43 / 44** | 46 / 263 / 295 (42 %) → **36 / 46 / 55 (3 %)** | 47 / 267 / 279 (36 %) → **35 / 44 / 45** | 41 / 268 / 275 (33 %) → **35 / 48 / 55 (3 %)** | 973 → **256** |
| WebKit 26.6 · Mac 1440, 2 + 11 | 39 / 441 / 1012 (36 %) → **34 / 42 / 56 (3 %)** | 99 / 389 / 785 (67 %) → **36 / 51 / 57 (6 %)** | 144 / 280 / 334 (85 %) → **36 / 51 / 52 (5 %)** | 95 / 395 / 1242 (67 %) → **40 / 48 / 50** | 496 → **234** |
| Chromium, own path · Mac 1440, 2 + 11 | 174 / 223 / 237 (94 %) → **17 / 24 / 29** | 134 / 223 / 237 (82 %) → **21 / 54 / 56 (6 %)** | 129 / 212 / 216 (92 %) → **22 / 42 / 42** | 139 / 202 / 214 (91 %) → **22 / 52 / 52 (6 %)** | 584 → **248** |

Repeat: `EXP=e1-amph.js,e2-settle.js,e3-wide.js,e4-seam.js,e5-release.js,e8-cells.js OUT=<file> SCREEN=ipad DETAIL=enhanced COUNTS=2n RUNS=3 PATHX=safari node frames.js <page>`
(`PATHX=own`, or `PATHX=webkit PW_BROWSER=webkit`), and the same without `EXP` directly before or after it.

## Which layer costs the time, in every gesture

As shipped, two fighters and eleven NPCs, three runs. Every layer is finished before the next one starts (one pixel is read after each), so the sums are
higher than a frame in the tables above, and they show where the time goes. Milliseconds a painting step. Only layers of 1 ms and more.

| | Gesture | Steps that paint | Median, worst | Stands | Walls | Highlights, tiles, rim | Decals | Figures | The other steps, worst |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Chromium, Safari path · phone | zoom in | 0 of 30 | – | – | – | – | – | – | 6 |
|  | zoom out | 6 of 27 | 49, 121 | 31 | 10 | 4 | 1 | 3 | 4 |
|  | reversals | 6 of 36 | 41, 46 | 10 | 6 | 10 | 1 | 3 | 5 |
|  | pinch out | 6 of 30 | 85, 94 | 33 | 8 | 3 | 1 | 3 | 7 |
| Chromium, Safari path · iPad | zoom in | 0 of 30 | – | – | – | – | – | – | 12 |
|  | zoom out | 6 of 27 | 96, 135 | 33 | 18 | 6 | 3 | 3 | 11 |
|  | reversals | 6 of 36 | 134, 141 | 46 | 13 | 22 | 4 | 4 | 11 |
|  | pinch out | 6 of 30 | 127, 152 | 43 | 17 | 7 | 3 | 3 | 12 |
| Chromium, Safari path · Mac 1440 | zoom in | 9 of 30 | 60, 132 | 24 | 22 | 10 | 4 | 4 | 12 |
|  | zoom out | 15 of 27 | 62, 104 | 21 | 22 | 9 | 4 | 4 | 11 |
|  | reversals | 30 of 36 | 59, 147 | 25 | 19 | 12 | 5 | 5 | 5 |
|  | pinch out | 15 of 30 | 62, 100 | 22 | 23 | 9 | 4 | 4 | 13 |
| Chromium, Safari path · Mac 2560 | zoom in | 0 of 30 | – | – | – | – | – | – | 17 |
|  | zoom out | 6 of 27 | 123, 187 | 30 | 29 | 11 | 5 | 5 | 19 |
|  | reversals | 8 of 36 | 141, 189 | 34 | 21 | 36 | 8 | 5 | 22 |
|  | pinch out | 6 of 30 | 149, 181 | 32 | 33 | 14 | 6 | 4 | 26 |
| WebKit · phone | zoom in | 0 of 30 | – | – | – | – | – | – | 17 |
|  | zoom out | 6 of 27 | 113, 214 | 55 | 24 | 9 | 3 | 9 | 17 |
|  | reversals | 6 of 36 | 100, 139 | 30 | 15 | 29 | 3 | 8 | 17 |
|  | pinch out | 6 of 30 | 186, 220 | 61 | 35 | 8 | 2 | 9 | 23 |
| WebKit · iPad | zoom in | 0 of 30 | – | – | – | – | – | – | 27 |
|  | zoom out | 6 of 27 | 262, 344 | 80 | 52 | 21 | 8 | 15 | 43 |
|  | reversals | 12 of 36 | 189, 708 | 94 | 34 | 60 | 7 | 12 | 66 |
|  | pinch out | 6 of 30 | 280, 770 | 148 | 60 | 19 | 5 | 17 | 46 |
| WebKit · Mac 1440 | zoom in | 9 of 30 | 148, 430 | 76 | 44 | 18 | 7 | 16 | 35 |
|  | zoom out | 20 of 29 | 153, 335 | 61 | 55 | 21 | 7 | 13 | 43 |
|  | reversals | 30 of 36 | 133, 377 | 67 | 43 | 18 | 8 | 15 | 27 |
|  | pinch out | 17 of 30 | 159, 269 | 52 | 56 | 19 | 8 | 12 | 41 |
| WebKit · Mac 2560 | zoom in | 0 of 30 | – | – | – | – | – | – | 42 |
|  | zoom out | 9 of 30 | 255, 389 | 84 | 89 | 34 | 13 | 18 | 37 |
|  | reversals | 12 of 36 | 241, 291 | 44 | 47 | 84 | 9 | 13 | 48 |
|  | pinch out | 6 of 30 | 245, 278 | 72 | 63 | 26 | 7 | 13 | 40 |

Repeat: `ALL=1 COUNT=2 node raster.cjs <page> phone,ipad,retina,big 3`, with `PW_BROWSER=webkit` for WebKit.
