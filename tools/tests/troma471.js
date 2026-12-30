/* A28: use the real Play Now picker, canvas hit testing and unrecorded practice
   flow. A missing painting must leave a playable board and the same simulation. */
const assert=require('node:assert/strict');
const file=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const {chromium,engine}=require('./_browser');
const T=require('./_wait'),serve=require('../perf95/serve');

async function exercise(browser,url,fail){
  const page=await browser.newPage({viewport:{width:1280,height:820},serviceWorkers:'block'});
  const requests=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(60000);
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin!==new URL(url).origin||r.request().method()!=='GET')return r.abort();
    if(/roma471/i.test(u.pathname)){
      requests.push(u.pathname);
      if(fail)return r.fulfill({status:503,body:''});
    }
    return r.continue();
  });
  await T.boot(page,{seed:439});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
  await T.ready(page,90000);
  const prior=await page.evaluate(async()=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=false;
    // The start-up seeding of the Empire's crowd (50-v48) may still be running: let it finish before the snapshot, and give the regular
    // a purse, which that seeding otherwise fills in later (C15: both failed the snapshot here on a slower machine).
    await seedEmpireCrowd();
    // A ticketed regular would be mutated when seating a normal crowd.
    CROWD_CACHE.push({...specIdentity(new Set()),id:'ticket471',name:'Paulus',ticket:1,purse:10});
    localStorage.setItem('flavius_seedOpen','{"outsidePractice":{}}');
    window.before471=()=>[localStorage.getItem(MSAVE_KEY('auto')),localStorage.getItem(MSAVE_KEY('table')),
      localStorage.getItem(R102.KEY),sessionStorage.getItem(R102.TAB),localStorage.getItem('flavius_seedOpen'),
      JSON.stringify(CROWD_CACHE),JSON.stringify(calNow()),JSON.stringify(CUSTOM.chars)];
    menuShow();
    return before471();
  });
  let opening;
  for(const scenario of fail?['day']:['','day','night','bears']){
    const bears=scenario==='bears',mode=bears?'day':scenario;
    await page.click('#mainMenu [data-mm="play"]');
    await page.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
    assert.equal(await page.inputValue('#duel439arena'),'','ordinary practice is the default on every entry');
    if(mode)await page.selectOption('#duel439arena',mode);
    if(bears)await page.check('#duel439beasts');
    await page.locator('#mBtns button').filter({hasText:'Aulus'}).click();
    assert(await T.until(page,'human practice turn',()=>DUEL439.active()&&e94Testing()&&humanTurn()&&
      !S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
    await page.evaluate(()=>document.getElementById('evIntro')?.click());
    if(mode)assert(await T.until(page,'practice controls have the board',()=>{
      document.getElementById('evIntro')?.click();
      const r=cv.getBoundingClientRect();
      return r.width&&document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5)===cv;
    },null,20000));
    if(mode&&!fail)assert(await T.until(page,'painted Roma',()=>ROMA471.active(),null,60000));
    if(mode)assert(requests.length,'selected Roma requested art');
    else assert.equal(requests.length,0,'no new art downloaded in ordinary practice');
    const state=await page.evaluate(()=>{
      draw();
      return {active:!!ROMA471.active(),night:!!S.night,seed:S.seed,count:S.spect.length,
        kits:S.players.map(p=>[p.name,p.cpu]),dice:RNG.s,prior:before471(),
        sections:S.spect.map(sp=>[sp.id,sp.sec]).sort((a,b)=>a[0]-b[0]),
        regular:S.spect.some(sp=>sp.rid==='ticket471'),saving:!!(matchSaveOK()||r102Elig()||rp100RecOK())};
    });
    assert.deepEqual(state.kits,[['Aulus',false],['Cassius',true]]);
    assert.equal(state.seed,793);
    assert.equal(state.active,!!mode&&!fail);
    assert.equal(state.night,mode==='night');
    assert.equal(state.count,mode?32:0);
    assert(!state.saving&&!state.regular);
    assert.deepEqual(state.prior,prior);
    if(mode){
      if(bears){
        const guard=await page.evaluate(()=>{
          const zones=S.npcs.filter(n=>n.t==='bear'&&n.zone&&n.alive&&n.tamedBy==null);
          const expected=zones.reduce((sum,{zone:[r,t,c,u]})=>sum+(t-r+1)*(u-c+1),0);
          const fill=ctx.fill,normal=ctx.fillStyle;
          ctx.fillStyle=ZONE_TINT.bear;
          const tint=ctx.fillStyle;ctx.fillStyle=normal;
          let count=0;
          ctx.fill=function(){if(this.fillStyle===tint)count++;return fill.apply(this,arguments)};
          try{draw()}finally{ctx.fill=fill}
          return {count,expected,zones:zones.length};
        });
        assert.equal(guard.zones,2);
        assert(guard.expected>0&&guard.count>=guard.expected,'guarded bear tiles stay visible');
      }
      opening??=state.dice;
      if(!bears)assert.equal(state.dice,opening,'lighting does not change the dice');
      if(!bears&&process.env.ROMA471_PROFILE==='1'){
        // Informational only. Failed downloads give the ordinary arena with
        // the same 32 people, dice and opening move as Roma Day.
        const timing=await page.evaluate(async()=>{
          const samples=[];
          await __W.frames(3);
          let last=performance.now();
          for(let i=1;i<=60;i++){
            Zoom444.manual(1+1.6*Math.sin(i*Math.PI/60),i===60);
            await new Promise(f=>requestAnimationFrame(f));
            const now=performance.now();samples.push(now-last);last=now;
          }
          await __W.frames(3);draw();
          samples.sort((a,b)=>a-b);
          return {median:samples[29],p95:samples[56],over50:samples.filter(t=>t>50).length,
            frames:samples.length,z:CAM.z,visible:!!ROMA471.active()};
        });
        assert.equal(timing.z,null);
        assert.equal(timing.visible,!fail);
        console.log(engine,fail?'standard, day':mode,'zoom',timing);
      }
      if(!fail){
        const seats=await page.evaluate(()=>{
          const r=cv.getBoundingClientRect(),all=ROMA471.seats();
          return all.map(({id,sec,x,y})=>{
            const clientX=r.left+x,clientY=r.top+y-TW*.225;
            const hit=spectAt91({clientX,clientY});
            return {id,sec,x:clientX,y:clientY,hit:hit?.id,group:hit?.sec,visible:document.elementFromPoint(clientX,clientY)===cv};
          });
        });
        assert.equal(seats.length,state.count);
        assert.deepEqual(seats.map(s=>[s.id,s.sec]).sort((a,b)=>a[0]-b[0]),state.sections,'all fans retain their actual sections');
        for(const s of seats)assert.deepEqual([s.hit,s.group],[s.id,s.sec],'fan '+s.id+' picks the corresponding spectator and section');
        const fan=seats.find(s=>s.visible);
        assert(fan,'a seat is reachable by pointer');
        await page.mouse.move(fan.x,fan.y);
        await page.mouse.click(fan.x,fan.y);
        assert(await T.until(page,'tapped fan identified',id=>document.querySelector('#mToast.show')?.textContent.includes(S.spect.find(s=>s.id===id).name),fan.id));
        assert(await T.until(page,'real spectator hover',id=>HOV91.sp?.id===id,fan.id));
      }
      if(await page.evaluate(()=>S.phase==='choice'))await page.click('#actions [data-act="coin"]');
      assert(await T.until(page,'walk',()=>S.phase==='action'&&humanTurn()&&!S.busy&&!CAM.raf&&HL.size));
      const target=await page.evaluate(()=>{
        const rect=cv.getBoundingClientRect();
        for(const [k,h] of HL){
          if(h.t!=='move'||h.cost!==1)continue;
          const c=center(Math.floor(k/N),k%N),x=rect.left+c.x,y=rect.top+c.y;
          if(document.elementFromPoint(x,y)===cv)return {x,y,k,mv:cur().mv,turn:S.turnNo};
        }
      });
      assert(target,'a visible one-step destination');
      await page.mouse.click(target.x,target.y);
      assert(await T.until(page,'step on the sand',t=>!S.busy&&cur().r*N+cur().c===t.k&&cur().mv===t.mv-1,target));
      if(mode==='day'&&!fail&&!bears){
        await page.click('#actions [data-act="end"]');
        assert(await T.until(page,'Cassius plays and returns control',turn=>S.turnNo>=turn+2&&
          humanTurn()&&!S.busy&&!CUR_MODAL&&ROMA471.active(),target.turn,60000));
      }
    }
    await page.evaluate(()=>menuAsk());
    assert(await T.until(page,'return to menu',()=>!E94T.live&&!E94T.snap&&!$('#mainMenu').hidden));
    assert(await page.evaluate(()=>!ROMA471.active()&&!CLASSES.cc_aulusStudy&&!CLASSES.cc_cassiusStudy));
    assert.deepEqual(await page.evaluate(()=>before471()),prior);
    console.log(scenario||'default',fail?'503 fallback':'ok',state.count,'spectators');
  }
  assert.deepEqual(errors,[]);
  await page.close();
  return opening;
}

(async()=>{
  const url=await serve(file),browser=await chromium.launch();
  try{
    const normal=await exercise(browser,url,false);
    assert.equal(await exercise(browser,url,true),normal,'missing artwork does not alter dice');
    console.log('PASS',engine,'Roma practice, fan hits, player and CPU turns, fallback and cleanup');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
