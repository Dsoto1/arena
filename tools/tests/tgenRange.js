/* A30 · Only new Manager gladiators get the expanded likeness pool. */
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');

async function run(){
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch();
  try{
    const pg=await browser.newPage({serviceWorkers:'block'});
    const errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.context().route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(pg,{seed:30,ls:{flavius_tok93auto:'0'}});
    await pg.goto(url,{timeout:180000});
    await T.ready(pg,120000);

    const result=await pg.evaluate(async()=>{
      if(!window.PAINT458||!window.PAINT461)throw Error('painted Studio and Manager portraits must be active');
      const {faces}=await import(new URL(assetURL('paint458-catalog.js'),document.baseURI).href);
      const check=(ok,what)=>{if(!ok)throw Error(what)};
      const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
      // Identical draws through the same generator. The import path leaves
      // the portrait blank for the incoming record, giving a control run.
      const draw=src=>{
        const saved=[RNG,Math.random,Date.now,motivesFor],cosmetic=mulberry32(9001);
        try{
          RNG=mulberry32(30);Math.random=()=>cosmetic.next();Date.now=()=>1780000000000;
          // motivesFor adds fresh jitter per sort comparison. Chromium can
          // change its sorting algorithm mid-run, even between identical
          // control batches. Freeze just that jitter, leaving the rest of
          // the generator (including the two motive dice) on live streams.
          motivesFor=function(){
            const roll=Math.random;
            try{Math.random=()=>.5;return saved[3].apply(this,arguments)}
            finally{Math.random=roll}
          };
          const pool=Array.from({length:640},(_,i)=>genGlad({name:'Sample '+i,src}));
          return {pool,dice:RNG.s,cosmetic:cosmetic.s};
        }finally{[RNG,Math.random,Date.now,motivesFor]=saved}
      };
      const control=draw('ludus'),fresh=draw('gen');
      check(control.dice===fresh.dice&&control.cosmetic===fresh.cosmetic,'generation spent extra dice or random draws');
      const seen=[new Set(),new Set()];
      fresh.pool.forEach(({look,src,...g},i)=>{
        const {look:prior,src:source,...other}=control.pool[i];
        check(!prior&&source==='ludus'&&src==='gen'&&same(g,other),'changed gameplay fields at '+i);
        check(isGen99(look)&&!!look.fem===g.fem,'missing generated portrait or wrong foundation at '+i);
        const {likeness,...base}=look;
        check(same(base,gladPortrait(g.id,g.cls,g.fem)),'changed generated features at '+i);
        const now=PAINT458.translate(look,{...g,look}),old=PAINT458.translate(base,{...g,look:base});
        check(same(now,{...old,likeness}),'traits, pigment or sex guard failed at '+i);
        check(!g.fem||(!look.beard&&!now.beard),'facial hair on a woman');
        seen[+g.fem].add(likeness);
      });
      const expectedPool=[['original',...faces.slice(1,7),...faces.slice(10,20)],['original',...faces.slice(7,10),...faces.slice(20)]];
      check(seen.every((s,i)=>same([...s].sort(),expectedPool[i].sort())),'missing or wrong-sex likeness in generated pool');

      const looks=html=>{
        const t=document.createElement('template');t.innerHTML=html;
        return [...t.content.querySelectorAll('fr-paint461')].map(el=>JSON.parse(el.dataset.look));
      };
      const face=g=>looks(gArt(g,'md'))[0];
      const custom={...PAINT458.recipe('amazonia'),likeness:'mei',bs:'full'};
      const imported=gladFromLudus({name:'Aurelia',cls:'amazonia',portrait:custom,id:'test'});
      check(same(imported.look,custom)&&face(imported).likeness==='mei'&&!face(imported).beard,'changed a chosen portrait');
      check(!genGlad({name:'Custom',src:'custom',cls:'soldier'}).look,'recast a Studio fighter');

      newWorld({type:'pre',key:MGR_PRE[0].key});
      const w=W_(),m=me();
      // Recreate both legacy cases, including a face never seen before saving.
      const lots=['damnatio','amazonia'].map((cls,i)=>{
        const g=genGlad({cls:'soldier',fem:false});
        AUCTION_WOES[3+i][1](g);
        const {likeness,...traits}=g.look;
        check(g.cls===cls&&same(traits,gladPortrait(g.id,cls,g.fem)),'auction retained the wrong class or foundation');
        check(seen[i].has(likeness)&&face(g).likeness===likeness,'wrong auction face');
        return g;
      });
      w.glads.push(...lots);
      const legacy=[genGlad({fem:false}),genGlad({fem:true})];
      const expectedOld=legacy.map((g,i)=>{
        const p=gladPortrait(g.id,g.cls,g.fem);
        const choices=g.fem?['original','tullia','junia','meroe']:['original','decimus','varinius','thraex','cato','trajan','gallic'];
        const seed=Math.abs(hashStr([p.skin,p.fem,faceNorm99(p).fx].join('|')));
        g.look=i?p:null;
        return choices[seed%choices.length];
      });
      w.glads.push(...legacy);
      const g=freeAgents().find(x=>!x.inj&&faces.indexOf(x.look?.likeness)>=10);
      check(g,'no expanded free agent');
      const raw=JSON.stringify(g.look);
      const expected=face(g),checkView=(html,label)=>check(looks(html).some(p=>same(p,expected)),label);
      checkView(detailHTML(g),'Recruiting');
      g.contract={mgr:m.id,wage:5,weeks:8,since:w.week};
      MGR.lsel=g.id;
      checkView(rosterBlockHTML(),'roster');
      const night={...w.night,bye:false,bouts:[{tier:'under',ents:[g.id]}]};
      checkView(lu100MatchCard({...w,night},m),'Match Week summary');
      checkView(pArt({name:g.name,cls:g.cls,fem:g.fem,mgrGid:g.id},'md'),'arena results');
      check(raw===JSON.stringify(g.look),'display replaced the stored appearance');
      await saveWorld(true);
      const saved=await Store.getDoc('mgrCareers',w.id);
      MGR.world=mgrMigrate(JSON.parse(saved.world));
      const reopened=gById(g.id);
      check(raw===JSON.stringify(reopened.look)&&same(face(reopened),expected),'recast on reopen');
      for(const lot of lots){
        const savedLot=gById(lot.id);
        check(same(savedLot.look,lot.look)&&face(savedLot).likeness===lot.look.likeness,'auction portrait lost on reopen');
      }
      legacy.forEach(({id},i)=>{
        const prior=gById(id);
        check(face(prior).likeness===expectedOld[i]&&prior.look.likeness==null,'recast legacy fighter '+i);
      });
      for(const [cls,likeness] of [['soldier','octavius'],['amazonia','mei']]){
        const portrait={...PAINT458.recipe(cls),likeness};
        const c={...blankChar(),id:'range'+cls,portrait};
        CUSTOM.chars.push(c);registerCustoms();
        const arrival=gladFromCustom(c);
        arrival.fem=!portrait.fem; // exercise conflicting older Manager metadata
        check(face(arrival).likeness===likeness&&arrival.fem!==portrait.fem,'Studio identity changed on arrival');
      }
      return {men:seen[0].size,women:seen[1].size,roundTrip:expected.likeness};
    });
    // Generation is part of Manager even when the painted UI is disabled.
    await pg.evaluate(()=>localStorage.setItem('flavius_paint458off','1'));
    // Rendering the roster queues sprite cuts. Reloading mid-fetch cancels
    // the sheets, which WebKit reports as access-control page errors.
    await pg.waitForFunction(()=>!CUT95.busy&&!CUT95.q.length,null,{timeout:120000});
    await pg.reload({timeout:180000});
    await T.ready(pg,120000);
    assert.ok(await pg.evaluate(()=>!window.PAINT458&&[true,false].every(fem=>{
      const g=genGlad({cls:'soldier',fem}),before=JSON.stringify(g.look);
      return g.look?.likeness&&gLook(g).likeness===g.look.likeness&&before===JSON.stringify(g.look);
    })),'appearance should survive with the painter disabled');
    assert.deepEqual(errors,[]);
    console.log('PASS tgenRange · 640 matched rolls, Manager identity and career reopen',result);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
