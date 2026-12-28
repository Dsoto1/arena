// node tools/perf95/cast-game.cjs [chromium|webkit] [enhanced|standard|ultra]
// Fresh local profile. Compare the same opening turn on one board in both modes.
// Device scheduling and the software GPU affect these timings. No timing gates.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const pw=require('playwright'),T=require('../tests/_wait'),serve=require('./serve');
const root=path.resolve(__dirname,'../..'),[engine='chromium',quality='enhanced']=process.argv.slice(2);
assert(['chromium','webkit'].includes(engine)&&['enhanced','standard','ultra'].includes(quality));
const cast=['decimus','tullia','don'];

async function run(){
  const url=await serve(path.join(root,'flavius-arena.html')),origin=new URL(url).origin;
  assert(url.startsWith('http://127.0.0.1:'),'Use the local HTTP page, not FILE=1');
  const browser=await pw[engine].launch();
  try{
    const page=await browser.newPage({viewport:{width:1024,height:768},deviceScaleFactor:1,serviceWorkers:'block'});
    const files=new Set(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
      const u=new URL(route.request().url());
      if(u.origin!==origin||route.request().method()!=='GET')return route.abort();
      if(u.pathname.startsWith('/assets/fighters/'))files.add(u.pathname.slice(1));
      return route.continue();
    });
    await T.boot(page,{seed:437});
    await page.goto(url,{timeout:180000});
    await T.ready(page,90000);
    await page.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;
      SETTINGS.fighterDetail='classic';applySettings(false);menuHide();
      const seats=['soldier','amazonia','slave','hero'].map((cls,i)=>({cls,cpu:i>0}));
      startEvent({ev:'democritus',loc:6,seed:437,order:[0,1,2,3],seats,opts:{spect:0}});
    });
    await page.waitForFunction(()=>{
      if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
      return __W.isTurnReady(true);
    },null,{timeout:90000});
    assert(await T.spritesReady(page,90000));
    const state=()=>page.evaluate(()=>[S.turnNo,S.phase,...S.players.map(v=>
      [v.cls,v.r,v.c,v.ap,v.hp,v.mv,v.wR?.key,v.wL?.key])]);
    const before=await state();
    const zoom=()=>page.evaluate(async()=>{
      const frame=()=>new Promise(requestAnimationFrame);
      const summary=values=>{
        if(!values.length)throw Error('No measured camera draws');
        const a=values.slice().sort((x,y)=>x-y),q=p=>+a[Math.ceil(a.length*p)-1].toFixed(2);
        return {n:a.length,p50:q(.5),p95:q(.95),max:q(1)};
      };
      const settle=async()=>{
        if(!await __W.until(()=>__W.isIdle()&&!DUEL.raf&&!zoom444Active(),'zoom settled',30000))
          throw Error('Camera did not settle');
        await __W.frames(2);
      };
      // Warm both directions, then take the same 40 camera steps in each mode.
      for(const z of [1.1,1.5,2,1.5,1]){Zoom444.manual(z,true);await frame()}
      await settle();
      // Time the player blits inside each complete draw. These include the
      // engine's fallback pipeline, but exclude deferred rasterization/GPU.
      const original=draw,player=an100DrawP,paint=[],figures=[],intervals=[];
      let actorMs=0,calls=0,last=await frame();
      const start=Fitted437.stats();
      an100DrawP=function(){
        const t=performance.now();
        try{return player.apply(this,arguments)}finally{actorMs+=performance.now()-t;calls++}
      };
      draw=function(){
        const t=performance.now();actorMs=0;
        try{return original.apply(this,arguments)}finally{paint.push(performance.now()-t);figures.push(actorMs)}
      };
      try{
        for(let i=1;i<=40;i++){
          Zoom444.manual(2-Math.abs(20-i)/20,i===40);
          const t=await frame();intervals.push(t-last);last=t;
        }
      }finally{draw=original;an100DrawP=player}
      const end=Fitted437.stats();
      await settle();
      return {boardDrawMs:summary(paint),playerBlitsMs:summary(figures),playerCalls:calls,rafMs:summary(intervals),over50:intervals.filter(t=>t>50).length,
        fittedDraws:end.draws-start.draws,misses:end.misses-start.misses,
        pageLoads:(end.requests||0)-(start.requests||0)};
    });
    const classic=await zoom();
    assert.equal(files.size,0,'Classic requested fitted art');
    const cold=await page.evaluate(async name=>{
      const start=performance.now();
      SETTINGS.fighterDetail=name;applySettings(false);draw();
      while(Fitted437.stats().loading){
        if(performance.now()-start>60000)throw Error('Fitted load timeout');
        await __W.frames(1);
      }
      draw();
      return {switchToDrawMs:+(performance.now()-start).toFixed(2),cache:Fitted437.stats(),
        roles:S.players.map(v=>Fitted437.sample(v)?.role??null),board:[cv.width,cv.height]};
    },quality);
    assert.deepEqual(cold.roles,[...cast,'thraex'],JSON.stringify(cold));
    assert.equal(cold.cache.quality,quality);
    // The same graphics setting enables the pre-existing beast art. Let those
    // independent idle sheets settle before attributing work to a zoom.
    await page.waitForFunction(()=>!Wild438.stats().pending&&
      (Wild438.stats().failed||S.npcs.every(n=>!n.alive||!bst100Key(n)||Wild438.sample(n))),
      null,{timeout:60000});
    const fitted=await zoom();
    const [cache,wild]=await page.evaluate(()=>[Fitted437.stats(),Wild438.stats()]);
    assert(!wild.failed);
    assert(cache.peak>0&&cache.peak<=cache.limit&&cache.failures===0&&cache.errors===0);
    assert(fitted.fittedDraws>0&&fitted.misses===0&&fitted.pageLoads===0,JSON.stringify(fitted));
    const restored=await page.evaluate(()=>{
      SETTINGS.fighterDetail='classic';applySettings(false);draw();
      return !Fitted437.stats().quality&&S.players.every(p=>!an100SrcFor(p,tokenForP(p))?.role);
    });
    assert(restored);
    const restoredClassic=await zoom();
    assert.deepEqual(await state(),before);
    assert.deepEqual(errors,[]);
    const assets={};
    for(const file of files){
      const parts=file.split('/'),folder=parts[parts.length-2],row=assets[folder]??={distinctFiles:0,distinctFileBytes:0};
      row.distinctFiles++;row.distinctFileBytes+=fs.statSync(path.join(root,file)).size;
    }
    assert(assets.cast1&&!assets.grips1&&!assets.hands1&&!assets.v1,JSON.stringify(assets));
    console.log(JSON.stringify({engine,version:browser.version(),quality,classic,cold,fitted,restoredClassic,cache,wild,assets,restored}));
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
