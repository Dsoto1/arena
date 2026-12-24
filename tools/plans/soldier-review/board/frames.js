// Frame time by layer for zoom in, zoom out, reversal and pinch. A report, never an assertion on timing.
//   node frames.js <page>          PW_BROWSER=webkit → WebKit · otherwise Chromium
//   SCREEN=phone|ipad|retina|big   DETAIL=enhanced|classic   COUNTS=2,2n,4n,8n (n = with the eleven NPC models)
//   PATHX=safari|own (Chromium only: the forced Safari code path, or its own)   RUNS=3   LS='key=value;…' extra localStorage   OUT=file.json
// A frame = rAF to rAF around one input step, so it holds the previous step's raster and this step's drawing. The browser here has
// no GPU: compare columns with each other, never with a Mac or an iPhone.
const L=require('./_lib.cjs'),os=require('node:os');
const {path,fs,engine,sum}=L;
const E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html');
const screens=(E.SCREEN||'phone').split(','),details=(E.DETAIL||'enhanced').split(','),counts=(E.COUNTS||'2n,4n,8n').split(','),RUNS=+(E.RUNS||3);
const safari=engine==='webkit'?false:(E.PATHX||'safari')==='safari',BUDGET=+(E.BUDGET||370)*1000,t00=Date.now();
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
const label=engine==='webkit'?'WebKit':safari?'Chromium, Safari path':'Chromium, own path';

const HOOK=()=>{
  const F=window.__F={cur:null};
  const rec=layers93Rec;layers93Rec=function(name,ms){if(F.cur)F.cur.layers[name]=(F.cur.layers[name]||0)+ms;return rec.apply(this,arguments)};
  const base=draw;let deep=0;
  draw=function(){
    if(deep||!F.rows)return base.apply(this,arguments);
    const c0=[WK445.stats.blits,Wide447.stats.blits,Wide447.stats.made,Cover448.stats.painted,Z99.stats.builds,TILES96.builds,L106.st.builds];
    deep=1;const r=F.cur={ms:0,layers:{}},t=performance.now();
    try{return base.apply(this,arguments)}finally{
      deep=0;r.ms=performance.now()-t;F.cur=null;r.z=+(AR91.z||1).toFixed(2);
      const c1=[WK445.stats.blits,Wide447.stats.blits,Wide447.stats.made,Cover448.stats.painted,Z99.stats.builds,TILES96.builds,L106.st.builds];
      r.d=c1.map((v,i)=>v-c0[i]);F.rows.push(r)}};
};
const RUN=async runs=>{
  const G=__G,F=__F,time=()=>performance.now();
  const rep=(n,f)=>Array.from({length:n},()=>f);
  // steps, one a frame; then the frames of the settle until the board has been quiet for 300 ms
  const go=async steps=>{
    F.rows=[];const frame=[],draws=[];let t0=(await G.frame(),time());
    for(const s of steps){const n=F.rows.length;s();await G.frame();const t=time();frame.push(t-t0);t0=t;draws.push(F.rows.slice(n))}
    await G.frame();{const t=time();frame.push(t-t0);t0=t}
    const settle=[],end=time();let calm=time();F.rows=[];
    while(time()-end<6000&&time()-calm<300){await G.frame();const t=time();settle.push(t-t0);if(t-t0>24||Z100.st||Z101.raf||DUEL.raf||CAM.raf)calm=t;t0=t}
    const S0=F.rows;F.rows=null;
    return {frame,draws,settle:settle.filter(v=>v>24),settleDraws:S0.map(r=>r.ms),settleLayers:S0.map(r=>r.layers)};
  };
  const out={in:[],out:[],flip:[],pinch:[]},rest=()=>G.idle(1800);
  for(let k=0;k<runs;k++){
    await G.home();await rest();
    out.in.push(await go(rep(10,()=>G.wheel(-100))));await rest();
    out.out.push(await go(rep(10,()=>G.wheel(100))));await rest();
    for(let i=0;i<5;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);await rest();
    out.flip.push(await go([...rep(3,()=>G.wheel(100)),...rep(3,()=>G.wheel(-100)),...rep(3,()=>G.wheel(100)),...rep(3,()=>G.wheel(-100))]));
    await G.quiet(5000);for(let i=0;i<8;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);await rest();
    G.touch('touchstart',200);
    out.pinch.push(await go(Array.from({length:10},(_,i)=>()=>G.touch('touchmove',200-12*(i+1)))));
    G.touch('touchend',0);await G.quiet(3000);
  }
  await G.home();
  return out;
};
const add=(o,x)=>{for(const k in x)o[k]=(o[k]||0)+x[k];return o};
function digest(runs){
  const steps=runs.flatMap(r=>r.draws.flat()),live=steps.filter(s=>Object.keys(s.layers).length),frames=runs.flatMap(r=>r.frame);
  const lay={};for(const s of live)add(lay,s.layers);
  const top=Object.entries(lay).map(([k,v])=>[k,+(v/live.length).toFixed(1)]).filter(x=>x[1]>=.5).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const pieces=live.map(s=>s.layers.pieces||0),liveZ=[...new Set(live.map(s=>s.z))].sort((a,b)=>a-b);
  return {frame:sum(frames),draw:sum(steps.map(s=>s.ms)),first:runs.map(r=>+Math.max(r.frame[0],r.frame[1]).toFixed(0)),over50:frames.filter(v=>v>50).length,over16:frames.filter(v=>v>20).length,
    raw:frames.map(v=>+v.toFixed(1)),liveZ,n:frames.length,steps:steps.length,live:live.length,layers:Object.fromEntries(top),pieces:sum(pieces),
    wide:runs.map(r=>r.draws.flat().reduce((n,x)=>n+x.d[2],0)) /* 447's home picture painted, times a gesture: more than one = a slow step ended the gesture and it began again */,settleMax:runs.map(r=>+Math.max(0,...r.settle).toFixed(0)),settleSum:runs.map(r=>+r.settle.reduce((a,b)=>a+b,0).toFixed(0))};
}
(async()=>{
  console.log(`REPORT frames · ${label} · ${os.cpus()[0].model} ×${os.cpus().length} · ${new Date().toISOString()}${E.LS?' · '+E.LS:''}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
  const browser=await L.chromium.launch(),url=await L.serve(page),all=[];
  try{
    for(const sk of screens)for(const detail of details){
      const sc=L.SCREENS[sk];
      if(Date.now()-t00>BUDGET){console.log(`SKIPPED ${sk} ${detail}: time budget`);continue}
      const {cx,p}=await L.open(browser,url,sc,{safari,ls,init:[[L.GESTURES]]});
      await L.duel(p,{detail});await p.evaluate(HOOK);
      const info=await p.evaluate(()=>({cv:[cv.width,cv.height],dpr:devicePixelRatio,wk:P107S.webkit,fighters:Fitted437.stats().quality,load:0}));
      console.log(`\n== ${label} ${browser.version()} · ${sc.name} · board ${info.cv.join('x')} (${(info.cv[0]*info.cv[1]/1e6).toFixed(2)} MP) · ${detail}`);
      for(const c of counts){
        if(Date.now()-t00>BUDGET){console.log(`SKIPPED ${sk} ${detail} ${c}: time budget`);continue}
        const n=parseInt(c),npc=c.endsWith('n');
        if(npc||n>2)await L.crowd(p,n,npc);
        const raw=await p.evaluate(RUN,RUNS),row={screen:sk,detail,fighters:n,npcs:npc?11:0,label,engine,board:info.cv,g:{}};
        for(const g in raw){const d=row.g[g]=digest(raw[g]);
          console.log(`  ${(n+(npc?'+11':'')).padEnd(5)} ${g.padEnd(5)} frame ${[d.frame.med,d.frame.p95,d.frame.max].map(v=>v.toFixed(0)).join('/').padEnd(12)} >50ms ${String(d.over50).padStart(2)}/${d.n}  live ${String(d.live).padStart(2)}/${d.steps}  first ${d.first.join(',').padEnd(12)} settle max ${d.settleMax.join(',').padEnd(12)} sum ${d.settleSum.join(',').padEnd(14)} pieces ${d.pieces.med??'-'}/${d.pieces.max??'-'}  ${JSON.stringify(d.layers)}`)}
        all.push(row);
        if(E.GITHUB_ACTIONS)console.log('JSON '+JSON.stringify(row));
        if(E.OUT)fs.writeFileSync(E.OUT+'.part',JSON.stringify(all));
      }
      if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));
      await cx.close();
    }
  }finally{await browser.close()}
  if(E.OUT)fs.rmSync(E.OUT+'.part',{force:true});
  if(E.OUT)fs.writeFileSync(E.OUT,JSON.stringify({label,engine,version:browser.version(),cpu:os.cpus()[0].model,cores:os.cpus().length,at:new Date().toISOString(),ls:E.LS||'',exp:L.EXP.map(f=>path.basename(f)),runs:RUNS,rows:all},null,1));
  console.log('\nERRS []');
})().catch(e=>{console.error(e);process.exitCode=1});
