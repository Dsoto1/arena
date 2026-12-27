# Painted portraits in Flavius Rule Arena

A14-world and A14-tablet · Astra · 27 December 2026 · candidate for a private beta

![The Manager roster with painted portraits of the owner, advisor and five fighters](manager.jpg)

[Phone roster](phone.jpg) · [Tablet roster](tablet.jpg) · [Generated fighter](generated.jpg) · [Recruiting](market.jpg) · [Council](council.jpg)

These are captures of the game in Chromium. The review career starts with a generated Ludus Crispinus roster. The preview assigns three roster slots to Tullia, Decimus and Cato and leaves two generated. The market, staff and remaining portraits use the game's own looks. Reloading the private preview starts over. The preview fixture, gallery and slider live outside the game build. Careers in the game retain their existing rosters.

## Build the same looks in Creator Studio

Open Characters, choose Appearance and select Painted. Start with a printed fighter or one of the four other faces. These eight variations came from those controls. The actual eight printed presets remain available as drawn from their original tokens.

![Eight editable combinations of the new accessories and portraits](wardrobe.jpg)

| Starting portrait | Changes to try |
| --- | --- |
| Tullia Maxima | Gold wreath, toga, pearl string and pearl drops |
| Decimus Triarius | Griffin helmet and cape |
| Trajan Falto | Turban, robe, bulla and stubble |
| Cato Quirinus | Wolf pelt, pteruges, chain and braided beard |
| Don Retiarius | Uncovered head, eyepatch, mail, goatee and brow piercing |
| Valeria | Meroë likeness, veil, toga, torque, pearl drops and kohl |
| Vibius | Thraex likeness, loose hair, long beard, leather harness and fang |
| Lucia | Junia likeness, rose crown, pearl drops, embroidered robe and bulla |

The former bare garment choice in Painted is a leather harness over linen. The stored option stays compatible. Female faces have their own foundations and ignore legacy facial hair. Manual hair dyes remain selectable. Automatic festival dyes on generated fighters resolve to natural tones for the painting only. Marks, scars and patches remain independent of the portrait base.

## Where the art appears

- Full portrait detail paints class selections, saved characters, the Manager roster and staff, recruitment, profile and match panels, inspector views and locally rendered online portraits. A generated fighter's appearance comes from the existing look. City banners use the local flag artwork.
- The original portrait remains available while paint loads and when an image cannot load. Light and Off continue to work. Tiny live spectators, static class cards, vector exports, board figures and the owner's equipment drawings keep their existing rendering paths. Creator Studio still offers Classic.
- No roster migration, rule, balance, match state or network format change. The retention panel now agrees with the selected fighter's pronoun.
- One portrait is composed at a time. The largest visible portrait goes first, then other portraits on the same foundation. Rows off screen are not prepainted. The thumbnail cache is limited to 48 entries or 3 MiB. It and the painter retire two seconds after the last visible portrait leaves, unless Studio still needs the painter. This limit excludes mounted canvases, the composer's five finished portraits, scratch surfaces, decoded assets and browser memory.
- The four new WebP plates for headgear, caps, hair and clothing total 1,901,504 bytes. The complete paint458 file set is 4,928,499 bytes in this build. These are file sizes. On-demand transfer depends on the selected faces, gear and HTTP cache.

## Checks

The accessory test reads the actual menu options. For each non-default choice it checks availability and a pixel change on the same uncovered Vibius base. There are 91 such choices across 27 headpieces, 16 garments, 11 hairstyles, 9 beard styles, 14 marks, 4 earrings, 3 facial accessories, 6 necklaces and a smile. This checks coverage. It does not establish the fit of every possible combination.

The same test blocks a sheet and checks fallback, reuses a look, checks a stale female record, compares the printed Soldier to his match portrait, exercises the display settings, opens a generated Manager roster and checks the cache and cleanup. Local online markup was checked without a network match.

### Worker and navigation checks

- A separate Chromium comparison used identical input recipes from the gallery and disabled HTTP caching. With the old and new workers in the same browser, WebP requests dropped from 37 to 10. All eight 418 × 418 RGBA canvases were byte-identical. The test that changes all 91 options reported six further files and zero repeat fetches after the initial portrait. The actual amount transferred on a player's device depends on its browser cache.
- Each active worker session reuses the compressed blobs it has successfully decoded. The absolute upper bound with all 13 sheets requested is 4,857,150 bytes. Decoded bitmaps still close immediately. Worker sessions take the next visible job without waiting for another idle period. An unavailable file fails that portrait back to SVG and leaves the worker available. A worker startup or transport failure can still use the main-thread implementation. A closed Manager panel cannot opt the live 20 px crowd into the heavier painter.
- In the original Manager at 601–899 px the end-week and exit actions could take the room strip's width. A folded group heading could also hide the actual room buttons. The tablet patch gives the strip horizontal scrolling with the 13 rooms exposed, retains the actions, and lets the name column stretch across the roster. The phone layout remains at 600 and below. The vertical rail starts at 900.
- The strengthened `tmgrtablet` test exercised the final CSS on the built page over HTTP. The room list widths were 331, 260, 379, 451, 525 and 218 CSS pixels at 600, 601, 744, 820, 899 and 900 px respectively. The Roster button passed hit testing at all six sizes. Construction of a closed group and verification of the first visible button catch the hidden-heading issue.

### Recruiting on the final topic

In a standalone Chromium run at 1440 × 980, start with the review roster fully painted. Switch to Recruiting, back to Roster and into Recruiting again. The timer includes `MGR_REDRAW()`, layout and waiting for painted canvases in all visible intersections. The existing portrait shows while a painting is pending. There is no wait for the whole list to enable actions.

| Visit | Visible paintings | First observed | All observed | New compositions | WebP requests |
| --- | ---: | ---: | ---: | ---: | ---: |
| First Recruiting visit | 21 | 1.340 s | 7.973 s | 19 | 1 |
| Back to Roster | 9 | 0.245 s | 0.245 s | 0 | 0 |
| Back to Recruiting | 21 | 0.375 s | 0.375 s | 0 | 0 |

No paint failures. The retained thumbnail cache after the first market visit held 28 entries and 1,999,872 bytes. This is one run on a Linux cloud browser, with the roster warm and the market new. It includes the Manager redraw and sampling delay. An earlier recording during concurrent coverage tests took about a minute. The runs differ in load and code, so they cannot establish a speedup. Cold painting is still conspicuous here. Check first market entry on hardware before treating it as ready for release.

### Handoff and reproduction

- Base game `e1f48448d1`. World `e1dcd7c648`, tablet `a34e85d973`, worker `1fddbc4a90`. The [handoff](../../../../tools/plans/HANDOFF.md) lists the guard, Studio and cast prerequisites in order.
- Final `BUILD_REQUIRE_MIN=1 sh build.sh` passed syntax validation. SHA-256 of the built HTML is `ebe7e614826ea1f19d5c3feab1adca6086286257b8987d2eeaa923f7d2194ce3`. `node tools/smartreg.js --dry` discovered 464 tests. The deploy helper's mocked branch, rollback, asset and free-space checks passed. The topic assets total 209,356,561 bytes, within the v26 ceiling of 210 MiB.
- The scoped run in a disposable checkout used Chromium over loopback HTTP because file navigation is disabled in this environment. Eleven passed, zero retries, 453 skipped. The run started on the first tablet build. The strengthened tablet check was repeated on the revised layout and the expanded portrait check passed again after the worker changes. The final Manager timing and 820 px capture used the current built page. Other captures predate the worker optimization.
- No physical Safari, deployed multiplayer match or combined integration run was performed. The lead's A12 and A13 results cover the base only. No credentialed AWS session was available. Beta and production were unchanged.

To repeat the focused checks, serve the built game from the checkout and run the following with the repository's Chromium test setup.

```sh
REGHTTP=1 REGNOEXPAND=1 node tools/smartreg.js -j 2 tmgrtablet tpaintworld461 tportraits458 tportraitcast459 tportraitguard tv99f tv101m tv105aa tv105ac tv106e tv100rm
bash tools/ci/deploy-branches.test.sh
```
