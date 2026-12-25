// E12 lets a panel outside the window wait. Is it up to date as soon as it can be seen? A match of computer players runs with the player board below the window's
// lower edge. The page is scrolled down to it, again and again. Compared each time: what the board shows in the very frame in which it comes into the window, and
// what a plain render writes at that moment.
//   node unseen-check.cjs <page> [screens]      PW_BROWSER=webkit · STOPS=6
const L=require('./_lib.cjs'),{START,LOAD}=require('./panel-cost.cjs'),{path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),STOPS=+(E.STOPS||6);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);await LOAD(p);await p.evaluate(()=>__set({e7:1,e11:1,e12:1,e13:1}));
    let n=0,stale=0,late=[],bad=0,waited0=await p.evaluate(()=>E12.waited);
    for(let i=0;i<STOPS;i++){await p.evaluate(()=>{scrollTo(0,0);SPEED='normal'});await p.waitForTimeout(2600+i*170);
      const o=await p.evaluate(async()=>{const b=document.getElementById('board'),text=()=>b.innerText.replace(/\s+/g,' ');
        SPEED='pause';const r=b.getBoundingClientRect(),out=r.top>innerHeight;const w=E12.waited;const before=text();scrollTo(0,scrollY+r.top-200);const t0=performance.now();let frames=0;
        /* what is shown in the frame that first shows the board */
        await new Promise(requestAnimationFrame);frames++;while(b.getBoundingClientRect().top>innerHeight&&frames<60){await new Promise(requestAnimationFrame);frames++}
        const first=text();await new Promise(requestAnimationFrame);const second=text();await new Promise(r=>setTimeout(r,500));E12.on=false;P95.inp=performance.now();render();await new Promise(requestAnimationFrame);const now=text();E12.on=true;
        return {out,behind:before!==now,first:first===now,second:second===now,late:E12.late}});
      n++;if(!o.out)bad++;if(o.behind)stale++;late.push(o.first?0:o.second?1:9)}
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${n} times scrolled to the player board${bad?` (${bad} times it was in the window already)`:''} · it had waited ${await p.evaluate(()=>E12.waited)-waited0} updates and was behind ${stale} times`);
    console.log(`  up to date in the frame that first shows it: ${late.filter(x=>x===0).length} · one frame later: ${late.filter(x=>x===1).length} · later or never: ${late.filter(x=>x===9).length}`);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
