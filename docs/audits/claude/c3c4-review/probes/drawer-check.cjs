// The lead's check for E12 on a phone held sideways: the side panel is a fixed drawer moved off the screen by a transform (86-v66), so its panels wait while a
// computer player acts. When the drawer is opened, what does it show in each frame of its slide, against what a plain render writes at that moment?
//   node drawer-check.cjs <page> [STOPS]
const B=process.env.BOARD;if(!B){console.error('BOARD=<a checkout of wip/opus-fighter-perf>/tools/plans/soldier-review/board is needed');process.exit(2)}
process.env.EV='familia';
const L=require(B+'/_lib.cjs'),{START,LOAD}=require(B+'/panel-cost.cjs'),{path,SCREENS,engine}=L,page=path.resolve(process.argv[2]),STOPS=+(process.argv[3]||6);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{const {cx,p}=await L.open(browser,url,SCREENS.phoneL,{init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);await LOAD(p);await p.evaluate(()=>__set({e7:1,e12:1,e13:1}));
    const info=await p.evaluate(()=>({phoneL:document.body.classList.contains('phoneL'),side:!!document.querySelector('aside.side'),dock:!!document.querySelector('#plDock [data-pl="side"]'),open:document.body.classList.contains('pl-side'),
      inside:['status','rosterHd','roster','board','npcPanel','turnInd','actions'].filter(i=>{const e=document.getElementById(i);return e&&e.closest('aside.side')})}));
    console.log('== '+engine+' '+browser.version()+' · '+SCREENS.phoneL.name+' · '+JSON.stringify(info));
    const rows=[];let waited0=await p.evaluate(()=>E12.waited);
    for(let i=0;i<STOPS;i++){
      await p.evaluate(()=>{if(document.body.classList.contains('pl-side'))document.querySelector('#plDock [data-pl="side"]').click();SPEED='normal'});await p.waitForTimeout(2600+i*210);
      const o=await p.evaluate(async()=>{const side=document.querySelector('aside.side'),text=()=>side.innerText.replace(/\s+/g,' '),raf=()=>new Promise(requestAnimationFrame);
        SPEED='pause';await new Promise(r=>setTimeout(r,60));const w=E12.waited,l0=E12.late,before=text();
        document.querySelector('#plDock [data-pl="side"]').click();
        const fr=[];for(let k=0;k<24;k++){await raf();const r=side.getBoundingClientRect();fr.push([text(),Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left))/r.width])}
        await new Promise(r=>setTimeout(r,400));E12.on=false;P95.inp=performance.now();render();await raf();const now=text();E12.on=true;
        const firstCur=fr.findIndex(f=>f[0]===now),firstSeen=fr.findIndex(f=>f[1]>0.01);
        return {open:document.body.classList.contains('pl-side'),behind:before!==now,firstCur,firstSeen,shownStale:fr.filter(f=>f[0]!==now&&f[1]>0.01).map(f=>+f[1].toFixed(2)),late:E12.late-l0}});
      rows.push(o)}
    const waited=await p.evaluate(()=>E12.waited)-waited0;
    console.log(`  ${rows.length} times opened · the panels had waited ${waited} updates · behind when opened: ${rows.filter(r=>r.behind).length}`);
    for(const r of rows)console.log(`   open ${r.open} · behind ${r.behind} · first frame with any of the drawer in view: ${r.firstSeen} · first frame with current content: ${r.firstCur} · frames that showed old content, and how much of the drawer was in view: ${JSON.stringify(r.shownStale)} · woken ${r.late}`);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
