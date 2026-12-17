/* Offline only. Inspect the checked-in template and rehearse reads from a separate memory store.
   No credentials, player data, AWS SDK, external dependencies or deployed resources. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {memory} = require('../../server/src/store.js');
const {makeRoutes} = require('../../server/src/routes.js');
const catalog = require('../../server/src/catalog.json');

// Check literal declarations within each logical resource. Review these if the YAML layout changes.
const lines = fs.readFileSync(path.resolve(__dirname, '../../server/template.yaml'), 'utf8')
  .split(/\r?\n/).map(line => line.replace(/\s+#.*$/, '').trimEnd()).filter(Boolean);
function resource(name) {
  const start = lines.indexOf('  ' + name + ':', lines.indexOf('Resources:'));
  assert.ok(start >= 0, 'missing resource ' + name);
  const fields = [];
  for (let i = start + 1; i < lines.length && lines[i].startsWith('    '); i++) fields.push(lines[i]);
  return field => assert.ok(fields.includes(field), name + ' needs ' + field.trim());
}

function checkTemplate() {
  for (const name of ['Table', 'UserPool', 'UserPoolClient', 'GoogleIdP', 'UserPoolDomain', 'CustomAuthPoolDomain']) {
    const check = resource(name);
    check('    DeletionPolicy: Retain');
    check('    UpdateReplacePolicy: Retain');
  }
  const table = resource('Table');
  table('    Type: AWS::DynamoDB::Table');
  table('      PointInTimeRecoverySpecification: {PointInTimeRecoveryEnabled: true}');
  table('      TimeToLiveSpecification: {AttributeName: ttl, Enabled: true}');
  table('        - {AttributeName: PK, KeyType: HASH}');
  table('        - {AttributeName: SK, KeyType: RANGE}');
  table('        - IndexName: GSI1');
  table('            - {AttributeName: GSI1PK, KeyType: HASH}');
  table('            - {AttributeName: GSI1SK, KeyType: RANGE}');
  table('          Projection: {ProjectionType: ALL}');
  for (const name of ['Fn', 'VerifyFn']) resource(name)('          TABLE: !Ref Table');
}

async function rehearse() {
  const source = memory();
  const routes = store => makeRoutes({store, catalog, now: () => 1740000000000});
  const ctx = {acct: 'rehearsal'};
  const create = routes(source);
  await source.put('ACCT#' + ctx.acct, 'PROFILE', {id: ctx.acct, name: 'Drill'});
  const {domus} = await create('domus.create', {name: 'Domus Primus'}, ctx);
  const glad = await create('char.create', {name: 'Primus', cls: 'hero'}, ctx);
  const pk = 'DOMUS#' + domus.id;
  const before = await source.get(pk, 'DOMUS');
  const rev = await source.putRev(pk, 'DOMUS', {...before, treasury: 50});
  assert.ok(rev);

  const snapshot = JSON.stringify([...source.dump().values()]);
  assert.ok(await source.putRev(pk, 'DOMUS', {...before, rev, treasury: 80}));
  const target = memory();
  for (const row of JSON.parse(snapshot)) assert.ok(await target.putNew(row.PK, row.SK, row));

  // Exercise the app's house and ownership lookups, including the secondary index.
  const recovered = await target.get(pk, 'DOMUS');
  assert.equal(recovered.rev, rev);
  const read = routes(target);
  const house = (await read('domus.get', {}, ctx)).domus;
  assert.equal(house.id, domus.id);
  assert.equal(house.treasury, 50);
  const roster = await read('char.mine', {}, ctx);
  assert.deepEqual(roster.map(ch => [ch.id, ch.domus]), [[glad.id, domus.id]]);
  assert.equal(await source.putRev(pk, 'DOMUS', recovered), false, 'stale revision overwrote a newer balance');
  assert.equal((await source.get(pk, 'DOMUS')).treasury, 80);
}

checkTemplate();
rehearse().then(() => console.log('PASS recovery declarations, isolated house and roster, newer balance preserved'))
  .catch(err => { console.error(err); process.exitCode = 1; });
