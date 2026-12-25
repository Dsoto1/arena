// The lead's check on E12: when several panels have waited (page scrolled to its end while computer players act), what does ONE jump back to the top set off?
// Counts whole updates (render calls), panels woken, and the frame the jump lands in. Control: the same jump with E12 off.
//   node wake-check.cjs <page> [screens]
const B=process.env.BOARD;if(!B){console.error('BOARD=<a checkout of wip/opus-fighter-perf>/tools/plans/soldier-review/board is needed');process.exit(2)}
process.env.EV='familia';
const L=require(B+'/_lib.cjs'),{START,LOAD}=require(B+'/panel-cost.cjs'),{path,SCREENS,engine}=L,page=path.resolve(process.argv[2]);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);await LOAD(p);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}`);
    await p.evaluate(()=>{window.__n=0;const b=render;render=function(){window.__n++;return b.apply(this,arguments)}});
    for(const [name,v] of [['E12 on  (E7, E12, E13)',{e7:1,e12:1,e13:1}],['E12 off (E7, E13)',{e7:1,e13:1}],['E12 on  (E7, E12, E13)',{e7:1,e12:1,e13:1}]]){
      const out=[];for(let i=0;i<4;i++)out.push(await p.evaluate(async v=>{__set(v);scrollTo(0,document.documentElement.scrollHeight);SPEED='normal';await new Promise(r=>setTimeout(r,2600));
        const raf=()=>new Promise(requestAnimationFrame);await raf();const cpu=(()=>{try{return !!cur().cpu}catch{return null}})();const n0=window.__n,l0=window.E12?E12.late:0;let t=performance.now();scrollTo(0,0);const t1=performance.now();const gaps=[];
        for(let k=0;k<4;k++){await raf();const n=performance.now();gaps.push(Math.round(n-t));t=n}
        return {cpu,renders:window.__n-n0,woken:(window.E12?E12.late:0)-l0,inScroll:Math.round(t1-(t-gaps.reduce((a,b)=>a+b,0))),first:gaps[0],worst:Math.max(...gaps)}},v));
      console.log(`  ${name.padEnd(24)} jump from the page's end to its top, four times: `+out.map(o=>`${o.woken} woken, ${o.renders} updates, first frame ${o.first} ms${o.cpu?'':' (a person\'s turn)'}`).join(' | '))}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
