// The sharp repaint after a zoom, frame by frame: how long each frame took, how much of it was drawing code, and what was rebuilt.
//   node settle.cjs <page> [screens] [runs]      PW_BROWSER=webkit · EXP=… as in frames.js · BANDS=1 also lists the pre-bake bands (name:rows:ms) that ran in each frame · ALL=1 every run in detail, not only the last
const L=require('./_lib.cjs');
const {path,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone').split(',').map(k=>SCREENS[k]),runs=+(process.argv[4]||3);
const HOOK=()=>{const base=draw,rec=layers93Rec;let deep=0,lay=null;window.__D=null;layers93Rec=function(n,ms){if(lay)lay[n]=(lay[n]||0)+ms;return rec.apply(this,arguments)};draw=function(){if(deep||!__D)return base.apply(this,arguments);
  const m=()=>Object.fromEntries(Object.entries(LAYERS93.cache).map(([k,v])=>[k,v.misses])),a=m(),b=[Z99.stats.builds,TILES96.builds,L106.st.builds,Cover448.stats.painted];deep=1;lay={};const t=performance.now();
  try{return base.apply(this,arguments)}finally{deep=0;const ly=lay;lay=null;const c=m(),e=[Z99.stats.builds,TILES96.builds,L106.st.builds,Cover448.stats.painted];
    const why=Object.keys(c).filter(k=>c[k]>(a[k]||0));['tiles(zoomed)','tiles(flat)','shadow','home copy'].forEach((n,i)=>{if(e[i]>b[i])why.push(n)});const ms=performance.now()-t;if(ms>20)why.push('['+Object.entries(ly).sort((x,y)=>y[1]-x[1]).slice(0,5).filter(v=>v[1]>2).map(v=>v[0]+' '+v[1].toFixed(0)).join(', ')+']');__D.push({ms,why})}}};
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sc of only){
    const {cx,p}=await L.open(browser,url,sc,{safari:process.env.PATHX!=='own',init:[[L.GESTURES]]});await L.duel(p);await p.evaluate(HOOK);
    console.log(`\n== ${engine} · ${sc.name}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
    for(let k=0;k<runs;k++){
      const r=await p.evaluate(async BANDS=>{const G=__G,out={};
        const trace=async steps=>{for(const d of steps){G.wheel(d);await G.frame()}const rows=[];let t=performance.now(),calm=t;const t0=t;
          while(performance.now()-t0<8000&&performance.now()-calm<350){__D=[];ZB101.trace=[];await G.frame();const n=performance.now(),d=__D,bands=ZB101.trace;__D=null;ZB101.trace=null;if(d.length||n-t>24||(BANDS&&bands.length))rows.push({at:Math.round(t-t0),frame:Math.round(n-t),js:Math.round(d.reduce((s,v)=>s+v.ms,0)),why:[...d.flatMap(v=>v.why),...(BANDS?bands:[])]});if(n-t>24||d.length||Z100.st||Z101.raf||bands.length)calm=n;t=n}
          return {done:Math.round(calm-t0),rows}};
        await G.home();await G.idle(2500);out.in=await trace(Array(10).fill(-100));await G.idle(2500);out.out=await trace(Array(10).fill(100));return out},!!process.env.BANDS);
      for(const g in r){const o=r[g];console.log(`  run ${k+1} after zoom ${g.padEnd(3)} sharp after ${o.done} ms · worst frame ${Math.max(0,...o.rows.map(v=>v.frame))} ms · blocked ${o.rows.filter(v=>v.frame>24).reduce((s,v)=>s+v.frame,0)} ms`);
        if(k===runs-1||process.env.ALL)for(const v of o.rows)console.log(`      +${String(v.at).padStart(4)}  frame ${String(v.frame).padStart(4)}  drawing ${String(v.js).padStart(4)}  ${v.why.join(' ')}`)}
    }
    await cx.close();
  }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
