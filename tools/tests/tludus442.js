/* Carry one scheduled fighter from the weekly desk to the card and back.
   Only navigation is exercised. The career belongs to this test context. */
const assert=require('node:assert/strict');
const {chromium}=require('./_browser');
const T=require('./_wait');
const page='file://'+require('node:path').resolve(process.argv[2]||'flavius-arena.html');

(async()=>{
  const browser=await chromium.launch();
  try{
    const pg=await browser.newPage({viewport:{width:1440,height:900}});
    const errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
    await T.boot(pg,{seed:1});
    await pg.goto(page,{timeout:120000});
    await T.ready(pg);
    await pg.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      menuHide();openManager();
    });
    assert(await T.mgrDrawn(pg));
    await pg.evaluate(()=>{
      newWorld({type:'pre',key:'crispus'});
      W_().welc99=1;MGR.view=null;MGR.tab='ludus';MGR_REDRAW();
    });
    const lineup='#desk99 .bt470 .bo470'; /* 470: the bouts stand in the weekly tasks; the lineup box is gone */
    assert(await T.mgrDrawn(pg,lineup));
    /* Favor a later booking when more than one fighter is on the card. */
    const {id,name,bi}=await pg.evaluate(()=>{
      const w=W_(),pm=me();
      const own=new Set(rosterOf(pm).map(g=>g.id));
      const slots=mw105Seq(w.night).filter(i=>!w.night.bouts[i].done&&w.night.bouts[i].ents.some(id=>own.has(id)));
      const bi=slots.at(-1);
      if(bi==null)throw Error('Seed has no booking');
      const id=w.night.bouts[bi].ents.find(id=>own.has(id));
      return {id,name:gById(id).name,bi};
    });
    const state=()=>pg.evaluate(()=>{
      const w=W_(),pm=me();
      return {coin:pm.coin,shelf:pm.arm94.sh,gear:rosterOf(pm).map(g=>[g.id,g.eq94]),
        season:w.season,week:w.week,city:w.night.loc,
        card:w.night.bouts.map(b=>[b.ev,b.ents,b.done,b.bets]),gone:!!w.night.travel?.gone};
    });
    const who='[data-who442="'+id+'"]';
    const record='[data-room442=roster]'+who;
    const match='[data-room442=night]'+who+'[data-bout442="'+bi+'"]';
    const roster='.rm100pp [data-rm100ar="'+id+'"]';
    const gear='.ar94stage[data-ar94who="'+id+'"]';
    const bout='.mw105b[data-mw105b="'+bi+'"]';
    const rail=room=>pg.locator('#mgrBody .mtabs [data-mg=tab][data-id="'+room+'"]');
    /* First look at an away week charges travel for booked fighters (35-travel).
       Baseline after that normal fee. Fold this bout so the link must reopen it. */
    await rail('night').click();
    const toggle=pg.locator(bout+' [data-mw105t]');
    assert(await T.mgrDrawn(pg,bout+' [data-mw105t]'));
    if(await toggle.getAttribute('aria-expanded')==='true')await toggle.click();
    assert(await T.mgrDrawn(pg,bout+' [aria-expanded=false][data-mw105t]'));
    await rail('ludus').click();
    assert(await T.mgrDrawn(pg,lineup));
    const before=await state();
    const visit=async(tab,sel)=>{
      assert(await T.mgrDrawn(pg,sel),sel);
      assert.equal(await pg.evaluate(()=>MGR.tab),tab);
      const el=pg.locator(sel);
      await el.scrollIntoViewIfNeeded();
      const fits=await el.evaluate(node=>{
        const r=node.getBoundingClientRect();
        return r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&
          r.top<innerHeight&&r.bottom>0&&document.documentElement.scrollWidth<=innerWidth+1;
      });
      assert(fits,'Control outside '+tab+' viewport: '+sel);
      assert.deepEqual(await state(),before,'Navigation changed the career at '+tab);
      return el;
    };
    const profile=async()=>{
      const btn=await visit('roster',roster);
      assert.equal(await pg.evaluate(()=>MGR.lsel),id);
      assert((await pg.locator('.rm100pp .rm100pn').textContent()).includes(name));
      assert(await pg.locator('.rm100pp '+match).isVisible());
      return btn;
    };
    const route=async()=>{
      const btn=await visit('ludus',lineup+' '+record);
      assert((await btn.getAttribute('aria-label')).includes(name));
      await btn.click();
      await (await profile()).click();
      const next=await visit('armory',gear+' '+match);
      assert.equal(await pg.locator('.ar94g.on').getAttribute('data-ar94g'),id);
      await next.click();
      const back=await visit('night',bout+' .team442 '+record);
      assert.equal(await toggle.getAttribute('aria-expanded'),'true');
      await back.click();
      await profile();
    };
    assert(await pg.evaluate(()=>document.documentElement.classList.contains('bronze440')));
    await route();
    await rail('ludus').click();
    await pg.setViewportSize({width:390,height:844});
    await pg.evaluate(async()=>{applyTheme(THEME_PRESETS.contrast.v,false);await __W.frames(2)});
    assert(await pg.evaluate(()=>!document.documentElement.classList.contains('bronze440')));
    await route();
    /* Empty and bye cards are detached. Never rewrite the live week's entries. */
    assert(await pg.evaluate(()=>{
      const w=W_(),pm=me();
      return [{bouts:[]},{...w.night,bye:true},{...w.night,selfBye:true}]
        .every(night=>Ludus442.lineup({...w,night},pm)==='');
    }));
    assert.deepEqual(errors,[]);
    console.log('PASS weekly lineup, roster, armory, Match Week and return, 390px contrast, empty week, unchanged career');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
