// Claude SessionStart. Local refs only, no network, credentials, transcript or repository writes.
const {execFileSync}=require('node:child_process');
const ref='origin/wip/astra-oversight';
const read=(...args)=>execFileSync('git',args,{cwd:__dirname,encoding:'utf8',timeout:1500,stdio:['ignore','pipe','ignore']}).trim();
let summary='Queue ref is missing in this checkout.';
try {
  const head=read('rev-parse','--short',ref);
  const queue=read('show',ref+':docs/QUEUE.md');
  const rows=queue.split('\n').filter(line=>/^\| A\d+(?:\.\d+)? \|/.test(line))
    .map(line=>line.split('|').slice(1,5).map(v=>v.trim()).join(' ')).slice(0,12);
  summary='Cached queue '+head+' '+rows.join(' / ');
} catch {}
console.log('Arena handoff. '+summary+'\nBefore edits, fetch as in AGENTS.md, read '+ref+':docs/QUEUE.md and docs/PROCESS.md, then check the integration handoff and baton. Cached status can be stale.');
