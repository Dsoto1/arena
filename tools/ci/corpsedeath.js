/* corpsedeath.js — tv107g lost its page twice on Linux WebKit (run 52470577219). Is that this build? Runs the same test on the beta before
   C13 (OLD) and on this page, and prints how far each came. The old page may miss the test's newer
   checks; only "closed" counts here. Test list: ../ci/corpsedeath, repeated: the calls alternate, new page first. */
const {spawnSync,execFileSync}=require('child_process'),path=require('path'),fs=require('fs'),os=require('os');
const OLD=process.env.OLD||'d3b91cc8f519d2a35c9810987843343c53913dcb',dir=path.join(os.tmpdir(),'corpsedeath-old'),mark=dir+'/turn';
const git=(...a)=>execFileSync('git',a,{stdio:['ignore','pipe','inherit'],maxBuffer:1<<30});
if(!fs.existsSync(dir+'/flavius-arena.html')){try{git('cat-file','-e',OLD+'^{commit}')}catch{git('fetch','-q','--depth','1','origin',OLD)}
  fs.mkdirSync(dir,{recursive:true});execFileSync('sh',['-c','git archive "$1" flavius-arena.html assets | tar -x -C "$2"','sh',OLD,dir],{stdio:'inherit'})}
const turn=fs.existsSync(mark)?+fs.readFileSync(mark,'utf8'):0;fs.writeFileSync(mark,String(turn+1));
const now=path.resolve(process.argv[2]||'flavius-arena.html'),test=path.join(__dirname,'..','tests','tv107g.js');
/* one page a call: the job allows 400 s a call */
const k=turn%2?'old':'now',env={...process.env};delete env.PW_HTTP;const t=Date.now();
const r=spawnSync('node',[test,k==='old'?dir+'/flavius-arena.html':now],{env,encoding:'utf8',timeout:370000,maxBuffer:1<<28}),o=(r.stdout||'')+(r.stderr||'');
console.log(`READY corpsedeath ${k}: ${/has been closed|crashed/.test(o)?'PAGE CLOSED':r.error?'time out':'lived'} after ${Math.round((Date.now()-t)/1000)} s, exit ${r.status} `+(o.match(/MISS .{0,300}/)||[''])[0]);
