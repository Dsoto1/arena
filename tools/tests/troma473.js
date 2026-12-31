/* 473: while Roma is on screen the ordinary arena's baked layers are released and not one pixel of Roma changes (two pages,
   switch off / on, the same still frame compared byte for byte). Afterwards the ordinary arena bakes its layers again and they
   equal a fresh bake (the ordinary arena's whole frame differs between any two page loads, so the layers are compared). */
const assert=require('node:assert/strict');
const file=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const {chromium}=require('./_browser');
const T=require('./_wait'),serve=require('../perf95/serve');
async function run(browser,url,off){
  const page=await browser.newPage({viewport:{width:1280,height:820},serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
  await T.boot(page,{seed:439,ls:off?{flavius_roma473off:'1'}:{}});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(page,90000);
  await page.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;menuShow()});
  const enter=async arena=>{
    await page.click('#mainMenu [data-mm="play"]');
    await page.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
    if(arena)await page.selectOption('#duel439arena',arena);
    await page.locator('#mBtns button').filter({hasText:'Aulus'}).first().click();
    assert(await T.until(page,'human practice turn',()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
    await page.evaluate(()=>document.getElementById('evIntro')?.click());
  };
  const held=()=>page.evaluate(()=>{let px=0;for(const k in AR91.L)px+=AR91.L[k].cv.width*AR91.L[k].cv.height;
    if(AMPH111.comp)px+=AMPH111.comp.width*AMPH111.comp.height;for(const c of [TILES96.cv,TILES96.tmp])if(c)px+=c.width*c.height;
    px+=zb101Px();for(const n in Cover448.home)px+=Cover448.home[n].cv.width*Cover448.home[n].cv.height;return px});
  /* a still frame: reduced motion stops the fans and the fires; hashed after the board has settled */
  const frame=()=>page.evaluate(async()=>{for(let i=0;i<6;i++){draw();await __W.frames(1)}
    const d=ctx.getImageData(0,0,cv.width,cv.height).data;let h=2166136261;for(let i=0;i<d.length;i+=4)h=Math.imul(h^(d[i]|d[i+1]<<8|d[i+2]<<16),16777619)>>>0;return h+':'+cv.width+'x'+cv.height});
  // Warm the caches deliberately. Roma no longer opens on a Standard frame.
  await enter('');
  await frame();assert(await held()>0,'Standard warmed its own arena');
  await page.evaluate(()=>menuAsk());
  assert(await T.until(page,'leave warmup',()=>!E94T.live&&!E94T.snap&&!$('#mainMenu').hidden));
  await enter('day');
  assert(await T.until(page,'painted Roma',()=>ROMA471.active(),null,60000));
  // A direct opening can beat the fitted sheets and the first settled
  // board frame. Compare the same settled scene on both fresh pages.
  assert(await T.until(page,'painted fighters',()=>!Fitted437.stats().pending&&S.players.every(p=>Fitted437.sample(p)?.role),null,45000));
  async function settledFrame(){
    const first=await frame();
    let still=first,same=0;
    for(let i=0;i<10&&same<2;i++){
      const next=await frame();
      same=next===still?same+1:0;still=next;
    }
    assert.equal(same,2,'Roma settled before comparison');
    return still;
  }
  const out={off,roma:await settledFrame(),held:await held(),st:await page.evaluate(()=>({...ROMA473}))};
  /* zoomed and idle for a while: 448's warm-up and 330's pre-bake get their chance */
  out.zoom=await page.evaluate(async()=>{CAM.z=1.8;S.zoomIn=true;for(let i=0;i<4;i++){draw();await __W.frames(1)}await new Promise(r=>setTimeout(r,3200));draw();const px=zb101Px()+Object.values(Cover448.home).reduce((n,h)=>n+h.cv.width*h.cv.height,0);CAM.z=null;S.zoomIn=false;return px});
  out.romaAfterZoom=await settledFrame();out.heldAfterZoom=await held();
  await page.evaluate(()=>menuAsk());
  assert(await T.until(page,'return to menu',()=>!E94T.live&&!E94T.snap&&!$('#mainMenu').hidden));
  await enter('');
  await frame();out.heldStd=await held();
  /* the layers the ordinary arena baked after the release, against a bake forced now */
  out.bake=await page.evaluate(async()=>{const hash=()=>Object.keys(AR91.L).sort().map(k=>{const c=AR91.L[k].cv;if(!c.width)return k+':0';
      const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=2166136261,ink=0;for(let i=0;i<d.length;i+=4){h=Math.imul(h^(d[i]|d[i+1]<<8|d[i+2]<<16|d[i+3]<<24),16777619)>>>0;if(d[i+3])ink++}return k+':'+h+':'+(ink>0)}).join(' ');
    const first=hash();for(const k in AR91.L)AR91.L[k].key='';for(let i=0;i<4;i++){draw();await __W.frames(1)}return {first,again:hash()}});
  assert.deepEqual(errors,[]);await page.close();return out;
}
(async()=>{const url=await serve(file),b=await chromium.launch();
  const a=await run(b,url,true),c=await run(b,url,false);await b.close();
  console.log(JSON.stringify({kept:a.held,released:c.held,st:c.st}));
  assert(a.held>0&&!a.st.on&&a.st.times===0,'switch off: the layers are kept, as before');
  assert.equal(c.held,0,'on: nothing of the ordinary arena is held under Roma');
  assert.equal(c.heldAfterZoom,0,'a zoom does not rebuild them');
  assert.equal(c.zoom,0,'idling zoomed paints no copies of them');
  assert(c.st.on&&c.st.times===1&&c.st.freedMiB>1,'released once');
  assert.equal(c.roma,a.roma,'the Roma frame is the same picture');
  assert.equal(c.romaAfterZoom,a.romaAfterZoom,'and after a zoom in and out');
  assert(c.heldStd>0,'the ordinary arena rebuilt its layers');
  assert.equal(c.bake.first,c.bake.again,'and they equal a fresh bake');
  assert(/:true/.test(c.bake.first),'with something painted on them');
  console.log('ERRS []');
})().catch(e=>{console.error(e);process.exitCode=1});
