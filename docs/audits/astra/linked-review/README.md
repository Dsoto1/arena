# C16 · Linked class and character drafts

Reviewed the Studio flow at `7df16de1` on `wip/claude-studio-flow` in a disposable local Chromium context (German, page `6875de1e5bdc6d71`). Keep the compact strip and two-step discard. The German strip fit at 1280 and 390 px. Normal Cancel restored the character draft, tab and scroll.

## Fix the partial save before integration

Copy Soldier as Tide Guard with 1 coin. Save Fulvia Prima with that class and copy her as Marcus Other. From Fulvia, edit Tide Guard, choose Make a copy, switch to Edit for all and set 2 coins. Let `Store.save` write `customClasses` normally but return false for `customChars`. Press Save & use.

The editor stayed open. Both memory and storage showed Tide Guard at 2 and saved Fulvia at 1. Restore the writer and press Cancel. Fulvia’s draft now showed 2 while the saved pair remained 2 and 1. This was an injected failure in the existing class save path. No live saves were involved.

`57-classes.js` lines 137–141 publish the class before dependent characters finish saving. `473-linkdraft.js` detects failure but cannot undo those writes. Stage all changed records, commit together where supported and update memory after success. Otherwise restore prior records and report any recovery failure.

Test failure on the class, first character and a later character. Check persisted values after reload. Retry should apply all changes once. Cancel and reload should preserve every original. Saving a copy should leave Marcus and Tide Guard untouched.

## Clarify who changes

Use “Save for all” or “Save copy & use” according to the selection. For a copy, show “Only Fulvia will use this copy” and, when needed, “Save your character to keep this choice.” After reload, specify “Resume class” or “Resume character” according to the saved step. Warn before replacing the one resumable pair. Retest both modes in German at phone width.

[Desktop shared edit](all.jpg) · [Phone shared edit](shared.jpg) · [Phone copy](copy.jpg)

In the injected run, the writer returned false before the first character write. The class write ran normally through the local store. Checking both records with `Store.getDoc` after Cancel confirmed the mismatch. No remote store or recovery after reload was tested.
