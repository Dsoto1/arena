/* Printed class art must load over the actual match path and never replace
   a custom fighter. Serve the built page even on file-based test workers. */
const {chromium}=require('./_browser'),T=require('./_wait');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const F=require('../../src/board/436-fighterpages');
const serve=require('../perf95/serve');
const file=path.resolve(process.argv[2]||'flavius-arena.html');
const data=(folder,file)=>require('../../assets/fighters/'+folder+'/'+file+'.json');
const {check,npcPage}=require('../fighter-packs');
check();

function validate(){
  for(const name of Object.keys(F.limits)){
    let pack=F.withHands(name,data('v1',name),data('hands1','enhanced'),data('hands1','sockets'));
    // Validate every manifest, with only eight occupied seats.
    const seated=[...F.cast,...F.profiles].slice(0,8);
    if(name==='standard')pack.guards=()=>new Set(seated.map(f=>f.id+'-idle'));
    // What eight printed seats download before the first move.
    let opening=0;
    for(const f of F.cast){
      const stock=data(f.pack+'/cast1',f.id+'-'+name);
      pack=F.withCast(name,pack,f,stock);
      assert.equal(Object.keys(stock.cells[f.id]).length,69);
      const dir=path.join(__dirname,'../../assets/fighters',f.pack,'cast1');
      opening+=fs.statSync(path.join(dir,f.id+'-'+name+'.json')).size+fs.statSync(path.join(dir,stock.pages[f.id+'-idle'].file)).size;
      assert.throws(()=>F.withCast(name,pack,f,{...stock,pages:{...stock.pages,extra:{}}}));
      const body=data(f.pack+'/grips1',f.id+'-enhanced');
      const sockets=data(f.pack+'/grips1',f.id+'-sockets');
      assert.throws(()=>F.withHands(name,pack,body,{},f),/Invalid hand mount/);
      pack=F.withHands(name,pack,body,{[f.id]:sockets},f);
      assert.equal(pack.hands.cells[f.id][0][0][0],'bare-'+f.id+'-idle');
    }
    assert(opening<2e6,name+' opening download '+opening);
    assert.equal(Object.keys(pack.pages).length,66*(F.profiles.length+F.cast.length));
    assert.equal(Object.keys(pack.hands.cells).length,F.profiles.length+F.cast.length);
  }
}
async function run(){
  validate();
  const url=await serve(file),origin=new URL(url).origin;
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage({viewport:{width:1024,height:768}}),errors=[],files=[];
    let offline=false;
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',r=>{
      const u=new URL(r.request().url());
      if(u.origin!==origin)return r.abort();
      if(u.pathname.includes('/fighters/')){
        files.push(u.pathname);
        if(offline)return r.fulfill({status:503,body:''});
      }
      if(u.pathname.endsWith('/ultra-don-idle.webp'))return r.fulfill({status:503,body:''});
      return r.continue();
    });
    await T.boot(p,{seed:439});
    await p.goto(url,{timeout:120000});await T.ready(p,90000);
    const prior=await p.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;
      window.snapshot=()=>[localStorage.getItem(MSAVE_KEY('auto')),localStorage.getItem(MSAVE_KEY('table')),
        localStorage.getItem(R102.KEY),localStorage.getItem('flavius_seedOpen'),JSON.stringify(CUSTOM.chars)];
      menuShow();return snapshot();
    });
    const open=async(player,cpu)=>{
      await p.locator('[data-mm=play]').click();
      await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
      await p.selectOption('#duel439cpu',cpu);
      const menu=p.locator('#mBtns button');
      assert.equal(await p.locator('#mBtns button:disabled').count(),1);
      if(player==='Don'){
        assert.equal(await p.inputValue('#mBody #fighterDetail'),'standard');
        assert.deepEqual(await p.locator('#mBody #fighterDetail option').evaluateAll(a=>a.map(o=>o.value)),['standard','enhanced','ultra']);
        assert.deepEqual(files,[]);
        await p.selectOption('#mBody #fighterDetail','enhanced');
      }
      await menu.filter({hasText:player}).click();
      await p.waitForFunction(()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&
        ['choice','action'].includes(S.phase)&&!Fitted437.stats().loading);
      await p.evaluate(()=>draw());
      assert(await p.locator('#mainMenu').isHidden(),'Practice must uncover the board');
    };
    const leave=async()=>{
      await p.evaluate(()=>{menuAsk()});
      await p.waitForFunction(()=>!E94T.live&&!E94T.snap&&!document.querySelector('#mainMenu').hidden);
      assert.deepEqual(await p.evaluate(()=>snapshot()),prior);
    };
    const detail=name=>p.evaluate(name=>{SETTINGS.fighterDetail=name;applySettings(false);draw()},name);
    const roles=()=>p.evaluate(()=>S.players.map(v=>an100SrcFor(v,tokenForP(v))?.role||null));
    await open('Don','amazonia');
    assert.deepEqual(await roles(),['don','tullia']);
    assert.deepEqual(await p.evaluate(()=>S.players.map(p=>[p.wR?.key,p.wL?.key??null])),[['trident',null],['axe',null]]);
    const human=files.filter(f=>!npcPage(f));
    // Only the two seated fighters. Of the changed hands at most the small resting set, fetched ahead and not decoded (462).
    assert(human.length&&human.every(f=>/\/(don|tullia)-/.test(f)&&(f.includes('/cast1/')||/(-enhanced|-sockets)\.json$|-idle\.webp$/.test(f))),human.join(','));
    assert(!await p.evaluate(()=>S.players.some(v=>an100SrcFor(v,tokenForP(v))?.body)),'changed hands in use at stock');
    // A real two-tile melee target. Reload the selected tier in this
    // fixture to exercise opening prefetch at exactly the trident's reach.
    await p.evaluate(()=>{const [a,b]=S.players;b.r=a.r;b.c=a.c+2;SPEED='normal'});
    await detail('standard');
    await p.waitForFunction(()=>Fitted437.stats().quality==='standard'&&!Fitted437.stats().pending);
    assert(files.some(s=>s.includes('standard-don-attack-')));
    assert(!files.some(s=>s.includes('standard-tullia-block-')));
    const contact=await p.evaluate(()=>{
      const [a,b]=S.players,clock=performance.now.bind(performance);
      const start=clock();
      try{
        performance.now=()=>start;
        an100Slash(a,'thrust',{w:a.wR,arm:'R'},{ref:b,r:b.r,c:b.c});
        performance.now=()=>start+380;draw();
        const {role,name,i}=Fitted437.sample(a);
        return [role,name,i];
      }finally{delete performance.now}
    });
    assert.deepEqual(contact,['don','attack',6]);
    // A broken higher quality must leave the previous working pair active.
    await detail('ultra');await p.waitForFunction(()=>!Fitted437.stats().loading);
    assert.equal(await p.evaluate(()=>Fitted437.stats().quality),'standard');
    assert.deepEqual(await roles(),['don','tullia']);
    // Losing the weapon, changing both hands, then restoring the original
    // equipment must preserve identity, even after the failed upgrade.
    const hands=async(expected)=>{
      await p.evaluate(()=>{
        window.originalHands=S.players.map(v=>[v.wR,v.wL]);
        S.players[0].wR=null;S.players[1].wR=mkW('gladius');S.players[1].wL=mkW('achilles');draw();
      });
      await p.waitForFunction(()=>S.players.every(v=>an100SrcFor(v,tokenForP(v))?.body));
      const trace=await p.evaluate(()=>{
        const painted=new Set(),base=Hand446.paint;
        try{
          Hand446.paint=function(g,socket,face,item,hand,role){
            painted.add(role+' '+hand+' '+item);return base.apply(this,arguments);
          };
          draw();
          return [S.players.map(v=>Fitted437.sample(v)?.changed),[...painted].sort()];
        }finally{
          Hand446.paint=base;
          S.players.forEach((v,i)=>[v.wR,v.wL]=originalHands[i]);draw();
        }
      });
      assert.deepEqual(trace,[[true,true],[expected[1]+' L achilles',expected[1]+' R gladius']]);
      assert.deepEqual(await roles(),expected);
      const state=await p.evaluate(()=>Fitted437.stats());
      assert(state.peak<=state.limit);
      assert.deepEqual(await p.evaluate(()=>S.players.map(v=>Fitted437.sample(v)?.changed)),[false,false]);
    };
    await hands(['don','tullia']);
    assert.deepEqual(await p.evaluate(()=>{
      const p=cur(),src=v=>an100SrcFor(v,tokenForP(p))?.role;
      return [false,true].map(fem=>src({...p,mgrGid:'test',fem,wR:mkW('axe'),wL:null}));
    }),['don','tullia'],'Manager seat keeps its class and body when handed an axe');
    await leave();
    await open('Decimus','cc_aulusStudy');
    assert.deepEqual(await roles(),['decimus','aulus']);
    assert.deepEqual(await p.evaluate(()=>[cur().wR.key,!!cur().wL]),['gladius',false]);
    assert.equal(await p.evaluate(()=>Fitted437.stats().quality),'ultra');
    await hands(['decimus','aulus']);
    assert(await p.evaluate(()=>{
      const p=cur(),src=v=>an100SrcFor(v,tokenForP(p))?.role;
      return !src({...p,_onlTok:true})&&src({...p,mgrGid:'recruit'})==='decimus'&&
        !src({...p,hp:{...p.hp,rarm:0}})&&!matchSaveOK()&&!r102Elig();
    }));
    await leave();
    // No model files at all. Inspect actual board paints on the first
    // turn as well as all the class and beast preview filenames.
    offline=true;
    await open('Varinius','hero');
    assert.deepEqual(await roles(),[null,null]);
    await p.waitForFunction(()=>S.players.every(v=>Fitted437.front(st107Mini(v.cls))));
    const fallback=await p.evaluate(()=>{
      const drawn=new Set(),save=ctx.drawImage;
      const old=ST107.stats.p;
      ctx.drawImage=function(im){
        if(im?.src?.includes('figure437_'))drawn.add(im.src.split('/').pop());
        return save.apply(this,arguments);
      };
      try{draw()}finally{ctx.drawImage=save}
      return {drawn:[...drawn].sort(),old:ST107.stats.p-old,
        fronts:Object.keys(ST107.F).every(k=>st107Mini(k)==='figure437_'+k+'.webp'),
        menu:ST107_CLS.every(k=>MINI_URL[k]==='assets/'+st107Mini(k)&&clsPieceHTML(k).includes(st107Mini(k)))};
    });
    assert.deepEqual(fallback,{drawn:['figure437_hero.webp','figure437_royalty.webp'],old:0,fronts:true,menu:true});
    await leave();
    assert.deepEqual(errors,[]);
    console.log('PASS printed kits, two-tile contact, tier failure, empty hands, swaps, mixed duel and clean exit');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
