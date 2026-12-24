/* absorb.js <artifacts directory> full <order file>. Validate the entire tested
   matrix and its history before changing either committed file. A failed run,
   missing artifact or stale checkout must not advance lastFull. */
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const inspect = require('./report');
const tools = path.resolve(__dirname,'..');
const statePath = path.join(tools,'regstate.json'), mapPath = path.join(tools,'regmap.json.gz');
const read = file => JSON.parse(fs.readFileSync(file,'utf8'));
function readMap(file) {
  const map = JSON.parse(zlib.gunzipSync(fs.readFileSync(file)));
  if (!Array.isArray(map.fh) || !map.t || typeof map.t !== 'object' || Array.isArray(map.t))
    throw new Error('Invalid coverage file '+file);
  return map;
}
function buildOrder() {
  const script = fs.readFileSync(path.join(tools,'../build.sh'),'utf8');
  return script.match(/\bcat (src\/[\w\/.-]+\.js [^;]+);/)[1].trim().split(/\s+/).join(' ');
}

function absorb(dir,mode,orderFile) {
  if (mode !== 'full') throw new Error('Only a full run can update history');
  const {result,runs} = inspect(dir,mode);
  if (result.shards.length || result.fail.length) throw new Error([...result.shards,...result.fail].join(', '));
  const order = fs.readFileSync(orderFile,'utf8').trim();
  if (order !== buildOrder()) throw new Error('Build order changed since the run');
  const state = read(statePath), map = readMap(mapPath);
  const indexes = new Map(map.fh.map((hash,i)=>[hash,i]));
  function index(hash) {
    if (!indexes.has(hash)) { indexes.set(hash,map.fh.length); map.fh.push(hash); }
    return indexes.get(hash);
  }

  const run = state.run+1;
  state.shapeSets ||= {};
  for (const shard of runs) {
    const {folder,results} = shard;
    const next = read(path.join(folder,'regstate.json'));
    if (shard.run !== run || next.run !== run) throw new Error('Stale history in '+folder);
    const coverage = readMap(path.join(folder,'regmap.json.gz'));
    for (const [name,status] of results) {
      const rec = next.tests?.[name];
      // smartreg records first attempts. Flaky tests reset their streak and
      // have no new coverage even though their isolated retries passed.
      if (!rec || rec.lastRun !== run || rec.runs !== (state.tests[name]?.runs||0)+1 ||
          (status==='pass' ? rec.lastPass !== run : !rec.flaky?.includes(run)))
        throw new Error('Missing or stale history for '+name);
      state.tests[name] = rec;
      // Some suites launch their own browser or use Node and have no V8 map.
      const entry = coverage.t[name];
      if (!entry && !rec.sh) continue;
      if (!next.shapeSets?.[rec.sh] || !Array.isArray(entry?.files) || !Array.isArray(entry.fi) ||
          entry.fi.some(i=>!Number.isSafeInteger(i) || typeof coverage.fh[i] !== 'string'))
        throw new Error('Incomplete coverage for '+name);
      state.shapeSets[rec.sh] = next.shapeSets[rec.sh];
      map.t[name] = {...entry,fi:entry.fi.map(i=>index(coverage.fh[i]))};
    }
  }
  state.order = order;
  state.run = run;
  state.lastFull = Date.now();
  const used = new Set(Object.values(state.tests).map(t=>t.sh));
  for (const k of Object.keys(state.shapeSets)) if (!used.has(k)) delete state.shapeSets[k];
  const compressed = zlib.gzipSync(JSON.stringify(map),{level:9});
  fs.writeFileSync(statePath,JSON.stringify(state,null,1));
  fs.writeFileSync(mapPath,compressed);
  console.log(`absorb: ${result.pass.length+result.flaky.length} records from ${runs.length} shards · run ${run} · lastFull ${new Date(state.lastFull).toISOString()}`);
}
/* --docs-only <tested sha> <head sha> (2026-12-24, finding R1): may a FULL run's state still be written back when the branch moved on?
   Yes when the tested commit is an ancestor of the head and every file changed between them matches the workflow's own on.push.paths-ignore
   list (read from .github/workflows/regression.yml: one source of truth) — except the two state files themselves: if those changed, another
   run's state landed in between and this run's history is stale (skip quietly, as before, instead of failing later on "Stale history").
   Exit 0 = valid, 1 = skip; one explaining line on stdout; fails closed. */
const STATE_FILES = ['tools/regstate.json','tools/regmap.json.gz','tools/regmap.json'];
function ignoreList(file) {
  const m = fs.readFileSync(file,'utf8').match(/^[ \t]*paths-ignore:[ \t]*\[([^\]\n]*)\]/m);
  const list = m ? [...m[1].matchAll(/'([^']+)'|"([^"]+)"/g)].map(x=>x[1]||x[2]) : [];
  if (!list.length) throw new Error('no paths-ignore list in '+file);
  return list;
}
function globRe(glob) {
  return new RegExp('^'+glob.split(/(\*\*|\*)/).map(p=>p==='**'?'.*':p==='*'?'[^/]*':p.replace(/[.+?^${}()|[\]\\]/g,'\\$&')).join('')+'$');
}
function docsOnly(tested,head) {
  const git = (...a)=>require('node:child_process').spawnSync('git',a,{cwd:path.join(tools,'..'),encoding:'utf8'});
  if (!/^[0-9a-f]{7,64}$/.test(tested||'') || !/^[0-9a-f]{7,64}$/.test(head||'')) throw new Error('usage: --docs-only <tested sha> <head sha>');
  const res = ignoreList(path.join(tools,'../.github/workflows/regression.yml')).map(globRe);
  const anc = git('merge-base','--is-ancestor',tested,head);
  if (anc.status !== 0) throw new Error('tested commit is not an ancestor of the branch head (or too far back in the fetched history)');
  const d = git('diff','--name-only','--no-renames',tested+'..'+head);
  if (d.status !== 0) throw new Error('git diff failed: '+(d.stderr||'').trim());
  const files = d.stdout.split('\n').filter(Boolean), other = files.filter(f=>!res.some(r=>r.test(f)));
  const state = files.filter(f=>STATE_FILES.includes(f));
  if (state.length) throw new Error('the regression state itself changed since the tested commit ('+state.join(', ')+'): another run was written back first');
  if (other.length) throw new Error('branch advanced with changes the push filter does not ignore: '+other.slice(0,5).join(', ')+(other.length>5?' …':''));
  console.log(`branch advanced by ${files.length} ignored file(s) only (paths-ignore); the tested state is still valid`);
}
try {
  if (process.argv[2]==='--docs-only') docsOnly(process.argv[3],process.argv[4]);
  else if (process.argv[2]==='--order') console.log(buildOrder());
  else absorb(...process.argv.slice(2));
} catch (e) {
  console.error('absorb: '+e.message);
  process.exitCode=1;
}
