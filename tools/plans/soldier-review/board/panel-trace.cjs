// Where does the time of a panel update go (REPORT 4.6)? Eight computer players in Chromium, recorded with the browser's own trace: style, layout, paint and
// raster a second, and how much of the layout happens while 230/405 have taken the visible panels' ids away ("parked").
//   node panel-trace.cjs <page> [screens]      LS='flavius_panel440off=1;flavius_ui443off=1' · EXP=… · SECS=8 · ZOOM=1
const L=require('./_lib.cjs');
const {path,SCREENS}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),SECS=+(E.SECS||8);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
const START=async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'].map(c=>({cls:c,cpu:true})),opts:{}});for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}window.__closer=setInterval(close,300);SPEED='normal';await wait(2500);
  const b=p95Patch;p95Patch=function(ids,fn,self,args){return b.call(this,ids,function(){performance.mark('park0');try{return fn.apply(this,arguments)}finally{performance.mark('park1')}},self,args)};
  const r=render;render=function(){performance.mark('render0');try{return r.apply(this,arguments)}finally{performance.mark('render1')}}};
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});await p.evaluate(START);
    const c=await cx.newCDPSession(p),ev=[];c.on('Tracing.dataCollected',d=>ev.push(...d.value));const done=new Promise(r=>c.once('Tracing.tracingComplete',r));
    await c.send('Tracing.start',{transferMode:'ReportEvents',traceConfig:{recordMode:'recordUntilFull',includedCategories:['devtools.timeline','blink.user_timing','disabled-by-default-devtools.timeline','disabled-by-default-devtools.timeline.stack']}});
    const fps=await p.evaluate(async ms=>{let n=0;const t0=performance.now();while(performance.now()-t0<ms){await new Promise(requestAnimationFrame);n++}return n/((performance.now()-t0)/1000)},SECS*1000);
    await c.send('Tracing.end');await done;
    /* the page's main thread = the one with our marks; b/e pairs or complete events */
    const mk=ev.filter(e=>/^(park|render)[01]$/.test(e.name)).sort((a,b)=>a.ts-b.ts),tid=mk[0]&&mk[0].tid,pid=mk[0]&&mk[0].pid,win=[];let a=null;for(const m of mk){if(m.name==='park0')a=m.ts;else if(m.name==='park1'&&a){win.push([a,m.ts]);a=null}}
    const who={},X={},add=(k,ms,n=1)=>{const x=X[k]||(X[k]={ms:0,n:0});x.ms+=ms;x.n+=n},open={};
    const evs=ev.filter(e=>e.pid===pid).sort((a,b)=>a.ts-b.ts);
    for(const e of evs){let d=e.dur;if(e.ph==='B'){(open[e.tid+e.name]??=[]).push(e);continue}if(e.ph==='E'){const o=(open[e.tid+e.name]||[]).pop();if(!o)continue;d=e.ts-o.ts;e.ts=o.ts;e.args={...o.args,...e.args}}else if(e.ph!=='X')continue;
      const n=e.name;if(!/^(Layout|UpdateLayoutTree|Paint|PrePaint|Layerize|RasterTask|ImageDecodeTask|Commit)$/.test(n))continue;const inside=e.tid===tid&&win.some(w=>e.ts>=w[0]&&e.ts<=w[1]);
      add(n+(inside?' while parked':''),(d||0)/1000);if(n==='Layout'&&e.args?.beginData){add('laid out objects'+(inside?' while parked':''),0,e.args.beginData.dirtyObjects||0)}if(inside&&/^(Layout|UpdateLayoutTree)$/.test(n)){const st=(e.args?.beginData?.stackTrace||e.args?.data?.stackTrace||[]).slice(0,3).map(f=>f.functionName||'?').join(' < ');if(st){who[st]=who[st]||{ms:0,n:0};who[st].ms+=(d||0)/1000;who[st].n++}}
      if(n==='UpdateLayoutTree')add('styled elements'+(inside?' while parked':''),0,e.args?.elementCount||0)}
    const rn=mk.filter(m=>m.name==='render0').length;
    console.log(`== chromium · ${SCREENS[sk].name}${E.LS?' · '+E.LS:''}${E.EXP?' · EXP '+E.EXP:''}: ${fps.toFixed(1)} frames a second · ${(win.length/SECS).toFixed(1)} panel updates and ${(rn/SECS).toFixed(1)} render() a second`);
    for(const [k,x] of Object.entries(X).sort())console.log(`   ${k.padEnd(34)} ${(x.ms/SECS).toFixed(1).padStart(7)} ms a second · ${(x.n/SECS).toFixed(0).padStart(6)} a second · ${win.length?(x.ms/win.length).toFixed(1).padStart(6)+' ms and '+(x.n/win.length).toFixed(1)+' an update':''}`);
    for(const [k,x] of Object.entries(who).sort((a,b)=>b[1].ms-a[1].ms).slice(0,4))console.log(`   asked for while parked: ${k} · ${(x.n/win.length).toFixed(1)} an update, ${(x.ms/win.length).toFixed(1)} ms`);
    if(p.errors.length)console.log('PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
