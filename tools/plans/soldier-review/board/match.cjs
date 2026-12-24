// A real match of eight CPU gladiators and the event's beasts, played for some seconds: how long the frames take and WHAT made them:
// the camera gliding, a figure moving, both, or anything else. Works in WebKit too (tools/bench/live.js is Chromium only); same event and seed.
//   node match.cjs <page> [screens] [zooms]      PW_BROWSER=webkit · EXP=… · SECS=10 · DETAIL=enhanced|classic · LS='key=1;…'
//   LAYERS=1 finishes the raster after every layer (slower, but it says which layer costs what) · OFF=stands,pieces leaves layers out
const L=require('./_lib.cjs');
const {path,SCREENS,engine,sum}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone,ipad,retina').split(','),ZOOMS=(process.argv[4]||'1,1.4,2').split(',').map(Number),SECS=+(E.SECS||10);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
const START=async z=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};
  while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'].map(c=>({cls:c,cpu:true})),opts:{}});
  for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}
  window.__closer=setInterval(close,300);SPEED='normal';if(z>=1.9){CAM.z=z;S.zoomIn=true}else if(z>1){CAM.z=null;S.zoomIn=true}else{CAM.z=null;S.zoomIn=false}
  for(let i=0;i<10;i++){draw();await wait(40)}await wait(3000)};
const PLAY=async([ms,layers,off])=>{const M={cls:null},frames=[],base=draw;let last=null,pos='',posT=-1e9,js=0;
  draw=function(){AN100.trace=[];const t=performance.now();let r;try{r=base.apply(this,arguments)}finally{js+=performance.now()-t;const tr=AN100.trace;AN100.trace=null;const n=S?.npcs.map(p=>p.r+','+p.c+(p.alive?'':'x')).join(' ')+'';if(n!==pos){pos=n;posT=t}
      const fig=tr.some(x=>x.glide||x.vfx||x.ghost||(x.pose&&!/^idle/.test(x.pose)))||t-posT<400,view=[TW,OX,OY],cam=last&&(view[1]!==last[1]||view[2]!==last[2])&&view[0]===last[0],zoom=last&&view[0]!==last[0];last=view;
      M.cls=zoom?'zooming':cam?(fig?'camera + figure':'camera only'):fig?'figure only':'other draw';M.draws=(M.draws||0)+1;const U=AR91.L.under;if(U?.tw&&Math.abs(U.tw-TW)>1e-6)M.soft=(M.soft||0)+1}return r};
  const cost={},dl=drawLayers93;for(const k of off)LAYERS93.debugOff(k,true);
  if(layers){const read=()=>{if(typeof RG111==='undefined'||!RG111.on)ctx.getImageData(0,0,1,1)};
    drawLayers93=function(list){if(!Array.isArray(list))return dl.apply(this,arguments);const row={};read();const t00=performance.now();
      const w=list.map(l=>l&&typeof l[1]==='function'?[l[0],function(){const t=performance.now();try{return l[1].apply(this,arguments)}finally{read();row[l[0]]=(row[l[0]]||0)+performance.now()-t}},...l.slice(2)]:l);
      try{return dl.call(this,w)}finally{read();row['ALL LAYERS']=performance.now()-t00;for(const k in row)(cost[k]||(cost[k]=[])).push(row[k])}}}
  const t0=performance.now(),turn=S.turnNo;let t=await new Promise(requestAnimationFrame).then(()=>performance.now());
  /* a draw's raster lands in the frame after it: the frame is booked to the draws it holds, else to the draw before it */
  let was=null;while(performance.now()-t0<ms&&S&&!S.over){M.cls=null;js=0;await new Promise(requestAnimationFrame);const u=performance.now();const c=M.cls||(u-t>24&&was?was:'nothing drawn');frames.push([c,u-t,js]);was=M.cls;t=u}
  draw=base;drawLayers93=dl;return {soft:M.soft||0,draws:M.draws||0,e2:window.E2?{...E2.stats}:null,cost,frames,ms:performance.now()-t0,turns:S.turnNo-turn,over:!!S.over,cv:cv.width+'x'+cv.height,z:+(TW/Z100.u.tw).toFixed(2),fighters:S.players.filter(p=>p.alive).length,npcs:S.npcs.filter(p=>p.alive&&!p.out).length}};
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of only)for(const z of ZOOMS){const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});
    await p.evaluate(d=>{try{Fitted437.setDetail?.(d)}catch{}SETTINGS.fighterDetail=d},E.DETAIL||'enhanced');
    await p.evaluate(START,z);const r=await p.evaluate(PLAY,[SECS*1000,!!E.LAYERS,(E.OFF||'').split(',').filter(Boolean)]),all=r.frames.map(f=>f[1]),s=sum(all),by={};for(const [c,v,j] of r.frames)(by[c]||(by[c]=[])).push([v,j]);
    console.log(`\n== ${engine} ${browser.version()} · ${SCREENS[sk].name} · board ${r.cv} · zoom ${r.z}× · ${r.fighters} CPU fighters, ${r.npcs} beasts and NPCs · ${E.DETAIL||'enhanced'}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}\n  ${(1000*all.length/r.ms).toFixed(1)} frames a second · median ${s.med.toFixed(0)} · 95th ${s.p95.toFixed(0)} · worst ${s.max.toFixed(0)} ms · over 50 ms ${all.filter(v=>v>50).length}/${all.length} · ${r.turns} turns in ${(r.ms/1000).toFixed(0)} s${r.over?' (match over)':''}`);
    for(const [k,v] of Object.entries(by).sort((a,b)=>b[1].reduce((t,x)=>t+x[0],0)-a[1].reduce((t,x)=>t+x[0],0))){const q=sum(v.map(x=>x[0])),share=v.reduce((t,x)=>t+x[0],0)/r.ms;console.log(`    ${k.padEnd(16)} ${(100*share).toFixed(0).padStart(3)} % of the time · ${String(v.length).padStart(4)} frames · median ${q.med.toFixed(0)} · 95th ${q.p95.toFixed(0)} · worst ${q.max.toFixed(0)} ms · script ${sum(v.map(x=>x[1])).med.toFixed(0)} ms`)}
    console.log(`    the layers are still those of another zoom, drawn scaled, in ${r.soft} of ${r.draws} draws${r.e2?` · E2 began ${r.e2.bakes}, was stopped ${r.e2.stops} times`:''}`);
    if(E.LAYERS)console.log('    by layer, raster finished, median ms: '+Object.entries(r.cost).map(([k,v])=>[k,sum(v).med]).filter(x=>x[1]>=.7).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v.toFixed(1)).join(' · '));
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}
  }finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
