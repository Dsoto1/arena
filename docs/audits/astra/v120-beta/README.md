# The Living Arena · Combined beta review

1 January 2027 · [Candidate c6aa6beb](https://github.com/Dsoto1/arena/commit/c6aa6beb622032da26357eb93376784f5efdcf1f) · [Art and combat gallery](https://github.com/Dsoto1/arena/blob/6c6106c40791784a7663c54f305b22996ed08b4a/docs/audits/astra/art37/README.md) · [Beasts in Roma](https://github.com/Dsoto1/arena/tree/f0dfdf29e19f149e98cbf202e61e7a75ce9b3569/docs/audits/astra/fauna)

## A returning school

![Ludus Crispinus in Verona after loading its v1.19 career into the v1.20 candidate](returning.jpg)

The test created a disposable career with five fighters and four bouts on v1.19, saved it before opening Match Week and checked the card on each version. It used the game's **Upgrade and load** prompt, saved the result on v1.20 and reopened it. The school, roster, injury fields, week, season and bout assignments carried over. The purse opened at 520. Both versions charged the same 11 coins on first viewing the booked trip. Reopening the paid week left 509 coins. Both Chromium and [Linux WebKit](returning-webkit.jpg) passed with no missing files or page errors.

The [check](returning.cjs) loads the archived v1.19 page and its previous assets, then the new game at the same local address with the same browser profile. It never accesses a player account. To reproduce from a full checkout of this review branch, install the repository's Playwright browsers and run these from the root, one at a time.

```sh
node docs/audits/astra/v120-beta/returning.cjs chromium
node docs/audits/astra/v120-beta/returning.cjs webkit
```

## What a refresh changes

The old and new images sometimes share names but differ in dimensions. With the previous cache headers Chromium reused all five sampled v1.19 files in a small upgrade test. For instance, the Soldier menu sheet stayed 703 pixels wide where v1.20 needed 1005. Invalidating a CDN cannot evict a fresh local copy.

The new game versions the URL for 53 replaced pictures and one new menu sheet on HTTP and HTTPS. Inline assets, local files, original equipment, printed cards and the versioned fighter packs keep their previous addressing. In the full Chromium career test all 53 replacements decoded at their new dimensions. A repeat visit made zero requests for those 53 pictures. Linux WebKit requested all 53 again on the repeat visit, as it also did in the smaller unversioned comparison. The fixture deliberately loads every image and sends a body even for a conditional request. These counts measure requests in the test profiles, not bytes transferred by a real device.

## Where to play

**Practice → Aulus vs Cassius → Arena** offers Roma by day or night. Standard remains the default. The interactive spectators keep their seats. The six beasts appear in the existing events and from their cards. Their combined Roma lineup uses the test fixture so normal Practice encounters stay intact.

| Roma Night at phone width | Match Week at phone width |
| --- | --- |
| ![Aulus with the 32 seats in Roma](night.jpg) | ![Four entrants at Pola](phone.jpg) |

These touch captures use Playwright WebKit on Linux. The phone check on the combined art page before the release notes tapped spectator 19 and saw their name. Both the [deliberately delayed tablet load](slow.jpg) and Pola used 921f3363 before the cache fix. A delayed image left the Standard board playable with 32 spectators. Returning the image did not replace the board mid-turn. No physical Apple device was used.

## Build and deployment scope

The candidate descends from Opus's 91c8acf3, preserving the Roma and beasts integrations and tv111s test repair. 499507e8 brings in all of A37 including A16–A19, 921f3363 adds the translated release notes and deployment probes, and c6aa6beb prevents stale art on upgrades. The game page is 9,376,851 bytes. Its SHA-256 is `15cfcbd2b28d9046f74af509df2ab4ac4227f97553076464142c0b068f8bd45c`.

[Deployment rehearsal](https://github.com/Dsoto1/arena/actions/runs/53142374013) passed. The helper tested 14 fighter packs and 2,874 files totalling 326,310,797 bytes of art. The beta rehearsal peaked at 259 MB of its 360 MB space allowance. Its checks cover 135 files outside the packs, including all 116 changes since v1.19. Retain the previous pack addresses. The three additions are `fauna-bec0920f`, `champions-92b21dc1` and `wounds-1f0b7404`.

The local packaging check used loopback HTTP for the advert screenshot in a disposable copy because the local Chromium policy blocks file navigation. The rebuilt game, version file and release text matched the committed files byte for byte. The beta uploader does not use the advert screenshot.

## Results on c6aa6beb

| Check | Result |
| --- | --- |
| [Full HTTP regression and server](https://github.com/Dsoto1/arena/actions/runs/53142370608) | 495 of 495 passed. 490 passed first time. tonl98f, tv89k, tv95c, tv100an and tv98d passed when rerun alone. The server suite passed. |
| [Linux WebKit](https://github.com/Dsoto1/arena/actions/runs/53143273030) | 13 of 13 first time. Includes both zoom and panel styling, the two that needed a second attempt on the earlier candidate. |
| [Virtual Mac WebKit](https://github.com/Dsoto1/arena/actions/runs/53143076362) | 11 of 11 first time, including fallen beasts. The workflow lives on wip/claude-shade. Its job log confirms that it checked out c6aa6beb. |
| [Packaging and rollback](https://github.com/Dsoto1/arena/actions/runs/53142374013) | Passed. The offline helper sends packs ahead of the page and verifies the changed files. |

The 921f3363 regression was superseded by the cache correction. The earlier combined build passed [11 Mac checks](https://github.com/Dsoto1/arena/actions/runs/53141631431) and [13 Linux WebKit checks](https://github.com/Dsoto1/arena/actions/runs/53141628442), including the two retries. On local WebKit a tablet button stability wait timed out under load and passed with a verified touch target. The career fixture activates the real buttons in the DOM and explicitly accepts the upgrade prompt in its disposable profile.

## Private beta

Publication is a separate step in the owner's authenticated AWS CloudShell. The default integration branch still carries v1.19. Use the pinned commit after updating the helper, then wait for **Beta ready**. The command sends only the private beta. It does not update the public game or server.

```bash
bash flavius.sh update && bash flavius.sh beta c6aa6beb622032da26357eb93376784f5efdcf1f
```

Verify the served page digest above, the v1.20 manifest, the 14 packs, art probes and first entry with the existing browser cache. For a quick device check, enter Practice with Roma Night, zoom across the stands, tap a spectator, then open Democritus for the animals. Reopen a Manager career and check its Match Week card. A beta save upgraded to v1.20 can be too new for v1.19. Export a backup before upgrading any valued beta career.
