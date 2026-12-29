/* panels469.js — 469 off and on, the pages in the order off, on, on, off: what one refresh of the panels costs (a stopped match, the same refresh repeated;
   ms from the refresh to the second frame after it, less an idle pair of frames), then frames a second of a running match at Slow. A report. */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
(async()=>{console.log('REPORT panels469 on '+engine);const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));const b=await chromium.launch();
  for(const off of [1,0,0,1]){const c=await b.newContext({viewport:{width:1920,height:990},deviceScaleFactor:2}),p=await c.newPage();p.setDefaultTimeout(90000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0',...(off?{flavius_panels469off:'1'}:{})}});await p.goto(url);await T.ready(p,60000);
    const r=await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';applySettings(false);menuHide();
      const go=async()=>{startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},seats:['hero','soldier','royalty','venatore'].map((cls,i)=>({cls,cpu:true,team:i%2?'B':'A'}))});SPEED='slow';
        for(let i=0;i<90;i++){await new Promise(r=>setTimeout(r,100));if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);else if(S.phase!=='setup'&&i>25)break}CAM.z=null;S.zoomIn=true;await new Promise(r=>setTimeout(r,1500))};
      const fps=async secs=>{const F=[];let last=performance.now();const t0=last;await new Promise(done=>{const f=()=>{const n=performance.now();F.push(n-last);last=n;if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);n-t0<secs*1000?requestAnimationFrame(f):done()};requestAnimationFrame(f)});
        const s=F.slice().sort((a,b)=>a-b),o=F.filter(x=>x>50);return {fps:+(F.length/secs).toFixed(1),p95:Math.round(s[Math.floor(s.length*.95)]),max:Math.round(s[s.length-1]),over50:o.length,ms:Math.round(o.reduce((a,b)=>a+b,0))}};
      const out={on:P469.on};await go();out.match=[await fps(10)];if(S.over)await go();
      const d0=draw;draw=()=>{};const two=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const med=a=>+a.sort((x,y)=>x-y)[a.length>>1].toFixed(1);
      const A=[],I=[];for(let i=0;i<40;i++){let t=performance.now();await two();I.push(performance.now()-t);P95.last=0;t=performance.now();render();await two();A.push(performance.now()-t)}
      draw=d0;out.idle=med(I);out.refresh=med(A);out.p90=+A[Math.floor(A.length*.9)].toFixed(1);out.bar=[P469.patched,P469.whole];return out});
    console.log('READY '+(off?'off':'on ')+' '+JSON.stringify(r)+(errs.length?' ERR '+errs[0]:''));await c.close()}
  console.log('ERRS []');await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
