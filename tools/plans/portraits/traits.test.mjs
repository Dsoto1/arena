// Run with node tools/plans/portraits/traits.test.mjs from the repository.
// Read the actual game constants and codec without launching the game.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
// Import the self-contained browser code as an ES module without changing
// the package type for CommonJS utilities under tools/.
const moduleBytes = readFileSync(new URL('./traits.js', import.meta.url));
const {
  groups, skinTones, skinNames, hairColors, hairNames, eyeColors, eyeNames, pack, unpack
} = await import('data:text/javascript;base64,' + moduleBytes.toString('base64'));

const source = path => readFileSync(new URL('../../../src/' + path, import.meta.url), 'utf8');
const face = source('ui/268-v99face2.js');
const studio = source('studio/15-custom.js');
function declaration(text, pattern) {
  const match = pattern.exec(text);
  assert.ok(match, 'Could not find game declaration matching ' + pattern);
  return match[0];
}
const game = runInNewContext([
  'const _T = s => s',
  declaration(studio, /^const SKINS=.*$/m),
  declaration(studio, /^const SKIN_NAMES=.*$/m),
  declaration(studio, /^const HAIRS=.*$/m),
  declaration(studio, /^const HAIR_NAMES=.*$/m),
  declaration(studio, /^const EYES=.*$/m),
  declaration(face, /^const PARTS=\[[\s\S]*?\];/m),
  'const F2V = {PARTS}',
  declaration(face, /^const FX99_PARTS=[\s\S]*?^function fx99Unpack\(s\).*$/m),
  declaration(face, /^const FX99_LBL=[\s\S]*?\}\);/m),
  '({SKINS, SKIN_NAMES, HAIRS, HAIR_NAMES, EYES, parts: FX99_PARTS, names: FX99_LBL(), fx99Pack, fx99Unpack})'
].join(';\n'));

assert.deepEqual(skinTones, [...game.SKINS]);
assert.deepEqual(skinNames, [...game.SKIN_NAMES]);
assert.deepEqual(hairColors, [...game.HAIRS]);
assert.deepEqual(hairNames, [...game.HAIR_NAMES]);
assert.deepEqual(eyeColors, Array.from(game.EYES, ([color]) => color));
assert.deepEqual(eyeNames, Array.from(game.EYES, ([, name]) => name));
assert.equal(groups.length, 12);
const parts = Array.from(game.parts, ([key, codes]) => [key, [...codes]]);
assert.equal(parts.length, groups.length);

function check(draft) {
  const native = {kh: draft.kh};
  for (const [key, codes] of parts) native[key] = codes[draft[key]];
  const fx = game.fx99Pack(native);
  assert.equal(pack(draft), fx);
  assert.deepEqual(unpack(fx), draft);
  assert.deepEqual({...game.fx99Unpack(pack(draft))}, native);
}

const blank = Object.fromEntries(parts.map(([key]) => [key, 0]));
blank.kh = false;
assert.deepEqual(unpack(), blank);
assert.equal(pack({}), '');
assert.equal(pack({kh:true}), '0000000000001');
assert.equal(pack({fs:-1, jw:4, br:1.5, ea:NaN}), '');
assert.deepEqual(unpack('zzzzzzzzzzzzz'), blank);

let options = 0;
const maximal = {...blank};
parts.forEach(([key, codes], i) => {
  const [label, names] = game.names[key];
  assert.deepEqual(groups[i], {key, label, values:[...names]});
  assert.equal(codes.length, names.length);
  maximal[key] = codes.length - 1;
  for (let n = 0; n < codes.length; n++) {
    check({...blank, [key]:n});
    check({...blank, [key]:n, kh:true});
    options++;
  }
});
check(maximal);
check({...maximal, kh:true});
console.log('PASS', parts.length, 'groups,', options, 'choices, all palettes and both directions of the game fx codec');
