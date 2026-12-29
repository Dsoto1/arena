// Test the release HTML and its real atlases over an intercepted same-origin
// page. This also exercises HTTP-only graphics in file-based test workers.
const {chromium}=require('./_browser'),T=require('./_wait');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const html=path.resolve(process.argv[2]||'flavius-arena.html');
const assets=path.resolve(__dirname,'../../assets'),url='http://127.0.0.1:18270/';
const pages=require('../../src/board/436-fighterpages');
const bodies=require(path.join(assets,'fighters/hands1/enhanced.json'));
const sockets=require(path.join(assets,'fighters/hands1/sockets.json'));
for(const name of Object.keys(pages.limits)){
  const tier=require(path.join(assets,'fighters/v1/'+name+'.json'));
  assert.equal(pages.validate(name,tier,pages.profiles).size,66);
  const combined=pages.withHands(name,tier,bodies,sockets);
  assert.equal(Object.keys(combined.pages).length,132);
  assert.equal(combined.hands.cells.aulus[0][0][0],'bare-aulus-idle');
  assert.throws(()=>pages.withHands(name,tier,bodies,{...sockets,aulus:{}}),/Invalid hand mount/);
}
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[],requests=[];
  p.setDefaultTimeout(120000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
    const src=r.request().url();
    if(src===url)return r.fulfill({path:html,contentType:'text/html'});
    if(!src.startsWith(url+'assets/'))return r.abort();
    const file=path.resolve(assets,src.slice((url+'assets/').length).split('?')[0]);
    if(!file.startsWith(assets+path.sep)||!fs.existsSync(file))return r.abort();
    if(src.includes('/fighters/'))requests.push(path.basename(file));
    if(src.endsWith('/ultra-aulus-idle.webp'))return r.fulfill({status:503,body:''});
    return r.fulfill({path:file});
  });
  await T.boot(p,{seed:437,ls:{flavius_settings:JSON.stringify({fighterDetail:'classic'})}});
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.FLAVIUS_READY);
  await p.evaluate(async()=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=false;
    menuShow();playNowMenu();
  });
  assert.equal(await p.evaluate(()=>SETTINGS.fighterDetail),'standard','old browser preference upgraded in memory');
  assert.equal(await p.evaluate(()=>SETTINGS.bases101),false,'older settings without a stored choice start on the sand');
  assert.deepEqual(requests,[]);
  await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
  await p.check('#duel439beasts');
  await p.locator('#mBtns button').filter({hasText:'Cassius'}).click();
  await p.waitForFunction(()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase));
  await p.waitForFunction(()=>!Fitted437.stats().loading&&Fitted437.stats().quality==='standard');
  assert(requests.includes('standard-aulus-idle.webp'));
  await p.waitForFunction(()=>!!Foot437.outline('aulus','w1',0));
  const contours=await p.evaluate(()=>{
    const missing=[];
    const check=(id,key,face,changed)=>{
      if(!Foot437.outline(id,key,face,changed))missing.push([id,key,face,changed]);
    };
    for(const fighter of [...FighterPages.profiles,...FighterPages.cast]){
      if(!Foot437.front(fighter.cls||fighter.id))missing.push([fighter.id,'front']);
      for(const key of new Set(Object.values(fighter.clips).flat()))
        for(let f=0;f<8;f++)for(const changed of [false,true])check(fighter.id,key,f,changed);
    }
    for(const id of Object.keys(BEAST100_META)){
      if(id==='spider')continue;
      for(const [name,n] of Object.entries({idle:1,walk:6,attack:5,hit:3,die:5}))
        for(let i=0;i<n;i++)for(let f=0;f<8;f++)check(id,name+i,f,false);
    }
    return missing;
  });
  assert.deepEqual(contours,[],'All poses retain a valid clip at every facing');
  const snapshot=()=>p.evaluate(()=>[cur().id,S.turnNo,S.phase,...[...S.players,...S.npcs].map(v=>[v.name,v.r,v.c,v.hp,v.ap])]);
  const before=await snapshot();
  const quality=async name=>p.evaluate(name=>{
    SETTINGS.fighterDetail=name;applySettings(false);draw();
  },name);
  await quality('enhanced');
  await p.waitForFunction(()=>!Fitted437.stats().loading&&Fitted437.stats().quality==='enhanced'&&Wild438.stats().draws>0);
  await p.evaluate(()=>draw());
  assert.deepEqual(await p.evaluate(()=>S.players.map(v=>Fitted437.sample(v)?.role)),['cassius','aulus']);
  assert.deepEqual((await p.evaluate(()=>S.npcs.map(v=>Wild438.sample(v)?.key))).sort(),['brutum','ursa']);
  assert(!requests.some(f=>/^ultra/.test(f)));
  assert(requests.some(f=>f==='enhanced-aulus-idle.webp'));
  await quality('ultra');
  await p.waitForFunction(()=>!Fitted437.stats().loading);
  const failed=await p.evaluate(()=>Fitted437.stats());
  assert.equal(failed.failures,1);
  assert.equal(failed.quality,'enhanced');
  await quality('standard');
  await p.waitForFunction(()=>!Fitted437.stats().loading&&Fitted437.stats().quality==='standard');
  assert.deepEqual(await snapshot(),before);
  const checked=await p.evaluate(()=>{
    const p=cur(),w=p.wR;
    const src=()=>an100SrcFor(p,tokenForP(p))?.role;
    const shown=src();
    let changed;
    try{p.wR=null;changed=src()}finally{p.wR=w}
    const model=src();
    SETTINGS.bases101=false;applySettings(false);
    const basesOff=src();
    SETTINGS.bases101=true;applySettings(false);
    return [shown,changed,model,!!basesOff];
  });
  assert.deepEqual(checked,['cassius','cassius','cassius',true]);
  await quality('classic');
  assert(await p.evaluate(()=>SETTINGS.fighterDetail==='standard'&&Fitted437.stats().quality==='standard'&&
    an100SrcFor(cur(),tokenForP(cur()))?.role==='cassius'));
  assert.deepEqual(await snapshot(),before);
  assert.deepEqual(errors,[]);
  // Make both choices through hurt(), including a decision slow enough
  // to outlast the swing. Armor alone must never count as a shield use.
  await quality('enhanced');
  await p.waitForFunction(()=>!Fitted437.stats().loading&&Fitted437.stats().quality==='enhanced');
  // Exercise the real draw path. Empty hands paint nothing and the
  // opponent's complete kit must not change who the figure represents.
  const hands=await p.evaluate(()=>{
    const original=Hand446.paint,seen=new Set(),results=[];
    Hand446.paint=function(ctx,socket,face,key,hand,role,x,y,tw,front){
      if(front)seen.add([role,hand,key].join('/'));
      return original.apply(this,arguments);
    };
    try{
      for(const [i,v] of S.players.entries()){
        const [r,l]=[v.wR,v.wL],other=S.players[1-i];
        try{
          for(const [right,left] of [[null,null],[r,null],[null,l],[other.wR,other.wL],[l,r],[r,l]]){
            v.wR=right;v.wL=left;seen.clear();draw();
            const sample=Fitted437.sample(v);
            results.push([sample?.role,sample?.changed,[...seen].sort()]);
          }
        }finally{v.wR=r;v.wL=l}
      }
    }finally{Hand446.paint=original;draw()}
    return results;
  });
  const expected=[];
  for(const [role,r,l,rr,ll] of [['cassius','gladius','achilles','axe','thracian'],['aulus','axe','thracian','gladius','achilles']]){
    for(const [right,left] of [[null,null],[r,null],[null,l],[rr,ll],[l,r]])
      expected.push([role,true,[left&&role+'/L/'+left,right&&role+'/R/'+right].filter(Boolean)]);
    expected.push([role,false,[]]);
  }
  assert.deepEqual(hands,expected);
  assert.deepEqual(await snapshot(),before);
  console.log('PASS both roles, empty hands, either hand, traded kits, reversed grips and original kit restored');
  const defenses=await p.evaluate(async()=>{
    const [q,p]=S.players,pick=askW,results=[],speed=SPEED;
    SPEED='slow';
    try{
      const shield=q.wL;
      for(const [use,amount] of [[0,1],[1,shield.absorb+1],[1,1]]){
        askW=async function(v,kind){
          if(kind!=='shieldRaise')return pick.apply(this,arguments);
          if(use&&amount===1)await new Promise(resolve=>setTimeout(resolve,1050));
          return use;
        };
        const uses=shield.usesLeft;
        an100Slash(p,'slash',{w:p.wR},{ref:q,r:q.r,c:q.c});
        await hurt(q,'chest',amount,{type:'player',p,w:p.wR},'Test');
        const pose=an100Pose(q,an100SrcFor(q,tokenForP(q)));
        results.push([uses-shield.usesLeft,pose.outcome,pose.name==='block']);
      }
      return results;
    }finally{askW=pick;SPEED=speed}
  });
  assert.deepEqual(defenses,[[0,'hit',false],[1,'hit',true],[1,'block',true]]);
  assert.deepEqual(errors,[]);
  // A crowded rendering fixture. Repeated kits share image pages but
  // retain separate equipment. No turns or game results are simulated.
  const crowd=await p.evaluate(async()=>{
    const roster=[
      ['bear','Ursa'],['bear','Brutum'],['wolf','Valencia'],['wolf','Moechus'],
      ['snake','Glykon'],['snake','Arenosus'],['lion','Leo'],['lion','Leaena'],
      ['tholo','Tholo'],['commodus','Commodus'],['zora','Zora']
    ];
    S.npcs=roster.map(([type,name],i)=>mkNPC(type,name,[3,5,8][Math.floor(i/4)],3+i%4*2));
    const runs=[];
    for(const count of [2,4,8]){
      while(S.players.length<count){
        const i=S.players.length,cls=S.players[i%2].cls;
        S.players.push({...mkPlayer(i,{cls,cpu:true}),r:i+2,c:i%2?8:4,
          wR:mkW(CLASSES[cls].R),wL:mkW(CLASSES[cls].L)});
      }
      draw();
      for(let n=0;n<180&&S.npcs.some(v=>!Wild438.sample(v));n++)await __W.frames(1);
      draw();
      const a=Fitted437.stats(),w=Wild438.stats();
      runs.push({count,roles:S.players.map(v=>Fitted437.sample(v)?.role),npcs:
        new Set(S.npcs.map(v=>Wild438.sample(v)?.key).filter(Boolean)).size,
        shared:a.pages,humanPeak:a.peak,humanLimit:a.limit,peak:w.peak,limit:w.limit,pending:w.pending});
    }
    return runs;
  });
  for(const {count,roles,npcs,humanPeak,humanLimit,peak,limit,pending} of crowd){
    assert.deepEqual(roles,Array.from({length:count},(_,i)=>i%2?'aulus':'cassius'));
    assert.equal(npcs,11);
    assert(humanPeak<=humanLimit);
    assert(peak<=limit);
    assert.equal(pending,0);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS 2/4/8 pieces and 11 NPCs',JSON.stringify(crowd));
  console.log('PASS shield kept, partial block, delayed full block');
  console.log('PASS legacy preference upgrade, fitted guards, live NPCs, failed switch, missing gear and bases');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
