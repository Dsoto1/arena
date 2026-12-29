# Winter Quarters · A16-winter

Manager Mode visual review on `wip/astra-winter` from `1f8eb120ee`, 29 December 2026 UTC. The images below show an actual Manager season prepared with seeded sample standings, contracts and accounts. No player save was used. The work stays separate from the current beta.

![Winter Quarters in Manager Mode](over.webp)

[Original overview](before.webp) · [Phone overview](over-phone.webp) · [Camp](camp.webp) · [Facilities](fac.webp)

## The four paintings

| Original painting | In Manager Mode | Placement |
| --- | --- | --- |
| [First snow](masters/court.png) | [Courtyard](over.webp) | Overview and next season |
| [Flavian Awards](masters/laurel.png) | [Awards night](awards.webp) | Awards and Renown, with a tighter view of the laurel on the Renown tile |
| [The Quaestor’s desk](masters/ledger.png) | [Accounts](books.webp) · [Phone](books-phone.webp) | The Clerk and the accounts, with a live total before and after sealing |
| [The Winter Classic](masters/classic.png) | [Classic](classic.webp) · [Phone](classic-phone.webp) | The invitation, tournament and result share the gate |

The other five rooms use the existing Council, school, team, recruiting and practice paintings. The four camp choices reuse the weights, weapons practice, rest and shared meal scenes. The game still draws the people, titles, awards, counters, money, completion checks and actions. The overview previously escaped HTML from the coin helper into the summary. It now formats the amount as localized plain text and preserves escaping. No treasury calculation changed.

On narrow screens the painting sits above the title and labeled totals. All steps fit in the navigation bar, with the full step names available to assistive technology. There is no additional scrolling pane. The existing wide Personnel and Market tables and Classic bracket can pan sideways on phones. Facilities now lays out the advisor groups across four columns on large displays. In the 1440 × 940 fixture the height of that room fell from 1245 px in the original to 967 px with its painting.

## Packaging and review

The four game WebPs total 625,066 bytes. Eight small images add 114,148 bytes. The two ceremonial tiles use the same file. Next season uses the overview's own courtyard file. With an empty cache the overview has 298,746 bytes of winter images. Its source images and the other large paintings stay out of the startup and regular match week requests. The minified page grew by 8,608 uncompressed bytes. The PNG masters in this review folder are for future art work only. All game images live under assets and go through assetURL.

The images are static. There is no animation, observer, polling or new work in the board draw loop. Setting `flavius_winter464off` to `1` in local storage and reloading restores the original room styles. Clear it and reload to enable the paintings again. The escaped ledger text fix remains in either case.

## Handoff to the integration lead

Use only the two source and test commits below. Both applied in order to a disposable index at lead `f0b69e7be0`. No integration branch was changed.

```sh
git fetch origin wip/astra-winter
git cherry-pick -x d0869fbe08d4cf1b7ae83c78f7b5110f9a69f24c 50b134cc6e2949819f2d44d88b8fe412587fc6e8
```

Add `twinter464` once to the existing `DEFAULT` test list in `tools/runreg.sh`, keeping `tfitLost` and any later lead additions. The branch's single-line registration commit `747c79ff98` predates those additions. Skip it, the generated page, baton and review commits. Rebuild the page from the combined source and run the lead's combined regression. No release or deployment accompanies this handoff.

## Checks

- Required minified build and syntax check passed. The source search matched seven existing tests. Smartreg's dry plan on this checkout listed 476 tests including the new one. Only the affected tests ran locally.
- Chromium passed `tv109w tv109a tv109b tv109c tv104h tv104a tv112e`. After the last CSS adjustment `tv109a` passed again. The first Chromium pass of the new test flagged Marcellus extending 2 px beyond its line box despite visible overflow. The test now measures the rendered text against the banner and the next line. It keeps the horizontal truncation check.
- The corrected `twinter464` passed under Chromium via smartreg and Playwright WebKit on Linux. The test navigates all eleven rooms at 1440 and 390 px, decodes the assigned scenes, checks the camp buttons without holding camp, confirms the live ledger amount after sealing and checks that no winter files load during startup or a regular match week.
- Browser review covered all eleven rooms on desktop and phone. Separate German checks at 1024 and 360 px passed for all rooms. The disabled view loaded zero winter assets. The offline branch helper test passed using its mocks.
- Physical Apple hardware, the full combined release run and deployment remain outside this branch review. No changes to event logic, economy, schedules, equipment, saves or balance.
