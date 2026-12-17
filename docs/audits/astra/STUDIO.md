# Creator Studio · design proposal

17 December 2026 · A7 is a proposal. The [queue](../../QUEUE.md) records the approved work. No art, saves or gameplay change is part of this study.

## The first five minutes

**Make a fighter.** Start Cassian, a soldier from Roma. Change his face and cloak. Open his class, copy it, forge a one-handed axe called *Vesper*, and choose **Use in this class**. Return to Cassian at the same step. Compare his portrait, card and board piece. Try one practice bout. Come back with the exact draft intact. Save him to a chosen roster.

Today the Studio has 18 destinations. All creations also offers 12 shortcuts in its empty state. The player has to understand how the game stores content before knowing where to start. At both 390 and 1440 px, naming a character, using Class & ratings → Copy into a new class, and returning to Characters replaced the name with a generated one.

A second problem shows up in the art. The [weapon designer](../../../src/gear/26-gear.js) retains an explicit axe choice. In a probe of the [3D token resolver](../../../src/studio/222-v93token.js), *Vesper* at range 1 resolved to a sword. Renaming it *Vesper Axe* resolved to an axe. At range 2 *Vesper* resolved to a spear. This tests the part handed to the rig. Verify actual rendered poses separately.

## One library, familiar specialist editors

Replace the repeated empty-state shortcuts in **All creations** with **Continue editing**, a searchable library and four starting points. Keep direct links, including a compact list for returning players. Keep the existing distinction between a character and a class.

| Player's goal | Editors and reusable items | Finish |
| --- | --- | --- |
| Make a fighter | Character, class, weapon, armor, token, name | Test the piece and choose a roster |
| Build a ludus | Lanista, insignia, roster set, fighters, cohort | Review who is eligible and where |
| Stage a spectacle | Event, beasts, cohorts, editors, spectators, trophies | Test a round and resume editing |
| Run a competition | Tournament, invitationals, events, roster sets and prizes | Check entry rules and preview the field |

Every item also stays independently editable. Start from the [existing designer frame](../../../src/studio/262-v99designer.js), [later designers](../../../src/studio/335-v102studio.js), [creation actions](../../../src/studio/37-crlist.js) and [roster sets](../../../src/studio/44-studio.js). Keep the insignia canvas, token posing and event placement interactions specific to their jobs.

- **Drafts.** Save the parent draft, current step, scroll, selection and undo state before opening a linked editor. **Save & use** returns the selected item. **Cancel** restores the parent unchanged. Follow [event test and return](../../../src/studio/224-v94designer.js). Keep unfinished drafts separate from published creations. Show a recovery choice after reload. Surface save errors without closing the draft.
- **Links.** Resolve items by type and stable ID. Show “Used by 4 fighters” before editing a shared class. Offer **Edit for all** or **Make a copy for Cassian**. Copy system items before editing, honor locks and confirm deletions. Explain what would break before unlinking. Preserve existing character and class budgets, inventory limits and rarity rules.
- **Availability.** Keep saving, loadout eligibility, market availability and random rolls separate. Explain the effect of each action. Test with an isolated roster, leaving the active roster, Manager career, economy and online eligibility alone. Preserve existing career snapshots.
- **Phone.** One back trail, the active editor, one collapsible preview and a reachable Save action. Desktop can hold the preview beside the controls. Include labels with icons, strong focus states and an honest fallback while the figure is loading. Test at 390 px, landscape, long translations and reduced motion.

## Art direction

Take the warmth and direct gaze of Roman painted portraits, the economy of a struck coin and the readability of a painted tabletop miniature. Use aged bronze and ivory on deep blue-green ink, a madder-red focal accent and quiet sand. Keep the arena's tactical colors for sides, danger and selection. Preserve original printed artwork. Put translated names and rules in live type.

Cassian's brow scar, red cloak and sun clasp should identify him at portrait size. Carry the sun to his shield, insignia and Vesper's cheek. At board size keep the red shoulder, axe silhouette and shield sun. Lose the leather stitching first. Test against the board and actual visual effects at gameplay zoom. A polished full-size illustration can hide a weak piece.

1. Draw one small family of interchangeable face, hair, scars, gear and cloth layers under common lighting. Keep the existing editable portrait, skin, age and feature controls working. Design several distinct faces and skin tones before scaling up.
2. Use the [insignia system](../../../src/studio/304-v100insig.js) as the precedent for one design across formats. Let a saved visual choice identify the item in portraits, icons, cards, the classic token and the existing 3D rig. Prefer explicit art type. For older items, preserve a tested fallback. Track grip, scale and position independently of combat stats. Show when an ornamental detail is only available at card size.
3. Use illustration to author reference sheets and reusable pieces offline. Bake and cache the appropriate sizes. Load detailed Studio assets on demand. Keep the standalone build functional, avoid image requests per edit and never add a network dependency to a match.

## Suggested order after approval

- **First** fix the draft round trip and weapon resolver. Test cancel, save failure, refresh, undo, rename, translations, legacy saves and shared-class copies.
- **Then** prove the Cassian flow with a real playable piece. Compare the same fighter at full portrait, card and 32 px on sand. Measure frame cost, memory, cold startup and standalone size against the prior build. Keep the game's 60 fps laptop and 30 fps phone targets.
- **Then** roll the same library actions and return path into the other three journeys. Reuse the existing definitions roadmap. Community sharing stays parked pending versioned definitions, migrations and import checks. No new public gallery or account requirement.
