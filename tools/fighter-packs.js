#!/usr/bin/env node
/* Fighter packs (A12, 28 Dec 2026). Every fighter's art is one folder with its own version, never part of the shared assets/ upload:
     assets/fighters/<fighter>-<first 8 of its fingerprint>/{cast1,grips1}/…    a changed file gives the folder a new name
     assets/fighters/<fauna|champions>-<first 8 of its fingerprint>/                        NPC index and replacement pages only
     assets/fighters/{v1,hands1,wild1}/…                                       the first three bundles, frozen under their old names (PINNED)
   A published folder never changes, so browsers may keep it for a year, a deploy sends only folders that are not there yet, and the older
   page of a rollback still finds its own art. tools/deploy/fighter-packs.json is the list flavius.sh reads. docs/backend.md "Fighter packs".
     node tools/fighter-packs.js                  check folders, list and 436 against each other (also in tools/ci/deploy-branches.test.sh)
     node tools/fighter-packs.js --seal <fighter> name <fighter>-staged/ after its content, retire the old folder, update the list and 436
     node tools/fighter-packs.js --verify <dir> <sha256>   one fetched folder (flavius.sh, before it uploads) */
const fs = require('node:fs'), path = require('node:path'), { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..'), DIR = path.join(ROOT, 'assets/fighters');
const LIST = path.join(ROOT, 'tools/deploy/fighter-packs.json'), SOURCE = path.join(ROOT, 'src/board/436-fighterpages.js');
/* Never edit these. New art for them = a new folder. */
const PINNED = { v1: 'f0bcdbc4259d90337e3f1c0eb1b0f7e2b2580ee6721f2836499c0dbf5d06bfaa', hands1: '7914194540a7104b734f4af66935c30fc838903de978016358c0ed8e07649c25', wild1: '3278565164bbbbdde9a691a76db085ee533e8e21b90127c7af1e5434e2db5d73' };
const MB = 1024 * 1024, PACK_MAX = 60 * MB, TOTAL_MAX = 420 * MB;   /* flavius.sh fetches one pack at a time; the total is what S3 and a clone hold */
const sha = b => createHash('sha256').update(b).digest('hex');
function read(dir) {
  const files = [];
  (function walk(d, rel) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const r = rel + e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r + '/');
      else if (!e.isFile() || !/^[a-z0-9-]+\.(webp|json)$/.test(e.name)) throw Error('Not game art: ' + r + ' in ' + dir);
      else files.push([r, fs.readFileSync(path.join(d, e.name))]);
    }
  })(dir, '');
  files.sort((a, b) => a[0] < b[0] ? -1 : 1);
  const probe = ext => files.filter(([n]) => n.endsWith(ext)).sort((a, b) => a[1].length - b[1].length)[0];
  return { sha256: sha(files.map(([n, b]) => n + ' ' + sha(b) + '\n').join('')), files: files.length, bytes: files.reduce((n, f) => n + f[1].length, 0),
    /* two small files the helper asks for after a deploy */
    probes: [probe('.json'), probe('.webp')].filter(Boolean).map(([n, b]) => [n, sha(b)]) };
}
function scan() {
  const packs = {};
  for (const name of fs.readdirSync(DIR).sort()) {
    const p = packs[name] = read(path.join(DIR, name));
    if (Object.hasOwn(PINNED, name) ? PINNED[name] !== p.sha256 : !name.endsWith('-staged') && name.replace(/^[a-z][a-z0-9]*-/, '') !== p.sha256.slice(0, 8))
      throw Error('assets/fighters/' + name + ' changed after it was named. Browsers keep that folder for a year: seal the new art under a new name.');
    if (p.bytes > PACK_MAX) throw Error(name + ' is ' + p.bytes + ' bytes. One pack may hold ' + PACK_MAX);
  }
  return packs;
}
const total = packs => Object.values(packs).reduce((n, p) => n + p.bytes, 0);
// Human-only download tests exclude the NPC folders.
function npcPage(url) {
  const { fauna, champions } = require(SOURCE);
  return ['wild1', fauna.pack, champions.pack].some(dir => url.includes('/' + dir + '/'));
}
// 438 reads a single replacement index. Keep every original page ID, and
// require exact predecessor metadata for every unmodified page.
function checkNPC({ pack, keys }, previous) {
  const index = dir => JSON.parse(fs.readFileSync(path.join(DIR, dir, 'index.json'), 'utf8'));
  const old = index(previous), current = index(pack), files = ['index.json'];
  for (const field of ['cells', 'pages'])
    assert.deepEqual(Object.keys(current[field]).sort(), Object.keys(old[field]).sort(), 'Incomplete NPC ' + field);
  for (const k of Object.keys(old.cells)) {
    if (!keys.includes(k)) assert.deepEqual(current.cells[k], old.cells[k], 'Changed ' + previous + ' cells for ' + k);
  }
  for (const [id, page] of Object.entries(old.pages)) {
    if (!keys.includes(id.split('-')[0])) assert.deepEqual(current.pages[id], page, 'Changed ' + previous + ' page ' + id);
    else {
      assert.equal(current.pages[id].file, page.file, 'Unexpected NPC file for ' + id);
      files.push(page.file);
    }
  }
  assert.deepEqual(fs.readdirSync(path.join(DIR, pack)).sort(), files.sort(), 'Missing or extra files in ' + pack);
}
function check() {
  const packs = scan(), list = JSON.parse(fs.readFileSync(LIST, 'utf8'));
  if (JSON.stringify(list) !== JSON.stringify(packs)) throw Error('tools/deploy/fighter-packs.json does not match assets/fighters. Run --seal.');
  if (total(packs) > TOTAL_MAX) throw Error('Fighter packs hold ' + total(packs) + ' bytes, more than ' + TOTAL_MAX);
  const { cast, fauna, champions, wounds } = require(SOURCE);
  const used = [...cast, fauna, champions, wounds].map(f => f.pack), own = Object.keys(packs).filter(n => !Object.hasOwn(PINNED, n));
  if (JSON.stringify([...used].sort()) !== JSON.stringify(own)) throw Error('436 names ' + used + ' and assets/fighters holds ' + own);
  checkNPC(fauna, 'wild1');
  checkNPC(champions, fauna.pack);
  return packs;
}
function seal(id) {
  if (!/^[a-z][a-z0-9]*$/.test(id)) throw Error('Which fighter?');
  const from = path.join(DIR, id + '-staged');
  if (fs.existsSync(from)) {
    const name = id + '-' + read(from).sha256.slice(0, 8);
    for (const old of fs.readdirSync(DIR)) if (old.startsWith(id + '-') && old !== id + '-staged') fs.rmSync(path.join(DIR, old), { recursive: true });
    fs.renameSync(from, path.join(DIR, name));
    const text = fs.readFileSync(SOURCE, 'utf8'), re = new RegExp("(\\{id:'" + id + "',pack:')[^']*'");
    if (!re.test(text)) throw Error('436 has no pack for ' + id);
    fs.writeFileSync(SOURCE, text.replace(re, '$1' + name + "'"));
  }
  fs.writeFileSync(LIST, JSON.stringify(scan(), null, 1) + '\n');
}
if (require.main === module) {
  const [cmd, a, b] = process.argv.slice(2);
  try {
    if (cmd === '--verify') { if (read(a).sha256 !== b) throw Error(a + ' is not the pack in the list'); }
    else {
      if (cmd === '--seal') seal(a); else if (cmd) throw Error('Unknown option ' + cmd);
      const packs = check();
      console.log('PASS: ' + Object.keys(packs).length + ' fighter packs, ' + total(packs) + ' bytes, largest ' + Math.max(...Object.values(packs).map(p => p.bytes)));
    }
  } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}
module.exports = { check, scan, read, npcPage, PINNED, DIR };
