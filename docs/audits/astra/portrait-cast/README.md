# A14 · The eight printed fighters in Creator Studio

27 December 2026 · Astra · feature `e7750013fb` · owner review on `wip/astra-portrait-cast`

![Eight portraits captured in the designer with their original board tokens](printed.jpg)

Serve the repository root over HTTP and open `flavius-arena.html`. In **Creator Studio → Characters → Appearance**, press an original player token in **Printed fighters**. The character starts as an unsaved draft. Each fighter keeps its own edits as you browse the eight. **Back to draft** restores what was there before browsing. **Save character** creates a regular custom character. The printed classes remain intact.

## Can the editor really make these faces?

Choose **View portrait recipe** to see the live control values. The preview and comparison use the same canvas. The round is Virgilante's original figure token from `assets/ptokf81_*.webp`. No pixels from it are baked into the character painting.

For an independent check, note the base and selections, go back to the draft and start a new character. Set the base first, followed by the likeness, hair, skin, eyes, marks and other options. Pick headgear after hairstyle. The plated armour, cloth and helmets can all be moved to other characters. Remove a helmet to see the face underneath. These are appearance choices. The class selector on the other tab supplies the actual equipment.

| Class | Character | Base • likeness | Headgear | Garb |
|---|---|---|---|---|
| Soldier | Decimus Triarius | Vibius • Decimus | Legionary crest | Eagle harness |
| Royalty | Varinius Gracchi | Vibius • Varinius | Horned cassis | Gilded cuirass |
| Hero | Thraex Murmillo | Vibius • Thraex | Murmillo grille | Gryphon guard |
| Slave | Don Retiarius | Felix • Felix | Steel cap | Saffron wrap |
| Veteranus | Cato Quirinus | Vibius • Cato | Sun helm | Silver pauldrons |
| Amazonia | Tullia Maxima | Lucia • Tullia | Turquoise diadem | Sun scales |
| Venatore | Trajan Falto | Felix • Trajan | Hunter helm | Falcon harness |
| Damnatio | Damnatio | Vibius • Damnatio | Bare head | Ash sash & collar |

The earlier Lucia, Valeria, Vibius and Felix foundations are still available. Six additional male likenesses and three additional female likenesses use the same hair, skin, features and accessory controls. Try Meroë or Junia on either female base. Men retain the beard controls. The game guard removes both beard fields on a switch to a woman.

## Art and game data

The original 627 px figure rounds, the in-game tokens and the printed class cards informed the new paintings. The artwork interprets faces obscured by masks, especially Royalty and Hero. The palette and silhouette carry across. Damnatio has his printed blond curls, iron collar and bare head while his current game class still has its starting helmet. The preset never overrides the rules with a token illustration. Studio's existing class loadout stores a belt as a yes/no field and reconstructs it as Belt II even for the two Belt I classes. That mapping and its identical stats are unchanged.

The class key is used for the preset selection, name, city, subtitle, colour, ordinary class loadout and class-appropriate default personality and ratings. The ratings use a local, repeatable roll under the existing budget. The portrait renderer receives only editable selections. Character saves store those selections, including the extra likeness, with the normal draft. There is no save conversion or automatic write when choosing a fighter.

- `src/studio/459-classdraft.js` creates the unsaved character with the normal class reference and loadout.
- `src/studio/458-portraits.js` defines the recipes, original-token strip, controls and readback. The original class label helper in 262 now ignores a stale select from the previous draft during a redraw.
- `assets/paint458-wardrobe.js` registers the new likeness at the eyes, lips and chin, fits a tunic or cuirass to the neck and positions the headpiece around the edited face. Every entry is a selectable part. Original sheets remain available. Classic handles the remaining wardrobe and extras.
- The three new sheets contain nine items each. Likenesses are 286,766 bytes, headpieces 376,812 bytes and costumes 545,688 bytes. Opening a relevant control can fetch a sheet. The renderer keeps only the selected tiles from those sheets. Across phases the web portrait bundle totals 3,010,981 bytes on disk. The new page is 14,386 bytes larger than its rebuilt Phase 2 parent. These are file sizes, not measurements of device memory. Standalone and file-based builds retain Classic.
- Scope stays within the Character designer. Lists, Manager Mode, online portraits and board figures still have their existing art paths. Aulus and Cassius remain practice characters. No beta, live or service change.

## Reproduction check

In a disposable Chromium session, an automated check visited the eight real presets and recorded each canvas, base, likeness and selected appearance controls. It returned to the prior draft and used **New character** eight times, clicking the corresponding base and applying the visible controls with their change events. It did not choose the printed class or assign preset objects to the fresh drafts. All eight reconstructed paintings matched the original 418 × 418 canvases in every RGBA channel. This checks the portrait, independently of clothing functionality or game stats.

[See the phone recipe for Amazonia](recipe-phone.png). To try it, choose Lucia, set Likeness to Tullia, choose Etruscan tan, Auburn and Green, then Braided crown, Turquoise diadem, Sun scales, Large hoop and Ochre. Leave the other features at their defaults.

## Checks

- `BUILD_REQUIRE_MIN=1 sh build.sh` passed syntax checks. The rebuilt page and the page served in the private preview match, SHA-256 `616d3fbbbc6ee21f591327e8e07fc66ead9cd8feaf3b0e5fcdd16bc44c03bd7f`. The deploy helper's offline test with mocked clients also passed. No deploy was run.
- Six targeted Chromium tests passed over local HTTP, zero failures or flaky retries. The remaining 456 were outside this run. The list was `tportraitcast459`, `tportraits458`, `tportraitguard`, `tv99d`, `tv99f` and `tstudio45`. Coverage includes browsing, switching, draft recovery, class data and class labels, edits, saving and reopening, the female beard guard, Classic fallback, worker cleanup and the phone layout.
- During review, the header sometimes displayed the previous draft's class. The fix uses the current draft during redraw and the new test checks all eight labels. The test initially treated cleared clothing as an empty string. The assertion now accepts the existing null value. Storage behaviour did not change.
- Checked the designer at 1440, 820, 390 and 320 CSS pixels wide. The gallery uses actual creator captures and is separate from the game build.
- Linux Playwright WebKit passed the unmodified `PW_BROWSER=webkit node tools/tests/tportraitcast459.js flavius-arena.html` on an isolated run, exit 0. The first run under concurrent load exceeded the 180-second page startup limit. A retry with a larger startup window saved the correct record but saw the next draft after clicking Edit while the list was redrawing. A subsequent instrumented run observed a single successful Edit click, the correct draft and matching painting. Its assertions passed but its wrapper returned 1. The final uninstrumented run above passed without a retry or an increased timeout.
- The intermittent Edit issue is unconfirmed on hardware. On iPhone and iPad Safari, save a preset, open **Your characters** immediately while the token is being made, tap Edit once and verify the name, class and portrait. Repeat after the list settles. Also check clothing and headpiece changes, narrow-screen navigation and leaving the editor. Physical Safari and the full combined suite remain open. No game change was made in response to the transient browser result.
