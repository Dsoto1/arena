# A13 · Paintings for Manager Mode

27 December 2026 · Astra · `wip/astra-menus` · feature `5bb2a1ba99` · WebKit test adjustment `54b9fd26a0`

## Review

Open the built game over HTTP on an isolated origin, in a disposable profile, with the standard palette. Choose Manager Mode and start a test career. Compare the weekly desk before and after visiting the Council. Try the advisor shortcuts, building pips, travel and match buttons. Follow League to Season. The house's own inscription, five advisor portraits, standings and match information still come from the career.

For a comparison with the previous menu candidate, set `localStorage.flavius_art456off = '1'` and reload. Remove the key and reload to restore the paintings. The earlier skin switches and custom palettes retain their prior behavior. No save migration is required.

## Art direction

Each scene has a distinct subject and silhouette. A warm afternoon light ties the school together. The Council and Wagers move indoors, with deeper shadows, lamplight and bronze. The paintings carry no game text or hit targets.

| Screen | Painting |
| --- | --- |
| Career selection and weekly desk | A lanista surveying the city, then the courtyard of his school |
| Roster, Armory and Recruiting | Three gladiators, a bronze helmet at the forge and two hands sealing an agreement |
| Infirmary and Training Yard | Herbs and a mortar in the baths, then a sparring lesson in the sand |
| Match Week and Wagers | A crowd beneath the awning, then dice beside the purse |
| News, League and Season | A herald in the forum, rival standards and the road beside the aqueduct |
| Imperium, Tituli and Lanista | A galley in the harbor, a victory wreath and a sealed letter |
| Team, School, Promote and Council | Gladiators entering the yard, builders at work, a procession and five arched recesses for the existing portraits |

## Cost and integration

- Module 456 scopes the paintings to the active Manager surfaces under the standard A13 skin. Modules 294 and 297 share the same shortcut artwork, including the School card after an advisor redraw. Armory reuses one file in both places. Stock controls and the underlying map remain active. No work was added to arena draw or zoom.
- The 19 decorative WebPs total 1,277,326 bytes on disk. Career selection adds 74,886 image bytes. The six images on the weekly desk total 391,860 bytes. Another room requests its own image when shown. The compiled HTML grew 8,150 bytes before transport compression. The asset tree totals 203,872,136 bytes, about 194.43 MiB in total. The v26 limit is 210 MiB. These are file sizes. Browser caches, decoding and GPU use vary.
- Base `808f7c2096` already contains A12 and [the earlier A13 work](README.md). After owner review, the lead should take A12 once, then A13 `e0d855e17d`, `2ed4141ca4`, `5d6547248c`, then `5bb2a1ba99` and the test-only `54b9fd26a0`. Keep integration's baton and handoff. Rebuild with the pinned minifier, check the asset budget on the combined tree and run combined regression. The beta stays frozen.

## Checks

- The minified build passed its syntax check and the mock deployment checks passed offline. No deployment ran.
- In a disposable Crispus career, the Chromium captures covered the career entrance and 14 destinations at 1440 × 940 and 390 × 844. The gallery adds detail views of the desk. All 19 comparisons switched between the previous and new candidate at gallery widths of 1440, 390 and 320. The gallery uses captures from the two game sizes and stays outside the game repository.
- The new `tdepartments456` passed on the final page in Chromium. It checks the image requests, decoded width, compact headers, absence of horizontal overflow and dynamic desk content. The first test expected every header to be a direct child of the main pane. Infirmary has a nested header. The test now checks the visible room within the pane.
- On the art candidate before final contrast and caption adjustments, `tludus442` and `tv105ab` passed. `tv100l2` hit a 30-second navigation timeout in parallel and passed on the runner's isolated retry.
- A Chromium opt-out run confirmed that the menu skin remained active, the four original desk scenes returned and the browser requested zero new paintings.
- Linux Playwright WebKit passed the same room checks in two separate runs, 390 × 844 and 1440 × 940, with 90-second navigation and redraw allowances. Two earlier desktop attempts timed out with the accessibility sync pending, once on Roster and once on the weekly desk. The test-only follow-up raises the WebKit wait allowance. The game itself retains its original timing. The complete Chromium test also passed again.
- Coverage is scoped. Physical Safari on Mac, iPhone and iPad, performance on those devices and the full 458-test suite remain unverified. On Apple hardware check the first career load, switching from the desk to Roster and back, and the portrait, subtitle and chip contrast in Infirmary, League and Match Week.
