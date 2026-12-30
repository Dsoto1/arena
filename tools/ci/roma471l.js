/* roma471l.js — C15: where a board frame goes, layer by layer (each layer flushed, so the sum is above a real frame; compare shares).
   Variants std (art refused) / day / night, whole board and zoom 1.8, the human's turn of the real Practice duel.   SIZE=1920x990@2  ONLY=day */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
const [,W,H,D]=/^(\d+)x(\d+)@([\d.]+)$/.exec(process.env.SIZE||'1920x990@2').map(Number);
(async()=>{console.log('REPORT roma471l on '+engine+' '+W+'x'+H+'@'+D);const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));const b=await chromium.launch(),errs=[];
  for(const v of (process.env.ONLY||'std,day,night').split(',')){const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:D,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(v+': '+e.message));
    if(v==='std')await p.route(/roma471-/,r=>r.fulfill({status:503,body:''}));
    await T.boot(p,{seed:439,ls:{flavius_tok93auto:'0'}});await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(p,90000);
    await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';SETTINGS.quality110='high';applySettings(false);menuShow()});
    await p.click('#mainMenu [data-mm="play"]');await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();await p.selectOption('#duel439arena',v==='night'?'night':'day');await p.locator('#mBtns button').filter({hasText:'Aulus'}).first().click();
    await p.waitForFunction(()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,{timeout:60000,polling:50});await p.evaluate(()=>document.getElementById('evIntro')?.click());
    if(v!=='std')await p.waitForFunction(()=>ROMA471.active(),null,{timeout:60000,polling:20});
    const r=await p.evaluate(async()=>{const raf=()=>new Promise(r=>requestAnimationFrame(r));const out={};
      const base=drawLayers93;let acc=null;
      drawLayers93=function(layers){if(!acc||!Array.isArray(layers))return base.apply(this,arguments);
        return base.call(this,layers.map(([n,f,...x])=>[n,function(){const t=performance.now();const r=f.apply(this,arguments);ctx.getImageData(0,0,1,1);acc[n]=(acc[n]||0)+performance.now()-t;return r},...x]))};
      for(const [name,z] of [['whole',1],['zoom',1.8]]){CAM.z=z>1?z:null;S.zoomIn=z>1;for(let i=0;i<8;i++){draw();await raf()}
        acc={};let tot=0;const N=24;for(let i=0;i<N;i++){const t=performance.now();draw();ctx.getImageData(0,0,1,1);tot+=performance.now()-t;await raf()}
        const o={frame:+(tot/N).toFixed(1)};for(const k of Object.keys(acc).sort((a,b)=>acc[b]-acc[a]))if(acc[k]/N>=.2)o[k]=+(acc[k]/N).toFixed(1);out[name]=o;acc=null}
      drawLayers93=base;return out});
    console.log('READY '+v+' '+JSON.stringify(r));await c.close()}
  console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
