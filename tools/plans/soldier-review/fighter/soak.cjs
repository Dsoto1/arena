// Whole-browser memory while a study keeps preparing actions: 8 facings × 3 fighters × 3 actions, several rounds, then at rest, then after a forced GC.
// Proportional memory (PSS) of every process the browser started, read from /proc. The study's own counters are printed beside it.
//   node soak.cjs <study folder> [rounds=4]      PW_BROWSER=webkit WK_EXE=…      READY=worker+copy (experiments/ready.js)
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const engine=process.env.PW_BROWSER==='webkit'?'webkit':'chromium',{[engine]:type}=require('playwright'),dir=path.resolve(process.argv[2]),rounds=+process.argv[3]||4;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2'};
const pss=()=>{const kids=new Map(),out={};for(const d of fs.readdirSync('/proc'))if(/^\d+$/.test(d))try{const st=fs.readFileSync(`/proc/${d}/stat`,'utf8'),pp=+st.slice(st.lastIndexOf(')')+2).split(' ')[1];(kids.get(pp)||kids.set(pp,[]).get(pp)).push(+d)}catch{}
  const walk=id=>{for(const k of kids.get(id)||[]){try{const m=/^Pss:\s+(\d+)/m.exec(fs.readFileSync(`/proc/${k}/smaps_rollup`,'utf8')),c=fs.readFileSync(`/proc/${k}/cmdline`,'utf8');const n=/--type=(\w[\w-]*)/.exec(c)?.[1]||/(WebKit?\w*Process|WPE\w*Process|MiniBrowser)/.exec(c)?.[1]||'main';if(m)out[n]=(out[n]||0)+m[1]/1024}catch{}walk(k)}};walk(process.pid);
  const t=Object.values(out).reduce((a,b)=>a+b,0);return {total:Math.round(t),parts:Object.fromEntries(Object.entries(out).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>[k,Math.round(v)]))}};
(async()=>{
  const s=http.createServer((q,r)=>{let f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';if(!f.startsWith(dir)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'max-age=3600'});fs.createReadStream(f).pipe(r)});
  await new Promise(r=>s.listen(0,'127.0.0.1',r));const b=await type.launch(engine==='webkit'&&process.env.WK_EXE?{executablePath:process.env.WK_EXE}:{});
  try{const cx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2}),p=await cx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:'+s.address().port+'/');await p.waitForFunction(()=>enabled&&visible.length===1);
    if(process.env.READY){await p.evaluate(f=>{window.READY=f},process.env.READY);await p.addScriptTag({path:path.join(__dirname,'experiments/ready.js')})}
    await p.waitForTimeout(1200);const show=(n,m)=>console.log(n.padEnd(26),String(m.total).padStart(4),'MiB',JSON.stringify(m.parts));
    console.log(`== ${engine} ${b.version()} · ${path.basename(path.dirname(path.dirname(path.dirname(dir))))} ${process.env.READY||''}`);show('open',pss());
    for(let r=0;r<rounds;r++){
      const c=await p.evaluate(async()=>{const worker=window.__READY?.flags.includes('worker');if(typeof ensureIndex==='function')await ensureIndex(art);const gear=who=>({weapon:who===1?'pugio':'gladius',helmet:who!==1,belt:true,wraps:true,tassets:true,greaves:who===2,shield:who>0});let n=0;const t=performance.now();
        for(let dir=0;dir<8;dir++)for(let who=0;who<3;who++)for(const action of ['walk','attack','block']){const u={who,dir,action,gear:{...gear(who),shield:action==='block'||gear(who).shield}},fr=[...new Set(art.clips[action])];
          if(worker)await __READY.bake(art,u,fr);else{await prepare(art,[u],sequence);for(const f of fr)compose(art,u,f)}n++;
          /* draw the last one, as a board would */const o=poses.get(typeof poseKey==='function'?poseKey(art,u,fr.at(-1)):JSON.stringify([art.folder,fr.at(-1),dir,who,u.gear]));if(o)ctx.drawImage(o.c,100,100);await new Promise(requestAnimationFrame)}
        return {actions:n,ms:Math.round((performance.now()-t)/n),pages:+(pages.used/2**20).toFixed(2),poses:+(poses.used/2**20).toFixed(2)}});
      show(`round ${r+1} (${c.ms} ms/action)`,pss());if(!r)console.log('   study counters',JSON.stringify(c));
    }
    await p.waitForTimeout(8000);show('8 s at rest',pss());
    if(engine==='chromium'){const c=await cx.newCDPSession(p);await c.send('HeapProfiler.collectGarbage');await p.waitForTimeout(1500);show('after a forced GC',pss());try{await c.send('Memory.simulatePressureNotification',{level:'critical'});await p.waitForTimeout(2500);show('after memory pressure',pss())}catch(e){console.log('no pressure call:',e.message.split('\n')[0])}}
    console.log('ERRS',JSON.stringify(errs))}finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exit(1)});
