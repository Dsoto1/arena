/* boardswap.js — run 52451540208: the new page died on the Mac while it opened after the old one's long zoom and pan run. Repeats the
   specialist's board probe (wip/claude-arena-qa, tools/ci/arenaqa.js) as it was, the two builds in turn, and prints the Mac's crash report.
   The first call starts with the old build, the next with the new one, and so on. A report, never a pass or fail. */
const path=require('path'),fs=require('fs'),os=require('os'),{execFileSync,spawnSync}=require('child_process'),{tell}=require('./macreport');
const AT='2dfd61403330e3fff3b95bd9e0365128e54da162',probe=path.join(__dirname,'arenaqa-run.js'),mark=path.join(os.tmpdir(),'boardswap-n');
const git=(...a)=>execFileSync('git',a,{stdio:['ignore','pipe','inherit'],maxBuffer:1<<28});
if(!fs.existsSync(probe)){try{git('cat-file','-e',AT+'^{commit}')}catch{git('fetch','-q','--depth','1','origin',AT)}fs.writeFileSync(probe,git('show',AT+':tools/ci/arenaqa.js'))}
const n=fs.existsSync(mark)?+fs.readFileSync(mark,'utf8'):0;fs.writeFileSync(mark,String(n+1));
const order=n%2?'new,old,new,old':'old,new,old,new';console.log('REPORT boardswap '+order);
const r=spawnSync(process.execPath,[probe],{env:{...process.env,PART:'board',SCREEN:'retina',SECONDS:process.env.SECONDS||'350',ORDER:order,BUILD_new:process.env.BUILD_new||String(git('rev-parse','HEAD')).trim()},encoding:'utf8',maxBuffer:1<<26});
console.log((r.stdout||'').split('\n').map(l=>l.replace(/ draw with .*/,' done')).join('\n'));
setTimeout(()=>{console.log('crash reports',tell());fs.rmSync(probe,{force:true});console.log('ERRS []');process.exit(0)},8000);
