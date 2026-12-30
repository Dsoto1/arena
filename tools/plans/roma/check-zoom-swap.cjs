'use strict';
// node check-zoom-swap.cjs http://127.0.0.1:3000/roma-motion/
// Block a sheet, corrupt the second decode, then interrupt a swap with a real
// WebGL context loss. The old bout must still be usable after each failure.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const {observe}=require('./check-memory.cjs');
const url=new URL(process.argv[2]||'http://127.0.0.1:3000/roma-motion/');
url.searchParams.set('cast','4');url.searchParams.set('renderer','gpu');
function report(){
  if(lost||show.busy||$('bouts').disabled||$('bouts').value!==String(show.pair))throw Error('Stale match picker');
  pause(true);render();
  if(view.getContext('webgl').getError())throw Error('Rendering failed');
  const {live,liveBytes}=audit23.snap();
  return {pair:show.pair,hash:show.record.hash,live,liveBytes,pages:sprites.stats().pages};
}
(async()=>{
  const browser=await webkit.launch(),errors=[];
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(90000);
    await p.addInitScript(observe);
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>loaded);
    const original=await p.evaluate(report);
    assert.equal(original.pair,4);
    const ext=await p.evaluate(()=>{
      const decode=HTMLImageElement.prototype.decode;
      window.probe={peak:0,active:0,calls:0};
      HTMLImageElement.prototype.decode=async function(){
        probe.calls++;probe.peak=Math.max(probe.peak,++probe.active);
        try{return await decode.call(this)}finally{probe.active--}
      };
      window.loss=view.getContext('webgl').getExtension('WEBGL_lose_context');
      return !!window.loss;
    });
    const target='**/cast/tullia-4.webp';
    await p.route(target,async route=>{
      const other=await route.fetch({url:new URL('cast/decimus-13.webp',url).href});
      await route.fulfill({response:other});
    },{times:1});
    await p.evaluate(()=>show.choose(0));
    assert.deepEqual(await p.evaluate(report),original);
    const decode=await p.evaluate(()=>probe);
    assert.equal(decode.peak,1);assert.equal(decode.active,0);assert.equal(decode.calls,2);
    // Hold the first sheet until at least the second has actually been
    // requested. A serial loader would deadlock at this barrier.
    let proceed;
    const barrier=new Promise(r=>{proceed=r}),seen=new Set();
    const handler=async route=>{
      seen.add(route.request().url());
      await barrier;await route.continue();
    };
    await p.route('**/cast/*.webp',handler);
    try{
      const requested=p.waitForRequest(target,{timeout:15000});
      await p.evaluate(()=>{window.pendingSwap=show.choose(0)});
      await requested;
      await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('tullia-4.json')));
      if(ext){
        await p.evaluate(()=>loss.loseContext());
        await p.waitForFunction(()=>lost);
        await p.evaluate(()=>{
          $('bouts').value='1';$('bouts').dispatchEvent(new Event('change'));
          if($('bouts').value!=='4')throw Error('Selection during context loss');
        });
        await p.waitForTimeout(150);
        await p.evaluate(()=>loss.restoreContext());
        await p.waitForFunction(()=>!lost&&$('loader').hidden);
      }
      assert(seen.size>=2,'Expected parallel downloads');
    }finally{proceed()}
    await p.evaluate(()=>pendingSwap);
    await p.unroute('**/cast/*.webp',handler);
    if(ext)assert.deepEqual(await p.evaluate(report),original);
    await p.evaluate(()=>show.choose(0));
    assert.equal((await p.evaluate(report)).pair,0);
    await p.evaluate(()=>{
      // Advance to one tick before the automatic replay with a fixed camera.
      ringside(false);show.reset();
      for(let k=0;k<show.record.events.length&&show.job.type!=='end';k++)
        show.advance(show.job.total-show.elapsed);
      if(show.job.type!=='end')throw Error('Missing winner');
      show.advance(show.job.total-show.elapsed-1);
      pause(false);render();lastTime=null;
    });
    await p.waitForFunction(()=>show.index===1&&rendered<800&&rendered>0,{timeout:5000});
    await p.evaluate(()=>{
      pause(true);$('speed').click();$('meter').click();
    });
    await p.waitForFunction(()=>!$('timing').hidden);
    const meter=await p.evaluate(()=>{
      const b=$('timing').getBoundingClientRect();
      if(!settings.paused||settings.speed!==.5||b.x<0||b.right>innerWidth)
        throw Error('Timing controls or layout');
      return $('timing').innerText;
    });
    assert.match(meter,/draws\/s.+WebGL/);
    assert.match(meter,/ms p95/);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine:'webkit',version:browser.version(),parallelSheets:seen.size,
      decodePeak:decode.peak,failedDecodeRolledBack:true,contextLossAndRetry:ext,automaticReplay:true,meter}));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
