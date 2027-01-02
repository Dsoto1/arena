/* Match Week. A live bout must keep its own roster, crowd and time of day.
   The undercard runs offscreen and must never warm the artwork. */
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
(async()=>{
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage({viewport:{width:1440,height:960},serviceWorkers:'block'});
    const requests=[],errors=[];
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',r=>{
      const u=new URL(r.request().url());
      if(u.origin!==new URL(url).origin||r.request().method()!=='GET')return r.abort();
      if(u.pathname.includes('/roma471-'))requests.push(u.pathname.split('/').pop());
      return r.continue();
    });
    await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0'}});
    await p.goto(url,{timeout:150000,waitUntil:'domcontentloaded'});await T.ready(p,120000);
    await p.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;menuHide();openManager();
    });
    assert(await T.mgrDrawn(p,'#mgrBody [data-mg=create]',90000));
    const booked=await p.evaluate(async()=>{
      newWorld({type:'pre',key:'crispus'});
      const w=W_(),n=w.night;w.welc99=1;
      // Host the existing card in Roma after travel. Keep the game-generated
      // gladiators and normal crowd settings, including off-duty regulars.
      n.loc=6;Object.assign(travelState(w),{paid:true,gone:true});
      const b=n.bouts[1],g=rosterOf(me()).find(x=>!x.inj);
      b.ents[0]=g.id;
      for(const prev of any100Before(n,1))await runBoutSim(n.bouts.indexOf(prev));
      MGR.view=null;MGR.tab='night';MW105.open=new Set([1]);MGR_REDRAW();
      return {cid:w.id,gid:g.id,ids:b.ents.slice(),ev:b.ev,city:LOCATIONS[n.loc].n,
        under:!!n.bouts[0].done,night:!!boutCfg(b,true,g.id).night};
    });
    assert(booked.under&&booked.night&&booked.city==='Roma');
    assert.deepEqual(requests,[],'no scene downloads for Manager menus or offscreen simulation');
    await p.locator('.bill472 [data-mg="fight"][data-id="1"]').first().click();
    assert(await T.until(p,'playing the Manager feature',()=>{
      document.getElementById('evIntro')?.click();
      if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
      return !!S?.mgrCtx&&__W.isTurnReady(true);
    },null,90000));
    assert(await T.until(p,'Roma in the current bout',()=>ROMA471.active(),null,30000));
    assert(await T.until(p,'settled arena',()=>{
      draw();const f=Fitted437.stats();
      return !f.loading&&!f.pending&&!Wild438.stats().pending;
    },null,60000));
    const live=await p.evaluate(()=>{
      draw();
      const [r,c]=cur().start;
      const depth=[0,1,2,3].map(k=>rot89(r,c,k).reduce((a,b)=>a+b));
      const actual=S.spect.filter(s=>!s.gone).map(s=>[s.id,s.sec]).sort((a,b)=>a[0]-b[0]);
      const seats=ROMA471.seats().map(s=>[s.id,s.sec]).sort((a,b)=>a[0]-b[0]);
      const rect=cv.getBoundingClientRect();
      const hits=ROMA471.seats().filter(s=>spectAt91({clientX:rect.left+s.x,clientY:rect.top+s.y-TW*.225})?.id===s.id).length;
      return {actual,seats,hits,corner:depth[ROT89.k]===Math.max(...depth),active:ROMA471.active(),ctx:S.mgrCtx,light:night91On(),host:S.locIdx,ev:S.evKey,
        ids:S.players.map(q=>q.mgrGid),humans:S.players.filter(q=>!q.cpu).map(q=>q.mgrGid)};
    });
    if(process.env.ROMA_MANAGER_SHOT)await p.screenshot({path:process.env.ROMA_MANAGER_SHOT,quality:93});
    assert.equal(live.hits,live.actual.length,'each regular can be selected');
    assert.equal(live.ctx.cid,booked.cid);assert.equal(live.ctx.bout,1);
    assert.equal(live.host,6);assert.equal(live.ev,booked.ev);
    assert.deepEqual(live.ids.sort(),booked.ids.sort());assert.deepEqual(live.humans,[booked.gid]);
    assert(live.light&&live.active&&live.actual.length>0);
    assert(live.corner,'the human starts on the near side as usual');
    assert.deepEqual(live.seats,live.actual,'every regular has a seat in the right section');
    assert(requests.includes('roma471-night.webp')&&!requests.includes('roma471-day.webp'));
    // Stage the final survivor and let the normal result path settle the bout.
    await p.evaluate(()=>{
      for(const q of S.players)if(q.cpu)q.alive=false;
      checkEnd();settle();
    });
    assert(await T.until(p,'result returned to Match Week',()=>{
      if(document.querySelector('#mgrBody .bill472')&&MGR.tab==='night'&&W_().night.bouts[1].done)return true;
      if(CUR_MODAL&&S?.showResults){CUR_MODAL.done('mgrnight');return false}
      if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?.value??null);
      return false;
    },null,120000));
    assert(await p.evaluate(()=>!!W_().night.bouts[1].res&&!ROMA471.active()&&!ROMA471.seats().length));
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,'Roma in Manager, night feature,',live.seats.length,'fans and result returned\nERRS []');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
