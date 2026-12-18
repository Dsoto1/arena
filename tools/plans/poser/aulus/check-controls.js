// Exercise the live settings and manual handoff outside any timed run.
// An optional output directory saves screenshots for visual inspection.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const url=new URL(process.argv[2]||'http://127.0.0.1:8041/');
assert.equal(url.hostname,'127.0.0.1');
url.search='?play';
const out=process.argv[3];

(async()=>{
  const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas']});
  const errors=[];
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
    const capture=async file=>{
      if(!out)return;
      fs.mkdirSync(out,{recursive:true});
      await p.screenshot({path:path.join(out,file+'.png')});
    };
    const state=()=>p.evaluate(()=>[S.turnNo,cur().id,S.phase,S.players.map(
      v=>[v.name,v.r,v.c,v.wR?.key,v.wL?.key,v.hp,v.ap])]);
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.AULUS_READY&&AULUS_MATCH.status().done&&humanTurn()&&
      !S.busy&&S.phase==='action'&&!CUR_MODAL);
    const before=await state();
    await p.click('#matchOptions');
    const panel=await p.locator('#matchPanel').boundingBox();
    assert(panel.x>=0&&panel.x+panel.width<=390&&panel.y+panel.height<=844);
    await capture('options');
    const switchTo=async name=>{
      await p.selectOption('#matchQuality',name);
      await p.waitForFunction(()=>!document.querySelector('#matchQuality').disabled);
      assert.deepEqual(await state(),before);
    };
    const stats=()=>p.evaluate(()=>AULUS_RENDER.stats());
    assert.equal((await stats()).quality,'enhanced');
    // Reject a single new page, leaving the current match and tier intact.
    await p.route('**/standard-aulus-idle.webp',r=>r.fulfill({status:503,body:''}),{times:1});
    await switchTo('standard');
    assert.equal((await stats()).quality,'enhanced');
    assert.equal(await p.inputValue('#matchQuality'),'enhanced');
    assert.match(await p.innerText('#matchFeedback'),/Unable/);
    for(const name of ['standard','ultra','enhanced']){
      await switchTo(name);
      const s=await stats();
      assert.equal(new URL(p.url()).searchParams.get('quality'),name);
      assert.equal(s.quality,name);
      assert.equal(s.pages,2);
      assert.equal(s.errors,0);
    }
    await p.press('#matchQuality','Escape');
    assert(await p.isHidden('#matchPanel'));
    const move=await p.evaluate(async()=>{
      const actor=cur();
      S.mode='move';
      computeHL();
      if(!HL.has(7*N+6)||HL.has(7*N+7))throw Error('Move budget changed');
      command(actor.id,{k:'tile',r:7,c:6,mode:'move'});
      const end=performance.now()+16000;
      while(S.busy&&performance.now()<end)await new Promise(r=>setTimeout(r,40));
      return [actor.r,actor.c,S.busy];
    });
    assert.deepEqual(move,[7,6,false]);
    console.log('Manual move, rollback and live detail changes passed');
    await p.setViewportSize({width:1440,height:900});
    await p.click('#matchOptions');
    await p.selectOption('#matchPlayers','8');
    await p.click('#matchRestart');
    await p.waitForURL('**/*players=8*');
    await p.locator('#matchManual').waitFor();
    assert.equal(await p.innerText('#matchManual'),'Take over');
    await p.click('#matchManual');
    await p.waitForFunction(()=>AULUS_MATCH.status().done&&humanTurn()&&!S.busy&&!CUR_MODAL);
    const lineup=await p.evaluate(()=>{
      const gear=v=>[AULUS_MATCH.gearKey(v.wR.key),AULUS_MATCH.gearKey(v.wL.key),v.ap];
      return {seats:S.players.map(gear),colors:new Set(S.players.map(v=>v.color)).size,
        missile:missileOf({w:S.players[7].wR,thr:true},2),
        storage:[!!window.indexedDB,!!window.BroadcastChannel,window.localStorage instanceof Storage]};
    });
    assert.equal(lineup.seats.length,8);
    assert.equal(lineup.colors,8);
    assert.equal(lineup.missile,'axe');
    assert.deepEqual(lineup.storage,[false,false,false]);
    for(const [i,kit] of lineup.seats.entries())assert.deepEqual(kit,lineup.seats[i%2]);
    await p.waitForTimeout(5200);
    await capture('arena');
    await p.click('#matchSwap');
    await p.waitForURL('**/*lead=aulus*');
    await p.locator('#matchManual').waitFor();
    await p.click('#matchManual');
    assert.equal((await state())[3][0][0],'Aulus');
    await p.click('#matchClose');
    assert.equal(await p.locator('#duelReview').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Eight seats, kit parity, storage isolation and lead swap passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
