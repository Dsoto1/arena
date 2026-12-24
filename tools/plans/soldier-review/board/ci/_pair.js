// frames.js twice in one job, one after the other: the shipped page, then the same page with the experiments loaded after it.
const {spawnSync}=require('node:child_process'),path=require('node:path'),os=require('node:os');
const X=['e1-amph.js','e2-settle.js','e3-wide.js','e4-seam.js','e5-release.js'].join(',');
module.exports=screen=>{
  console.log(`${os.cpus()[0].model} ×${os.cpus().length}`);let bad=0;
  for(const EXP of ['',X]){const r=spawnSync(process.execPath,[path.join(__dirname,'../frames.js'),path.resolve(process.argv[2]||'flavius-arena.html')],
    {stdio:'inherit',timeout:190000,env:{...process.env,GITHUB_ACTIONS:'',PW_BROWSER:process.env.PW_BROWSER||'webkit',SCREEN:screen,DETAIL:'enhanced',COUNTS:'2n',RUNS:'3',PATHX:process.env.PW_BROWSER==='chromium'?'safari':'webkit',EXP}});
    if(r.status!==0)bad=1}
  process.exitCode=bad};
