/* shadeprobe449 — what does 449-shade cost while the zoom moves? A REPORT, never an assertion on timing.
   The scene of tzoom447 (Aulus practice, Enhanced fighters, the Safari path), per screen and with 447 on / off:
     bake     10 forced re-bakes of the light layer with 449 on and with it off: ms of the draw() that bakes, and 449's own ms
     gesture  10 wheel steps in, rest, 12 out, until home: frames, frame interval (median / p95 / max), light bakes and 449 bakes
              during the gesture, time until the camera is home — with 449 on and off, twice each, alternating
   The first gesture of a page is slower than the later ones whatever it is; env FIRST=off (or the wrapper shadeprobe449o.js) starts
   with 449 off, so the two orders together tell the page's warm-up from the fix.
   WebKit: workflow webkit.yml, tests="../ci/shadeprobe449". Chromium runs the Safari code path, NOT the engine. */
const {chromium,engine}=require('../tests/_browser');
const T=require('../tests/_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const SCREENS=[
  {name:'phone 390x844 @3',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:engine!=='firefox'},
  {name:'desktop 1366x880 @1',viewport:{width:1366,height:880},deviceScaleFactor:1},
  {name:'retina 1440x900 @2',viewport:{width:1440,height:900},deviceScaleFactor:2},
];
const only=process.env.SCREEN?SCREENS.filter(s=>s.name.startsWith(process.env.SCREEN)):SCREENS,t00=Date.now(),BUDGET=+(process.env.BUDGET||200)*1000;
(async()=>{
  console.log('REPORT shadeprobe449 · '+engine);
  const browser=await chromium.launch();
  const url=await require('../perf95/serve')(page);
  try{
    for(const sc of only)for(const off447 of [true,false]){
      if(Date.now()-t00>BUDGET){console.log(`\n== ${sc.name}${off447?' · 447 OFF':''} · SKIPPED (time budget)`);continue}
      const cx=await browser.newContext({viewport:sc.viewport,deviceScaleFactor:sc.deviceScaleFactor,hasTouch:!!sc.hasTouch,isMobile:!!sc.isMobile});
      const p=await cx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
      await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
      await p.addInitScript(o=>{localStorage.setItem('flavius_v107safariforce','1');if(o)localStorage.setItem('flavius_wide447off','1')},off447);
      await T.boot(p,{seed:444});
      try{
        await p.goto(url,{timeout:180000});await T.ready(p);
        await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
          SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='enhanced';applySettings(false);menuShow();playNowMenu()});
        await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
        await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
        if(!await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,90000))throw new Error('no practice');
        const r=await p.evaluate(async offFirst=>{
          SPEED='pause';const cv=document.getElementById('cv')||document.querySelector('canvas');
          const frame=()=>new Promise(requestAnimationFrame),now=()=>performance.now();
          const moving=()=>!!(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active());
          const quiet=async ms=>{const t=now();do{await frame()}while(now()-t<(ms||8000)&&(moving()||now()-t<500))};
          const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
          const q=(a,f)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return +s[Math.min(s.length-1,Math.floor(f*s.length))].toFixed(1)};
          CAM.z=null;S.zoomIn=false;DUEL.on=false;DUEL.t0=-2000;DUEL.from=DUEL.z=1;draw();await quiet();
          const home=[TW,OX,OY],isHome=()=>CAM.z==null&&Math.abs(TW-home[0])<.01&&Math.abs(OX-home[1])<.01&&Math.abs(OY-home[2])<.01;
          const out={cv:[cv.width,cv.height],TW:+TW.toFixed(2),shade:typeof SHADE449!=='undefined',amph:typeof shade449Amph==='function'&&shade449Amph(),bake:{},gest:[]};
          if(!out.shade)return out;
          const ORD=offFirst?[false,true,false,true]:[true,false,true,false];   /* FIRST=off: the first gesture of a page is slower whatever it is; start with 449 off to tell that from the fix */
          /* forced re-bakes */
          for(const on of ORD){SHADE449.set(on);await frame();const d=[],own=[];
            for(let i=0;i<5;i++){AR91.ver++;const t=now();draw();d.push(now()-t);own.push(SHADE449.st.ms);await frame()}
            const k=on?'on':'off';out.bake[k]=(out.bake[k]||[]).concat(d.map(x=>+x.toFixed(1)));if(on)out.bake.own=(out.bake.own||[]).concat(own.map(x=>+x.toFixed(2)))}
          /* the gesture */
          for(const on of ORD){SHADE449.set(on);await quiet();
            const b0=V108.st.bakeDay|0,s0=SHADE449.st.bakes,f0=LAYERS93.frames,iv=[];let last=now();const t0=now();
            for(let i=0;i<10;i++){wheel(-100);await frame();iv.push(now()-last);last=now()}
            const tq=now();do{await frame();iv.push(now()-last);last=now()}while(now()-tq<8000&&(moving()||now()-tq<300));
            const top=CAM.z,tOut=now();
            for(let i=0;i<12;i++){wheel(100);await frame();iv.push(now()-last);last=now()}
            const th=now();do{await frame();iv.push(now()-last);last=now()}while(now()-th<20000&&!isHome());
            out.gest.push({on,top:top&&+top.toFixed(2),home:isHome(),homeMs:Math.round(now()-tOut),totalMs:Math.round(now()-t0),frames:iv.length,med:q(iv,.5),p95:q(iv,.95),max:q(iv,1),
              lightBakes:(V108.st.bakeDay|0)-b0,shadeBakes:SHADE449.st.bakes-s0,live:LAYERS93.frames-f0})}
          SHADE449.set(true);out.first=offFirst?'off':'on';return out},process.env.FIRST==='off');
        console.log(`\n== ${sc.name}${off447?' · 447 OFF':' · 447 on'} · canvas ${r.cv} · TW ${r.TW} · 449 ${r.shade?'present':'ABSENT'} · surround ${r.amph} · first: 449 ${r.first}`);
        if(r.shade){console.log('bake draw() ms, 449 on :',JSON.stringify(r.bake.on));console.log('bake draw() ms, 449 off:',JSON.stringify(r.bake.off));console.log("449's own ms per bake :",JSON.stringify(r.bake.own));
          for(const g of r.gest)console.log('gesture 449 '+(g.on?'on ':'off'),JSON.stringify(g))}
        if(errs.length)console.log('page errors',JSON.stringify(errs.slice(0,3)));
      }catch(e){console.log(`\n== ${sc.name}${off447?' · 447 OFF':''} · FAILED ${String(e.message||e).slice(0,200)}`)}
      await cx.close();
    }
  }finally{await browser.close()}
  console.log('ERRS []');
})().catch(e=>{console.error(e);process.exitCode=1});
