/* Rerunning failed jobs keeps the successful shards from earlier attempts.
   Select by attempt number BEFORE looking for reg.txt. A failed newer attempt
   must never fall back to stale results. Legacy reg-N folders are attempt 0. */
const fs = require('node:fs');
module.exports = dir => {
  const best = new Map();
  for (const name of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    if (!name.startsWith('reg-')) continue;
    const match = /^reg-([1-9]\d*)(?:-([1-9]\d*))?$/.exec(name);
    if (!match) throw new Error('Invalid shard artifact '+name);
    const shard = Number(match[1]), attempt = Number(match[2] || 0);
    if (!Number.isSafeInteger(shard) || !Number.isSafeInteger(attempt)) throw new Error('Invalid shard number');
    if (!best.has(shard) || attempt > best.get(shard).attempt) best.set(shard, {name, attempt});
  }
  return best;
};
