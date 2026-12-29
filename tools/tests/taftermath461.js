/* A15 · The painted face after a bout is a display state, never a change
   to the creator, the saved portrait, or the outcome. Local HTTP assets. */
const {chromium,engine}=require('./_browser'),T=require('./_wait');
const path=require('node:path'),assert=require('node:assert/strict');
const file=path.resolve(process.argv[2]||'flavius-arena.html');
const proof=process.env.AFTERMATH_PROOF;
(async()=>{
  const url=await require('../perf95/serve')(file);
  const browser=await chromium.launch(),errors=[];
  const start=async()=>{
    const p=await browser.newPage({viewport:{width:1550,height:1050},serviceWorkers:'block'});
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(p,{seed:461,ls:{flavius_tok93auto:'0'}});
    await p.goto(url,{timeout:180000});
    await T.ready(p,120000);
    await p.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await __W.frames(3)}
      menuHide();
    });
    return p;
  };
  const shot=async(p,id)=>{if(proof)await p.screenshot({path:path.join(proof,id+'.png')})};
  try{
    const arena=await start();
    assert(await arena.evaluate(()=>{
      newState({ev:'democritus',loc:6,seed:217,order:[0,1],opts:{spect:0},
        seats:[{cls:'soldier',cpu:false},{cls:'amazonia',cpu:true}]});
      const [a,b]=S.players;
      S.phase='action';S.turnNo=8;S.cur=0;
      a.stats.dmgTaken=6;b.stats.dmgTaken=3;a.cf=34;b.cf=28;
      const clean=!pArt(a,'md').includes('aftermath');
      gameOver([a],'The editor calls the bout.');
      return clean;
    }),'live match still uses the original look');
    await arena.waitForFunction(()=>document.querySelectorAll('#rtab-res .rcard fr-paint461[data-p461="ready"]').length===2);
    assert.deepEqual(await arena.evaluate(()=>[...document.querySelectorAll('.rbanner fr-paint461,#rtab-res .rcard fr-paint461')]
      .map(el=>JSON.parse(el.dataset.look).aftermath)),[3,3,2],'winner and both result cards use received damage');
    if(proof)await arena.locator('#tit100rv').waitFor({state:'detached'});
    await shot(arena,'results');
    await arena.close();

    const p=await start();
    await p.evaluate(()=>{MM.fromMenu=true;openManager()});
    assert(await T.mgrDrawn(p,'#mgrBody',60000));
    const id=await p.evaluate(()=>{
      newWorld({type:'pre',key:MGR_PRE[0].key});
      const w=W_(),m=me();
      w.welc99=1;
      while(rosterOf(m).length<3){
        const g=freeAgents().find(x=>!x.inj)||genGlad({});
        if(!gById(g.id))w.glads.push(g);
        g.contract={mgr:m.id,wage:5,weeks:8,since:w.week};
      }
      const g=rosterOf(m)[0];delete g.inj;
      MGR.view=null;MGR.tab='roster';MGR.lsel=g.id;MGR_REDRAW();
      return g.id;
    });
    const slot='#mgrBody [data-mg="lsel"][data-id="'+id+'"] .portrait fr-paint461[data-p461="ready"]';
    const visible=()=>p.locator(slot).first().evaluate(el=>({
      stage:JSON.parse(el.dataset.look).aftermath||0,
      pixels:el.shadowRoot.querySelector('canvas').toDataURL()
    }));
    const clean=await visible();
    if(proof){
      await p.waitForFunction(()=>!PAINT461.stats.active&&!PAINT461.stats.queued);
      await shot(p,'before');
    }
    assert.equal(clean.stage,0);
    const stages=await p.evaluate(id=>{
      const g=gById(id),w=W_(),bi=w.night.bouts.findIndex(b=>b.ents.length>=2);
      const b=w.night.bouts[bi];b.done=false;b.rig=null;b.bets=[];
      if(!b.ents.includes(id))b.ents[0]=id;
      const rows=b.ents.map((gid,i)=>({id:i,mgrId:gid,f:26,kp:0,kn:0,dmg:0,taken:gid===id?4:0,alive:true,coin:0,severed:[]}));
      applyBout(bi,{rows,winners:[b.ents.indexOf(id)],att:1000,seed:1,turns:5,reason:'test',lines:[]});
      const read=()=>{
        const host=document.createElement('template');host.innerHTML=gArt(g,'md');
        return JSON.parse(host.content.querySelector('fr-paint461').dataset.look).aftermath||0;
      };
      const levels=[read()];
      w.week++;levels.push(read());w.week--;
      g.inj={war:{},until:w.week+1};levels.push(read());
      g.inj={wk102:w.week,until:w.week+3,s102:1,pen:4,label:'a rattled skull'};
      const snapshot=JSON.stringify(g);
      levels.push(read(),read());
      if(JSON.stringify(g)!==snapshot||snapshot.includes('aftermath'))throw Error('changed a saved fighter');
      g.inj.wk102-=1;levels.push(read());
      g.inj.wk102-=1;levels.push(read());
      g.inj.wk102=w.week;MGR_REDRAW();
      return levels;
    },id);
    assert.deepEqual(stages,[2,0,0,3,3,2,1],'same-week damage, leave, serious and healing');
    const hurt=await visible();
    assert.equal(hurt.stage,3);
    assert(hurt.pixels!==clean.pixels,'wound changes the painted canvas');
    const detail=p.locator('#mgrBody .rm100por fr-paint461[data-p461="ready"]').first();
    assert.equal(await detail.evaluate(el=>JSON.parse(el.dataset.look).aftermath),3,'selected portrait matches its chip');
    await p.waitForFunction(()=>!PAINT461.stats.active&&!PAINT461.stats.queued);
    await shot(p,'roster');
    await p.evaluate(id=>{delete gById(id).inj;MGR_REDRAW()},id);

    const healed=await visible();
    assert.equal(healed.stage,0);
    assert(healed.pixels===clean.pixels,'healed face exactly restores the original pixels');
    assert.deepEqual(errors,[]);
    console.log(engine+' · results, Manager bout, injuries, leave, healing, portrait identity passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
