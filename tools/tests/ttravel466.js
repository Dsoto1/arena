/* A18 · Match Week fares, confirmation and the four road encounters.
   One disposable Manager career, local HTTP, no changes to the game's odds. */
const {chromium,engine}=require('./_browser'),T=require('./_wait');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const url=await require('../perf95/serve')(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch(),errors=[],requests=new Map();
  try{
    const desktop={width:1440,height:940},phone={width:390,height:844};
    const pg=await browser.newPage({viewport:desktop,serviceWorkers:'block'});
    pg.setDefaultTimeout(90000);
    pg.on('pageerror',e=>errors.push(e.message));
    pg.on('request',r=>{
      const hit=r.url().match(/travel466_(\w+)\.webp/);
      if(hit)requests.set(hit[1],r.url());
    });
    await pg.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(pg,{seed:461,ls:{flavius_tok93auto:'0'}});
    await pg.goto(url,{timeout:180000});await T.ready(pg,120000);
    await pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await __W.frames(3)}
      menuHide();MM.fromMenu=true;openManager();await __W.mgrDrawn('#mgrBody');
      newWorld({type:'pre',key:MGR_PRE[0].key});MGR.view=null;
      const w=W_();w.welc99=1;w.train='off';w.tplan=null;
      w.night.loc=travelHome(me());delete w.night.travel;
      MGR.tab='night';MGR_REDRAW();await __W.mgrDrawn('#mgrBody .mw105ban');await __W.frames(3);
    });
    const click=sel=>pg.locator(sel).first().evaluate(b=>b.click());
    const state=()=>pg.evaluate(()=>{
      const t=W_().night.travel;
      return {coin:me().coin,paid:!!t.paid,gone:!!t.gone,locked:roadLocked76(W_()),cost:t.cost};
    });
    const check=async(key,dialog=false)=>{
      const sel=(dialog?'.ask76bg':'.mw105ban')+'[data-road466="'+key+'"]';
      const el=pg.locator(sel);await el.waitFor({timeout:15000});
      assert(await el.evaluate(async(e,dialog)=>{
        await __W.frames(3);
        const box=dialog?e.querySelector('.verask'):e,r=box.getBoundingClientRect();
        return r.left>=-1&&r.right<=innerWidth+1&&box.scrollWidth<=box.clientWidth+1&&
          (!dialog||[...box.querySelectorAll('[data-ask76]')].every(b=>b.getBoundingClientRect().width>0));
      },dialog),key+' fits at '+pg.viewportSize().width+'px');
      assert(requests.has(key),'on-demand request for '+key);
      assert(await pg.evaluate(async src=>{
        const i=new Image();i.src=src;await i.decode();return i.naturalWidth>0;
      },requests.get(key)),key+' decodes');
    };
    assert.equal((await state()).cost,0);
    assert.equal(await pg.locator('.mw105ban[data-road466]').count(),0,'home sand keeps the ordinary banner');
    assert.equal(requests.size,0,'no travel art during boot or a home week');
    await pg.evaluate(async()=>{
      const w=W_(),m=me(),n=w.night;
      n.loc=LOCATIONS.findIndex(L=>L?.n==='Verona');
      n.travel={cost:travelCost(w),paid:false,gone:false,offer:null,deal:null,from:LOCATIONS[travelHome(m)].n};
      MGR_REDRAW();await __W.mgrDrawn('#mgrBody .mw105ban');
    });
    await check('departure');
    const start=await state();assert(start.cost>0&&!start.paid&&!start.locked);
    await pg.setViewportSize(phone);await check('departure');
    await click('#mgrBody [data-mg="travelpay"]');await check('departure',true);
    await click('.ask76bg [data-ask76="0"]');
    assert.deepEqual(await state(),start,'staying costs nothing and keeps departments open');
    await pg.evaluate(async()=>{
      Object.assign(W_().night.travel,{paid:true,free105:1});
      MGR_REDRAW();await __W.mgrDrawn('#mgrBody [data-mw105="off"]');
    });
    await check('departure');
    assert.deepEqual(await state(),{...start,paid:true},'organiser-paid is still at home');
    assert.deepEqual([...requests.keys()],['departure']);
    await click('#mgrBody [data-mw105="off"]');await check('departure',true);
    await click('.ask76bg [data-ask76="1"]');await check('arrival');
    assert.deepEqual(await state(),{...start,paid:true,gone:true,locked:true},'no second charge');
    await pg.setViewportSize(desktop);await check('arrival');
    assert.equal(requests.size,2,'no encounter art until an encounter opens');
    for(const [key,choice,cost] of [['bandits',1,8],['axle',0,0],['shrine',1,3],['inn',0,0]]){
      const before=await pg.evaluate(key=>{
        const t=W_().night.travel;delete t.road76;
        const index=ROAD76.findIndex(e=>e.k===key);
        if(index<0)throw Error('unknown encounter '+key);
        // Fix only the occurrence and selection draws before the first await.
        const previous=Math.random,draws=[0.2,(index+0.5)/ROAD76.length];
        try{
          Math.random=()=>draws.length?draws.shift():previous();
          window.__travelTest=roadEvent76();
        }finally{Math.random=previous}
        return {coin:me().coin,fat:rosterOf(me()).map(g=>g.fat||0)};
      },key);
      await check(key,true);
      if(key==='bandits'){await pg.setViewportSize(phone);await check(key,true)}
      await click('.ask76bg [data-ask76="'+choice+'"]');
      const after=await pg.evaluate(async()=>{
        await window.__travelTest;delete window.__travelTest;
        return {record:W_().night.travel.road76,coin:me().coin,fat:rosterOf(me()).map(g=>g.fat||0)};
      });
      assert.equal(after.record.k,key);assert(after.record.txt);
      assert.equal(after.coin,before.coin-cost,key+' price');
      if(!choice)assert.deepEqual(after.fat,before.fat.map(f=>key==='axle'?Math.min(100,f+8):Math.max(0,f-5)),key+' fatigue');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS '+engine+' · home, fares, cancellation, departure, arrival, all four travel encounters');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
