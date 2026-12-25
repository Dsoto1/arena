// The lead's control for more-check.cjs, part A: the turn indicator is a live region (role=status, aria-live=polite). With the page scrolled to its end, how often does its
// text change in 9 s of a match of computer players, with E12 off and with E12 on? The four blocks take turns in one page.
//   node turn-check.cjs <page> [screens]
const B=process.env.BOARD;if(!B){console.error('BOARD=<a checkout of wip/opus-fighter-perf>/tools/plans/soldier-review/board is needed');process.exit(2)}
process.env.EV='familia';
const L=require(B+'/_lib.cjs'),{START,LOAD}=require(B+'/panel-cost.cjs'),{path,SCREENS,engine}=L,page=path.resolve(process.argv[2]);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);await LOAD(p);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}`);
    for(const [name,v] of [['E12 off (E7, E13)',{e7:1,e13:1}],['E12 on  (E7, E12, E13)',{e7:1,e12:1,e13:1}],['as it ships',{}],['E12 on  (E7, E12, E13)',{e7:1,e12:1,e13:1}]]){
      const T=await p.evaluate(async v=>{__set(v);const t=document.getElementById('turnInd');scrollTo(0,document.documentElement.scrollHeight);SPEED='normal';await new Promise(r=>setTimeout(r,400));let last=t.textContent.trim(),n=0;const live=new Set();
        const mo=new MutationObserver(()=>{const s=t.textContent.trim();if(s!==last){last=s;n++}});mo.observe(t,{childList:true,subtree:true,characterData:true,attributes:true});
        for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,150));try{const q=cur();if(q)live.add(q.name)}catch{}}mo.disconnect();
        const r=t.getBoundingClientRect();return {far:r.bottom<-400,n,turns:live.size,text:last.slice(0,60)}},v);
      console.log(`  ${name.padEnd(24)} indicator ${T.far?'more than 400 px above the window':'within 400 px or in sight'} · ${T.turns} players had the turn · its text changed ${T.n} times · it reads "${T.text}"`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
