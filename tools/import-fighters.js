// node tools/import-fighters.js <packed-directory>   (manifest.json + WebP pages)
// node tools/import-fighters.js --check              (verify the committed pack)
// Import once after an offline bake. Ordinary builds and deploys need no encoder.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {validate, limits, profiles} = require('../src/board/436-fighterpages.js');
const target = path.resolve(__dirname, '../assets/fighters/v1');

function read(dir, file) {
  const p = path.join(dir, file);
  if (path.basename(file) !== file || !fs.lstatSync(p).isFile()) throw Error('Invalid input ' + file);
  return fs.readFileSync(p);
}

// The offline packer produces WebP with alpha (extended or lossless).
function checkImage(bytes, {file, w, h}) {
  const tag = i => bytes.toString('ascii', i, i + 4);
  if (bytes.length < 30 || tag(0) !== 'RIFF' || tag(8) !== 'WEBP' ||
      bytes.readUInt32LE(4) + 8 !== bytes.length) throw Error('Invalid WebP file ' + file);
  if (tag(12) === 'VP8X' && bytes.readUIntLE(24, 3) + 1 === w && bytes.readUIntLE(27, 3) + 1 === h) return;
  if (tag(12) === 'VP8L' && bytes[20] === 0x2f) {
    const size = bytes.readUInt32LE(21);
    if ((size & 0x3fff) + 1 === w && ((size >>> 14) & 0x3fff) + 1 === h) return;
  }
  throw Error('Unexpected WebP dimensions or encoding in ' + file);
}

function main(arg) {
  if (!arg) throw Error('Expected a packed directory or --check');
  const check = arg === '--check', dir = check ? target : path.resolve(arg);
  const manifest = check ? null : JSON.parse(read(dir, 'manifest.json'));
  if (!check && manifest?.version !== 1) throw Error('Unsupported fighter atlas format');

  // Validate everything before touching the asset tree. Only referenced pages
  // and one index per quality go to the site. Omit the combined manifest.
  const files = new Map();
  for (const name of Object.keys(limits)) {
    const index = name + '.json';
    const tier = check ? JSON.parse(read(dir, index)) : manifest.tiers[name];
    const expected = validate(name, tier, profiles);
    for (const page of Object.values(tier.pages)) {
      if (!expected.delete(page.file)) throw Error('Unexpected or duplicate page ' + page.file);
      const bytes = read(dir, page.file);
      checkImage(bytes, page);
      files.set(page.file, bytes);
    }
    if (expected.size) throw Error('Missing pages for ' + name);
    files.set(index, Buffer.from(JSON.stringify(tier)));
  }
  if (fs.existsSync(target)) {
    for (const file of fs.readdirSync(target)) {
      if (!files.has(file) || !read(target, file).equals(files.get(file)))
        throw Error('Asset differs at ' + file + '. Use a new version directory for changed art.');
    }
  }
  if (!check) {
    fs.mkdirSync(target, {recursive: true});
    for (const [file, data] of files) {
      const out = path.join(target, file);
      if (!fs.existsSync(out)) fs.writeFileSync(out, data, {flag: 'wx'});
    }
  }
  const size = Array.from(files.values()).reduce((sum, data) => sum + data.length, 0);
  console.log(files.size + ' fighter files verified, ' + size + ' bytes in ' + target);
}

main(process.argv[2]);

// The NPC bake is independent. Check that a partial rerender, renamed
// page or stray image cannot silently enter the hosted build.
if (process.argv[2] === '--check') {
  const folder = path.resolve(target, '../wild1');
  const index = read(folder, 'index.json');
  const {cells, pages} = JSON.parse(index);
  let bytes = index.length;
  const files = new Set(fs.readdirSync(folder));
  files.delete('index.json');
  const roster = 'leo leaena ursa brutum valencia moechus glykon arenosus zora tholo commodus'.split(' ');
  if (Object.keys(cells).length !== roster.length) throw Error('Unexpected NPC roster');
  for (const key of roster) {
    const poses = cells[key];
    if (!poses || Object.keys(poses).length !== 20) throw Error('Missing poses for ' + key);
    for (const clip of ['rest', 'walk', 'act']) {
      for (let face = 0; face < (clip === 'rest' ? 1 : 8); face++) {
        const id = key + '-' + clip + (clip === 'rest' ? '' : '-' + face);
        const page = pages[id];
        if (page?.file !== id + '.webp' || !files.delete(page.file)) throw Error('Missing NPC file ' + id);
        const image = read(folder, page.file);
        checkImage(image, page);
        bytes += image.length;
      }
    }
  }
  if (files.size || Object.keys(pages).length !== 17 * roster.length) throw Error('Unexpected NPC files');
  console.log(roster.length + ' NPCs verified, ' + bytes + ' bytes in ' + folder);
}
