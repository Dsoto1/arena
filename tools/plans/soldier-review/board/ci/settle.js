// How long until the picture is sharp after a zoom, on another machine: as shipped, then with the experiments, phone and iPad, every portion of the
// last run listed. For webkit.yml (tests = ../plans/soldier-review/board/ci/settle).
const {spawnSync}=require('child_process'),path=require('path'),os=require('os'),B=path.join(__dirname,'..'),page=path.resolve(process.argv[2]||'flavius-arena.html');
console.log('REPORT settle ·',os.cpus()[0].model,'×'+os.cpus().length);
let bad=0;for(const EXP of ['',process.env.EXP||'e1-amph.js,e2-settle.js,e3-wide.js,e4-seam.js,e5-release.js']){
  const r=spawnSync(process.execPath,[path.join(B,'settle.cjs'),page,process.env.SCREENS||'phone,ipad',process.env.RUNS||'3'],{env:{...process.env,EXP,BANDS:EXP?'1':''},encoding:'utf8',maxBuffer:1<<26});
  console.log(r.stdout+(r.stderr||''));bad|=r.status!==0}
console.log('ERRS []');process.exitCode=bad?1:0;
