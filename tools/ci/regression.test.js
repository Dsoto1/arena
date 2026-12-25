/* Offline smoke tests for the three actual regression CLIs. Everything the
   history writer sees and edits is in a temporary, two-test checkout. */
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), zlib = require('node:zlib');
const {spawnSync} = require('node:child_process');
const matrix = (...groups) => JSON.stringify({include:groups.map((tests,i)=>({shard:i+1,tests}))});
const gzip = data => zlib.gzipSync(JSON.stringify(data));
function log(name,status='pass',run=8) {
  const failed = status!=='pass', flaky = status==='flaky';
  return `smartreg run ${run} · smart · 1 of 2 tests · asked 1 · idle 0
== ${name} ==
ERRS []
exit=${Number(failed)}
${flaky?'FLAKY (failed, then passed alone): '+name+'\n':''}SUMMARY pass ${Number(!failed)} · fail ${Number(failed&&!flaky)} · flaky ${Number(flaky)} · skipped 1
ALLDONE
`;
}
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'arena-reg-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const file = name => path.join(root,name);
  function write(name,data) {
    fs.mkdirSync(path.dirname(file(name)),{recursive:true});
    fs.writeFileSync(file(name),data);
  }
  for (const name of ['plan.js','newest.js','report.js','absorb.js'])
    write('tools/ci/'+name,fs.readFileSync(path.join(__dirname,name)));
  write('tools/ci/budget.json',JSON.stringify({...require('./budget.json'),exclusive_until:'2000-01-01',public:true}));
  for (const name of ['ta','tb']) write('tools/tests/'+name+'.js','');
  write('tools/runreg.sh','DEFAULT="ta tb"');
  write('build.sh','cat src/one.js src/two.js;');
  write('order','src/one.js src/two.js\n');
  write('tools/regstate.json',JSON.stringify({run:7,lastFull:16,tests:{}}));
  write('tools/regmap.json.gz',gzip({fh:[],t:{}}));
  const history = ()=>['tools/regstate.json','tools/regmap.json.gz'].map(f=>fs.readFileSync(file(f)));
  function cli(script,args,env={}) {
    return spawnSync(process.execPath,['tools/ci/'+script+'.js',...args],{cwd:root,encoding:'utf8',env:{
      PATH:process.env.PATH,REG_MATRIX:matrix('ta','tb'),REG_REPEAT:'1',...env
    }});
  }
  function shard(id,name,status='pass') {
    const base='artifacts/reg-'+id+'/';
    write(base+'reg.txt',log(name,status));
    const rec = {lastRun:8,runs:1,sh:'set',lastPass:status==='pass'?8:7,flaky:status==='flaky'?[8]:[]};
    write(base+'regstate.json',JSON.stringify({run:8,shapeSets:{set:{file:'shape'}},tests:{[name]:rec}}));
    write(base+'regmap.json.gz',gzip({fh:['hash-'+name],t:{[name]:{files:[],fi:[0]}}}));
  }
  function report(expected,mode='full',env={}) {
    const p=cli('report',['artifacts',mode],env);
    assert.equal(p.status,expected,p.stdout+p.stderr);
    return JSON.parse(p.stdout.match(/^CIRESULT (.+)$/m)[1]);
  }
  function absorb(expected,env={}) {
    const before=history(), p=cli('absorb',['artifacts','full','order'],env);
    assert.equal(p.status,expected,p.stdout+p.stderr);
    if (expected!==0) assert.deepEqual(history(),before,'invalid results modified committed history');
    return history();
  }
  return {write,cli,shard,report,absorb,file};
}

test('named dispatch rejects unknown, repeated and empty names and invalid repeat counts',t=>{
  const {file,cli}=fixture(t);
  const plan=(names,count)=>cli('plan',[],{EVENT:'workflow_dispatch',INPUT_TESTS:names,INPUT_REPEAT:count,GITHUB_OUTPUT:file('out')});
  for (const [names,n] of [['ta unknown','1'],['ta ta','1'],['  ','2'],['../ta','1'],['ta','0'],['ta','51'],['ta','2x']])
    assert.notEqual(plan(names,n).status,0);
  assert.equal(plan('ta tb','3').status,0);
  const output=fs.readFileSync(file('out'),'utf8');
  assert.match(output,/mode=named\nrepeat=3/);
  assert.deepEqual(JSON.parse(output.match(/^matrix=(.+)$/m)[1]).include.flatMap(s=>s.tests.split(' ')).sort(),['ta','tb']);
});

test('smart plan falls back to every test when the dry run is truncated',t=>{
  const {file,cli,write}=fixture(t);
  write('tools/smartreg.js',"console.log('smartreg run 8 · smart · 2 of 2 tests · warming 2\\n  warming: ta')");
  const p=cli('plan',[],{GITHUB_OUTPUT:file('out')});
  assert.equal(p.status,0,p.stderr);
  const out=fs.readFileSync(file('out'),'utf8');
  assert.match(out,/mode=smart/);
  assert.match(out,/ta tb/);
});

test('reject an absent, empty, incomplete or repeated plan, and missing workers',t=>{
  const {write,shard,report,absorb}=fixture(t);
  report(1);
  shard('1-1','ta');
  assert.match(report(1).shards.join(' '),/Missing shard 2/);
  absorb(1);
  shard('2-1','tb');
  for (const REG_MATRIX of ['',matrix(),matrix('ta'),matrix('ta',''),matrix('ta','ta')]) report(1,'full',{REG_MATRIX});
  for (const env of [{REG_TEST_RESULT:'failure'},{REG_TEST_RESULT:'cancelled'},{REG_SERVER_RESULT:'failure'}]) report(1,'full',env);
  write('artifacts/reg-3-1/reg.txt',log('tc'));
  report(1);
});

test('rerun failed jobs keeps successful workers and uses only the newest attempt of each failed worker',t=>{
  const {shard,report,write,absorb}=fixture(t);
  shard('1-1','ta');
  shard('2','tb');
  report(0);
  shard('2-2','tb','fail');
  assert.deepEqual(report(1).fail,['tb']);
  absorb(1);
  shard('2-10','tb');
  assert.deepEqual(report(0).pass,['ta','tb']);
  write('artifacts/reg-2-11/regstate.json','{}');
  assert.match(report(1).shards.join(' '),/reg-2-11/);
  absorb(1);
});

test('wrong worker, omitted test, duplicate, invalid exit, inconsistent counts or partial output cannot pass',t=>{
  const {write,shard,report,absorb}=fixture(t);
  shard('1-1','ta');
  shard('2-1','tb');
  const valid=log('tb');
  for(const bad of ['', 'ALLDONE\n', log('ta'), valid.replace('== tb ==','== tb ==\nexit=0\n== tb =='),
      valid.replace('exit=0',''), valid.replace('exit=0','exit=1\nexit=0'), valid.replace('ERRS []','ERRS ["error"]'),
      valid.replace('pass 1','pass 0'), valid.replace('skipped 1','skipped 0'), valid.replace('ALLDONE','HUNG/ABORTED: tb'),
      valid.split('\n')[0]+'\n'+valid,valid+'partial\n']){
    write('artifacts/reg-2-1/reg.txt',bad);
    report(1);
  }
  absorb(1);
});

test('named repeat requires every first attempt and rejects each missing or duplicated repetition',t=>{
  const {write,report}=fixture(t);
  const a=log('ta'), b=log('ta','pass',9);
  const check=(text,expected)=>{
    write('artifacts/reg-1-1/reg.txt',text);
    return report(expected,'named',{REG_MATRIX:matrix('ta'),REG_REPEAT:'2'});
  };
  for(const invalid of [a,a+a,a+b+b,a+log('tb','pass',9),a+b.replace('ALLDONE','')]) check(invalid,1);
  assert.deepEqual(check(a+b,0).pass,['ta']);
  assert.deepEqual(check(log('ta','flaky')+b,1).fail,['ta']);
  assert.deepEqual(check(a+log('ta','fail',9),1).fail,['ta']);
});

test('complete full run records a passing isolated retry without resetting its failure history',t=>{
  const {shard,report,absorb}=fixture(t);
  shard('1-1','ta','flaky');
  shard('2-1','tb');
  assert.deepEqual(report(0).flaky,['ta']);
  const [history,map]=absorb(0);
  const state=JSON.parse(history), coverage=JSON.parse(zlib.gunzipSync(map));
  assert.equal(state.run,8);
  assert(state.lastFull>16);
  assert.deepEqual(state.tests.ta.flaky,[8]);
  assert.equal(state.order,'src/one.js src/two.js');
  for(const name of ['ta','tb']) assert.equal(coverage.fh[coverage.t[name].fi[0]],'hash-'+name);
});

test('missing or stale history, missing or damaged coverage and changed build order leave both files untouched',t=>{
  const {shard,absorb,file,write}=fixture(t);
  shard('1-1','ta');
  const base='artifacts/reg-2-1/';
  for (const broken of [
    ()=>fs.unlinkSync(file(base+'regstate.json')),
    ()=>write(base+'regstate.json',JSON.stringify({run:7,tests:{}})),
    ()=>write(base+'regstate.json',JSON.stringify({run:8,tests:{}})),
    ()=>fs.unlinkSync(file(base+'regmap.json.gz')),
    ()=>write(base+'regmap.json.gz','bad gzip'),
    ()=>write(base+'regmap.json.gz',gzip({fh:[],t:{tb:{files:[],fi:[3]}}})),
    ()=>write('order','src/changed.js')
  ]){
    shard('2-1','tb');
    broken();
    absorb(1);
  }
});

/* absorb.js --docs-only (2026-12-24, R1): the state of a full run may still be written back when the branch moved by ignored files only. */
function repoFixture(t,workflow) {
  const f=fixture(t), root=f.file('.');
  f.write('.github/workflows/regression.yml',workflow??fs.readFileSync(path.join(__dirname,'../../.github/workflows/regression.yml')));
  const git=(...a)=>{const p=spawnSync('git',a,{cwd:root,encoding:'utf8',env:{...process.env,GIT_AUTHOR_NAME:'t',GIT_AUTHOR_EMAIL:'t@example.invalid',GIT_COMMITTER_NAME:'t',GIT_COMMITTER_EMAIL:'t@example.invalid'}});assert.equal(p.status,0,p.stderr);return p.stdout.trim()};
  git('init','-q'); git('add','-A'); git('commit','-q','-m','tested');
  const commit=(files)=>{for(const [n,d] of Object.entries(files)) f.write(n,d); git('add','-A'); git('commit','-q','-m','next'); return git('rev-parse','HEAD')};
  const docs=(a,b)=>f.cli('absorb',['--docs-only',a,b]);
  return {...f,git,commit,docs,tested:git('rev-parse','HEAD')};
}
test('docs-only: ignored files changed after the tested commit keep the write-back valid',t=>{
  const r=repoFixture(t);
  const head=r.commit({'docs/x.md':'a','tools/plans/v1/NOTES.md':'b','tools/deploy/flavius.sh':'x','site/i.html':'c','CLAUDE.md':'d'});
  const p=r.docs(r.tested,head);
  assert.equal(p.status,0,p.stdout+p.stderr);
  assert.match(p.stdout,/5 ignored file/);
  assert.equal(r.docs(r.tested,r.tested).status,0);
});
test('docs-only: another run\'s state written back in between is not valid (this run\'s history is stale)',t=>{
  const r=repoFixture(t);
  for (const f of ['tools/regstate.json','tools/regmap.json.gz']) {
    const head=r.commit({'docs/x.md':f,[f]:'changed '+f});
    const p=r.docs(r.tested,head);
    assert.equal(p.status,1);
    assert.match(p.stderr,/state itself changed/);
  }
});
test('docs-only: a change under src/ or tools/tests/ (even among documents) is not valid',t=>{
  const r=repoFixture(t);
  for (const bad of ['src/core/x.js','tools/tests/tnew.js','tools/ci/plan.js']) {
    const head=r.commit({'docs/x.md':bad,[bad]:'x'});
    const p=r.docs(r.tested,head);
    assert.equal(p.status,1);
    assert.match(p.stderr,new RegExp(bad.replace(/[.\/]/g,'\\$&')));
  }
});
test('docs-only: a tested commit that is not an ancestor of the head is not valid',t=>{
  const r=repoFixture(t);
  r.git('checkout','-q','-b','side');
  const side=r.commit({'docs/side.md':'s'});
  r.git('checkout','-q','-');
  const head=r.commit({'docs/main.md':'m'});
  assert.equal(r.docs(side,head).status,1);
  assert.equal(r.docs(head,r.tested).status,1);
  assert.equal(r.docs(r.tested,head).status,0);
});
test('docs-only: an unreadable, empty or missing paths-ignore list fails closed',t=>{
  for (const wf of ['on:\n  push:\n    branches: [x]\n','on:\n  push:\n    paths-ignore: []\n',null]) {
    const r=repoFixture(t,wf??'x');
    if (wf===null) fs.unlinkSync(r.file('.github/workflows/regression.yml'));
    const head=r.commit({'docs/x.md':'a'});
    const p=r.docs(r.tested,head);
    assert.equal(p.status,1);
    assert.match(p.stderr,/paths-ignore|ENOENT/);
  }
  const r=repoFixture(t);
  assert.equal(r.docs('nothex','nothex').status,1);
});
test('docs-only: the list parsed from the real workflow holds docs/** and tools/plans/**',t=>{
  const r=repoFixture(t), head=r.commit({'docs/a/b.md':'1','tools/plans/v9/NOTES.md':'2'});
  assert.equal(r.docs(r.tested,head).status,0);
  const text=fs.readFileSync(path.join(__dirname,'../../.github/workflows/regression.yml'),'utf8');
  const list=[...text.match(/paths-ignore:\s*\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
  assert(list.includes('docs/**')&&list.includes('tools/plans/**'));
  assert.equal(r.docs(r.tested,r.commit({'docs/a/b.md':'3','src/a.js':'4'})).status,1);
});

test('http-off.txt lists only real tests and parses as regcov.js reads it',()=>{
  const dir=path.join(__dirname,'..','tests');
  const names=fs.readFileSync(path.join(__dirname,'http-off.txt'),'utf8').split('\n').map(l=>l.replace(/#.*/,'').trim()).filter(Boolean);
  assert(names.length>0&&names.includes('tv84'));
  for(const n of names){
    assert(/^[A-Za-z0-9_]+$/.test(n),n);
    assert(fs.existsSync(path.join(dir,n+'.js'))||fs.existsSync(path.join(__dirname,'..',n+'.js')),'no test file for '+n);
  }
  assert.equal(new Set(names).size,names.length);
});
