// The sharp repaint after a zoom, frame by frame: how long each frame took, how much of it was drawing code, and what was rebuilt.
//   node settle.cjs <page> [screens] [runs]      PW_BROWSER=webkit · EXP=… as in frames.js · TO=2.4|1.0 (zoom in then settle, or back home)
const L=require('./_lib.cjs');
const {path,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone').split(',').map(k=>SCREENS[k]),runs=+(process.argv[4]||3);
const HOOK=()=>{const base=draw;let deep=0;window.__D=null;draw=function(){if(deep||!__D)return base.apply(this,arguments);
  const m=()=>Object.fromEntries(Object.entries(LAYERS93.cache).map(([k,v])=>[k,v.misses])),a=m(),b=[Z99.stats.builds,TILES96.builds,L106.st.builds,Cover448.stats.painted];deep=1;const t=performance.now();
  try{return base.apply(this,arguments)}finally{deep=0;const c=m(),e=[Z99.stats.builds,TILES96.builds,L106.st.builds,Cover448.stats.painted];
    const why=Object.keys(c).filter(k=>c[k]>(a[k]||0));['tiles(zoomed)','tiles(flat)','shadow','home copy'].forEach((n,i)=>{if(e[i]>b[i])why.push(n)});__D.push({ms:performance.now()-t,why})}}};
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sc of only){
    const {cx,p}=await L.open(browser,url,sc,{safari:process.env.PATHX!=='own',init:[[L.GESTURES]]});await L.duel(p);await p.evaluate(HOOK);
    console.log(`\n== ${engine} · ${sc.name}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
    for(let k=0;k<runs;k++){
      const r=await p.evaluate(async()=>{const G=__G,out={};
        const trace=async steps=>{for(const d of steps){G.wheel(d);await G.frame()}const rows=[];let t=performance.now(),calm=t;const t0=t;
          while(performance.now()-t0<8000&&performance.now()-calm<350){__D=[];await G.frame();const n=performance.now(),d=__D;__D=null;if(d.length||n-t>24)rows.push({at:Math.round(t-t0),frame:Math.round(n-t),js:Math.round(d.reduce((s,v)=>s+v.ms,0)),why:d.flatMap(v=>v.why)});if(n-t>24||d.length||Z100.st||Z101.raf)calm=n;t=n}
          return {done:Math.round(calm-t0),rows}};
        await G.home();await G.idle(2500);out.in=await trace(Array(10).fill(-100));await G.idle(2500);out.out=await trace(Array(10).fill(100));return out});
      for(const g in r){const o=r[g];console.log(`  run ${k+1} after zoom ${g.padEnd(3)} sharp after ${o.done} ms · worst frame ${Math.max(0,...o.rows.map(v=>v.frame))} ms · blocked ${o.rows.filter(v=>v.frame>24).reduce((s,v)=>s+v.frame,0)} ms`);
        if(k===runs-1)for(const v of o.rows)console.log(`      +${String(v.at).padStart(4)}  frame ${String(v.frame).padStart(4)}  drawing ${String(v.js).padStart(4)}  ${v.why.join(' ')}`)}
    }
    await cx.close();
  }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
