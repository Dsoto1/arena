/* A17 · Exercise the public result, the Thumb ritual and the career record
   in a disposable local browser. Painting requests must not give Fate away. */
const {chromium,engine}=require('./_browser'),T=require('./_wait');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const url=await require('../perf95/serve')(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch(),errors=[],requests=new Set();
  try{
    const pg=await browser.newPage({viewport:{width:1440,height:940},serviceWorkers:'block'});
    pg.setDefaultTimeout(90000);
    pg.on('pageerror',e=>errors.push(e.message));
    pg.on('request',r=>{
      const hit=r.url().match(/results465_(\w+)\.webp/);
      if(hit)requests.add(hit[1]);
    });
    await pg.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(pg,{seed:461,ls:{flavius_tok93auto:'0'}});
    await pg.goto(url,{timeout:180000});
    await T.ready(pg,120000);
    const dismiss=()=>pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done('close');await __W.frames(3)}
      menuHide();
    });
    await dismiss();
    assert.equal(requests.size,0,'no result paintings at boot');
    const stage=async mode=>{
      console.log(engine,mode);
      await pg.evaluate(mode=>{
        newState({ev:'democritus',loc:6,seed:217,order:[0,1],opts:{spect:0},
          seats:[{cls:'soldier',cpu:false},{cls:'amazonia',cpu:true}]});
        const [a,b]=S.players;S.phase='action';S.turnNo=8;S.cur=0;
        a.stats.dmgTaken=6;b.stats.dmgTaken=3;b.cf=24;
        a.cf=({thumb:4,win:39,team:35,loss:0,none:22})[mode];
        gameOver(mode==='none'?[]:mode==='team'?[a,b]:[a],'The editor calls the bout.');
      },mode);
      await pg.locator('#rtab-res .rcard').first().waitFor();
    };
    const check=async(sel,key)=>{
      const el=pg.locator(sel);
      await el.waitFor();
      assert.equal(await el.getAttribute('data-result465'),key);
      if(!key)return;
      const valid=await el.evaluate(async(e,k)=>{
        const bg=getComputedStyle(e,'::before').backgroundImage;
        const img=new Image(),m=bg.match(/url\("([^"]+)"\)/);
        if(!m||!m[1].includes('results465_'+k+'.webp'))return false;
        img.src=m[1];await img.decode();
        return img.naturalWidth===1440&&img.naturalHeight===480;
      },key);
      assert(valid,'visible, decodable '+key);
    };
    const fit=async()=>assert(await pg.evaluate(async()=>{
      await __W.frames(3);
      const b=document.querySelector('#mBody');return b.scrollWidth<=b.clientWidth+1;
    }),'fits modal');
    await stage('thumb');
    const result=()=>pg.evaluate(()=>S.lastResult.rows);
    const rows=await result();
    assert.equal(rows[0].f,19);
    await check('.rbanner','verdict');
    await fit();
    await pg.setViewportSize({width:390,height:844});
    await check('.rbanner','verdict');
    await fit();
    const click=sel=>pg.locator(sel).first().evaluate(b=>b.click());
    await click('[data-thumb]');
    await click('[data-tr-go="1"]');
    const next='.tr-body button:not([data-tr-go])';
    await pg.locator('[data-tr-go="2"],'+next).first().waitFor();
    if(await pg.locator('[data-tr-go="2"]').count())await click('[data-tr-go="2"]');
    await pg.locator(next).waitFor();
    assert.deepEqual([...requests],['verdict'],'no outcome leaked while rolling');
    await click(next);
    await pg.locator('.rbanner[data-result465="verdict"]').waitFor({state:'detached'});
    await check('.rbanner',rows[0].survives?'victory':'');
    assert.deepEqual(await result(),rows,'revealing the pre-rolled result preserves the record');
    for(const mode of ['none','loss','team','win']){
      await dismiss();await stage(mode);
      await check('.rbanner',['team','win'].includes(mode)?'victory':'');
      await fit();
      if(mode==='win'){
        const portrait=pg.locator('.rbanner fr-paint461');
        assert.equal(await portrait.evaluate(e=>JSON.parse(e.dataset.look).aftermath),3);
      }
    }
    await dismiss();
    console.log(engine,"liberti");
    await pg.evaluate(async()=>{await openHall('liberti')});
    await check('#hallBody>[data-result465]','legacy');
    await fit();
    assert(await pg.evaluate(()=>document.querySelector('#mClose').getBoundingClientRect().bottom<=
      document.querySelector('#mTitle').getBoundingClientRect().top+1),'phone title clears back button');
    await dismiss();
    console.log(engine,"career");
    await pg.setViewportSize({width:1440,height:940});
    await pg.evaluate(async()=>{
      MM.fromMenu=true;openManager();await __W.mgrDrawn('#mgrBody');
      newWorld({type:'pre',key:MGR_PRE[0].key});MGR.view=null;
      const w=W_();w.welc99=1;w.train='off';w.tplan=null;
      for(const flag of ['shut','fell',null,'retired']){
        w.dead={why:'recorded ending',week:72,season:6,fame:452,coin:950,record:'86-39'};
        if(flag)w.dead[flag]=true;
        const saved=JSON.stringify(w.dead),html=deadHTML();
        if((flag?!html.includes('recorded ending')||html.includes('creditors'):!html.includes('creditors'))||
          !html.includes('data-mg="quit"')||!html.includes('data-mg="delcareer"')||saved!==JSON.stringify(w.dead))
          throw Error('career ending '+flag);
      }
      MGR_REDRAW();await __W.mgrDrawn('#mgrBody');
    });
    await check('#mgrBody .ending465','legacy');await fit();
    assert.deepEqual(errors,[]);
    console.log('PASS '+engine+' · results, hidden Fate, portraits, Liberti and four career endings');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
