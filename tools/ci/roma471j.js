/* roma471j.js — C15: where the time goes while a match PLAYS (not only its drawing). Every top-level function of the page is given a
   timer (self time = its own, without what it calls), the real Practice duel plays itself for PLAY seconds at Normal, and the heaviest
   are listed with the frames over 50 ms. The timers slow everything a little: read shares, not totals.
   Variants: rel (the released page, no fans) · std (art refused: ordinary arena, 32 fans) · day · night.   SIZE=1920x990@2  ONLY=std,day  PLAY=8  ZOOM=1.4 */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
const [,W,H,D]=/^(\d+)x(\d+)@([\d.]+)$/.exec(process.env.SIZE||'1920x990@2').map(Number),PLAY=+process.env.PLAY||8,ZOOM=+process.env.ZOOM||1;
let RELF='';if(/rel/.test(process.env.ONLY||'rel')){const cp=require('child_process'),fs=require('fs'),dir=path.dirname(path.resolve(process.argv[2]||'flavius-arena.html'));
  for(const c of ['git show origin/main:flavius-arena.html','git fetch -q --depth 1 origin main && git show FETCH_HEAD:flavius-arena.html'])try{const o=cp.execSync(c,{cwd:dir,maxBuffer:1<<26,stdio:['ignore','pipe','ignore']});if(o.length>1e6){fs.writeFileSync(path.join(dir,'released.html'),o);RELF='released.html';break}}catch(e){}}
(async()=>{console.log('REPORT roma471j on '+engine+' '+W+'x'+H+'@'+D+' zoom '+ZOOM);const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));const b=await chromium.launch(),errs=[];
  for(const v of (process.env.ONLY||'rel,std,day').split(',')){if(v==='rel'&&!RELF){console.log('READY rel no released page');continue}
    const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:D,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(v+': '+e.message));
    if(v==='std')await p.route(/roma471-/,r=>r.fulfill({status:503,body:''}));
    await T.boot(p,{seed:439,ls:{flavius_tok93auto:'0'}});await p.goto(v==='rel'?url.replace(/[^/]+$/,RELF):url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(p,90000);
    await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';SETTINGS.quality110='high';applySettings(false);menuShow()});
    await p.click('#mainMenu [data-mm="play"]');await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();if(v!=='rel')await p.selectOption('#duel439arena',v==='night'?'night':'day');await p.locator('#mBtns button').filter({hasText:'Aulus'}).first().click();
    await p.waitForFunction(()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,{timeout:60000,polling:50});await p.evaluate(()=>document.getElementById('evIntro')?.click());
    if(v==='day'||v==='night')await p.waitForFunction(()=>ROMA471.active(),null,{timeout:60000,polling:20});
    const r=await p.evaluate(async([secs,z])=>{
      /* timers on every top-level function the page declared */
      const M={},st=[];let n=0;const skip=/^(requestAnimationFrame|setTimeout|__)/;
      for(const k of Object.getOwnPropertyNames(window)){if(skip.test(k))continue;let f;try{f=window[k]}catch(e){continue}
        if(typeof f!=='function'||/\[native code\]/.test(Function.prototype.toString.call(f))||/^class\b/.test(Function.prototype.toString.call(f)))continue;
        const d=Object.getOwnPropertyDescriptor(window,k);if(!d||!d.writable)continue;const m=M[k]={self:0,tot:0,n:0};
        const w=function(){const t=performance.now();st.push(0);try{return new.target?new f(...arguments):f.apply(this,arguments)}finally{const e=performance.now()-t,kids=st.pop();m.n++;m.tot+=e;m.self+=e-kids;if(st.length)st[st.length-1]+=e}};
        try{Object.assign(w,f);window[k]=w;n++}catch(e){}}
      SPEED='normal';S.players[0].cpu=true;Object.defineProperty(ROT89,'k',{get:()=>3,set(){},configurable:true});endTurn();
      for(const k in M)M[k].self=M[k].tot=M[k].n=0;
      const F=[];let last=performance.now();const t0=last,t1=S.turnNo|0;
      await new Promise(done=>{const f=()=>{const x=performance.now();F.push(x-last);last=x;CAM.z=z>1?z:null;S.zoomIn=z>1;x-t0<secs*1000&&S&&!S.over?requestAnimationFrame(f):done()};requestAnimationFrame(f)});
      const ran=(last-t0),big=F.filter(x=>x>50),top=k=>Object.entries(M).filter(([,m])=>m.n).sort((a,b)=>b[1][k]-a[1][k]).slice(0,k==='self'?22:14).map(([n,m])=>n+' '+Math.round(m[k])+' ms ×'+m.n);
      const inFn=Object.values(M).reduce((a,m)=>a+m.self,0);
      return {wrapped:n,ms:Math.round(ran),fps:+(F.length/ran*1000).toFixed(1),over50:big.length,over50ms:Math.round(big.reduce((a,b)=>a+b,0)),turns:(S.turnNo|0)-t1,inFunctions:Math.round(inFn),self:top('self'),total:top('tot')}},[PLAY,ZOOM]);
    console.log('READY '+v+' '+JSON.stringify(r));await c.close()}
  console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
