# A13 · Manager interactions

27 December 2026 · Astra · `wip/astra-menus` · feature `ef040a9759`

The owner approved a follow-up to [the department paintings](DEPARTMENTS.md) for Recruiting, Training Yard, Infirmary and Council. Review this candidate on a separate origin in a disposable career. The normal build still uses the storage keys of its own origin.

## Review route

1. Start a Crispus career and open Recruiting. Pick a free agent, watch a training session and compare the new grades, hours, repeated-action cost and completed card. Go through Court to Offer. Compare the displayed weekly wage times the term to the first line of the contract. Try a higher wage and a shorter term. There is no need to send an offer.
2. Give the Doctore one hour. Switch from Footwork to Iron and pick an individual Speed session. Check that the highlighted row changes with the individual plan. Cycle through the three trials. Existing restrictions still determine who may train.
3. Select a wounded fighter in the Ward. Review the physician's cost and the projected return date. Check the booking in both the treatment card and weekly record. Switch to a weary fighter in the Baths. On a phone the name stays with the tabs as the portrait scrolls away.
4. On the weekly desk, open the Doctore. Check the level, house advice, building prices and projected benefit, then the project status after an upgrade. Compare the Medicus and the Clerk. Each uses a different department background and the original advisor's face.

The review gallery uses a disposable career with a test injury and fatigue to demonstrate care. Its ten scenes at desktop and phone widths are captures. The separate development game contains no seeded player, extra injury, free benefit or review UI.

## Implementation

- Module 457 and the existing renderers in 299, 351 and 373 provide the card illustrations, selected-fighter labels, tab and control styling, and contextual Council headers. The Ward and Yard renderers are block-scoped. They call the shared image helper directly. The original handlers own every action. No separate control layer, animation timer or arena draw work is required.
- The 27 new WebP files total 555,926 bytes on disk. Only mounted actions need their images. The Council reuses the existing room paintings. The local asset tree is 204,428,062 bytes (194.96 MiB), below the v26 210 MiB guard. Memory and frame rate were not measured.
- The new action styling and pictures follow the standard A13 palette. Set `localStorage.flavius_actions457off='1'` and reload to compare the previous treatment. Remove the key to restore the changes. The display correction for the contract applies independently of the palette.
- Previously the initial contract preview queried the old document while the new offer controls were being assembled offscreen. For a prospect asking 13 with an offer of 15 this showed 104 for an eight-week contract instead of 120. The preview now reads the new form. The actual offer and subsequent input events still read the mounted controls. No change to pricing, acceptance, balance, the owner's equipment drawings, persistence or saves.

## Checks

- Rebuilt the page with `BUILD_REQUIRE_MIN=1 sh build.sh`. Syntax and staged whitespace checks passed. The page grew by 17,854 bytes against `fe1e0f0cc4`. The offline branch and asset checks in `bash tools/ci/deploy-branches.test.sh` passed.
- At 390 × 844, `tworkflows457` passed on Chromium and Playwright WebKit on Linux before the last Court spacing adjustment. It runs the existing actions in a disposable Crispus career, checks that the weekly desk requests no new action art, decodes pictures, verifies hours and fatigue, checks first and revised contract totals and starts a Yard project. No browser errors were reported.
- Compared ten scenes in Chromium at 1440 × 940 and 390 × 844. The Interest column stayed in the table. Contract previews showed 120, 192 and 96 for 15 × 8, 24 × 8 and 24 × 4. The last CSS pass lets the Court captions and hour badges fit their buttons. Rechecked the wide Court screen and all three tabs at 1440 × 900. The private gallery passed all ten before/after switches at 1440, 390 and 320 pixels.
- Targeted Chromium regressions passed. `tv105k` passed in the first run. `tv100rc`, `tv100l2` and `tv104d` hit the 30 second page navigation timeout on this worker. Reran each via local HTTP with a 160 second default navigation timeout. Test assertions and their waits stayed unchanged. The medical test logged one 15 second Manager draw warning, then finished with no missing checks or page errors.
- These are scoped checks. The full regression suite and physical Mac, iPhone and iPad Safari tests remain outstanding.

## Integration

Claude lead owns integration once the owner approves the review. This candidate already includes A12, A13 menus (`e0d855e17d`, `2ed4141ca4`, `5d6547248c`) and department art (`5bb2a1ba99`, `54b9fd26a0`). Apply `ef040a9759` once after those features. Preserve the integration branch's own baton and handoff. Rebuild the combined page, run the combined regression suite including `tworkflows457`, and check narrow-screen scrolling, tap targets and image loading in Safari. The beta stays frozen.
