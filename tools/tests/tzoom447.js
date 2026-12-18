/* tzoom447 — 447-wide: on the Safari path a zoom-OUT from a close-up is painted from two pictures (near + wide)
   instead of the live layers; nothing about the match changes; the pictures are freed when the camera rests;
   the kill switch and a changed scene give the live path. Timing is never asserted (tools/ci/zoomprobe447.js reports it). */
const assert=require('node:assert/strict');
const {chromium}=require('./_browser');
const T=require('./_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
(async()=>{
 const browser=await chromium.launch();
 try{
  const url=await require('../perf95/serve')(page);
  for(const off of [false,true]){
   const cx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true});
   const p=await cx.newPage();const errs=[];
   p.on('pageerror',e=>errs.push(e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.addInitScript(o=>{localStorage.setItem('flavius_v107safariforce','1');if(o)localStorage.setItem('flavius_wide447off','1')},off);
   await T.boot(p,{seed:444});
   await p.goto(url,{timeout:120000});
   await T.ready(p);
   await p.evaluate(async()=>{
     while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
     SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='enhanced';applySettings(false);
     menuShow();playNowMenu();
   });
   await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
   await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
   assert(await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
   const r=await p.evaluate(async()=>{
     SPEED='pause';
     const frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now();
     const quiet=async()=>{const t=time();do{await frame()}while(time()-t<8000&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active()||time()-t<500))};
     const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
     const sig=()=>JSON.stringify([S.phase,S.turnNo,S.cur,S.mode,S.zoomIn,S.players.map(q=>[q.r,q.c,q.hp,q.ap,q.mv,q.wR?.key,q.wL?.key]),RNG?.s]);
     const px=()=>{const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});g.canvas.width=24;g.canvas.height=16;g.drawImage(cv,0,0,24,16);
       const a=g.getImageData(0,0,24,16).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i]===255)n++;return n/(24*16)};
     const st=()=>({...Wide447.stats});
     CAM.z=null;S.zoomIn=false;DUEL.on=false;DUEL.t0=-2000;DUEL.from=DUEL.z=1;draw();await quiet();
     const home=[TW,OX,OY];
     for(let i=0;i<10;i++){wheel(-100);await frame()}await quiet();
     const top=CAM.z,before=sig(),s0=st(),f0=LAYERS93.frames;
     const cover=[];
     for(let i=0;i<8;i++){wheel(100);await frame();cover.push(px())}
     const s1=st(),live=LAYERS93.frames-f0,mid=sig();
     /* a changed scene mid-gesture: the pictures must go, the next frame is live */
     const hero=cur(),mv=hero.mv;hero.mv=mv+1;wheel(100);await frame();const s2=st(),f2=LAYERS93.frames;hero.mv=mv;
     wheel(100);await frame();
     await quiet();
     const zEnd=CAM.z;
     for(let i=0;i<12;i++){wheel(100);await frame()}await quiet();
     return {on:Wide447.on,top,d:{near:s1.near-s0.near,made:s1.made-s0.made,blits:s1.blits-s0.blits,failed:s1.failed-s0.failed},live,
       cover:Math.min(...cover),before,mid,afterChange:s2.blits-s1.blits,
       back:CAM.z==null&&Math.abs(TW-home[0])<.01&&Math.abs(OX-home[1])<.01&&Math.abs(OY-home[2])<.01,zEnd,errors:LAYERS93.orderErr};
   });
   console.log(off?'Off':'On ',JSON.stringify({on:r.on,top:r.top,d:r.d,live:r.live,cover:r.cover,afterChange:r.afterChange,back:r.back,errors:r.errors}));
   assert.equal(r.before,r.mid,'the match state is untouched by the gesture');
   assert(r.top>2&&r.cover===1&&r.back&&!r.errors,'opaque frames, home again');
   if(off){assert(!r.on&&r.d.near===0&&r.d.made===0&&r.d.blits===0,'kill switch: nothing installed');assert(r.live>=8)}
   else{
     /* a loaded machine can let the camera rest between two steps: each such step is a new gesture with its own pictures */
     assert(r.on&&r.d.near>=1&&r.d.made>=1&&r.d.failed===0,'near and wide made for the gesture');
     assert(r.d.blits>=5,'most zoom-out steps come from the two pictures');
     assert(r.live<=r.d.made+3,'the live layers ran for the home picture(s) and uncovered steps only: '+r.live);
     assert.equal(r.afterChange,0,'a changed scene is never painted from an old picture');
   }
   assert.deepEqual(errs,[]);
   await cx.close();
  }
  console.log('PASS zoom-out from two pictures on the Safari path, state untouched, changed scene live, kill switch');
  console.log('ERRS []');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
