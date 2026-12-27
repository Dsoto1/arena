# A14 · Portrait Studio, Phase I

An isolated art and customization study for Flavius Rule on `wip/astra-portraits`, based on the lead's combined `35a30d4da3`. The owner requested independent men's and women's portrait sets. Lucia, the woman in the ivory headband, is the starting portrait. The study never starts the game, reads saves, calls a backend or uses a runtime image generation service. Its new assets live in `tools/art/portraits/`. It reuses the existing game fonts, icon and Council backdrop over local HTTP.

## Try it

Serve the repository root, for example with `python3 -m http.server 3976 --bind 127.0.0.1`. Open [the gallery](http://127.0.0.1:3976/tools/plans/portraits/gallery.html) or [the studio](http://127.0.0.1:3976/tools/plans/portraits/). The gallery assembles 16 live examples with the very same renderer and makes each one editable. Choose a name above the portraits to compare the six face shapes, 13 complexions, ten natural hair colors and six optional dyes on that face. [Valeria’s comparison](http://127.0.0.1:3976/tools/plans/portraits/gallery.html?colors=valeria) holds the veteran’s age, braids and scar constant while changing only her face shape. The two men also show the five facial hair options. Select any example to open it in the studio.

1. Select Lucia with twin braids. Try high cheekbones, close-set eyes, a new skin tone and silver hair. Compare toggles the original painting and your changes. Click the medallion to inspect the face at 418 px and 32, 58, 64 and 76 CSS pixels.
2. Select Men and change Vibius's beard. Add the helmet. The cheek plates hide earrings. Choosing a new hairstyle removes the headwear. The wreath uses a swept-back style. Removing either headpiece restores the previous hair choice.
3. Switch back to Women. Check Lucia's changes and edit Valeria independently. Each character has separate undo and redo histories for this visit. Reset only affects the active portrait and is undoable. Randomize stays on that person.
4. Save portrait exports the displayed 418 × 418 square as a PNG, without the UI frame. Copy look captures the displayed version in a URL fragment. On hosts without clipboard permission it shows a selectable link. Reloading that link restores that look. Other drafts and undo stacks live in memory only.

## What is interchangeable

- Four artist-directed foundations, two women and two men. Each has its own landmarks, outlines, painted atlas and permitted styles. The women have six hairstyles each, the men four each and five facial hair choices including clean shaven. Women have no beard field in the editor or the normalized link. The renderer also ignores any stray beard field on a woman.
- All 59 choices of the twelve existing feature groups, including their natural defaults. The controls cover face, jaw, cheekbones, brows, eyes, spacing, nose, lips, ears, neck, age and lines. These change local geometry and shading. Existing `fx` order, trailing-zero convention and keep-hair-color flag are covered against the game implementation. The URL around that field belongs only to this prototype.
- All 13 skin, 16 hair and six eye swatches. Six mantle dyes, a laurel and a galea, seven markings besides the unmarked face, four earring styles and a nose ring. The six optional dyes are separate from natural colors. Randomize draws from natural shades only. The color curves in `palette.js` preserve highlights and avoid washing out the lips or painting the same hue into every shadow. Identical swatches can look different on different foundations.
- This is a subset of the full wardrobe and portrait options. Each image has fixed lighting and pose. A facial adjustment moves an existing likeness. An entire career generated from just four people would look repetitive. Sharply contrasting dyes can still reveal a hairline or beard edge, especially with aging or headgear. A helmet obscures ear changes. Additional bases, paint corrections for extreme combinations and a full option audit belong in later work.

## How it works

1. `catalog.js` normalizes the draft on every route, including URLs. `traits.js` mirrors the numeric choices of `src/ui/268-v99face2.js` without calling or modifying the game's painter.
2. The four original 1254 × 1254 WebP sheets have nine registered studies each. The first row provides a base and hair alternatives. The second contains the short or shaved option, aged skin, then long hair or a beard. The last row contains twin braids or a mustache, the wreath and the helmet. These are sources for masked composition. A fifth sheet contains original goatee and stubble studies for each man. It loads on demand, with each chin and lip registered to that face. There is no fixed list of finished combinations.
3. `outlines.js` and `pigments.js` trace and feather the different regions. The central face comes from the foundation, age and lines transfer differences from the aged study, and facial hair is restricted to the man's lower face inside the helmet opening. `details.js` paints accessories and markings at registered landmarks. `form.js` fits all of these to the selected features in one resampling step. Each painting has its own jaw and neck measurements. A square face used to widen the neck below the jaw. The two controls now act independently. Scars taper above and below the open eye, with a second exclusion around each eye to protect it from stray edge pixels. A wound to the eye itself is outside the prototype.
4. `render.js` dispatches edits to a worker with OffscreenCanvas where available. `compose.js` has a synchronous canvas fallback. Stale responses cannot replace a more recent edit. The gallery and studio use the same code. The current sheet and eight finished portraits are cached. Small previews reuse the finished result. Nothing runs in the arena draw loop.
5. The four main WebP sheets total 1,410,220 bytes on disk. The optional short beards add 310,516 bytes for 1,720,736 bytes total. Visible selector thumbnails use the sheets for the current pair. The overview gallery visits all four people. The color comparisons load only the selected person and any required facial hair. A single decoded RGBA sheet costs about 6 MiB, two extra facial hair tiles cost about 1.33 MiB and eight full portrait bitmaps about 5.33 MiB, before masks, scratch buffers, browser caches and GPU allocations. Peak memory remains unmeasured. They do not add bytes to the game build.

## Checks

From the repository root with its usual Playwright setup, start the HTTP server above and run the following.

```sh
node tools/plans/portraits/traits.test.mjs
node tools/plans/portraits/catalog.test.mjs
node tools/plans/portraits/form.test.mjs
node tools/plans/portraits/gallery.test.cjs
node tools/plans/portraits/scars.test.cjs
node tools/plans/portraits/study.test.cjs
PW_BROWSER=webkit node tools/plans/portraits/study.test.cjs
QUICK=1 NO_WORKER=1 node tools/plans/portraits/study.test.cjs
```

The optional first argument to each browser test overrides the studio URL. QUICK limits the studio test to interaction checks. The default also compares each non-default setting against the same unmodified portrait at pixel level. This checks that pixels change. The quality of each combination still requires visual review.

### 27 December 2026 checks on Linux

- Both directions of the existing feature codec matched for the 59 choices, including the hair retention flag. The three palettes and labels match the source. Separate state tests passed for 30,608 control pairs, 1,024 seeded rolls and 144 attempted beard suffixes on women's links.
- Chromium and Playwright WebKit passed the editor flow, including previous/next edits, switching people, the copy handler with a clipboard stub, restoring exact portrait pixels, PNG download, cached compare, a crafted link and widths 320, 390, 768, 820, 1080 and 1440. Both engines checked that hair colors leave the center of the ivory bands unchanged. Each engine also detected a pixel change for all 416 individual non-default edits across the four characters. The Chromium main-thread fallback passed the editor flow. Chromium rendered 16 gallery entries and 150 face shape, color and facial hair comparisons. The checks include round trips through the portrait links, mobile widths and opening an example in the editor.
- All 384 combinations of face shape, jaw and neck on the four aged faces kept the upper neck width independent from face and jaw controls at the sampled contours. The scar overlay tests passed 144 cases per engine across both scar types, all six eye shapes, all three spacing choices and all four portraits. These tests check the unpainted opening and presence of the intended strokes.
- The test previously mistook same-origin WebKit blob URLs for network access. It now compares origins. A subsequent test read the old character key while changing people. It now waits for the correct key after the prior face clears. The editor clears the previous image during the switch.
- In a concurrent run on this Cloud computer, worker composition across these 416 variations measured 45.1 ms median and 115.4 ms p95 in Chromium, 40 ms median and 222 ms p95 in Linux WebKit. This covers the paint, details and resampling calls after the source is ready. It excludes startup, network, decode, waiting for worker dispatch and display. The results vary with load. In an earlier build before the jaw and scar adjustments, WebKit measured 92 ms median and 457 ms p95 in parallel with other browser tests, then 49 ms and 241 ms running alone. Some uncached edits can pause noticeably. Real iPhone, iPad and Mac Safari performance remains open.
- The original minified page rebuilt byte-for-byte in scratch and matched the unchanged 9,060,987-byte page on this branch. The offline deploy helper test passed. The dry run listed 459 game tests. No full game suite or deployment was run.

Keep this study separate from integration. Next is owner review of likeness and option quality. Before a wider rollout, test the slowest edits, light/dark color transitions, alignment at helmet and beard edges, the legacy renderer fallback, and mixed rosters on physical devices.
