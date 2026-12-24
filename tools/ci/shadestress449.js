/* shadestress449 — can 449's bake crash a WebKit page? A REPORT. tcover448 lost its page on the CI's Linux WebKit more often with 449
   on (5 of 13 tries) than off (1 of 13); a test bakes the light layer some dozens of times. Here: the scene of tzoom447, per screen and
   alternately with 449 on and off (its own page each time), N forced re-bakes of the light layer at the home view and N zoomed in.
   A block that loses its page prints CRASH after how many bakes. No assertion; exit 0.
   WebKit: workflow webkit.yml, tests="../ci/shadestress449". N from STRESS (default 200 = 400 bakes a block). */
const {chromium,engine}=require('../tests/_browser');
const T=require('../tests/_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const N=+(process.env.STRESS||200),t00=Date.now(),BUDGET=+(process.env.BUDGET||300)*1000;
const SCREENS=[
  {name:'phone 390x844 @3',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:engine!=='firefox'},
  {name:'retina 1440x900 @2',viewport:{width:1440,height:900},deviceScaleFactor:2},
];
(async()=>{
  console.log('REPORT shadestress449 · '+engine+' · '+N+' bakes at home + '+N+' zoomed in, a block');
  const browser=await chromium.launch();const url=await require('../perf95/serve')(page);const tot={on:{bakes:0,crash:0},off:{bakes:0,crash:0}};
  try{
    for(const sc of SCREENS)for(const on of [true,false]){const k=on?'on':'off';
      if(Date.now()-t00>BUDGET){console.log(`== ${sc.name} · 449 ${k} · SKIPPED (time budget)`);continue}
      const cx=await browser.newContext({viewport:sc.viewport,deviceScaleFactor:sc.deviceScaleFactor,hasTouch:!!sc.hasTouch,isMobile:!!sc.isMobile});
      const p=await cx.newPage();let crashed='';p.on('crash',()=>{crashed='page crash event'});let done=0;
      await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
      await p.addInitScript(o=>{localStorage.setItem('flavius_v107safariforce','1');if(!o)localStorage.setItem('flavius_shade449off','1')},on);
      await T.boot(p,{seed:444});
      try{
        await p.goto(url,{timeout:180000});await T.ready(p);
        await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
          SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='enhanced';applySettings(false);menuShow();playNowMenu()});
        await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
        await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
        if(!await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,90000))throw new Error('no practice');
        const st=await p.evaluate(()=>({on:SHADE449.on,loadBakes:SHADE449.st.bakes,light:V108.st.bakeDay|0}));
        const ms=[];
        for(const zoomed of [false,true]){
          if(zoomed)await p.evaluate(async()=>{const cv=document.getElementById('cv')||document.querySelector('canvas');const frame=()=>new Promise(requestAnimationFrame);
            for(let i=0;i<10;i++){cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:-100}));await frame()}
            const t=performance.now();do{await frame()}while(performance.now()-t<6000&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active()||performance.now()-t<400))});
          for(let i=0;i<N;i+=25){const r=await p.evaluate(async n=>{SPEED='pause';const frame=()=>new Promise(requestAnimationFrame);const b0=V108.st.bakeDay|0,t=performance.now();
              for(let j=0;j<n;j++){AR91.ver++;draw();await frame()}return {ms:performance.now()-t,baked:(V108.st.bakeDay|0)-b0,shade:SHADE449.st.bakes}},Math.min(25,N-i));
            done+=r.baked;ms.push(r.ms/Math.max(1,r.baked))}}
        const m=ms.slice().sort((a,b)=>a-b);
        console.log(`== ${sc.name} · 449 ${k} (in the page: ${st.on}) · bakes while loading ${st.loadBakes}/${st.light} · stress bakes ${done} · ms a bake median ${m[m.length>>1].toFixed(1)} max ${m[m.length-1].toFixed(1)} · no crash`);
      }catch(e){tot[k].crash++;console.log(`== ${sc.name} · 449 ${k} · CRASH after ${done} stress bakes · ${crashed} · ${String(e.message||e).split('\n')[0].slice(0,140)}`)}
      tot[k].bakes+=done;await cx.close().catch(()=>{});
    }
  }finally{await browser.close().catch(()=>{})}
  console.log('TOTAL 449 on: '+tot.on.bakes+' bakes, '+tot.on.crash+' crashed blocks · 449 off: '+tot.off.bakes+' bakes, '+tot.off.crash+' crashed blocks');
  console.log('ERRS []');
})().catch(e=>{console.error(e);console.log('ERRS []')});
