# A29 · Front-facing portraits

[Match Week study](bill.jpg) · [All sixteen](gallery.jpg) · [Octavius in Studio](octavius.png) · [Mei in Studio](mei.png)

![The four straight-on Creator Studio portraits on the Verona match card](bill.jpg)

## Try the faces

Serve the repository root over HTTP. Open `flavius-arena.html`, then Creator Studio → Characters → Appearance. Pick Vibius or Felix for the four example buttons. Try a different beard, mark, hair, mantle or garb, then switch examples and return. **Undo · Appearance** restores the face you brought in. **Back to draft** belongs to the separate strip of eight printed fighters.

The examples change appearance only. Naming the character, assigning a class and purchasing equipment remain separate choices. The player can also choose the new likenesses individually on either corresponding foundation. Lucia and Valeria keep their own six new faces and exclude beards.

![Sixteen game-rendered likenesses with interchangeable wardrobe and hair](gallery.jpg)

The four examples are Octavius, Mors, Acer and Silanus. Liang, Mei, Arun, Asha, Manu, Moana, Oleg, Mila, Amaru, Killa, Brennus and Livia extend the range with East and South Asian, Pacific Islander, Eastern European, South American and Western inspirations. These names identify art options. No ancestry attribute, restricted palette, nationality assignment, class, attribute bonus or recruiting weight was added. Existing generated Manager faces keep their previous selection logic.

## How the card was made

[The read-only layout](bill.html) runs from this path over HTTP. It paints four Studio recipes directly with `assets/paint458-render.js`. The crests occupy the shoulder corners and the frames leave space above the hair. The labels, city, purse and controls illustrate the layout. The card is a visual study. Future Manager work should read the scheduled roster, badges and real actions from the game and keep these same frontal canvases. No second pose library is required.

## Integration

The 491,220-byte sheet loads when a new likeness is used. The compositor keeps one bank of face crops at a time, up to 4.67 MiB of RGBA crops. That figure excludes decoding, worker buffers, other clothing and the page. Indices 0–9 stay in their original order. New likenesses occupy 10–25 and the normalizer enforces the same foundation rules for imported tokens. Include the catalog, compositor, wardrobe module, sheet and rebuilt game together.

## Verification

- Strict minified build, smart regression discovery, whitespace check and offline release-helper tests passed. The dry run only checked discovery.
- Chromium and Linux Playwright WebKit passed the 104 catalog and foundation combinations, sixteen distinct in-editor face renders, appearance changes and undo, four sample buttons, identity and gear checks and female control guards. Early WebKit attempts timed out waiting for tab interaction on the shared runner. The retry passed.
- Chromium also passed the added save and reopen test with Mei, including a pixel check, and the existing eight printed presets, return-to-draft, save/reopen and narrow viewport checks. The newly added save step has only been run in Chromium.
- Screenshots are Chromium captures. The preview card and gallery show rendered examples. The two Studio views are real editor captures with named drafts. No hardware Safari, localization sweep or full integration run yet.

Reproduce with `node tools/tests/tfaceRange.js flavius-arena.html` and `node tools/tests/tportraitcast459.js flavius-arena.html`. Use `PW_BROWSER=webkit` for the WebKit engine.
