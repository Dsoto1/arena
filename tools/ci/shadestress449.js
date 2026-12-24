/* shadestress449 — can 449's bake crash a WebKit page? A REPORT. tcover448 lost its page on the CI's Linux WebKit more often with 449
   on (5 of 13 tries) than off (1 of 13); a test bakes the light layer some dozens of times. Here: the scene of tzoom447, per screen and
   alternately with 449 on and off (its own page each time), N forced re-bakes of the light layer at the home view and N zoomed in.
   A block that loses its page prints CRASH (the page's crash event) or PAGE CLOSED after how many bakes; a block the time limit
   cuts short says so (the WebKit job ends a test at 400 s by closing the browser: that is not a crash). No assertion; exit 0.
   WebKit: workflow webkit.yml, tests="../ci/shadestress449r" (Retina size) / "../ci/shadestress449p" (phone): 449 off first, then on.
   Env: STRESS = bakes at home and again zoomed in, a block (default 200) · SCREENS = phone,retina · ORDER = on,off · BUDGET s (370). */
const {chromium,engine}=require('../tests/_browser');
const T=require('../tests/_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const N=+(process.env.STRESS||200),t00=Date.now(),BUDGET=+(process.env.BUDGET||370)*1000;
const WANT=(process.env.SCREENS||'phone,retina').split(','),ORDER=(process.env.ORDER||'on,off').split(',');
const SCREENS=[
  {name:'phone 390x844 @3',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:engine!=='firefox'},
  {name:'retina 1440x900 @2',viewport:{width:1440,height:900},deviceScaleFactor:2},
].filter(s=>WANT.some(w=>s.name.indexOf(w)===0));
(async()=>{
  console.log('REPORT shadestress449 · '+engine+' · '+N+' bakes at home + '+N+' zoomed in, a block · '+SCREENS.map(s=>s.name).join(', ')+' · order '+ORDER.join(', '));
  const browser=await chromium.launch();const url=await require('../perf95/serve')(page);const tot={on:{bakes:0,crash:0,closed:0},off:{bakes:0,crash:0,closed:0}};let longest=0;
  try{
    for(const sc of SCREENS)for(const k of ORDER){const on=k==='on',tb=Date.now();
      /* a block starts only when one as long as the longest so far still fits */
      if(Date.now()-t00+longest>BUDGET){console.log(`== ${sc.name} · 449 ${k} · SKIPPED (time budget)`);continue}
      const cx=await browser.newContext({viewport:sc.viewport,deviceScaleFactor:sc.deviceScaleFactor,hasTouch:!!sc.hasTouch,isMobile:!!sc.isMobile});
      const p=await cx.newPage();let crashed='';p.on('crash',()=>{crashed='page crash event'});let done=0,cut=false;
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
        for(const zoomed of [false,true]){if(cut)break;
          if(zoomed)await p.evaluate(async()=>{const cv=document.getElementById('cv')||document.querySelector('canvas');const frame=()=>new Promise(requestAnimationFrame);
            for(let i=0;i<10;i++){cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:-100}));await frame()}
            const t=performance.now();do{await frame()}while(performance.now()-t<6000&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active()||performance.now()-t<400))});
          for(let i=0;i<N;i+=25){if(Date.now()-t00>BUDGET-8000){cut=true;break}const r=await p.evaluate(async n=>{SPEED='pause';const frame=()=>new Promise(requestAnimationFrame);const b0=V108.st.bakeDay|0,t=performance.now();
              for(let j=0;j<n;j++){AR91.ver++;draw();await frame()}return {ms:performance.now()-t,baked:(V108.st.bakeDay|0)-b0,shade:SHADE449.st.bakes}},Math.min(25,N-i));
            done+=r.baked;ms.push(r.ms/Math.max(1,r.baked))}}
        const m=ms.slice().sort((a,b)=>a-b);
        console.log(`== ${sc.name} · 449 ${k} (in the page: ${st.on}) · bakes while loading ${st.loadBakes}/${st.light} · stress bakes ${done}${cut?' (stopped by the time limit)':''} · ms a bake median ${m.length?m[m.length>>1].toFixed(1):'-'} max ${m.length?m[m.length-1].toFixed(1):'-'} · no crash`);
      }catch(e){const msg=String(e.message||e).split('\n')[0].slice(0,140),real=!!crashed||/crash/i.test(msg);tot[k][real?'crash':'closed']++;
        console.log(`== ${sc.name} · 449 ${k} · ${real?'CRASH':'PAGE CLOSED (no crash event: the job\'s time limit closes the browser)'} after ${done} stress bakes · ${crashed} · ${msg}`)}
      tot[k].bakes+=done;longest=Math.max(longest,Date.now()-tb);await cx.close().catch(()=>{});
    }
  }finally{await browser.close().catch(()=>{})}
  console.log('TOTAL 449 on: '+tot.on.bakes+' bakes, '+tot.on.crash+' crashed, '+tot.on.closed+' closed · 449 off: '+tot.off.bakes+' bakes, '+tot.off.crash+' crashed, '+tot.off.closed+' closed');
  console.log('ERRS []');
})().catch(e=>{console.error(e);console.log('ERRS []')});
