// The camera on its way to the next fighter while the board is zoomed in: frame times from the first moved frame until it rests, and what is
// painted on the way. The game has no hand pan; the zoomed view follows whoever acts (camFocus, 86-v66). Here the follower is set back by a few
// tiles and let go, so no rule, turn or save is involved.
//   node pan.cjs <page> [screens] [zooms]      PW_BROWSER=webkit · EXP=… · LS='key=1;…' · COUNT=2|4|8 · RUNS=4
const L=require('./_lib.cjs');
const {path,SCREENS,engine,sum}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone,ipad,retina').split(','),ZOOMS=(process.argv[4]||'2.4,1.5').split(',').map(Number);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('='))),RUNS=+(E.RUNS||4),COUNT=+(E.COUNT||2);
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of only){const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});await L.duel(p);await L.crowd(p,COUNT,true);
    console.log(`\n== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${COUNT} fighters + 11 NPCs${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}`);
    for(const z of ZOOMS){
      const r=await p.evaluate(async([z,runs])=>{const G=__G,time=()=>performance.now(),out=[];
        await G.home();await G.idle(900);let n=0;while((CAM.z||1)<z-.01&&n++<12){G.wheel(-100);await G.frame()}await G.quiet(5000);await G.idle(2500);
        const Z=()=>typeof S1Z_111C==='undefined'?{}:Object.fromEntries(Object.entries(S1Z_111C).flatMap(([k,v])=>['hit','miss','flush','live'].map(n=>[k+'.'+n,v.st[n]])).concat([['slid',V111C.st.movHit],['built',V111C.st.builds],['buildMs',V111C.st.buildMs]])),less=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,Math.round(a[k]-(b[k]||0))]).filter(x=>x[1]));
        const base=draw;let rows=null,cur=null,js=0;const rec=layers93Rec;layers93Rec=function(k,ms){if(cur)cur[k]=(cur[k]||0)+ms;return rec.apply(this,arguments)};draw=function(){cur={};const t=performance.now();try{return base.apply(this,arguments)}finally{js+=performance.now()-t;rows?.push(cur);cur=null}};
        try{for(let k=0;k<runs;k++){const r0=CAM.fr,c0=CAM.fc,d=k%2?-3.5:3.5;rows=[];js=0;const frames=[],z0=Z();await G.frame();let t=time(),b0=Z99.stats.builds;CAM.fr=r0+d;CAM.fc=c0-d;draw();
          for(let i=0;i<200;i++){await G.frame();const u=time();frames.push(u-t);t=u;if(!CAM.raf&&!Z100.st&&!Z101.raf&&i>3)break}
          out.push({frames,draws:rows.length,live:rows.filter(x=>Object.keys(x).length).length,layers:rows.reduce((o,x)=>{for(const n in x)o[n]=(o[n]||0)+x[n];return o},{}),builds:Z99.stats.builds-b0,js,z:less(Z(),z0)});rows=null;await G.quiet(4000);await G.idle(900)}
        }finally{draw=base;layers93Rec=rec}
        return {out,z:+(CAM.z||1).toFixed(2),cv:cv.width+'x'+cv.height}},[z,RUNS]);
      const all=r.out.flatMap(x=>x.frames),s=sum(all),lay={};for(const x of r.out)for(const k in x.layers)lay[k]=(lay[k]||0)+x.layers[k]/r.out.length;
      console.log(`  at ${r.z}× (${r.cv}): ${r.out.map(x=>x.frames.length).join('/')} frames a move · frame median ${s.med.toFixed(0)} · 95th ${s.p95.toFixed(0)} · worst ${s.max.toFixed(0)} ms · over 50 ms ${all.filter(v=>v>50).length}/${all.length} · draws that painted layers live ${r.out.map(x=>x.live+'/'+x.draws).join(' ')} · big pictures rebuilt ${r.out.map(x=>x.builds).join('/')} · drawing script a frame ${(r.out.reduce((t,x)=>t+x.js/x.draws,0)/r.out.length).toFixed(0)} ms, a move ${Object.entries(lay).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>k+' '+v.toFixed(0)).join(' · ')||'-'}`);console.log('      423 on the way: '+r.out.map(x=>JSON.stringify(x.z).replace(/[{}"]/g,'')).slice(0,3).join('  |  '))}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}
  }finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
