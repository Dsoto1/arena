/* Local practice must leave an existing Play Now match and table save alone. */
const {chromium}=require('./_browser');
const T=require('./_wait');
const assert=require('node:assert/strict');
const page='file://'+require('path').resolve(process.argv[2]||'flavius-arena.html');

(async()=>{
  const browser=await chromium.launch();
  try {
    const pg=await browser.newPage({viewport:{width:1280,height:820}});
    const errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
    await T.boot(pg,{seed:439});
    await pg.goto(page,{timeout:120000});
    await T.ready(pg);
    const old=await pg.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      const before=S;
      newState({ev:'democritus',loc:6,seed:217,order:[0,1],opts:{spect:0},
        seats:[{cls:'soldier',cpu:false},{cls:'royalty',cpu:true}]});
      S.phase='action';S.turnNo=3;S.cur=0;
      if(!r102Write('idle'))throw Error('Expected a resumable match');
      matchSlotPut('table',matchSlotGet('auto'));
      S=before;
      SETTINGS.briefing=SETTINGS.rulePops=false;
      SETTINGS.fighterDetail='classic';
      window.prior=()=>[localStorage.getItem(R102.KEY),sessionStorage.getItem(R102.TAB),
        localStorage.getItem(MSAVE_KEY('auto')),localStorage.getItem(MSAVE_KEY('table')),
        localStorage.getItem('flavius_seedOpen'),JSON.stringify(calNow()),JSON.stringify(CUSTOM.chars),JSON.stringify(CUSTOM.events)];
      menuShow();
      return prior();
    });
    assert(old.slice(0,4).every(Boolean));
    const choose=async(name,bears)=>{
      await pg.evaluate(()=>{playNowMenu()});
      await pg.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
      if(bears)await pg.check('#duel439beasts');
      await pg.locator('#mBtns button').filter({hasText:name}).click();
      assert(await T.until(pg,'human practice turn',()=>e94Testing()&&humanTurn()&&!S.busy&&
        ['choice','action'].includes(S.phase)&&!CUR_MODAL,null,30000));
      const m=await pg.evaluate(()=>({
        detail:SETTINGS.fighterDetail,hero:cur().name,
        kits:S.players.map(p=>[p.name,p.cpu,p.wR.key,p.wL.key]),
        bears:S.npcs.map(n=>n.t),hidden:!Object.keys(CLASSES).includes(cur().cls),
        saves:matchSaveOK()||r102Elig()||rp100RecOK(),prior:prior()
      }));
      assert.equal(m.hero,name);
      const axe=['Aulus',name!=='Aulus','axe','thracian'],sword=['Cassius',name!=='Cassius','gladius','achilles'];
      assert.deepEqual(m.kits,name==='Aulus'?[axe,sword]:[sword,axe]);
      assert.deepEqual(m.bears,bears?['bear','bear']:[]);
      assert.equal(m.detail,'classic');
      assert(m.hidden&&!m.saves);
      assert.deepEqual(m.prior,old);
    };
    const left=async()=>{
      assert(await T.until(pg,'practice exit',()=>!E94T.live&&!E94T.snap&&!$('#mainMenu').hidden));
      assert(await pg.evaluate(()=>!CLASSES.cc_aulusStudy&&!CLASSES.cc_cassiusStudy&&r102Find()?.slot==='auto'));
      assert.deepEqual(await pg.evaluate(()=>prior()),old);
    };
    await choose('Aulus',false);
    await pg.evaluate(()=>menuAsk());
    await left();
    await choose('Cassius',true);
    await pg.evaluate(()=>{gameOver([cur()],'')});
    await pg.locator('#mBtns button').filter({hasText:'Leave practice'}).click();
    await left();
    assert(await pg.evaluate(()=>{
      localStorage.setItem('flavius_duel439off','1');
      return !DUEL439.available();
    }));
    await pg.reload({timeout:120000});
    assert(await T.until(pg,'original match resumes',()=>S?.seed===217&&S.evKey==='democritus'&&S.turnNo===3,null,30000));
    assert.deepEqual(errors,[]);
    console.log('PASS practice duel, both kits, native bears, exit, prior saves and reload');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
