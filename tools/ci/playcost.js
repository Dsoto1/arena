/* playcost.js — the owner's Safari recording of 29 December again, now in real play: four CPUs at Slow, zoom 1.4, Quality High, 1920x990. A board
   that stands still redraws at 60 fps on Apple's engine (sheetcost.js), so what makes play slow? 11 s pieces of the same match in turn: as
   shipped, everything around the board not painted (visibility), CSS animations stopped, camera held still. A report, never a pass or fail. */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
(async()=>{console.log('REPORT playcost on '+engine);const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:1920,height:990},deviceScaleFactor:2}),p=await c.newPage();p.setDefaultTimeout(60000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0'}});await p.goto(url);await T.ready(p,60000);
  console.log('SCENE '+JSON.stringify(await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';applySettings(false);menuHide();
    window.__go=async()=>{startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},seats:['hero','soldier','royalty','venatore'].map((cls,i)=>({cls,cpu:true,team:i%2?'B':'A'}))});SPEED='slow';
      for(let i=0;i<90;i++){await new Promise(r=>setTimeout(r,100));if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);else if(S.phase!=='setup'&&i>25)break}CAM.z=null;S.zoomIn=true;await new Promise(r=>setTimeout(r,1500))};await __go();
    const st=document.createElement('style');document.head.appendChild(st);const X=window.__X={st,render:0,draws:0};
    for(let e=cv;e&&e!==document.body;e=e.parentElement)e.classList.add('xkeep');document.querySelectorAll('canvas').forEach(q=>q.classList.add('xkeep'));
    const r0=render;render=function(){X.render=performance.now();X.n=(X.n||0)+1;return r0.apply(this,arguments)};const d0=draw;draw=function(){X.draws++;return d0.apply(this,arguments)};
    X.cam=camFocus;return {tw:TW,cv:cv.width+'x'+cv.height}}))); 
  const run=(m,secs)=>p.evaluate(async([m,secs])=>{const X=__X;if(!S||S.over||S.phase==='over')await __go();SPEED='slow';
    X.st.textContent=m==='bare'?'body *:not(.xkeep){visibility:hidden!important}':m==='noanim'?'*,*::before,*::after{animation:none!important;transition:none!important}':'';
    const fix={r:6,c:6};camFocus=m==='hold'?function(w,h){return {r:fix.r,c:fix.c,x:w/2,y:h*.5}}:X.cam;
    await new Promise(r=>setTimeout(r,500));const F=[];let near=0,nearMs=0;X.draws=0;X.n=0;X.render=-1e9;let last=performance.now();const t0=last;
    await new Promise(done=>{const f=()=>{const n=performance.now(),d=n-last;F.push(d);if(d>50&&n-X.render<450){near++;nearMs+=d}last=n;if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);n-t0<secs*1000?requestAnimationFrame(f):done()};requestAnimationFrame(f)});
    const s=F.slice().sort((a,b)=>a-b),o=F.filter(x=>x>50);return {fps:+(F.length/secs).toFixed(1),p95:Math.round(s[Math.floor(s.length*.95)]),max:Math.round(s[s.length-1]),over50:o.length,over50ms:Math.round(o.reduce((a,b)=>a+b,0)),afterPanels:near,afterMs:Math.round(nearMs),renders:X.n,draws:X.draws,turn:S.turnNo}},[m,secs]);
  const M=['ship','bare','noanim','hold'],secs=+process.env.SECS||11;for(let k=0;k<2;k++)for(let i=0;i<4;i++){const m=M[(i+k)%4];console.log('READY '+m.padEnd(6)+' '+JSON.stringify(await run(m,secs)))}
  console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
