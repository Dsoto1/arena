// What one rebuild of the panels costs in script, style and layout (no painting): the same live match, every render() timed, then the page's layout forced.
//   node panel-render.cjs <page> [screen]      PW_BROWSER=webkit · SECS=12 · LS='flavius_panel440off=1'
const L=require('./_lib.cjs');
const {path,SCREENS,engine,sum}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),sk=process.argv[3]||'ipad',SECS=+(E.SECS||12);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});
    await p.evaluate(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
      startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'].map(c=>({cls:c,cpu:true})),opts:{}});for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}window.__closer=setInterval(close,300);SPEED='normal';await wait(2500)});
    const r=await p.evaluate(async ms=>{const s=[],l=[],b=render;let deep=0;render=function(){if(deep)return b.apply(this,arguments);deep=1;const t=performance.now();try{return b.apply(this,arguments)}finally{deep=0;const u=performance.now();void document.body.offsetHeight;const v=performance.now();s.push(u-t);l.push(v-u)}};
      const t0=performance.now();await new Promise(r=>setTimeout(r,ms));render=b;const side=document.querySelector('#board'),q=side?.getBoundingClientRect();return {s,l,secs:(performance.now()-t0)/1000,nodes:document.querySelectorAll('main.layout *').length,board:side?side.querySelectorAll('*').length:0,rect:q?[q.y,q.height].map(Math.round):null,h:innerHeight}},SECS*1000);
    const a=sum(r.s),b=sum(r.l),t=sum(r.s.map((x,i)=>x+r.l[i]));
    console.log(`${engine} ${browser.version()} · ${SCREENS[sk].name}${E.LS?' · '+E.LS:''}: ${(r.s.length/r.secs).toFixed(1)} rebuilds a second · script ${a.med.toFixed(1)} (95th ${a.p95.toFixed(1)}) · style and layout ${b.med.toFixed(1)} (${b.p95.toFixed(1)}) · together ${t.med.toFixed(1)} (${t.p95.toFixed(1)}, worst ${t.max.toFixed(0)}) ms · ${r.nodes} elements, ${r.board} in the player board${r.rect?', which starts at y '+r.rect[0]+' of a '+r.h+' px window':''}`);
    if(p.errors.length)console.log('PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
