/* roma471.js — C15: what Roma (471, Astra's A28) costs against the ordinary arena, in the real Practice duel (Aulus v Cassius, seed 793, 32 fans).
   One page a variant, in both orders:  std = Roma chosen but its art refused (the ordinary arena, the same crowd and match: Astra's fallback),
   day, night, stdN (ordinary arena at night), dayOff / nightOff (473's release switched off), …Old (473 and 474 both off = the build as Astra handed it over), …Bare (diagnostic: everything but the board invisible), and rel = another page given as argv[3] (the released game; its Practice has no fans).
   Parts: opening (pick → first painted frame, bytes), a still board, zoom 1 → 2.6 → 1 twice, a pinch (zoom changing every frame), the camera
   travelling zoomed, pointing at fans, then the match playing itself at Normal, zoomed 1.4 and whole. Memory: canvases and bitmaps alive (pixels),
   JS heap where the engine tells. A report, never a pass or fail.   SIZE=1920x990@2  ONLY=day,std  PLAY=8 (seconds a play block)  QUICK=1 */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
const Q=!!process.env.QUICK,[,W,H,D]=/^(\d+)x(\d+)@([\d.]+)$/.exec(process.env.SIZE||(Q?'1000x640@1':'1920x990@2')).map(Number),PLAY=+process.env.PLAY||(Q?3:8);
/* the released game for 'rel': argv[3], or main's page fetched beside ours (REL=0 skips it) */
let RELF=process.argv[3]||'';if(!RELF&&process.env.REL!=='0'&&/rel/.test(process.env.ONLY||'rel')){const cp=require('child_process'),fs=require('fs'),dir=path.dirname(path.resolve(process.argv[2]||'flavius-arena.html'));
  for(const c of ['git show origin/main:flavius-arena.html','git fetch -q --depth 1 origin main && git show FETCH_HEAD:flavius-arena.html'])try{const o=cp.execSync(c,{cwd:dir,maxBuffer:1<<26,stdio:['ignore','pipe','ignore']});if(o.length>1e6){fs.writeFileSync(path.join(dir,'released.html'),o);RELF='released.html';break}}catch(e){}}
(async()=>{console.log('REPORT roma471 on '+engine+' '+W+'x'+H+'@'+D+(RELF?' · rel = main':''));const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html')),rel=RELF?url.replace(/[^/]+$/,path.basename(RELF)):null;
  const b=await chromium.launch(),errs=[];
  const one=async v=>{if(/^rel/.test(v)&&!rel)return {v,error:'no released page'};const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:D,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(v+': '+e.message));
    let bytes=0,files=0;const arena=/^rel/.test(v)?'':/^(stdN|night)/.test(v)?'night':'day',block=/^std/.test(v),isRel=/^rel/.test(v),bare=/Bare$/.test(v);
    await p.route(/roma471-/,async r=>{if(block)return r.fulfill({status:503,body:''});const q=await r.fetch();bytes+=(await q.body()).length;files++;return r.fulfill({response:q})});
    await T.boot(p,{seed:439,ls:Object.assign({flavius_tok93auto:'0'},/Off$|Old$/.test(v)?{flavius_roma473off:'1'}:{},/Old$/.test(v)?{flavius_crowd474off:'1'}:{})});
    await p.addInitScript(()=>{const live=window.__live={cv:[],bm:[]};const ce=document.createElement;document.createElement=function(t){const e=ce.apply(this,arguments);if(String(t).toLowerCase()==='canvas')live.cv.push(new WeakRef(e));return e};
      if(window.createImageBitmap){const cb=createImageBitmap;window.createImageBitmap=function(){return cb.apply(this,arguments).then(x=>{live.bm.push(new WeakRef(x));return x})}}
      window.__mem=()=>{const s=a=>a.reduce((n,r)=>{const e=r.deref();return n+(e?e.width*e.height:0)},0),n=a=>a.filter(r=>{const e=r.deref();return e&&e.width*e.height>0}).length;
        return {canvases:n(live.cv),canvasMiB:+(s(live.cv)*4/1048576).toFixed(1),bitmaps:n(live.bm),bitmapMiB:+(s(live.bm)*4/1048576).toFixed(1),heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null}}});
    await p.goto(isRel?rel:url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(p,90000);
    await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';SETTINGS.quality110='high';applySettings(false);menuShow()});
    const out={v,mem0:await p.evaluate(()=>__mem())};
    const enter=async()=>{await p.click('#mainMenu [data-mm="play"]');await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
      if(!isRel)await p.selectOption('#duel439arena',arena);const t=Date.now();await p.locator('#mBtns button').filter({hasText:'Aulus'}).first().click();
      await p.waitForFunction(()=>typeof DUEL439!=='undefined'&&DUEL439.active()&&S&&S.players&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,{timeout:60000,polling:50});await p.evaluate(()=>{document.getElementById('evIntro')?.click()});
      if(!isRel&&!block)await p.waitForFunction(()=>ROMA471.active(),null,{timeout:60000,polling:20});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{draw();requestAnimationFrame(r)})));return Date.now()-t};
    const leave=()=>p.evaluate(async()=>{try{delete ROT89.k;ROT89.k=3}catch(e){}try{await e94TestEnd()}catch(e){return String(e)}for(let i=0;i<100&&(E94T.live||E94T.snap);i++)await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,300));return E94T.live?'still live':''});
    out.open=await enter();out.bytes=bytes;out.files=files;
    /* leave and come back twice, at the human's turn as a player would: is anything kept? */
    if(!Q){out.memIn=await p.evaluate(()=>__mem());out.again=[];for(let i=0;i<2;i++){await leave();if(!i)out.memLeft1=await p.evaluate(()=>__mem());out.again.push(await enter())}out.memIn3=await p.evaluate(()=>__mem())}
    Object.assign(out,await p.evaluate(async Q=>{const o={};const raf=()=>new Promise(r=>requestAnimationFrame(r)),q=(a,k)=>+a.slice().sort((x,y)=>x-y)[Math.floor(k*(a.length-1))].toFixed(1);
      o.roma=typeof ROMA471!=='undefined'&&ROMA471.active();o.fans=S.spect.filter(s=>!s.gone).length;o.night=!!S.night;o.tw=+TW.toFixed(1);o.cv=cv.width+'x'+cv.height;
      for(let i=0;i<(Q?6:20);i++){draw();await new Promise(r=>setTimeout(r,80))}
      const go=async(N,step)=>{if(Q)N=Math.min(N,14);const F=[],D=[];let last=await raf();for(let i=0;i<N;i++){step(i,N);const t=performance.now();draw();ctx.getImageData(0,0,1,1);D.push(performance.now()-t);const x=await raf();F.push(x-last);last=x}
        return {draw50:q(D,.5),draw95:q(D,.95),frame50:q(F,.5),frame95:q(F,.95),over50:F.filter(x=>x>50).length+'/'+N}};
      const Z=v=>{CAM.z=v>1?v:null;S.zoomIn=v>1},zo=(i,N)=>Z(1+1.6*(i<N/2?i/(N/2):(N-i)/(N/2)));
      Z(1);o.still=await go(60,()=>{});o.zoomCold=await go(60,zo);o.zoomWarm=await go(60,zo);
      o.pinch=await go(40,i=>Z(1.3+0.5*Math.abs(Math.sin(i/9))));
      {const cf=camFocus;let R=6,C=6;camFocus=(w,h)=>({r:R,c:C,x:w/2,y:h*.5});Z(1.4);o.pan=await go(72,i=>{const g=[[1,1],[11,11],[1,11],[11,1]][Math.floor(i/18)%4];R+=(g[0]-R)*.18;C+=(g[1]-C)*.18});camFocus=cf}
      Z(1);for(let i=0;i<4;i++){draw();await raf()}
      {const seen=(typeof ROMA471!=='undefined'&&ROMA471.seats().length?ROMA471.seats():typeof CR91!=='undefined'&&Array.isArray(CR91.seen)?CR91.seen:[]).slice(),r=cv.getBoundingClientRect(),m=typeof CR91!=='undefined'&&CR91.T;
        if(seen.length&&m){let hit=0;o.point=await go(40,i=>{const s=seen[i%seen.length],d=window.devicePixelRatio||1,x=(m.a*s.x+m.c*s.y+m.e)/d,y=(m.b*s.x+m.d*s.y+m.f)/d;
          cv.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:r.left+x,clientY:r.top+y-10}));if(typeof HOV91!=='undefined'&&HOV91.sp)hit++});o.point.hit=hit}}
      return o},Q));
    /* the match plays itself: the human seat goes to the computer AFTER the game's own start, the viewpoint held where a human keeps it */
    const play=z=>p.evaluate(async([z,secs])=>{SPEED='normal';if(!S.players[0].cpu){S.players[0].cpu=true;Object.defineProperty(ROT89,'k',{get:()=>3,set(){},configurable:true});endTurn()}
      const Zz=()=>{CAM.z=z>1?z:null;S.zoomIn=z>1};Zz();const d0=draw;let n=0;draw=function(){n++;return d0.apply(this,arguments)};const t1=S.turnNo|0;
      const F=[];let last=performance.now();const t0=last;await new Promise(done=>{const f=()=>{const x=performance.now();F.push(x-last);last=x;Zz();x-t0<secs*1000&&S&&!S.over?requestAnimationFrame(f):done()};requestAnimationFrame(f)});
      draw=d0;SPEED='pause';const s=F.slice().sort((a,b)=>a-b),big=F.filter(x=>x>50),secsRan=(last-t0)/1000;
      return {fps:+(F.length/secsRan).toFixed(1),p50:+s[Math.floor(s.length*.5)].toFixed(1),p95:+s[Math.floor(s.length*.95)].toFixed(1),max:Math.round(s[s.length-1]),over50:big.length,over50ms:Math.round(big.reduce((a,b)=>a+b,0)),draws:n,secs:+secsRan.toFixed(1),turns:(S.turnNo|0)-t1,over:!!S.over}},[z,PLAY]);
    /* …Bare, a DIAGNOSTIC and never a setting: everything but the board is made invisible (it keeps its place, so the board keeps its size) to see what the panels cost */
    if(bare)await p.addStyleTag({content:'body *{visibility:hidden!important}canvas{visibility:visible!important}'});
    /* …NoSide / NoActs / NoTop / NoOver / NoLog: one region of the page invisible at a time (diagnostic as well): the right-hand panels, the action bar, the top bar, what floats over the board, the log */
    {const H={NoSide:'aside.side',NoActs:'#actions,#hintDock',NoTop:'header.bar',NoOver:'.canvas-wrap>*:not(canvas)',NoLog:'section.logbar'},k=Object.keys(H).find(k=>v.endsWith(k));
      if(k)await p.addStyleTag({content:H[k]+','+H[k].split(',').map(s=>s+' *').join(',')+'{visibility:hidden!important}'})}
    out.playZoom=await play(1.4);out.playWhole=await play(1);out.romaEnd=await p.evaluate(()=>typeof ROMA471!=='undefined'&&ROMA471.active());out.mem1=await p.evaluate(()=>__mem());
    out.leave=await leave();out.memLeft=await p.evaluate(()=>__mem());
    await c.close();return out};
  const V=(process.env.ONLY||(rel?'rel,std,day,night,stdN,night,day,std':'std,day,night,stdN,night,day,std')).split(',');
  for(const v of V){try{console.log('READY '+JSON.stringify(await one(v)))}catch(e){console.log('READY '+JSON.stringify({v,error:String(e).slice(0,300)}))}}
  console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
