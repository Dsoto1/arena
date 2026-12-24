// What the board does when nobody touches it: the longest frames while caches are prepared after the start of a duel and after a zoom has come
// to rest, and how big a tile is on each screen (the resolution a fighter sheet needs).
//   node idle.cjs <page> [screens] [runs]      EXP=… as in frames.js · PW_BROWSER=webkit
const L=require('./_lib.cjs');
const {path,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone,ipad,retina').split(','),RUNS=+(process.argv[4]||3);
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of only){const rows=[];let size;
    for(let k=0;k<RUNS;k++){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:process.env.PATHX!=='own',init:[[L.GESTURES]]});await L.duel(p);
      const r=await p.evaluate(async()=>{const G=__G,rec=async ms=>{const a=[];let t0=(await G.frame(),G.time());const end=t0+ms;while(t0<end){await G.frame();const t=G.time();a.push(t-t0);t0=t}a.sort((x,y)=>y-x);return {over20:a.filter(v=>v>20).length,over50:a.filter(v=>v>50).length,top:a.slice(0,3).map(v=>Math.round(v)),n:a.length}};
        await G.home();const start=await rec(9000);const home=TW*devicePixelRatio;for(let i=0;i<5;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);const mid=[+(CAM.z||1).toFixed(2),TW*devicePixelRatio];const after=await rec(6000);
        for(let i=0;i<8;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);await G.idle(1500);const close=[+(CAM.z||1).toFixed(2),TW*devicePixelRatio];for(let i=0;i<12;i++){G.wheel(100);await G.frame()}await G.quiet(5000);const back=await rec(6000);
        return {start,after,back,size:{board:cv.width+'x'+cv.height,home,mid,close}}});rows.push(r);size=r.size;await cx.close()}
    const show=k=>rows.map(r=>`${r[k].top.join('/')} (${r[k].over50} over 50, ${r[k].over20} over 20 of ${r[k].n})`).join(' · ');
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${size.board}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'} · tile ${size.home.toFixed(0)} px at home, ${size.mid[1].toFixed(0)} at ${size.mid[0]}×, ${size.close[1].toFixed(0)} at ${size.close[0]}×`);
    console.log(`  9 s after the start: longest frames ${show('start')}\n  6 s after a zoom in: ${show('after')}\n  6 s after coming home: ${show('back')}`)}
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
