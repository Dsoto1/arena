/* report.js <artifacts directory> <mode>. REG_MATRIX and REG_REPEAT come
   straight from plan.js. The reporter and history writer use the same checks. */
const fs = require('node:fs'), path = require('node:path');
const newest = require('./newest');

function readPlan(mode) {
  const {REG_MATRIX, REG_REPEAT} = process.env;
  if (!['named','smart','full'].includes(mode)) throw new Error('Invalid regression mode');
  if (!REG_MATRIX || !/^(?:[1-9]|[1-4]\d|50)$/.test(REG_REPEAT) || (mode !== 'named' && REG_REPEAT !== '1'))
    throw new Error('Missing matrix or invalid repeat count');
  const {include} = JSON.parse(REG_MATRIX);
  if (!Array.isArray(include) || !include.length) throw new Error('Empty regression matrix');
  const shards = new Map(), all = new Set();
  for (const {shard,tests} of include) {
    if (!Number.isSafeInteger(shard) || shard < 1 || shards.has(shard)) throw new Error('Invalid or repeated shard '+shard);
    if (typeof tests !== 'string' || !tests.trim()) throw new Error('Empty shard '+shard);
    const names = tests.trim().split(/\s+/);
    for (const name of names) {
      if (!/^t[\w-]+$/.test(name) || all.has(name)) throw new Error('Invalid or repeated test '+name);
      all.add(name);
    }
    shards.set(shard, names);
  }
  if (mode === 'full') {
    const script = fs.readFileSync(path.join(__dirname,'../runreg.sh'),'utf8');
    const suite = new Set(script.match(/DEFAULT="([^"]+)"/)[1].trim().split(/\s+/));
    if (suite.size !== all.size || [...suite].some(t=>!all.has(t))) throw new Error('Incomplete full-suite plan');
  }
  return {shards, repeat:Number(REG_REPEAT)};
}

/* smartreg emits one block per first attempt. A retry that passes alone
   appears in the FLAKY footer, never as a second block for the same test. */
function parseRun(text, expected) {
  const header = /^smartreg run (\d+) · smart · (\d+) of (\d+) tests · /u.exec(text);
  const summary = /^SUMMARY pass (\d+) · fail (\d+) · flaky (\d+) · skipped (\d+)$/mu.exec(text);
  if (!header || +header[2] !== expected.length || !summary || !text.endsWith(summary[0]) ||
      text.match(/^smartreg run /gm).length !== 1 || text.match(/^SUMMARY pass /gm).length !== 1 ||
      +summary[4] !== Math.max(0,+header[3]-expected.length))
    throw new Error('Incomplete or incorrect smartreg header/summary');
  const results = new Map();
  for (const block of text.split(/^== /m).slice(1)) {
    const name = /^(t[\w-]+) ==\n/.exec(block)?.[1];
    if (!expected.includes(name) || results.has(name)) throw new Error('Unexpected or duplicate test '+(name || '?'));
    const exits = block.match(/^exit=.*$/gm) || [];
    if (exits.length !== 1 || !/^exit=\d+$/.test(exits[0])) throw new Error('Missing or invalid exit for '+name);
    results.set(name, exits[0] === 'exit=0' && !/ERRS \[(?!\s*\])/.test(block) ? 'pass' : 'fail');
  }
  const missing = expected.filter(t=>!results.has(t));
  if (missing.length) throw new Error('Missing tests '+missing.join(' '));
  if ((text.match(/^FLAKY /gm)||[]).length > 1) throw new Error('Duplicate retry footer');
  const flaky = /^FLAKY \(failed, then passed alone\): (.+)$/m.exec(text);
  if (flaky) for (const t of flaky[1].trim().split(/\s+/)) {
    if (results.get(t) !== 'fail') throw new Error('Incorrect retry for '+t);
    results.set(t,'flaky');
  }
  for (const [i,status] of ['pass','fail','flaky'].entries()) {
    const n = [...results.values()].filter(v=>v===status).length;
    if (n !== +summary[i+1]) throw new Error('Incorrect '+status+' count');
  }
  return {run:Number(header[1]),results};
}

function inspect(dir, mode) {
  const {shards,repeat} = readPlan(mode), artifacts = newest(dir);
  const errors = [], counts = new Map(), flaky = new Set(), failed = new Set(), runs = [];
  for (const id of artifacts.keys()) if (!shards.has(id)) errors.push('Unexpected shard '+id);
  for (const [id,names] of shards) {
    const artifact = artifacts.get(id);
    if (!artifact) { errors.push('Missing shard '+id); continue; }
    const folder = path.join(dir,artifact.name);
    try {
      const log = fs.readFileSync(path.join(folder,'reg.txt'),'utf8').replace(/\r\n/g,'\n');
      for (const h of log.match(/^(HUNG|ABORTED|HUNG\/ABORTED)[ :].*$/gm)||[]) console.log(artifact.name+': '+h);
      const parts = log.split(/^ALLDONE$/m);
      if (parts.pop().trim() || parts.length !== repeat) throw new Error('Expected '+repeat+' complete run(s)');
      let previous;
      for (const part of parts) {
        const {run,results} = parseRun(part.trim(),names);
        if (previous !== undefined && run !== previous+1) throw new Error('Nonconsecutive run numbers');
        previous = run;
        runs.push({folder,run,results});
        for (const [name,status] of results) {
          counts.set(name,(counts.get(name)||0)+Number(status==='pass'));
          if (status === 'flaky') flaky.add(name);
          if (status === 'fail' || (repeat>1 && status!=='pass')) failed.add(name);
        }
      }
    } catch (e) { errors.push(artifact.name+' '+e.message); }
  }
  // A worker can fail without uploading a new artifact, leaving only its old file.
  for (const key of ['REG_TEST_RESULT', ...(mode==='full'?['REG_SERVER_RESULT']:[])]) {
    if (key in process.env && process.env[key]!=='success') errors.push(key+' '+process.env[key]);
  }
  const pass = [...counts.keys()].filter(name=>!failed.has(name)&&!flaky.has(name));
  const result = {mode,pass,fail:[...failed],flaky:[...flaky],shards:errors};
  return {result,runs,counts,repeat};
}
module.exports = inspect;

if (require.main === module) {
  const [dir,mode] = process.argv.slice(2);
  let result;
  try {
    const report = inspect(dir,mode);
    result = report.result;
    if (report.repeat>1) for (const [name,n] of report.counts) console.log(`REPEAT ${name} ${n}/${report.repeat}`);
  } catch (e) { result = {mode,pass:[],fail:[],flaky:[],shards:[e.message]}; }
  const {pass,fail,flaky,shards} = result, bad = fail.length || shards.length;
  const line = `regression (${mode}): pass ${pass.length} · fail ${fail.length} · flaky ${flaky.length}`+
    (fail.length?' · FAILED: '+fail.join(' '):'')+(flaky.length?' · flaky: '+flaky.join(' '):'')+(shards.length?' · shards: '+shards.join(', '):'');
  console.log(line);
  console.log('CIRESULT '+JSON.stringify(result));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,`### ${bad?'❌':'✅'} ${line}\n`);
  process.exitCode = bad ? 1 : 0;
}
