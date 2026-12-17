# v1.17a — saves never fail silently (his picks 2026-11-19 on tools/plans/v117/AUDIT-saves.md)

His picks: F1 + F2 + F3 + F5 (not F4 storage migration, not "measure first"); release = v1.17a right AFTER v1.17, own beta.
- F1 Store.put reports a failure (Store.lastError + BUS 'saveFail'); ONE visible banner per session: progress could not be saved,
  storage full, with a "Download a backup" button; the previous save is kept. Deliberate no-op puts (RPP, hot seat, daily,
  designer-test Promise.resolve(false)) are not failures.
- F2 loadSnapshot: write the new docs first and check each; delete the old ones only when all succeeded; on any failure stop, say so,
  no reload.
- F3 "saved" toasts / flags (Studio, career/match import, gladiators row.p.saved, match autosave, resume pointer) only on a real success.
- F5 snapshotAll warns/refuses instead of exporting an empty collection; pagehide flush of a pending saveWorld (400 ms debounce).
Built on its own branch until release/v1.17 is cut (v1.17 must not carry it).

## 2026-12-17 · Astra review candidate

A1 incorporates Claude’s draft `4f99752` on integration `1ac9574`. Review the Astra candidate once. Merging the older branch again would restore the page-wide storage hook and English-only toast suppression. The release badge, milestones, version stamp, beta and deployment remain with the lead and owner.

- **F1** • `Store.put` still returns true for a host database write and false for a local write. Use `await Store.save(col,id,data)` or `await Store.remove(col,id)` for UI decisions. A per-call receipt differentiates a successful browser fallback, a skipped operation and a real failure. The latter sets `Store.lastError`, emits `saveFail` and shows one warning per page. After a failed Manager save, a rescue download includes the latest failed career in memory until a successful save, deletion, restore or reload. Download it before leaving the page.
- **F2** • Validate incoming collections, careers, match slots and preference keys first. Preserve the current save in the existing IndexedDB shelf before touching browser storage. Check for intervening writes. Apply and verify new rows and settings, then remove obsolete records. On failure unwind in reverse order without reloading. If the browser also refuses rollback, keep the named **Before restore** copy under Settings → Saves. Interrupted restores can leave this copy too. Restore stops before changing local data when the shelf is unavailable or the host uses a shared database without transactional restore. The public game uses browser storage. No career storage migration.
- **F3** • The actual write result controls success messages and saved flags in all languages. Failed match and Manager imports do not claim success. A failed autosave can retry the same rotation. Studio retains a failed draft. A class and its linked characters, or a freed gladiator and the Liberti, are separate writes. A later failure can require retrying that action.
- **F5** • A denied or invalid collection read stops export, including the Settings buttons. Overlapping exports have separate IDs. Session and connection details are excluded from new backups, downloads of older slots and imports. Existing copies on disk are unchanged. Whole backups list their match slots so missing data in an older file cannot authorize slot deletion. Legacy crowd sliders move to `flavius_crowdCfg`, leaving the regulars under `flavius_crowd`. Older careers still use `SAVE_MIGRATIONS`. A pending Manager timer flushes when hidden or on page exit and is cancelled on successful restore.

### Checks before beta

Run `BUILD_REQUIRE_MIN=1 sh build.sh`, `node tools/ci/testlist.js` and `node tools/smartreg.js -j 2 tv117asave tv117min`. Check the combined regression on integration. This candidate adds translation part 162. Keep any release text in a subsequent part.

On beta use a disposable profile. Start a career, edit a Studio item, save a match and download the backup. Restore and check all three after refresh. Test a prior backup and a damaged copy. On a physical iPhone check storage pressure, the warning button, download and restore in Safari. When the browser cannot make the safety copy, the original saves must stay in place. Keep existing backup files private, especially any made by older builds while signed in.
