// What a live zoom step really costs, layer by layer, in an engine that has no profiler hook here (WebKit) as well as in Chromium.
// A canvas records its commands and rasters them later, so a timer round one layer reads ~1 ms. Here one pixel is read back after every layer:
// that finishes the raster of that layer, and the time lands where it belongs. The read itself is measured and printed ("empty read").
// The sum is therefore the work of the step without any overlap between the page and the raster; frames.js has the real frame times.
//   node raster.cjs <page> [screens] [runs]      PW_BROWSER=webkit · LS='flavius_wide447off=1;…' · DETAIL=classic · COUNT=8 (with the 11 NPCs; NPCS=0 without; no COUNT: the duel, two fighters alone)
//   ALL=1: zoom in, zoom out, twelve reversals and a pinch, the gestures of frames.js, one line each: steps that paint and steps that copy
const L=require('./_lib.cjs');
const {path,fs,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'retina').split(','),RUNS=+(process.argv[4]||3);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
const WHO=(E.COUNT||2)+' fighters'+(E.COUNT&&E.NPCS!=='0'?' + 11 NPCs':', no NPCs');
const HOOK=()=>{
  const R=window.__R={rows:null,cur:null},read=()=>{if(typeof RG111==='undefined'||!RG111.on)ctx.getImageData(0,0,1,1)}; /* never while 420 / 423 record a range: a read would switch their cache off, and the range is then booked to the next read */
  R.read=read;
  const dl=drawLayers93;drawLayers93=function(layers){
    if(!R.rows||!Array.isArray(layers))return dl.apply(this,arguments);
    const cost={};read();
    const w=layers.map(l=>l&&typeof l[1]==='function'?[l[0],function(){const t=performance.now();try{return l[1].apply(this,arguments)}finally{read();cost[l[0]]=(cost[l[0]]||0)+performance.now()-t}},...l.slice(2)]:l);
    const t=performance.now();try{return dl.call(this,w)}finally{read();R.cur?.push({ms:performance.now()-t,cost,home:!CAM.z||TW<=Z100.u.tw*1.001,z:+(TW/Z100.u.tw).toFixed(2)})}};
  const base=draw;let deep=0;draw=function(){if(deep||!R.rows)return base.apply(this,arguments);deep=1;R.cur=[];const t=performance.now(),m0=Wide447.stats.made,p0=Cover448.stats.painted;
    try{return base.apply(this,arguments)}finally{read();deep=0;R.rows.push({ms:performance.now()-t,z:+(CAM.z||1).toFixed(2),passes:R.cur,made:Wide447.stats.made-m0,covers:Cover448.stats.painted-p0});R.cur=null}}};
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of only){
    const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,safari:E.PATHX!=='own',init:[[L.GESTURES]]});await L.duel(p,{detail:E.DETAIL||'enhanced'});if(E.COUNT)await L.crowd(p,+E.COUNT,E.NPCS!=='0');await p.evaluate(HOOK);
    if(E.PAN){ /* the camera on its way to the next fighter, at PAN times zoom: see pan.cjs */
      const r=await p.evaluate(async([z,runs])=>{const G=__G,R=__R,out=[];await G.home();await G.idle(900);let n=0;while((CAM.z||1)<z-.01&&n++<12){G.wheel(-100);await G.frame()}await G.quiet(6000);await G.idle(2500);
        for(let k=0;k<runs;k++){const d=k%2?-3.5:3.5;R.rows=[];CAM.fr+=d;CAM.fc-=d;draw();for(let i=0;i<120;i++){await G.frame();if(!CAM.raf&&!Z100.st&&!Z101.raf&&i>3)break}out.push(R.rows);R.rows=null;await G.quiet(5000);await G.idle(900)}return {out,cv:[cv.width,cv.height]}},[+E.PAN,RUNS]);
      const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0};console.log(`\n== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${r.cv.join('x')} · the camera gliding at ${E.PAN}× · ${WHO}${E.LS?' · '+E.LS:''}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
      const lay={},rows=r.out.flatMap(x=>x.slice(1));for(const w of rows)for(const q of w.passes)for(const k in q.cost)(lay[k]||(lay[k]=[])).push(q.cost[k]);
      console.log(`  first draw ${r.out.map(x=>x[0]?.ms.toFixed(0)).join('/')} ms · the others: median ${med(rows.map(x=>x.ms)).toFixed(1)} ms, worst ${Math.max(...rows.map(x=>x.ms)).toFixed(0)} · by layer (median) `+Object.entries(lay).map(([k,v])=>[k,med(v)]).filter(x=>x[1]>=.8).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v.toFixed(1)).join(' · '));
      await cx.close();continue}
    if(E.ALL){
      const r=await p.evaluate(async runs=>{const G=__G,R=__R,out={'zoom in':[],'zoom out':[],reversals:[],'pinch out':[]},rep=(n,f)=>Array(n).fill(f),In=()=>G.wheel(-100),Out=()=>G.wheel(100),rest=()=>G.idle(1800);
        const go=async(name,steps)=>{for(const f of steps){R.rows=[];f();await G.frame();await G.frame();out[name].push(R.rows)}R.rows=null;await G.quiet(6000);await rest()};
        for(let k=0;k<runs;k++){await G.home();await rest();await go('zoom in',rep(10,In));await go('zoom out',rep(10,Out));for(let i=0;i<5;i++){In();await G.frame()}await G.quiet(5000);await rest();
          await go('reversals',[...rep(3,Out),...rep(3,In),...rep(3,Out),...rep(3,In)]);for(let i=0;i<8;i++){In();await G.frame()}await G.quiet(5000);await rest();
          G.touch('touchstart',200);await go('pinch out',Array.from({length:10},(_,i)=>()=>G.touch('touchmove',200-12*(i+1))));G.touch('touchend',0);await G.quiet(3000)}
        return {out,cv:[cv.width,cv.height]}},RUNS);
      const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0};
      console.log(`\n== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${r.cv.join('x')} · ${E.DETAIL||'enhanced'} · ${WHO} · ${RUNS} runs${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
      for(const [name,steps] of Object.entries(r.out)){const all=steps.filter(x=>x.length).map(d=>({ms:d.reduce((t,x)=>t+x.ms,0),pass:d.flatMap(x=>x.passes)})),paint=all.filter(x=>x.pass.some(q=>Object.values(q.cost).some(v=>v>0))),copy=all.filter(x=>!paint.includes(x)),lay={};
        for(const x of paint)for(const q of x.pass)for(const k in q.cost)lay[k]=(lay[k]||0)+q.cost[k]/paint.length;
        console.log(`  ${name.padEnd(9)} ${paint.length} of ${all.length} steps paint: median ${med(paint.map(x=>x.ms)).toFixed(0)}, worst ${Math.max(0,...paint.map(x=>x.ms)).toFixed(0)} ms · by layer ${Object.entries(lay).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v.toFixed(0)).join(' · ')||'–'} | the others copy: median ${med(copy.map(x=>x.ms)).toFixed(0)}, worst ${Math.max(0,...copy.map(x=>x.ms)).toFixed(0)} ms`)}
      if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close();continue}
    const r=await p.evaluate(async runs=>{const G=__G,out=[],R=__R;let empty=0;for(let i=0;i<20;i++){const t=performance.now();R.read();empty+=performance.now()-t}
      for(let k=0;k<runs;k++){await G.home();await G.idle(1800);for(let i=0;i<10;i++){G.wheel(-100);await G.frame()}await G.quiet(6000);await G.idle(2200);
        const run=[];for(let i=0;i<10;i++){R.rows=[];G.wheel(100);await G.frame();await G.frame();run.push(R.rows)}R.rows=null;out.push(run)}
      return {out,empty:empty/20,cv:[cv.width,cv.height],px:TW*devicePixelRatio}},RUNS);
    const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0},f=v=>v.toFixed(1);
    console.log(`\n== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${r.cv.join('x')} · ${E.DETAIL||'enhanced'} · ${WHO}${E.LS?' · '+E.LS:''} · ${RUNS} runs · empty read ${f(r.empty)} ms`);
    for(let i=0;i<10;i++){
      const draws=r.out.map(run=>run[i]).filter(x=>x.length),all=draws.map(d=>d.reduce((t,x)=>t+x.ms,0)),pass=draws.flatMap(d=>d.flatMap(x=>x.passes));
      if(!draws.length){console.log(`  step ${String(i+1).padStart(2)}  no draw`);continue}
      const lay={};for(const q of pass)for(const k in q.cost)(lay[k]||(lay[k]=[])).push(q.cost[k]);
      const top=Object.entries(lay).map(([k,v])=>[k,v.reduce((a,b)=>a+b,0)/draws.length]).filter(x=>x[1]>=1.5).sort((a,b)=>b[1]-a[1]).slice(0,9),x=draws[0][0];
      console.log(`  step ${String(i+1).padStart(2)} to ${x.z}×  ${f(med(all)).padStart(6)} ms (worst ${f(Math.max(...all))}) · ${pass.length?(pass.length/draws.length).toFixed(0)+' full paint'+(x.passes.some(q=>q.home)&&x.z>1?' incl. 447\'s home picture':''):'covered, copies only'}${x.covers?' · '+x.covers+' cover copies painted':''}${top.length?' · '+top.map(([k,v])=>k+' '+f(v)).join(' · '):''}`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));
    await cx.close()}}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
