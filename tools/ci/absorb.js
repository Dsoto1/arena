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
try {
  if (process.argv[2]==='--order') console.log(buildOrder());
  else absorb(...process.argv.slice(2));
} catch (e) {
  console.error('absorb: '+e.message);
  process.exitCode=1;
}
