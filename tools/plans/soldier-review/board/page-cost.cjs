// What does the page AROUND the board cost while a live match runs? The same match of eight CPU gladiators as match.cjs; every few seconds one
// kind of style or one panel is switched off with a stylesheet, and the frame time is taken again. Nothing of the game's code changes.
//   node page-cost.cjs <page> [screen] [zoom]      PW_BROWSER=webkit · SECS=5 a variant · ONLY=name,name · ROUNDS=1
//   'panels left alone' is not a stylesheet: render() does nothing for these seconds, the most that rebuilding only the changed parts can bring.
const L=require('./_lib.cjs');
const {path,SCREENS,engine,sum}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),sk=process.argv[3]||'ipad',Z=+(process.argv[4]||1),SECS=+(E.SECS||5),ROUNDS=+(E.ROUNDS||1);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
const V={
  'as it is':'',
  'no animations or transitions':'*,*::before,*::after{animation:none!important;transition:none!important}',
  'no backdrop filters':'*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
  'no filters':'*,*::before,*::after{filter:none!important}',
  'no shadows':'*,*::before,*::after{box-shadow:none!important;text-shadow:none!important}',
  'no blend modes or masks':'*,*::before,*::after{mix-blend-mode:normal!important;-webkit-mask:none!important;mask:none!important}',
  'no will-change':'*,*::before,*::after{will-change:auto!important}',
  'no page background':'html,body,body::before,body::after,main{background:#222!important}',
  'only the board':'body *{visibility:hidden!important}#cv{visibility:visible!important}',
  'board hidden':'#cv{visibility:hidden!important}',
  /* not a stylesheet: the panels are not rebuilt at all. The most that "rebuild only what has changed" can bring (E7) */
  'panels left alone':'/*frozen*/'};
const START=async z=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};
  while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'].map(c=>({cls:c,cpu:true})),opts:{}});
  for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}
  window.__closer=setInterval(close,300);SPEED='normal';if(z>1){CAM.z=z;S.zoomIn=true}else{CAM.z=null;S.zoomIn=false}for(let i=0;i<6;i++){draw();await wait(40)}await wait(2500)};
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});await p.evaluate(START,Z);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · zoom ${Z}× · live match, 8 CPU fighters${E.LS?' · '+E.LS:''}${E.EXP?' · EXP '+E.EXP:''}`);
    const only=(E.ONLY||'').split(',').filter(Boolean),extra=E.CSS?{[E.CSS]:E.CSS}:{},list=Object.entries({...V,...extra}).filter(([k])=>!only.length||only.some(o=>k.includes(o))||k==='as it is'||k===E.CSS);
    for(let r=0;r<ROUNDS;r++)for(const [name,css] of list){
      const o=await p.evaluate(async([css,ms])=>{let st=document.getElementById('__cost');if(!st){st=document.createElement('style');st.id='__cost';document.head.appendChild(st)}st.textContent=css;
        const rb=render;if(css==='/*frozen*/')render=function(){};
        for(let i=0;i<2;i++)await new Promise(requestAnimationFrame);const a=[];let t=performance.now();const t0=t;let n=0;const b=draw;draw=function(){n++;return b.apply(this,arguments)};
        try{while(performance.now()-t0<ms){await new Promise(requestAnimationFrame);const u=performance.now();a.push(u-t);t=u}}finally{draw=b;render=rb}return {a,n,over:!!S?.over}},[css,SECS*1000]);
      const s=sum(o.a);console.log(`  ${name.slice(0,60).padEnd(32)} ${(1000*o.a.length/o.a.reduce((x,y)=>x+y,0)).toFixed(1).padStart(5)} frames a second · median ${s.med.toFixed(0).padStart(5)} · 95th ${s.p95.toFixed(0).padStart(5)} · worst ${s.max.toFixed(0).padStart(5)} ms · ${o.n} board draws${o.over?' · match over':''}`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()
  }finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
