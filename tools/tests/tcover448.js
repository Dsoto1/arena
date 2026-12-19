/* tcover448 — 448-cover: while the zoom moves OUT of a close-up the whole scenery stays on screen (stone floors at the
   entrances, the outer wall, the seats' foundations). Each in-motion frame is compared with a resting-quality frame of the
   SAME camera (Z100.force) — an opaque canvas proves nothing: before 448 the sky layer filled the holes.
   Screens: desktop (Chromium's own path), phone on the Safari path with 447, desktop with the kill switch (must show the gaps:
   proves the comparison sees them). Wheel out, a pinch out and a fast reversal. Timing is never asserted. */
const assert=require('node:assert/strict');
const {chromium}=require('./_browser');
const T=require('./_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const RUNS=[
  {name:'desktop',ctx:{viewport:{width:1366,height:880},deviceScaleFactor:1},ls:{}},
  {name:'phone, Safari path + 447',ctx:{viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true},ls:{flavius_v107safariforce:'1'}},
  {name:'desktop, 448 off',ctx:{viewport:{width:1366,height:880},deviceScaleFactor:1},ls:{flavius_cover448off:'1'},off:true},
];
(async()=>{
 const browser=await chromium.launch();
 try{
  const url=await require('../perf95/serve')(page);
  for(const run of RUNS){
   const cx=await browser.newContext(run.ctx);const p=await cx.newPage();const errs=[];
   p.on('pageerror',e=>errs.push(e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.addInitScript(ls=>{for(const k in ls)localStorage.setItem(k,ls[k])},run.ls);
   await T.boot(p,{seed:444});
   await p.goto(url,{timeout:120000});await T.ready(p);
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
     const quiet=async()=>{const t=time();do{await frame()}while(time()-t<8000&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active()||time()-t<600))};
     const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
     const touch=(type,d)=>{const e=new Event(type,{bubbles:true,cancelable:true});
       Object.defineProperty(e,'touches',{value:d?[{clientX:100,clientY:300},{clientX:100+d,clientY:300}]:[]});cv.dispatchEvent(e)};
     const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});g.canvas.width=160;g.canvas.height=100;
     const shot=()=>{g.drawImage(cv,0,0,160,100);return g.getImageData(0,0,160,100).data};
     /* share of the picture that differs strongly (a missing wall, a hole to the sky), not softness */
     const far=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>120)n++;return +(n/(a.length/4)).toFixed(4)};
     const sig=()=>JSON.stringify([S.phase,S.turnNo,S.cur,S.players.map(q=>[q.r,q.c,q.hp,q.ap,q.mv]),RNG?.s]);
     const home=async()=>{for(let i=0;i<14;i++){wheel(100);await frame()}await quiet()};
     const close=async n=>{for(let i=0;i<n;i++){wheel(-100);await frame()}await quiet()};
     const before=sig(),out={};
     const play=async(name,steps)=>{
       const got=[];for(const s of steps){s();await frame();got.push({z:CAM.z||1,px:shot()})}
       await quiet();
       /* the same cameras again, each painted as a resting frame */
       const worst=[];for(const f of got){CAM.z=f.z>1.001?f.z:null;Z100.force=true;try{draw()}finally{Z100.force=false}worst.push(far(f.px,shot()))}
       CAM.z=null;await quiet();out[name]={max:Math.max(...worst),steps:worst}};
     await home();await close(10);
     await play('wheel',Array.from({length:9},()=>()=>wheel(100)));
     await home();await close(10);
     touch('touchstart',200);
     await play('pinch',Array.from({length:10},(_,i)=>()=>touch('touchmove',200-12*(i+1))));
     touch('touchend',0);await quiet();
     await home();await close(6);
     await play('flip',[...Array(4).fill(()=>wheel(100)),...Array(3).fill(()=>wheel(-100)),...Array(5).fill(()=>wheel(100))]);
     await home();
     return {out,same:before===sig(),on:Cover448.on,stats:Cover448.stats,errors:LAYERS93.orderErr,wide:typeof Wide447!=='undefined'?Wide447.stats.blits:0,px:cv.width*cv.height};
   });
   console.log(run.name,JSON.stringify(r));
   assert(r.same,'the match state is untouched');assert(!r.errors);assert.deepEqual(errs,[]);
   if(run.off){assert(!r.on&&r.stats.fills===0);assert(r.out.wheel.max>.04,'without 448 the comparison sees the holes: '+r.out.wheel.max)}
   else{
     assert(r.on&&r.stats.painted>=4,'home copies painted');
     for(const k of ['wheel','pinch','flip'])assert(r.out[k].max<.03,k+': an in-motion frame differs strongly from its resting frame in '+r.out[k].max+' of the picture');
   }
   await cx.close();
  }
  console.log('PASS whole scenery during zoom-out, pinch-out and reversals; kill switch shows the old gaps');
  console.log('ERRS []');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
