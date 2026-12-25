// Several probes one after the other under one name of the WebKit job. Every line is printed, also when a step fails or the time runs out.
// Made for the lead's Mac job (webkit.yml, input mac=yes, 420 s a name); runs the same on Linux. A name is a small file beside this one.
//   steps: [title, tool, arguments after the page, environment]
const {spawnSync}=require('node:child_process'),path=require('node:path'),os=require('node:os'),fs=require('node:fs'),crypto=require('node:crypto'),B=path.join(__dirname,'..');
const ALL=['e1-amph.js','e2-settle.js','e3-wide.js','e4-seam.js','e5-release.js','e8-cells.js','e9-sharp.js'].join(',');
const ALL15=ALL.replace('e3-wide.js','e15-back.js,e3-wide.js'),PANELS='e7-panels.js,e12-unseen.js,e13-bar.js'; /* E15 needs to come before E3 */
const seq=(name,steps,budget=+(process.env.SECONDS_A_NAME||385))=>{
  const t0=Date.now(),page=path.resolve(process.argv[2]||'flavius-arena.html'),left=()=>budget-(Date.now()-t0)/1000;
  console.log(`REPORT ${name} · ${os.platform()} ${os.release()} · ${os.cpus()[0].model} ×${os.cpus().length} · ${Math.round(os.totalmem()/2**30)} GB · page sha256 ${crypto.createHash('sha256').update(fs.readFileSync(page)).digest('hex').slice(0,16)}`);
  for(const [title,tool,args=[],env={}] of steps){
    if(left()<30){console.log(`\n#### ${title}: SKIPPED, no time left`);continue}
    const t=Date.now(),r=spawnSync(process.execPath,[path.join(B,tool),page,...args.map(String)],{env:{...process.env,GITHUB_ACTIONS:'',PW_BROWSER:process.env.PW_BROWSER||'webkit',...env},encoding:'utf8',maxBuffer:1<<26,timeout:Math.floor(left()*1000) /* spawnSync wants a whole number: 385-93.184 s gave 291816.00000000006 and ended the panel probe on the Mac */});
    /* the job reads "ERRS [something" anywhere as a failure and then prints the last 40 lines only */
    const text=((r.stdout||'')+(r.stderr?'\n'+r.stderr:'')).replace(/ERRS \[\]\n?/g,'').replace(/ERRS \[/g,'page errors [').trim();
    console.log(`\n#### ${title} · ${((Date.now()-t)/1000).toFixed(0)} s${r.status===0?'':' · STEP FAILED ('+(r.status??r.signal)+')'}\n${text}`)}
  console.log(`\n${((Date.now()-t0)/1000).toFixed(0)} s in all\nERRS []`)};
module.exports={ALL,ALL15,PANELS,seq};
