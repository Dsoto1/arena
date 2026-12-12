/* tools/ci/newest.js — which artifact folders count. regression.yml uploads each shard as reg-<shard>-<github.run_attempt>; after
   "re-run failed jobs" the downloaded dir holds BOTH attempts of a re-run shard (reg-7-1 hung = no reg.txt, reg-7-2 passed).
   Only the highest attempt of each shard is that shard's result: a newest attempt without reg.txt is still missing/failed (the caller
   checks the file), an older attempt is ignored. A name that does not match reg-<n>-<m> (the old reg-<n>) is kept as it is. */
const fs = require('fs');
module.exports = dir => {
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [], best = {}, keep = [];
  for (const d of names) { const m = /^reg-(\d+)-(\d+)$/.exec(d); if (!m) { keep.push(d); continue; } if (!best[m[1]] || +m[2] > best[m[1]][0]) best[m[1]] = [+m[2], d]; }
  return keep.concat(Object.values(best).map(x => x[1])).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
};
