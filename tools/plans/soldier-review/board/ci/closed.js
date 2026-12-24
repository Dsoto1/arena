// Why does the browser close during the zoom bench at Mac size? The same bench as retina.js, as shipped, twice, with the resident
// memory of every browser process once a second (statm: cheap, unlike smaps), the browser's own last words and the kernel's. PLAN=ship:retina,exp:ipad,nowk:retina (nowk = as
// shipped, but 423's sharpening worker stays off: no-worker.js). For webkit.yml (tests = ../plans/soldier-review/board/ci/closed).
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const X=['e1-amph.js','e2-settle.js','e3-wide.js','e4-seam.js','e5-release.js'].join(',');
const kids=()=>{const m=new Map();for(const d of fs.readdirSync('/proc'))if(/^\d+$/.test(d))try{const s=fs.readFileSync(`/proc/${d}/stat`,'utf8'),pp=+s.slice(s.lastIndexOf(')')+2).split(' ')[1];(m.get(pp)||m.set(pp,[]).get(pp)).push(+d)}catch{}return m};
const mem=root=>{const k=kids(),out={},walk=id=>{for(const c of k.get(id)||[]){try{const m=fs.readFileSync(`/proc/${c}/statm`,'utf8').split(' '),n=fs.readFileSync(`/proc/${c}/comm`,'utf8').trim();if(!/^(node|sh|bash|bwrap|xdg-dbus-proxy)$/.test(n))out[n]=(out[n]||0)+(m[1]-m[2])*4/1024}catch{}walk(c)}};walk(root);return out};
const one=(EXP,screen)=>new Promise(done=>{const t0=Date.now(),rows=[];let err='',text='';
  const c=spawn(process.execPath,[path.join(__dirname,'../frames.js'),path.resolve(process.argv[2]||'flavius-arena.html')],{env:{...process.env,GITHUB_ACTIONS:'',DEBUG:'pw:browser*',PW_BROWSER:process.env.PW_BROWSER||'webkit',SCREEN:screen,DETAIL:'enhanced',COUNTS:'2n',RUNS:process.env.RUNS||'3',PATHX:'webkit',EXP}});
  c.stdout.on('data',d=>text+=d);c.stderr.on('data',d=>err+=d);
  const iv=setInterval(()=>{const m=mem(process.pid),free=os.freemem()/2**20;rows.push([Math.round((Date.now()-t0)/1000),m,Math.round(free)])},1000);
  c.on('close',code=>{clearInterval(iv);const show=rows.filter((r,i)=>i%15===0||i>rows.length-7);
    console.log(`\n== ${screen} · ${/no-worker/.test(EXP)?'as shipped, without the sharpening worker':EXP?'with the experiments':'as shipped'} · exit ${code} after ${Math.round((Date.now()-t0)/1000)} s`);
    for(const [s,m,f] of show)console.log(`  ${String(s).padStart(4)} s  ${Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+Math.round(v)).join(' · ')} MiB · free ${f}`);
    console.log(text.split('\n').filter(l=>/^  2\+11|closed|Error/.test(l)).map(l=>l.slice(0,150)).join('\n'));
    const e=err.split('\n').filter(l=>/exit|signal|crash|kill|abort|assert|memory|FATAL|terminated|disconnect/i.test(l));console.log('  browser says: '+(e.slice(-12).map(l=>l.slice(0,300)).join('\n                ')||'nothing'));done(code)})});
(async()=>{console.log('REPORT closed ·',os.cpus()[0].model,'×'+os.cpus().length,'·',Math.round(os.totalmem()/2**30)+' GiB');
  for(const [x,s] of (process.env.PLAN||'ship:retina,ship:retina').split(',').map(v=>v.split(':')))await one(x==='exp'?X:x==='nowk'?'../ci/no-worker.js':'',s);
  const k=spawnSync('sh',['-c','sudo -n dmesg 2>/dev/null | grep -i "oom\\|killed\\|segfault\\|trap" | tail -8'],{encoding:'utf8'});console.log('  kernel: '+(k.stdout.trim()||'nothing'));console.log('ERRS []')})();
