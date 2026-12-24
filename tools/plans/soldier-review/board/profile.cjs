// CPU profile of one gesture phase in Chromium, self and total time by function and module.
//   node profile.cjs <readable page> <screen> <phase: in|settlein|out|settleout|flip> [runs]     PATHX=own for Chromium's own path
const L=require('./_lib.cjs');
const {path,SCREENS}=L,page=path.resolve(process.argv[2]),sc=SCREENS[process.argv[3]||'phone'],phase=process.argv[4]||'settlein',runs=+(process.argv[5]||2);
(async()=>{
  const find=L.modules(page),browser=await L.chromium.launch(),url=await L.serve(page);
  try{
    const {cx,p}=await L.open(browser,url,sc,{safari:process.env.PATHX!=='own',init:[[L.GESTURES]]});await L.duel(p);
    if(process.env.CROWD)await L.crowd(p,+process.env.CROWD,true);
    const cdp=await cx.newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:250});
    const self={},total={},via={};let ms=0;
    const go=(n,d)=>p.evaluate(async([n,d])=>{for(let i=0;i<n;i++){__G.wheel(d);await __G.frame()}},[n,d]);
    const quiet=()=>p.evaluate(()=>__G.quiet(5000)),idle=t=>p.evaluate(t=>__G.idle(t),t),home=()=>p.evaluate(()=>__G.home());
    for(let k=0;k<runs+1;k++){ // the first pass only warms the page
      await home();await idle(2500);
      const start=async()=>{if(k)await cdp.send('Profiler.start')};
      const stop=async()=>{if(!k)return;const {profile:q}=await cdp.send('Profiler.stop');ms+=(q.endTime-q.startTime)/1000;
        const by=new Map(q.nodes.map(n=>[n.id,n])),up=new Map();for(const n of q.nodes)for(const c of n.children||[])up.set(c,n.id);
        const name=n=>{const f=n.callFrame,m=f.url&&find?find([f.lineNumber+1,f.columnNumber+1]):null;return (f.functionName||'(anonymous)')+(m?'  '+m+':'+(f.lineNumber+1):f.url?'  '+f.url.slice(-20):'')};
        q.samples.forEach((id,i)=>{const dt=(q.timeDeltas[i+1]??0)/1000,n=by.get(id);self[name(n)]=(self[name(n)]||0)+dt;
          if(/^(drawImage|getImageData|putImageData|fill|fillRect)$/.test(n.callFrame.functionName)){const c=[];for(let x=up.get(id);x!=null&&c.length<7;x=up.get(x)){const k=name(by.get(x));if(c.at(-1)!==k&&!/rg111Op|P\.<computed>/.test(k))c.push(k.replace(/^(\S+)  .*\/(\d+[a-z]?)-[^:]*:(\d+)$/,'$1@$2:$3'))}const k=n.callFrame.functionName+' < '+c.join(' < ');via[k]=(via[k]||0)+dt}
          const seen=new Set();for(let x=id;x!=null;x=up.get(x)){const k=name(by.get(x));if(!seen.has(k)){seen.add(k);total[k]=(total[k]||0)+dt}}})};
      if(phase==='in'){await start();await go(10,-100);await stop();continue}
      await go(10,-100);if(phase==='settlein'){await start();await quiet();await stop();continue}
      await quiet();await idle(2000);if(phase==='out'){await start();await go(10,100);await stop();continue}
      await go(10,100);await start();await quiet();await stop();
    }
    const show=(t,o,n)=>{console.log('  '+t);for(const [k,v] of Object.entries(o).filter(x=>!/^\((idle|program|root)\)/.test(x[0])).sort((a,b)=>b[1]-a[1]).slice(0,n))console.log(`    ${(v/runs).toFixed(1).padStart(7)} ms  ${k}`)};
    console.log(`\n== ${sc.name} · ${phase} · per run (${runs}), ${(ms/runs).toFixed(0)} ms wall`);show('self',self,16);show('native drawing by caller',via,14);if(process.env.TOTAL)show('total',total,40);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
