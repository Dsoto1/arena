/* Native Aulus practice, layer transitions and real camera inputs. With
   ZOOM_REPORT=1, compare the old and new paths in the same browser tab.
   Timing is reported, never used as an assertion on shared CI machines. */
const assert=require('node:assert/strict');
const {chromium}=require('./_browser');
const T=require('./_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  const errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  if(process.env.WEBKIT_REPORT)await p.addInitScript(()=>localStorage.setItem('flavius_v107safariforce','1'));
  await T.boot(p,{seed:444});
  /* Enhanced fighters need HTTP, and pixel readback needs same-origin art. */
  await p.goto(await require('../perf95/serve')(page),{timeout:120000});
  await T.ready(p);
  await p.evaluate(async()=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=false;
    SETTINGS.quality110='high';SETTINGS.fighterDetail='enhanced';applySettings(false);
    menuShow();playNowMenu();
  });
  await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
  await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
  assert(await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&
    !CUR_MODAL&&['choice','action'].includes(S.phase)&&Fitted437.stats().quality==='enhanced',null,60000));
  const panel=await p.evaluate(async()=>{
    const root=$('#board'),hero=cur(),seq=[],anim=Element.prototype.animate;
    const frame=()=>new Promise(requestAnimationFrame);
    await frame();
    const row=root.querySelectorAll('.loc')[1];row.focus({preventScroll:true});
    const paired=!!root.querySelector('[data-avloc=chest].linked440');row.blur();
    Element.prototype.animate=function(f,opt){
      if(this.closest('#board')||this.parentNode===document.body)seq.push(opt.duration);
      return anim.apply(this,arguments)
    };
    const equip=async()=>{
      equipPiece(hero,'galea','head');render();await frame();render();await frame();
      unequipPiece(hero,'head',hero.pieces.head[0]);render();await frame();
    };
    try{
      await equip();const first=seq.splice(0);
      SETTINGS.fx=false;render();await frame();await equip();
      SETTINGS.fx=true;render();await frame();
      return {first,still:seq,paired,dock:Math.round($('#actions').getBoundingClientRect().bottom-innerHeight),art:root.querySelector('.avatar image').getAttribute('href'),
        locs:root.querySelectorAll('.loc[data-tab440]').length,bar:!!$('#actions.bar98'),
        apple:CSS.supports('-webkit-hyphens','none'),frame:getComputedStyle($('#actions')).boxShadow};
    }finally{Element.prototype.animate=anim}
  });
  console.log('Equipment',JSON.stringify(panel));
  assert(panel.paired&&panel.locs===6&&panel.bar&&panel.art==='assets/avatar.png');
  assert(panel.dock<=2,'commands and hint fit on desktop');
  if(panel.apple)assert(panel.frame.includes('4px 15px'),'Apple: the command bar keeps its clear outer shadow (454), else each log line is slow '+panel.frame);
  assert.equal(panel.first.filter(n=>n===230).length,1);
  assert.equal(panel.first.filter(n=>n===205).length,1);
  assert(!panel.still.includes(230)&&!panel.still.includes(205));
  await p.evaluate(()=>{
    SPEED='pause';
    window.probe444=async ({on,webkit})=>{
      const frame=()=>new Promise(requestAnimationFrame);
      const time=()=>performance.now();
      const quiet=async()=>{
        const t=time();do{await frame()}while(time()-t<2600&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||time()-t<250));
      };
      const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
      const touch=(type,d)=>{
        const e=new Event(type,{bubbles:true,cancelable:true});
        Object.defineProperty(e,'touches',{value:d?[{clientX:0,clientY:0},{clientX:d,clientY:0}]:[]});
        cv.dispatchEvent(e);
      };
      const sig=()=>JSON.stringify([S.phase,S.turnNo,S.players.map(q=>[q.r,q.c,q.hp,q.ap,q.mv]),RNG?.s]);
      const count=()=>[LAYERS93.frames,TILES96.builds,Z99.stats.builds,L106.st.builds,Zoom444.stats.flat];
      const summary=items=>{
        const a=[...items].sort((a,b)=>a-b);
        return [a[Math.floor(a.length/2)],a[Math.floor(.95*a.length)],a[a.length-1]].map(n=>+n.toFixed(2));
      };
      Zoom444.on=on;
      WK445.on=webkit;
      const counts=()=>[V111C.st.zDraws,WK445.stats.cuts,WK445.stats.shadows,WK445.stats.blits];
      CAM.z=null;S.zoomIn=false;DUEL.on=false;DUEL.t0=-2000;DUEL.from=DUEL.z=1;
      draw();await quiet();const before=sig();
      const ordinary=[];
      for(let i=0;i<16;i++){await frame();const t=time();draw();ordinary.push(time()-t)}
      /* Cold manual zoom, before the optional second-slot bake is ready. */
      Z99.key=null;Z100.tw99=0;
      const initial=counts(),old=count(),calls=[],cadence=[],long=[];
      let t0=time(),orig=draw;
      draw=function(){const t=time();try{return orig.apply(this,arguments)}finally{const ms=time()-t;calls.push(ms);if(ms>80)long.push([+AR91.z.toFixed(2),Math.round(ms),Z100.force])}};
      try{
        for(const dy of [-100,100,-100,100])for(let i=0;i<10;i++){
          wheel(dy);await frame();const t=time();cadence.push(t-t0);t0=t;
        }
      }finally{draw=orig}
      const wk=counts().map((n,i)=>n-initial[i]);
      const delta=count().map((n,i)=>n-old[i]);
      await quiet();
      const back=CAM.z==null&&!S.zoomIn&&Math.abs(TW-Z100.u.tw)<.01;
      const draws=LAYERS93.frames;
      touch('touchstart',100);
      for(let i=1;i<=8;i++)touch('touchmove',100+5*i);
      touch('touchend',0);
      const sync=LAYERS93.frames-draws;
      await frame();
      const pinch=CAM.z;
      document.querySelector('#btnZoom').click();
      await quiet();
      const button=CAM.z==null&&!S.zoomIn;
      const colors=ctx.getImageData(Math.floor(cv.width/2),Math.floor(cv.height/2),1,1).data;
      return {on,webkit,wk,ordinary:summary(ordinary),draw:summary(calls),frame:summary(cadence),delta,long,back,sync,pinch,button,
        stable:before===sig(),opaque:colors[3]===255,errors:LAYERS93.orderErr,stats:Zoom444.stats};
    };
  });
  const safari=!!process.env.WEBKIT_REPORT,report=safari||!!process.env.ZOOM_REPORT;
  for(const enabled of (report?[false,true,true,false]:[true])){
    const on=safari||enabled;
    const r=await p.evaluate(options=>probe444(options),{on,webkit:!safari||enabled});
    console.log('Zoom',JSON.stringify(r));
    if(safari&&enabled){
      assert(r.wk[0]===0,'no WebKit pan recordings while changing scale');
      assert(r.wk[1]>0,'uses cropped blits');
    }
    if(on){
      assert(r.back&&r.button&&r.stable&&r.opaque&&!r.errors);
      assert.equal(r.sync,0);
      assert(Math.abs(r.pinch-1.4)<1e-6);
      assert(r.stats.merged>=7&&r.stats.resets>0);
    }
  }
  /* Untimed pixel checks. Readback can change the browser's canvas backend,
     so sample only after all timing passes, including the legacy path. */
  const motion=await p.evaluate(async()=>{
    Zoom444.on=WK445.on=true;
    const frame=()=>new Promise(requestAnimationFrame);
    const settle=async()=>{
      const t=performance.now();
      do{await frame()}while((Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active())&&performance.now()-t<12000);
      return !(Z100.st||Z101.raf||DUEL.raf||zoom444Active());
    };
    Zoom444.manual(1,true);await settle();
    /* Model a paint taking longer than the camera hold without a busy wait.
       Even with zero time left, the in-flight projection must stay coherent. */
    const hold=Z100.hold,surface=Zoom444.surface;
    let held;
    try{
      Z100.hold=0;
      Zoom444.surface=function(){
        if(held==null)held=zoom444Active();
        return surface.apply(this,arguments);
      };
      Zoom444.manual(1.2);await frame();
    }finally{Z100.hold=hold;Zoom444.surface=surface}
    Zoom444.manual(1,true);await settle();
    const src=document.createElement('canvas');src.width=24;src.height=16;
    const g=src.getContext('2d',{willReadFrequently:true});
    const ox=OX,oy=OY,tw=TW;
    let step,missing=0;
    for(const z of [1.006,1.08,1.4,1.9,2.13,CAM_MAX,2.05,1.5,1.01,1]){
      Zoom444.manual(z);await frame();
      if(step==null)step=Math.hypot(OX-ox,OY-oy);
      g.clearRect(0,0,24,16);g.drawImage(cv,0,0,24,16);
      const a=g.getImageData(8,6,8,4).data;
      if(!a.some((v,i)=>i%4===3&&v===255))missing++;
    }
    const settled=await settle();
    return {held,step,missing,settled,home:TW===tw&&OX===ox&&OY===oy};
  });
  console.log('Motion',JSON.stringify(motion));
  assert(motion.held&&motion.step<20&&!motion.missing&&motion.settled&&motion.home);
  assert.deepEqual(errs,[]);
  console.log('PASS real equipment, redraws, animation controls, wheel, pinch, native zoom button and unchanged combat state');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
