// The lead's extra checks on the proposed panel set (E7, E12, E13), a match of eight computer players (Familia):
//  A  which panels E12 lets wait when the page is scrolled to its end, and whether the turn indicator (a live region for screen readers) is among them
//  B  how many whole updates one scroll back up sets off when several panels have waited, and how long that frame is
//  C  what the command bar holds while a computer player acts, and whether a click on one of its buttons still does its work after E13 has patched the bar
//   node more-check.cjs <page> [screens]
const B=process.env.BOARD;if(!B){console.error('BOARD=<a checkout of wip/opus-fighter-perf>/tools/plans/soldier-review/board is needed');process.exit(2)}
process.env.EV='familia';
const L=require(B+'/_lib.cjs'),{START,LOAD}=require(B+'/panel-cost.cjs'),{path,SCREENS,engine}=L,page=path.resolve(process.argv[2]);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);await LOAD(p);await p.evaluate(()=>__set({e7:1,e12:1,e13:1}));
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}`);
    await p.evaluate(()=>{window.__n=0;const b=render;render=function(){window.__n++;return b.apply(this,arguments)}});
    /* A */
    const A=await p.evaluate(async()=>{const ids=['status','rosterHd','roster','board','npcPanel','turnInd','actions'],where=()=>Object.fromEntries(ids.map(i=>{const e=document.getElementById(i);if(!e)return [i,'none'];const r=e.getBoundingClientRect();
        return [i,!r.height?'not shown':r.top>innerHeight+400?'below, waits':r.bottom<-400?'above, waits':r.top>innerHeight||r.bottom<0?'out of sight, within 400 px':'in sight']}));
      scrollTo(0,0);await new Promise(r=>setTimeout(r,300));const top=where();scrollTo(0,document.documentElement.scrollHeight);await new Promise(r=>setTimeout(r,300));const end=where();
      return {doc:document.documentElement.scrollHeight,win:innerHeight,top,end,body:document.body.className.split(/\s+/).filter(c=>/^phone|^pl-|^pp/.test(c)).join(' ')}});
    console.log(`  A · page ${A.doc} px high, window ${A.win} px${A.body?' · '+A.body:''}`);console.log('      scrolled to the top: '+Object.entries(A.top).map(([k,v])=>k+' '+v).join(' · '));console.log('      scrolled to the end: '+Object.entries(A.end).map(([k,v])=>k+' '+v).join(' · '));
    /* the turn indicator: is what it says held back while it is far above the window? */
    const T=await p.evaluate(async()=>{const t=document.getElementById('turnInd');if(!t)return null;scrollTo(0,document.documentElement.scrollHeight);SPEED='normal';const seen=new Set(),live=new Set();const w0=E12.waited;
      for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,150));seen.add(t.textContent.trim());try{const q=cur();if(q)live.add(q.name)}catch{}}
      const r=t.getBoundingClientRect();return {far:r.bottom<-400,texts:seen.size,turns:live.size,waited:E12.waited-w0,sample:[...seen].slice(0,3)}});
    if(T)console.log(`      turn indicator, 9 s at the page's end: ${T.far?'more than 400 px above the window':'within 400 px or in sight'} · ${T.turns} players had the turn · its text changed ${T.texts-1} times · E12 held back ${T.waited} panel updates in that time`);
    /* B */
    const Bm=[];for(let i=0;i<4;i++){const o=await p.evaluate(async()=>{scrollTo(0,0);SPEED='normal';await new Promise(r=>setTimeout(r,2600));SPEED='pause';await new Promise(r=>setTimeout(r,300));
        const raf=()=>new Promise(requestAnimationFrame);await raf();const n0=window.__n,l0=E12.late;let t=performance.now();scrollTo(0,document.documentElement.scrollHeight);const gaps=[];for(let k=0;k<6;k++){await raf();const n=performance.now();gaps.push(Math.round(n-t));t=n}
        return {renders:window.__n-n0,woken:E12.late-l0,worst:Math.max(...gaps),gaps}});Bm.push(o)}
    console.log('  B · one jump to the end after 2.6 s of play, four times: '+Bm.map(o=>`${o.woken} panels woken, ${o.renders} updates, longest frame ${o.worst} ms`).join(' | '));
    /* C */
    const C=await p.evaluate(async()=>{scrollTo(0,0);SPEED='normal';await new Promise(r=>setTimeout(r,2200));SPEED='pause';await new Promise(r=>setTimeout(r,400));
      const A=document.getElementById('actions'),q=cur(),bs=[...A.querySelectorAll('button,[data-act]')].map(b=>({act:b.dataset.act||b.dataset.w98||b.dataset.m98||b.className.split(' ')[0],off:!!b.disabled,shown:!!b.offsetParent}));
      return {cpu:!!(q&&q.cpu),patched:E13.patched,whole:E13.whole,n:bs.length,on:bs.filter(b=>!b.off&&b.shown).map(b=>b.act)}});
    console.log(`  C · a computer player's turn (${C.cpu}) · E13 has patched the bar ${C.patched} times, put it in whole ${C.whole} times · ${C.n} buttons, usable: ${JSON.stringify(C.on)}`);
    for(const act of C.on.filter(a=>/inspect|trophies|log|crowd|rules|help|market|speed|zoom|sound/.test(a)).slice(0,3)){
      const r=await p.evaluate(async act=>{const b=document.querySelector(`#actions [data-act="${act}"]`);if(!b)return 'gone';const m0=!!CUR_MODAL,h0=document.body.innerHTML.length;const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        const reach=hit===b||b.contains(hit);b.click();await new Promise(r=>setTimeout(r,500));const m1=!!CUR_MODAL;if(m1&&!m0){try{CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)}catch{}}
        return `${reach?'under the pointer':'NOT under the pointer'}, ${m1&&!m0?'opened a window':document.body.innerHTML.length!==h0?'changed the page':'no visible effect'}`},act);
      console.log(`      click on "${act}": ${r}`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
