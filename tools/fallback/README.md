# The fall-back build

This branch (`wip/claude-fallback`) holds a release that is prepared but **not published**: the v1.17 game, unchanged, under the
number **1.18a**. It is the way back if v1.18 goes live and shows a problem that cannot wait for a repair.
Owner's decision 1a of 24 December 2026 (docs/decisions.md on the integration branch). Nothing here is deployed.

## Why a build and not the rollback command

Since v0.76 the game protects saves made by a newer version: a browser that has run v1.18 refuses to **save** on any page with a
lower number (`flavius_newestver`, src/batches/109-v761.js). So `bash flavius.sh release 1.17` after v1.18 would give every
returning player a game that opens and plays but keeps nothing. The same game under a higher number has no such effect.
This REPLACES "ROLLBACK = `bash flavius.sh release <older>`" as the recovery for a problem in the game page. The rollback command
stays right for a browser that never ran the newer version, and for the server.

## What differs from release/v1.17

| What | Change |
|---|---|
| Version badge, `version.json` | `1.18a`. Saves stay stamped `1.18`, the same as v1.18 writes (the letter is not part of the save stamp). |
| What's new (the card behind the version badge, and the two lines on the website's play page) | "Back to the last version · The arena runs its previous version again while the new one is repaired · Your saves and careers are kept", in the seven languages. The wording is the owner's to change. |
| `tools/fallback/` | this note and the acceptance test |

Rules, art, server code, the helper and every other file are release/v1.17's (base commit `2b828dd8`). The server stamp is
unchanged (`v1.14 · d007fcf1b628`), so the page and the server it expects are the pair that ran live as v1.17.

## What was tested (24 December 2026)

`node tools/fallback/roundtrip.js --newer <v1.18 tree> --fallback . --later <a v1.18 build numbered 1.18b> --older <release/v1.17 tree>`
— one browser profile, one address, the page behind it swapped the way a release swaps it:

- **A match in progress** on v1.18 comes straight back after the refresh on the fall-back and writes the same log from that point
  as v1.18 itself does (same rules, same dice); the same again from the fall-back forward to the later build.
- **Nothing is blocked**: no "newer version" bar, saving allowed.
- **A Manager career** saved by v1.18 is in the list, opens without a version question, and saves; the same forward.
- **Custom fighters** stored on one page are there on the next, and new ones can be stored.
- **Settings** set on v1.18 are kept, also after the fall-back saves its own settings (the Fighter detail choice of v1.18 included).
- **Whole-game backups** made on v1.18 restore on the fall-back, and backups made on the fall-back restore on the later build.
- **Negative controls**: plain v1.17 after v1.18 refuses to save (the reason for this build); v1.18 after the fall-back refuses to
  save (the reason the repair must carry a number above the fall-back).

Manager soak (tools/mgrsim2.js, three profiles, two seeds): one season on v1.18, the next on the fall-back, the next on the later
build — no page error, no stall, no blocked save, no duplicate fighter id, no field of the career lost on either swap.
The CI run of this branch is in the queue row C5-fallback.

Not covered: Online against the live server (never reachable from a test), and real Apple devices.

## What a player notices

The game looks and plays as it did before v1.18. What v1.18 added is gone until the repair: the board performance work, the
Fighter detail setting (the stored choice comes back with the repair), the save-safety additions. Nothing a player saved is lost.

## Publishing it (only on the owner's word)

1. **The number.** It must be above the live version and not used by a release branch. If `release/v1.18a` already exists
   (a real v1.18a shipped first), re-stamp to the next free letter: the badge in `src/core/01-head.html`, the card's `v:` in
   `src/meta/34-notes.js`, then `sh tools/i18n/prep.sh` (the badge is a translation key) and `sh tools/release.sh <number>`.
2. **Run the round trip again** against the real `release/v1.18` tree (the command above). It must end `RESULT {"pass":true…`.
3. The lead publishes the branch as a release branch. `main` is **not** moved: it stays on the line the repair is built on.

```bash
git fetch origin wip/claude-fallback
```
```bash
git push origin origin/wip/claude-fallback:refs/heads/release/v1.18a
```

4. The owner releases it in CloudShell. The helper takes the newest release branch, which is now v1.18a:

```bash
bash flavius.sh release
```

   The plan it prints: the server (redeployed from this branch: v1.17's own server code and deploy script), the game v1.18a,
   the download, the site (its What's new lines). The helper in CloudShell stays the newer one; this branch's copy is older
   and is never taken.
5. **Afterwards** the repair is built on the v1.18 line and released as **v1.18b** or later. A release numbered below the
   fall-back would be refused by players' browsers in the same way.
