// Where the time goes between a click and the first moving frame of Astra's Soldier study, stage by stage. Nothing in the study is changed:
// its own global functions are wrapped after it has loaded. Every run is a fresh browser (no HTTP cache, no decoded images).
//   node stages.cjs <study folder> [runs=8]      PW_BROWSER=webkit WK_EXE=…      EXP=a.js,b.js (from ./experiments)      NET=4g|slow4g (Chromium)
//   READY=flush+bitmap+… picks parts of experiments/ready.js · THINK=1500 waits that long before each action (default 150 ms)
//   BURST=1 first repeats latency.cjs's twelve equipment changes in a row without a repaint between them
//   OUT=file.json keeps the raw numbers
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const engine=process.env.PW_BROWSER==='webkit'?'webkit':'chromium';
const {[engine]:type}=require('playwright');
const dir=path.resolve(process.argv[2]),runs=+process.argv[3]||8;
const EXP=(process.env.EXP||'').split(',').filter(Boolean).map(f=>path.join(__dirname,'experiments',f));
const NETS={'4g':{latency:60,downloadThroughput:9e6/8,uploadThroughput:4e6/8,offline:false},slow4g:{latency:150,downloadThroughput:1.6e6/8,uploadThroughput:.75e6/8,offline:false}};
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.gz':'application/octet-stream','.woff2':'font/woff2'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
  if(!f.startsWith(dir)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream','content-length':fs.statSync(f).size,'cache-control':'max-age=3600'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1',()=>{s.unref();ok('http://127.0.0.1:'+s.address().port+'/')})});

/* proportional memory of every process of this browser (Linux) */
const pss=()=>{const kids=new Map();for(const d of fs.readdirSync('/proc'))if(/^\d+$/.test(d))try{const st=fs.readFileSync(`/proc/${d}/stat`,'utf8'),pp=+st.slice(st.lastIndexOf(')')+2).split(' ')[1];(kids.get(pp)||kids.set(pp,[]).get(pp)).push(+d)}catch{}
  let kb=0;const walk=id=>{for(const k of kids.get(id)||[]){try{const m=/^Pss:\s+(\d+)/m.exec(fs.readFileSync(`/proc/${k}/smaps_rollup`,'utf8'));if(m)kb+=+m[1]}catch{}walk(k)}};walk(process.pid);return kb/1024};
const PROBE=()=>{
  const now=()=>performance.now(),T=window.__T={on:null,log:[]};
  const add=(k,ms,extra)=>{const o=T.on;if(!o)return;const e=o.s[k]||(o.s[k]={n:0,ms:0,max:0});e.n++;e.ms+=ms;if(ms>e.max)e.max=ms;if(extra)(o.x[k]||(o.x[k]=[])).push(extra)};
  /* page decode, page copy into a canvas, tint passes, plain copies */
  const dec=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){const t=now(),src=this.currentSrc||this.src;return dec.call(this).then(v=>{const e=performance.getEntriesByName(src).at(-1);add('request+decode',now()-t);if(e)add('  of it network',e.responseEnd-e.startTime);return v})};
  const f0=window.fetch;window.fetch=function(){const t=now();return f0.apply(this,arguments).then(r=>{add('fetch answered',now()-t);return r})};
  const di=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(src){const t=now(),r=di.apply(this,arguments);if(src instanceof HTMLImageElement&&arguments.length===3)add('page → canvas',now()-t);return r};
  const raf=window.requestAnimationFrame;
  const wrapAsync=(name,key)=>{const f=window[name];window[name]=async function(){const t=now();try{return await f.apply(this,arguments)}finally{add(key,now()-t)}}};
  wrapAsync('ensureIndex','index ready');wrapAsync('prepare','pages ready');
  {const f=window.compose;let last=0;window.compose=function(set,u,fr){const n=debug.compositions.length,t=now(),r=f.apply(this,arguments),ms=now()-t;if(debug.compositions.length>n)add('compose',ms,{ms:+ms.toFixed(2),f:String(fr),set:set.folder,a:u.action});return r}}
  {const f=window.draw;window.draw=function(s){const t=now(),r=f.apply(this,arguments);add('board draw',now()-t);const o=T.on;if(o&&!o.first&&s.units[0].action===o.move){o.first=now()-o.t;o.done?.()}return r}}
  T.run=async(name,fn,move)=>{
    const rest=[];let rl=now(),rlive=true;(function g(){raf(()=>{const n=now();rest.push(n-rl);rl=n;if(rlive)g()})})();await new Promise(r=>setTimeout(r,T.think));rlive=false;
    const o=T.on={name,move,s:{},x:{},t:now(),first:0,bytes:debug.bytes};const drawn=new Promise(r=>o.done=r);
    const gaps=[];let last=now(),live=true;(function g(){raf(()=>{const n=now();gaps.push(n-last);last=n;if(live)g()})})();
    fn();await Promise.race([drawn,new Promise(r=>setTimeout(r,20000))]);const ready=o.first;
    if(move!=='idle')while(animating)await new Promise(raf);
    live=false;T.on=null;await new Promise(r=>setTimeout(r,120));
    T.log.push({name,ready:+ready.toFixed(1),kB:Math.round((debug.bytes-o.bytes)/1000),stages:Object.fromEntries(Object.entries(o.s).map(([k,v])=>[k,{n:v.n,ms:+v.ms.toFixed(1),max:+v.max.toFixed(1)}])),compose:o.x.compose||[],longest:+Math.max(0,...gaps).toFixed(1),over50:gaps.filter(v=>v>50).length,frames:gaps.length,before:+Math.max(0,...rest).toFixed(1)});
  };
};
const DRIVE=async()=>{
  const click=s=>document.querySelector(s).click(),R=__T.run;
  if(__T.burst){
    const t=performance.now();for(let i=0;i<3;i++){UI.who=i;for(const part of ['helmet','belt','wraps','shield']){kit[i][part]=!kit[i][part];await play('idle')}}
    for(let i=0;i<3;i++)kit[i]=defaults();UI.who=0;await play('idle');__T.burstMs=performance.now()-t;
    const think=__T.think;__T.think=0;await R('walk after the burst',()=>click('[data-move=walk]'),'walk');__T.think=think;
  }
  await R('turn (idle)',()=>click('#next'),'idle');
  await R('turn back (seen)',()=>click('#prev'),'idle');
  await R('helmet off (idle)',()=>click('[data-part=helmet]'),'idle');
  await R('walk, first',()=>click('[data-move=walk]'),'walk');
  await R('walk, again',()=>click('[data-move=walk]'),'walk');
  await R('spar, first strike',()=>click('#spar'),'attack');
  await R('strike, again',()=>click('[data-move=attack]'),'attack');
  await R('block, first',()=>click('[data-move=block]'),'block');
  await R('helmet change (idle)',()=>click('[data-part=helmet]'),'idle');
  await R('strike after the change',()=>click('[data-move=attack]'),'attack');
  click('#spar');await new Promise(r=>setTimeout(r,300));
  await R('turn to a new facing',()=>click('#next'),'idle');
  await R('walk in the new facing',()=>click('[data-move=walk]'),'walk');
  return {log:__T.log,peak:{pages:pages.peak,poses:poses.peak,withDecode:debug.sourcePeak||pages.peak},misses:debug.liveMisses,bytes:debug.bytes,ready:window.__READY||null,burst:__T.burstMs};
};
(async()=>{
  const url=await serve(),all=[];let version='';
  for(let i=0;i<runs;i++){
    const b=await type.launch(engine==='webkit'&&process.env.WK_EXE?{executablePath:process.env.WK_EXE}:{});version=b.version();
    try{const cx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2}),p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
      if(process.env.NET&&engine==='chromium'){const c=await cx.newCDPSession(p);await c.send('Network.enable');await c.send('Network.emulateNetworkConditions',NETS[process.env.NET])}
      const t=Date.now();await p.goto(url,{timeout:90000});await p.waitForFunction(()=>enabled&&visible.length===1,null,{timeout:90000});const open=Date.now()-t;
      await p.evaluate(f=>{window.READY=f},process.env.READY||'');for(const f of EXP)await p.addScriptTag({path:f});
      await p.evaluate(PROBE);await p.evaluate(([ms,b])=>{__T.think=ms;__T.burst=b},[+process.env.THINK||150,!!process.env.BURST]);await p.waitForTimeout(400);const m0=pss();const r=await p.evaluate(DRIVE);await p.waitForTimeout(400);const m1=pss();all.push({...r,open,errs,m0,m1})}finally{await b.close()}
  }
  const med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[s.length>>1]:0},q=(a,f)=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[Math.min(s.length-1,Math.floor(s.length*f))]:0};
  console.log(`== ${engine} ${version} · ${path.basename(path.dirname(path.dirname(path.dirname(dir))))} · ${runs} fresh browsers · ${process.env.NET||'loopback'}${EXP.length?' · EXP '+EXP.map(f=>path.basename(f)).join('+')+' '+(process.env.READY||''):''}${process.env.THINK?' · thinks '+process.env.THINK+' ms':''}`);
  console.log(`browser memory (PSS, all processes) MiB: page open med ${med(all.map(r=>r.m0)).toFixed(0)} · after the sequence med ${med(all.map(r=>r.m1)).toFixed(0)} · added ${med(all.map(r=>r.m1-r.m0)).toFixed(0)} (${all.map(r=>(r.m1-r.m0).toFixed(0)).join(',')})`);
  console.log(`opening the page: median ${med(all.map(r=>r.open))} worst ${Math.max(...all.map(r=>r.open))} ms · peaks MiB pages ${(Math.max(...all.map(r=>r.peak.pages))/2**20).toFixed(2)}, with decode ${(Math.max(...all.map(r=>r.peak.withDecode))/2**20).toFixed(2)}, poses ${(Math.max(...all.map(r=>r.peak.poses))/2**20).toFixed(2)} · built during motion ${all.map(r=>r.misses).join(',')}`);
  for(let i=0;i<all[0].log.length;i++){const S=all.map(r=>r.log[i]),keys=[...new Set(S.flatMap(s=>Object.keys(s.stages)))];
    console.log(`${S[0].name.padEnd(20)} ready med ${String(med(S.map(s=>s.ready))).padStart(6)}  worst ${String(Math.max(...S.map(s=>s.ready))).padStart(6)} ms · ${S[0].kB} kB · longest frame med ${med(S.map(s=>s.longest))} worst ${Math.max(...S.map(s=>s.longest))} · while waiting before it med ${med(S.map(s=>s.before))} worst ${Math.max(...S.map(s=>s.before))}`);
    console.log('      '+keys.map(k=>`${k.trim()} ${med(S.map(s=>s.stages[k]?.n||0))}× ${med(S.map(s=>s.stages[k]?.ms||0))} ms (max ${med(S.map(s=>s.stages[k]?.max||0))})`).join(' · '))}
  const C=all.flatMap(r=>r.log.flatMap(l=>l.compose.map(c=>({...c,l:l.name}))));
  for(const [n,f] of [['motion poses',c=>c.set==='art'],['detail poses',c=>c.set==='detail']]){const v=C.filter(f).map(c=>c.ms);console.log(`${n}: ${v.length} · median ${med(v)} p95 ${q(v,.95)} max ${Math.max(0,...v)} ms`)}
  /* the first pose after new pages against the rest */
  const first=[],rest=[];for(const r of all)for(const l of r.log){const m=l.compose.filter(c=>c.set==='art');if(l.kB&&m.length){let a='';m.forEach(c=>{if(c.a!==a){first.push(c.ms);a=c.a}else rest.push(c.ms)})}else rest.push(...m.map(c=>c.ms))}
  console.log(`first pose of an action after its pages arrived: ${first.length} · median ${med(first)} p95 ${q(first,.95)} · every other: ${rest.length} · median ${med(rest)} p95 ${q(rest,.95)} max ${Math.max(0,...rest)}`);
  const E=all.flatMap(r=>r.errs);const X=all.map(r=>r.ready).filter(Boolean);if(X.length)console.log('experiment',JSON.stringify({warmed:X.map(x=>x.warmed),workerPeakMiB:X.map(x=>+((x.workerPeak||0)/2**20).toFixed(2)),errors:X.flatMap(x=>x.errors)}));console.log('ERRS',JSON.stringify(E));if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify({engine,version,dir:path.basename(dir),runs,exp:EXP.map(f=>path.basename(f)),all}));
})().catch(e=>{console.error(e);process.exitCode=1});
