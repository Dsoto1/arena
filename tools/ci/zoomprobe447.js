/* zoomprobe446 — where does zoom time go on the Safari path? A REPORT, never an assertion on timing.
   Aulus practice, Enhanced fighters, three screens (desktop 1x, Retina 2x, phone 3x), four gestures each:
     in      from the home view, 10 wheel steps in (the view is covered by the last complete board)
     out     after a rest at the close-up, 10 steps out (every step exposes new scenery: the stall Astra's A9 left open)
     flip    from a mid zoom: 3 out, 3 in, 3 out, 3 in (fast reversals)
     pinch   a two-finger pinch out from the close-up, then a tap-like release
   For each: frame interval and draw() time (median / p95 / max, ms), the slow draws with their costliest layers
   (LAYERS93.stats), and what the reuse paths did (WK445 / Zoom444 counters).
   WebKit: PW_BROWSER=webkit node tools/ci/zoomprobe446.js flavius-arena.html   (workflow webkit.yml, tests="../ci/zoomprobe446")
   Chromium runs the same Safari code path through flavius_v107safariforce — the code path, NOT the engine.
   OFF446=1 adds a second pass with flavius_wide447off=1 (before/after in one run). */
const {chromium,engine}=require('../tests/_browser');
const T=require('../tests/_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const SCREENS=[
  {name:'desktop 1366x880 @1',viewport:{width:1366,height:880},deviceScaleFactor:1},
  {name:'retina 1440x900 @2',viewport:{width:1440,height:900},deviceScaleFactor:2},
  {name:'phone 390x844 @3',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:engine!=='firefox'},
];
const only=process.env.SCREEN?SCREENS.filter(s=>s.name.startsWith(process.env.SCREEN)):[SCREENS[2],SCREENS[0],SCREENS[1]];
/* before/after by default (447 off, then on, per screen); ONLY447=1 = the on pass alone. The WebKit job gives a test 400 s:
   no new screen is started after BUDGET seconds (default 250), the report says which were skipped. */
const passes=process.env.ONLY447?[false]:process.env.OFF447?[true]:[true,false],t00=Date.now(),BUDGET=+(process.env.BUDGET||250)*1000;
(async()=>{
  console.log('REPORT zoomprobe447 · '+engine);
  const browser=await chromium.launch();
  const url=await require('../perf95/serve')(page);
  try{
    for(const sc of only)for(const off of passes){
      if(Date.now()-t00>BUDGET){console.log(`\n== ${engine} · ${sc.name}${off?' · 447 OFF':''} · SKIPPED (time budget)`);continue}
      const cx=await browser.newContext({viewport:sc.viewport,deviceScaleFactor:sc.deviceScaleFactor,hasTouch:!!sc.hasTouch,isMobile:!!sc.isMobile});
      const p=await cx.newPage();const errs=[];
      p.on('pageerror',e=>errs.push(e.message));
      await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
      await p.addInitScript(([o,c])=>{localStorage.setItem('flavius_v107safariforce','1');if(o)localStorage.setItem('flavius_wide447off','1');if(c)localStorage.setItem('flavius_cover448off','1')},[off,!!process.env.COVEROFF]);
      await T.boot(p,{seed:444});
      try{
        await p.goto(url,{timeout:180000});
        await T.ready(p);
        await p.evaluate(async()=>{
          while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
          SETTINGS.briefing=SETTINGS.rulePops=false;
          SETTINGS.quality110='high';SETTINGS.fighterDetail='enhanced';applySettings(false);
          menuShow();playNowMenu();
        });
        await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
        await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
        const live=await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,90000);
        if(!live)throw new Error('practice did not start');
        const r=await p.evaluate(async()=>{
          SPEED='pause';
          const frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now();
          const quiet=async(ms=2600)=>{const t=time();do{await frame()}while(time()-t<ms&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||time()-t<400))};
          const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
          const touch=(type,d)=>{const e=new Event(type,{bubbles:true,cancelable:true});
            Object.defineProperty(e,'touches',{value:d?[{clientX:100,clientY:300},{clientX:100+d,clientY:300}]:[]});cv.dispatchEvent(e)};
          const sum=a=>{a=[...a].sort((x,y)=>x-y);return a.length?[a[Math.floor(a.length/2)],a[Math.floor(.95*a.length)],a[a.length-1]].map(n=>+n.toFixed(1)):[]};
          const cnt=()=>({views:WK445.stats.views,blits:WK445.stats.blits,cuts:WK445.stats.cuts,wide:(window.Wide447&&Wide447.stats.blits)||0,wideMade:(window.Wide447&&Wide447.stats.made)||0,wideFail:(window.Wide447&&Wide447.stats.failed)||0,
            tiles:TILES96.builds,z99:Z99.stats.builds,light:L106.st.builds,flat:Zoom444.stats.flat,frames:LAYERS93.frames});
          const run=async(name,steps)=>{
            const c0=cnt(),calls=[],cad=[],slow=[];let t0=time();const orig=draw;
            draw=function(){const t=time();try{return orig.apply(this,arguments)}finally{const ms=time()-t;calls.push(ms);
              if(ms>50){const top=Object.entries(LAYERS93.stats).map(([k,v])=>[k,Math.round(v.last)]).filter(x=>x[1]>4).sort((a,b)=>b[1]-a[1]).slice(0,4);
                slow.push({z:+AR91.z.toFixed(2),ms:Math.round(ms),top})}}};
            try{for(const s of steps){s();await frame();const t=time();cad.push(t-t0);t0=t}}finally{draw=orig}
            const c1=cnt(),d={};for(const k in c1)d[k]=c1[k]-c0[k];
            return {name,frame:sum(cad),draw:sum(calls),draws:calls.length,slow:slow.slice(0,8),slowN:slow.length,d};
          };
          const rep=(n,f)=>Array.from({length:n},()=>f);
          const out=[];
          CAM.z=null;S.zoomIn=false;DUEL.on=false;DUEL.t0=-2000;DUEL.from=DUEL.z=1;draw();await quiet();
          out.push(await run('in',rep(10,()=>wheel(-100))));
          await quiet(4000);
          const zTop=+AR91.z.toFixed(2);
          out.push(await run('out',rep(10,()=>wheel(100))));
          await quiet(4000);
          for(let i=0;i<5;i++){wheel(-100);await frame()}await quiet(4000);
          out.push(await run('flip',[...rep(3,()=>wheel(100)),...rep(3,()=>wheel(-100)),...rep(3,()=>wheel(100)),...rep(3,()=>wheel(-100))]));
          await quiet(4000);
          for(let i=0;i<10;i++){wheel(-100);await frame()}await quiet(4000);
          touch('touchstart',200);
          out.push(await run('pinch',Array.from({length:10},(_,i)=>()=>touch('touchmove',200-12*(i+1)))));
          touch('touchend',0);await quiet(4000);
          const g=document.createElement('canvas').getContext('2d');g.canvas.width=g.canvas.height=1;g.drawImage(cv,cv.width>>1,cv.height>>1,1,1,0,0,1,1);
          return {cv:[cv.width,cv.height],mp:+(cv.width*cv.height/1e6).toFixed(2),dpr:devicePixelRatio,zTop,webkit:P107S.webkit,wk445:WK445.on,
            wide:!!(window.Wide447&&Wide447.on),fighters:Fitted437.stats().quality,opaque:g.getImageData(0,0,1,1).data[3]===255,out};
        });
        console.log(`\n== ${engine} · ${sc.name}${off?' · 447 OFF':''} · canvas ${r.cv.join('x')} (${r.mp} MP) · top zoom ${r.zTop} · fighters ${r.fighters} · wide447 ${r.wide} · opaque ${r.opaque}`);
        for(const o of r.out){
          console.log(`  ${o.name.padEnd(5)} frame ${JSON.stringify(o.frame)} draw ${JSON.stringify(o.draw)} (${o.draws} draws, ${o.slowN} over 50 ms) ${JSON.stringify(o.d)}`);
          for(const s of o.slow)console.log(`        slow z${s.z} ${s.ms} ms ${JSON.stringify(s.top)}`);
        }
        if(errs.length)console.log('  page errors',JSON.stringify(errs.slice(0,3)));
      }catch(e){console.log(`\n== ${engine} · ${sc.name} · FAILED ${String(e.message||e).slice(0,300)}`)}
      await cx.close();
    }
    console.log('\nERRS []');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
