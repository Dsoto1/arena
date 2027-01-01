/* A19 · Enter the three Play Now setups through the live mode tabs.
   Use a disposable profile and leave via Home without starting a match. */
const {chromium,engine}=require('./_browser'),T=require('./_wait');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const url=await require('../perf95/serve')(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch(),errors=[],art=new Map();
  try{
    const desktop={width:1440,height:940},phone={width:390,height:844};
    const pg=await browser.newPage({viewport:desktop,serviceWorkers:'block'});
    pg.setDefaultTimeout(60000);
    pg.on('pageerror',e=>errors.push(e.message));
    pg.on('request',r=>{
      const hit=r.url().match(/\/events467_(\w+)\.webp/);
      if(hit)art.set(hit[1],r.url());
    });
    await pg.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(pg,{seed:467,ls:{flavius_tok93auto:'0'}});
    await pg.goto(url,{timeout:180000});await T.ready(pg,120000);
    const saved=()=>pg.evaluate(async()=>({campaigns:await Store.list('missios'),bracket:localStorage.getItem('flavius_tourn')}));
    const id=await pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await __W.frames(3)}
      menuHide();
      const rec=newMissio('soldier','Lucius');rec.step=1;rec.rr=17;
      await Store.put('missios',rec.id,rec);
      return rec.id;
    });
    const initial=await saved();
    await pg.evaluate(()=>{openSetup(true)});
    const box=pg.locator('#mBody');
    const tab=mode=>box.locator('[data-mode="'+mode+'"]').click();
    await box.locator('[data-mode="festival"]').waitFor();
    assert.equal(art.size,0,'no specialty paintings on boot or Single event');
    const seen=[];
    async function visit(key){
      const mode=key==='tournament'?'tourn':key;
      await tab(mode);
      await box.locator('[data-event467="'+key+'"]').waitFor();
      assert.equal(await pg.evaluate(()=>CFG.mode),mode);
      seen.push(key);
      await fit(key);
      assert.deepEqual([...art.keys()],seen,'only visited paintings requested');
      assert(await pg.evaluate(async src=>{
        const i=new Image();i.src=src;await i.decode();return i.naturalWidth>0;
      },art.get(key)),key+' art decodes');
    }
    async function fit(key){
      await box.locator('[data-event467="'+key+'"]').waitFor();
      const width=await box.evaluate(async e=>{
        await document.fonts.ready;await __W.frames(3);
        const b=e.getBoundingClientRect(),go=e.querySelector('#goBtn').getBoundingClientRect();
        return Math.max(e.scrollWidth-e.clientWidth,b.right-innerWidth,-b.left,go.right-innerWidth,-go.left);
      });
      assert(width<=1,key+' fits '+pg.viewportSize().width+'px (overflow '+width+'px)');
      // Verify a real tap can reach the start button without committing the event.
      await box.locator('#goBtn').click({trial:true});
    }
    await visit('festival');
    assert.equal(await box.locator('input[name=fk]').count(),5);
    assert.equal(await box.locator('.seats .seat').count(),4);
    assert.equal(await box.locator('.piece467 fr-paint461').count(),4,'seats use the painted presets');
    await box.locator('#cls0').selectOption('soldier');
    assert.equal(await box.locator('.piece467 .portrait').first().getAttribute('aria-label'),
      await pg.evaluate(()=>CLASSES.soldier.hero),'class change also updates the portrait');
    await box.locator('label:has(input[name=fk][value=saturnalia])').click();
    assert.equal(await box.locator('.name467').textContent(),await pg.evaluate(()=>FEST_KINDS.saturnalia.n));
    await box.locator('#festSR').selectOption('cassian');
    assert.deepEqual(await pg.evaluate(()=>[CFG.festKind,CFG.festSR]),['saturnalia','cassian']);
    await box.locator('#festSRimg[src*="sr_cassian"]').waitFor({state:'attached'});
    await pg.setViewportSize(phone);await fit('festival');

    await visit('missio');
    assert.equal(await box.locator('[data-cont="'+id+'"]').count(),1,'saved campaign is available');
    assert.equal(await box.locator('#mCls option').count(),8);
    await box.locator('#mName').fill('Marcellus');
    await box.locator('#mCls').selectOption('soldier');
    assert.equal(await box.locator('#mName').inputValue(),'Marcellus','class change keeps typed name');
    assert.equal(await pg.evaluate(()=>CFG.mCls),'soldier');
    assert.deepEqual(await box.locator('.print467 [data-card]').evaluateAll(nodes=>nodes.map(n=>n.dataset.card)),
      await pg.evaluate(()=>MISSIOS.soldier.path.map(step=>'e:'+step.ev)),'trials follow the class');
    await pg.setViewportSize(desktop);await fit('missio');

    await visit('tournament');
    await box.locator('label:has(input[name=tsid][value=t_grand])').click();
    assert.equal(await pg.evaluate(()=>CFG.tSid),'t_grand');
    assert(await box.locator('input[name=tsid][value=t_grand]').isChecked(),'draw survives redraw');
    assert.equal(await box.locator('.round467').count(),4,'32, 16, 8 and the final four');
    await pg.setViewportSize(phone);await fit('tournament');
    await tab('festival');
    assert(await box.locator('input[name=fk][value=saturnalia]').isChecked());
    assert.equal(await box.locator('#festSR').inputValue(),'cassian');
    await tab('event');
    await box.locator('#evSel').waitFor({state:'attached'});
    assert.equal(await box.locator('[data-event467]').count(),0,'Single event restores standard setup');
    await pg.locator('#mClose').click();
    await pg.waitForFunction(()=>!window.SETUP_OPEN);
    assert.deepEqual(await saved(),initial,'leaving setup preserves campaign and bracket');
    assert.deepEqual(errors,[]);
    console.log('PASS '+engine+' · festival, missio, tournament, tab changes, mobile fit, on-demand art and exit');
    console.log('ERRS []');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
