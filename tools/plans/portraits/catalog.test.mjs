// node tools/plans/portraits/catalog.test.mjs
// Load the browser modules in isolation from the repo's CommonJS tools.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const moduleURL = js => 'data:text/javascript;base64,' + Buffer.from(js).toString('base64');
const traits = moduleURL(read('traits.js'));
const {groups, skinTones, hairColors, eyeColors} = await import(traits);
const {models, mantles, helmets, earrings, marks, beards, normalize, initial, variation, token, fromToken} =
  await import(moduleURL(read('catalog.js').replace('./traits.js', traits)));

const range = options => Array.from(options.keys());
const features = groups.map(g => [g.key, range(g.values)]);
const zero = Object.fromEntries(groups.map(g => [g.key, 0]));
const badIndices = [-1, 0.5, NaN, Infinity, '1', true, [], {}, null, undefined];
const maleOptions = ['none','stubble','stache','goatee','full'];
assert.deepEqual(beards, maleOptions);
assert.deepEqual(models.map(m => [m.id, m.female]), [
  ['lucia', true], ['valeria', true], ['vibius', false], ['felix', false]
]);
assert.equal(models[0].styles[0], 'Ivory band');
assert.equal(initial('lucia').style, 0);
assert.equal(initial('vibius').beard, 'full');
assert.equal(initial('felix').beard, 'none');

let pairs = 0, rolls = 0, links = 0;
function check(draft) {
  Object.freeze(draft);
  assert.deepEqual(normalize(draft), draft);
  const encoded = token(draft);
  const decoded = fromToken(encoded);
  assert.deepEqual(decoded, draft);
  assert.equal(token(decoded), encoded);
}

function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}

for (const m of models) {
  const {id, female, skin, hair, eye, cloak} = m;
  const base = {id, ...zero, kh:false, style:0, skin, hair, eye, cloak, helm:'none',
    ear:'none', mark:'none', noseRing:false};
  if (!female) base.beard = 'none';
  const start = {...base, ...(id === 'vibius' ? {beard:'full'} : {})};
  assert.deepEqual(initial(id), start);
  assert.deepEqual(normalize({id}), base);
  check(start);

  const numeric = [...features, ['style', range(m.styles)], ['skin', range(skinTones)],
    ['hair', range(hairColors)], ['eye', range(eyeColors)], ['cloak', range(mantles)]];
  const fields = [...numeric, ['kh',[false,true]], ['helm',helmets], ['ear',earrings],
    ['mark',marks], ['noseRing',[false,true]]];
  if (!female) fields.push(['beard',beards]);

  // Check every two-control combination and one all-at-once fixture. The
  // explicit token catches format drift even when both codecs change together.
  const mixed = {id, ...Object.fromEntries(fields.map(([k, values]) => [k, values.at(-1)]))};
  const extras = female ? '5cf552741' : '3cf5527414';
  assert.equal(token(mixed), id + '.5326525643331.' + extras);
  check(mixed);
  for (let i = 0; i < fields.length; i++) {
    const [key, options] = fields[i];
    for (const [other, values] of fields.slice(i + 1)) {
      for (const v of options) for (const w of values) {
        check({...base, [key]:v, [other]:w});
        pairs++;
      }
    }
  }

  // Even if a link copied from a man ends in a beard digit, the female
  // draft has no facial hair field and re-export removes the extra digit.
  const bare = female ? token(base) : token(base).slice(0, -1);
  assert.deepEqual(fromToken(bare), base);
  for (let i = 0; i < 36; i++) {
    const beard = beards[i] ?? 'none';
    const wanted = female ? base : {...base, beard};
    const decoded = fromToken(bare + i.toString(36));
    assert.deepEqual(decoded, wanted);
    assert.equal(token(decoded), token(wanted));
    links++;
  }
  if (female) {
    const maleLink = token(initial('vibius')).replace(/^vibius/, id);
    assert.deepEqual(fromToken(maleLink), normalize({...initial('vibius'), id}));
    assert.equal(Object.hasOwn(fromToken(maleLink), 'beard'), false);
  }
  for (const beard of [...maleOptions,'invalid']) {
    const input = {id, female:!female, fem:!female, beard, bs:'full', moustache:true};
    const wanted = female ? base : {...base, beard:beards.includes(beard) ? beard : 'none'};
    assert.deepEqual(normalize(input), wanted);
    assert.deepEqual(fromToken(token(input)), wanted);
  }

  for (const [key, values] of numeric) {
    for (const bad of [...badIndices,values.length]) {
      assert.deepEqual(normalize({id, [key]:bad}), base);
    }
  }
  for (const value of ['false', 'true', 1, {}, [], null]) {
    assert.deepEqual(normalize({id, kh:value, noseRing:value, helm:value, mark:value,
      ear:value, beard:value}), base);
  }
  assert.deepEqual(fromToken(id + '.zzzzzzzzzzzzz.zzzzzzzzzz'), base);

  // The renderer should only receive valid fields from the dice, even
  // if the current input retained stale values from another model.
  const rng = random(913), replay = random(913);
  const stale = Object.freeze({...start, beard:'full', bs:'stache', female:!female});
  const seen = new Set();
  for (let n = 0; n < 256; n++) {
    const rolled = variation(stale, rng);
    assert.deepEqual(rolled, variation(start, replay));
    assert.equal(rolled.id, id);
    assert.equal(Object.hasOwn(rolled,'beard'), !female);
    if (!female) seen.add(rolled.beard);
    check(rolled);
    rolls++;
  }
  if (!female) assert.deepEqual(seen, new Set(beards));
  assert.deepEqual(variation(stale, () => 0), {...base, skin:Math.max(0,skin-3),
    hair:0, eye:0, cloak:0, helm:'laurel', noseRing:true});
  assert.deepEqual(variation(stale, () => 1 - Number.EPSILON), {...mixed,
    skin:Math.min(12,skin+3), hair:7, helm:'none', mark:'none', ear:'none', noseRing:false, kh:false});
}

const fallback = initial('lucia');
for (const bad of [undefined, null, false, '', {id:'unknown', beard:'full'}]) {
  assert.deepEqual(normalize(bad), fallback);
  assert.equal(token(bad), token(fallback));
}
for (const bad of [undefined, null, false, {}, [token(fallback)], '', 'unknown..000000000',
  'lucia..00000000', 'lucia..00000000000', 'lucia.00000000000001.000000000',
  'Lucia..000000000', 'lucia..00000000!', 'lucia...000000000', token(fallback) + '?beard=full']) {
  assert.equal(fromToken(bad), null);
}
console.log('PASS', models.length, 'identities,', pairs, 'control pairs,', rolls, 'seeded rolls,',
  links, 'beard suffixes, mixed fixtures and invalid inputs');
