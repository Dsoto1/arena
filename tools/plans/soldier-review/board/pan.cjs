// The camera on its way to the next fighter while the board is zoomed in: frame times from the first moved frame until it rests, and what is
// painted on the way. The game has no hand pan; the zoomed view follows whoever acts. Here the turn passes to a fighter 3.5 tile widths away and back
// (glide in _lib.cjs), so the game's own follower does the rest; the panels, which the game also rebuilds then, are left out. (Until 25 December the camera
// was set back in one jump instead, which the game never does: the first frames came out too long.) Two lines: to the computer's fighter (no move tiles lit), and back to yours (lit from the first frame on).
//   node pan.cjs <page> [screens] [zooms]      PW_BROWSER=webkit · EXP=… · LS='key=1;…' · COUNT=2|4|8 · RUNS=6
const L=require('./_lib.cjs');
const {path,SCREENS,engine,sum}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone,ipad,retina').split(','),ZOOMS=(process.argv[4]||'2.4,1.5').split(',').map(Number);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('='))),RUNS=+(E.RUNS||6),COUNT=+(E.COUNT||2);
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of only){const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});await L.duel(p);await L.crowd(p,COUNT,true);
    console.log(`\n== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${COUNT} fighters + 11 NPCs${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}`);
    for(const z of ZOOMS){
      const r=await p.evaluate(async([z,runs])=>{const G=__G,time=()=>performance.now(),out=[];
        G.glide(0);G.apart();await G.home();await G.idle(900);let n=0;while((CAM.z||1)<z-.01&&n++<12){G.wheel(-100);await G.frame()}await G.quiet(5000);await G.idle(2500);
        const Z=()=>typeof S1Z_111C==='undefined'?{}:Object.fromEntries(Object.entries(S1Z_111C).flatMap(([k,v])=>['hit','miss','flush','live'].map(n=>[k+'.'+n,v.st[n]])).concat([['slid',V111C.st.movHit],['built',V111C.st.builds],['buildMs',V111C.st.buildMs]])),less=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,Math.round(a[k]-(b[k]||0))]).filter(x=>x[1]));
        const base=draw;let rows=null,cur=null,js=0;const rec=layers93Rec;layers93Rec=function(k,ms){if(cur)cur[k]=(cur[k]||0)+ms;return rec.apply(this,arguments)};draw=function(){cur={};const t=performance.now();try{return base.apply(this,arguments)}finally{js+=performance.now()-t;rows?.push(cur);cur=null}};
        try{for(let k=0;k<runs;k++){rows=[];js=0;const frames=[],z0=Z();await G.frame();let t=time(),b0=Z99.stats.builds;G.glide(1-k%2);
          for(let i=0;i<200;i++){await G.frame();const u=time();frames.push(u-t);t=u;if(!CAM.raf&&!Z100.st&&!Z101.raf&&i>3)break}
          out.push({frames,draws:rows.length,live:rows.filter(x=>Object.keys(x).length).length,layers:rows.reduce((o,x)=>{for(const n in x)o[n]=(o[n]||0)+x[n];return o},{}),builds:Z99.stats.builds-b0,js,z:less(Z(),z0)});rows=null;await G.quiet(4000);await G.idle(900)}
        }finally{draw=base;layers93Rec=rec}
        return {out,z:+(CAM.z||1).toFixed(2),cv:cv.width+'x'+cv.height}},[z,RUNS]);
      console.log(`  at ${r.z}× (${r.cv})`);
      for(const [side,runs] of [['there',r.out.filter((x,i)=>i%2===0)],['back',r.out.filter((x,i)=>i%2)]]){if(!runs.length)continue;
        const all=runs.flatMap(x=>x.frames),s=sum(all),lay={};for(const x of runs)for(const k in x.layers)lay[k]=(lay[k]||0)+x.layers[k]/runs.length;
        console.log(`    ${side.padEnd(5)} ${runs.map(x=>x.frames.length).join('/')} frames · median ${s.med.toFixed(0)} · 95th ${s.p95.toFixed(0)} · worst ${s.max.toFixed(0)} ms · over 50 ms ${all.filter(v=>v>50).length}/${all.length} · draws that painted layers live ${runs.map(x=>x.live+'/'+x.draws).join(' ')} · big pictures rebuilt ${runs.map(x=>x.builds).join('/')} · drawing script a frame ${(runs.reduce((t,x)=>t+x.js/x.draws,0)/runs.length).toFixed(0)} ms, a glide ${Object.entries(lay).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>k+' '+v.toFixed(0)).join(' · ')||'-'}`);
        console.log('          423 on the way: '+runs.map(x=>JSON.stringify(x.z).replace(/[{}"]/g,'')).slice(0,3).join('  |  '))}}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}
  }finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
