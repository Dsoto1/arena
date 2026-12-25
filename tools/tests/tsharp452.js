/* tsharp452 — 452-sharp: in Classic a zoom that moves is painted when something changed, not in every frame. Counted, never timed: after each paint
   the test looks whether 346 has asked for another one (V103C.frame.raf), which is what kept the board painting.
   A PC screen, Chromium's own path (the figures are drawn larger than their sheet from 1.4x on, so they need sharpening), Classic, two gladiators and two bears.
   1 eight wheel notches with frames between them: no paint asks for the next one; with the kill switch paints do (proves that the test sees it)
   2 the first resting frame leaves no figure waiting (it is sharp, or in 423's worker on Safari's path). Once the zoom rests every one is sharp, and the picture is the one of the kill switch, pixel by pixel. WebKit has a rounding
     noise of its own: on a Mac the page without 452 shows one pixel by 1 of 255 against itself (run 51801523143), so there 20 such pixels pass
   3 a figure left soft when nothing else follows gets its one paint. */
const assert=require('node:assert/strict');
const {chromium}=require('./_browser');
const T=require('./_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html'),NOISE=process.env.PW_BROWSER==='webkit'?{n:20,by:1}:{n:0,by:0};
/* on WebKit 445 and 447 lay most steps of the own turn from a stored picture: off here, so that every step is painted, as in the others' turns */
const LIVE={flavius_webkit445off:'1',flavius_wide447off:'1'};
const RUNS=[{name:'on',ls:LIVE},{name:'kill switch',ls:{...LIVE,flavius_sharp452off:'1'},off:true}];
(async()=>{
 const browser=await chromium.launch(),errs=[];
 try{
  const url=await require('../perf95/serve')(page);
  const one=async run=>{
   const cx=await browser.newContext({viewport:{width:1366,height:880},deviceScaleFactor:1});const p=await cx.newPage();
   p.on('pageerror',e=>errs.push(e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},run.ls);
   await T.boot(p,{seed:444});
   await p.goto(url,{timeout:120000});await T.ready(p);
   await p.evaluate(async()=>{
     while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
     SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='classic';applySettings(false);
     menuShow();playNowMenu();
   });
   await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
   await p.check('#duel439beasts');
   await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
   assert(await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
   /* the curtain over the stands paints in every frame while it opens */
   assert(await T.until(p,'curtain open',()=>performance.now()-CURTAIN.t0>CURTAIN.dur+200));await T.spritesReady(p);
   const r=await p.evaluate(async()=>{
     SPEED='pause';
     const frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now();
     const moving=()=>!!(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active()||V103C.frame.raf||V111C.st.sh.pend);
     const quiet=async()=>{const t=time();let still=0;while(time()-t<9000&&still<14){await frame();still=moving()?0:still+1}};
     const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
     const sig=()=>JSON.stringify([S.phase,S.turnNo,S.cur,S.players.map(q=>[q.r,q.c,q.hp,q.ap,q.mv]),S.npcs.map(n=>[n.r,n.c,n.hp]),RNG?.s]);
     const clean=()=>{AN100CC.clear();BST100.cc.clear()},F=V103C.frame,before=sig(),o={on:Sharp452.on};
     let rec=null,now=null;const drawn=new Set(),up=sh103Maybe;sh103Maybe=function(c,k){if(c&&k>V103C.sharpMin){drawn.add(c);now?.add(c)}return up.apply(this,arguments)};
     const base=draw;draw=function(){const mine=!now;if(mine)now=new Set();const v=base.apply(this,arguments);
       if(mine){if(rec)rec.push({again:!!F.raf,moving:zoom103Moving(),rest:Z100.force,n:now.size,wait:[...now].filter(c=>!c._sh103).length});now=null}return v};
     const home=async()=>{for(let i=0;i<14;i++){wheel(100);await frame()}await quiet()};
     const soft=()=>{drawn.clear();draw();return {drawn:drawn.size,soft:[...drawn].filter(c=>c._sh103!==1).length}};
     await home();clean();
     /* 1: a notch, then frames in which nothing changes */
     let last=0;rec=[];for(let i=0;i<8;i++){last=rec.length;wheel(-100);for(let k=0;k<4;k++)await frame()}
     const moved=rec.filter(d=>d.moving);o.paints=rec.length;o.moving=moved.length;o.again=moved.filter(d=>d.again).length;
     /* 2 */
     await quiet();o.first=rec.slice(last).find(d=>d.rest);rec=null;o.z=+(CAM.z||1).toFixed(2);o.rest=soft();await quiet();
     /* stone and sand keep the last sharp picture that still fits, so they depend on the way here (up to 9 of 255, without 452 as well): new ones for both */
     AR91.ver++;Z99.key='';Z99.cache=null;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}await quiet();
     const d=ctx.getImageData(0,0,cv.width,cv.height).data;o.picture='';for(let i=0;i<d.length;i+=32768)o.picture+=String.fromCharCode.apply(null,d.subarray(i,i+32768));o.picture=btoa(o.picture);
     /* 3: soft figures after a change of size that no zoom made */
     clean();F.tw=0;const n=Sharp452.stats.paints;draw();o.left=[...AN100CC.values()].filter(e=>!(e.c||e)._sh103).length;
     await new Promise(r=>setTimeout(r,400));await quiet();o.last=Sharp452.stats.paints-n;o.end=soft();
     await home();sh103Maybe=up;draw=base;
     o.asks=Sharp452.stats.asks;o.same=before===sig();o.errors=LAYERS93.orderErr;return o;
   });
   await cx.close();console.log(run.name,JSON.stringify({...r,picture:r.picture.length}));return r;
  };
  const [on,off]=await Promise.all(RUNS.map(one));
  for(const r of [on,off]){assert(r.same,'the match state is untouched');assert(!r.errors);assert(r.z>1.8&&r.moving>=6,'the zoom moved');
    assert(r.rest.drawn>=2&&!r.rest.soft,'every enlarged figure is sharp at rest');assert(!r.end.soft,'and after the change of size')}
  assert(on.first?.n>=2&&!on.first.wait,'the first resting frame leaves no figure waiting');
  assert(on.on&&on.asks>0);assert.equal(on.again,0,'no paint of a moving zoom asks for the next one');
  assert(!off.on&&off.again>0&&off.asks===0,'without 452 the test sees the asked-for paints: '+off.again);
  const A=Buffer.from(on.picture,'base64'),B=Buffer.from(off.picture,'base64');let differ=0,by=0;assert.equal(A.length,B.length);
  for(let i=0;i<A.length;i+=4){const d=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]));if(d){differ++;by=Math.max(by,d)}}
  console.log('pixels that differ at rest:',differ,'of',A.length/4,'by at most',by);assert(differ<=NOISE.n&&by<=NOISE.by,`the picture at rest is the same: ${differ} pixels by ${by}`);
  assert.equal(on.last,1,'one paint for the figures left soft');
  assert.deepEqual(errs,[]);
  console.log('PASS a moving zoom is painted when something changed; figures are sharp at rest; the kill switch shows the old loop');
  console.log('ERRS []');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
