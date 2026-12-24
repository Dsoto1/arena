/* shadecost449 — what the light pass really costs with 449 on and off, the painting included. A REPORT.
   A canvas only RECORDS drawing calls; the pixels are made later. A timer around the calls (SHADE449.st.ms) therefore sees the
   recording only. Here the layer is read back (1 px) just before and just after the pass (v108Static), which makes the browser
   paint: the time between the two is the pass, painted. One page a screen; 449 is flipped on / off alternately
   (SHADE449.set re-bakes the layers), N passes each, so both modes see the same page, cache state and machine load.
   Prints, a screen: the pass in ms with 449 on and off (median, the slower tenth), the difference, and how often on was slower
   than the off pass right after it. No assertion; exit 0.
   WebKit: workflow webkit.yml, tests="../ci/shadecost449". Env: COST = passes a mode (default 24), BUDGET s (350). */
const {chromium,engine}=require('../tests/_browser');
const T=require('../tests/_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const N=+(process.env.COST||24),t00=Date.now(),BUDGET=+(process.env.BUDGET||350)*1000;
const SCREENS=[
  {name:'phone 390x844 @3',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:engine!=='firefox'},
  {name:'ipad 820x1180 @2',viewport:{width:820,height:1180},deviceScaleFactor:2,hasTouch:true},
  {name:'retina 1440x900 @2',viewport:{width:1440,height:900},deviceScaleFactor:2},
];
const q=(a,f)=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[Math.min(s.length-1,Math.floor(s.length*f))]:NaN};
(async()=>{
  console.log('REPORT shadecost449 · '+engine+' · the light pass, painted, '+N+' passes a mode, alternating');
  const browser=await chromium.launch();const url=await require('../perf95/serve')(page);let longest=0;
  try{
    for(const sc of SCREENS){const tb=Date.now();
      if(Date.now()-t00+longest>BUDGET){console.log(`== ${sc.name} · SKIPPED (time budget)`);continue}
      const cx=await browser.newContext({viewport:sc.viewport,deviceScaleFactor:sc.deviceScaleFactor,hasTouch:!!sc.hasTouch,isMobile:!!sc.isMobile});
      const p=await cx.newPage();await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
      await p.addInitScript(()=>{localStorage.setItem('flavius_v107safariforce','1')});
      await T.boot(p,{seed:444});
      try{
        await p.goto(url,{timeout:180000});await T.ready(p);
        await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
          SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='enhanced';applySettings(false);menuShow();playNowMenu()});
        await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
        await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
        if(!await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,90000))throw new Error('no practice');
        const r=await p.evaluate(async([n,budgetLeft])=>{SPEED='pause';const frame=()=>new Promise(requestAnimationFrame);const t0=performance.now();
          const C={on:[],off:[],own:[],size:'',err:0,pair:[]};const base=v108Static;
          v108Static=function(g,night){let ok=true;try{g.getImageData(0,0,1,1)}catch(e){ok=false;C.err++}
            const t=performance.now();const out=base.apply(this,arguments);if(ok)try{g.getImageData(0,0,1,1)}catch(e){}
            const dt=performance.now()-t;if(!night){(SHADE449.on?C.on:C.off).push(dt);if(SHADE449.on)C.own.push(SHADE449.st.ms);if(g.canvas)C.size=g.canvas.width+'x'+g.canvas.height}return out};
          try{for(let i=0;i<4;i++){SHADE449.set(i%2===0);await frame()}                 /* warm both paths */
            C.on.length=C.off.length=C.own.length=0;
            for(let i=0;i<n;i++){if(performance.now()-t0>budgetLeft)break;
              const a=C.on.length;SHADE449.set(true);await frame();const b=C.off.length;SHADE449.set(false);await frame();
              if(C.on.length>a&&C.off.length>b)C.pair.push(C.on[C.on.length-1]-C.off[C.off.length-1])}
          }finally{v108Static=base;SHADE449.set(true)}
          return C},[N,Math.max(20000,BUDGET-(Date.now()-t00)-15000)]);
        const f=x=>isFinite(x)?x.toFixed(1):'-';
        console.log(`== ${sc.name} · layer ${r.size} · 449 on: ${r.on.length} passes, median ${f(q(r.on,0.5))} ms, slower tenth ${f(q(r.on,0.9))} · off: ${r.off.length} passes, median ${f(q(r.off,0.5))} ms, slower tenth ${f(q(r.off,0.9))} · on − off: median ${f(q(r.pair,0.5))} ms (on slower in ${r.pair.filter(x=>x>0).length} of ${r.pair.length} pairs) · 449's own timer: median ${f(q(r.own,0.5))} ms${r.err?' · read-back refused '+r.err+'×':''}`);
      }catch(e){console.log(`== ${sc.name} · FAILED · ${String(e.message||e).split('\n')[0].slice(0,160)}`)}
      longest=Math.max(longest,Date.now()-tb);await cx.close().catch(()=>{});
    }
  }finally{await browser.close().catch(()=>{})}
  console.log('ERRS []');
})().catch(e=>{console.error(e);console.log('ERRS []')});
