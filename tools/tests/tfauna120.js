/* v1.20: the six beasts of A36 inside Roma Practice and through the arena cards, on top of tfauna438 (packs, poses, aim on the ordinary sand) and
   troma120 (Roma itself). Practice never spawns beasts on its own: the line-up in Roma is staged here, its moves and wounds are the game's own. */
const assert=require('node:assert/strict');
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const {fauna:{pack,keys},champions}=require('../../src/board/436-fighterpages');
const part=process.env.FAUNA120||'';   /* roma | cards | fail: one part alone */
const roster=[['bear','Ursa',6,2],['bear','Brutum',6,10],['lion','Leo',4,4],['lion','Leaena',8,8],['wolf','Valencia',2,6],['wolf','Moechus',10,6]];

async function open(browser,url,broken){
  const page=await browser.newPage({viewport:{width:1280,height:820},serviceWorkers:'block'}),errors=[],asked=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin!==new URL(url).origin||r.request().method()!=='GET')return r.abort();
    if([pack,champions.pack].some(p=>u.pathname.includes('/'+p+'/'))){const f=u.pathname.split('/').at(-1);asked.push(f);if(broken&&broken.test(f))return r.fulfill({status:404,body:''})}
    return r.continue();
  });
  await T.boot(page,{seed:439});await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(page,90000);
  await page.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=SETTINGS.bases101=false;SETTINGS.fighterDetail='enhanced';applySettings(false);await seedEmpireCrowd();menuShow()});
  return {page,errors,asked};
}
async function roma(page,light){
  await page.click('#mainMenu [data-mm="play"]');
  await page.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
  assert(await T.until(page,'the list',()=>document.querySelectorAll('#mBtns .pick439').length>=10));
  await page.selectOption('#duel439arena',light);
  await page.locator('#mBtns .pick439').filter({hasText:'Aulus'}).first().click();
  assert(await T.until(page,'Roma, '+light,()=>ROMA471.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
  await page.evaluate(async roster=>{
    document.getElementById('evIntro')?.click();
    if(S.phase==='choice')await act(()=>takeChoice(cur(),'coin'));
    S.pillars=[];Object.assign(S.players[0],{r:6,c:6});Object.assign(S.players[1],{r:7,c:4});
    S.npcs=roster.map(([t,name,r,c])=>mkNPC(t,name,r,c));computeHL();render();draw();
  },roster);
}
async function leave(page){
  await page.evaluate(()=>menuAsk());
  assert(await T.until(page,'the menu again',()=>!E94T.live&&!E94T.snap&&!$('#mainMenu').hidden&&!ROMA471.active()));
}

(async()=>{
  const url=await serve(process.argv[2]||'flavius-arena.html'),browser=await chromium.launch();
  try{
    if(!part||part==='roma'){
      const {page,errors,asked}=await open(browser,url);
      for(const light of ['day','night']){
        await roma(page,light);
        assert(await T.until(page,'six beasts',()=>{draw();return S.npcs.every(n=>Wild438.sample(n))&&!Wild438.stats().pending},null,40000));
        const s=await page.evaluate(()=>{
          const bases=on=>{SETTINGS.bases101=on;const g=Foot437.ground,hit=new Set();
            Foot437.ground=function(...a){const n=MINI_CUR;if(!S.npcs.includes(n))return g(...a);const d=ctx.drawImage;
              ctx.drawImage=function(...b){if(!Foot437.aim.shadow)hit.add(n);return d.apply(this,b)};try{return g(...a)}finally{ctx.drawImage=d}};
            try{draw()}finally{Foot437.ground=g}return hit.size};
          const on=bases(true),off=bases(false),r=cv.getBoundingClientRect();
          return {night:!!S.night,on,off,
            fans:ROMA471.seats().filter(s=>spectAt91({clientX:r.left+s.x,clientY:r.top+s.y-TW*.225})?.id===s.id).length,
            aim:S.npcs.filter(n=>{const m=center(n.r,n.c),t=pick({clientX:r.left+m.x,clientY:r.top+m.y});return t&&npcAt(t.r,t.c)===n}).length};
        });
        assert.deepEqual(s,{night:light==='night',on:6,off:0,fans:32,aim:6});
        const before=asked.length;
        await page.evaluate(async()=>{for(const z of [1.35,1.75,2.1,2.4,1.7,1.2,1]){Zoom444.manual(z,true);draw();await __W.frames(3)}});
        assert.equal(asked.length,before,'zooming asks for no beast picture');
        /* the game's own moves: each beast goes for the nearer fighter; then each is wounded to death */
        const seen=await page.evaluate(async()=>{
          const seen={},tick=setInterval(()=>{for(const n of S.npcs){const p=Wild438.sample(n)?.pose;if(p)(seen[n.key]=seen[n.key]||{})[p.replace(/\d/,'')]=1}},25);
          const P=S.players;for(const p of P){p.hp.head=p.hp.torso=99}
          try{for(const n of [...S.npcs]){const near=P.reduce((a,b)=>cheb(n,a)<=cheb(n,b)?a:b);near.cpu=true;await npcAct(n,near)}
            await __W.until(()=>!Wild438.stats().pending,'pictures',20000)}finally{clearInterval(tick)}
          return {n:Object.keys(seen).length,walk:Object.values(seen).filter(p=>p.walk).length,attack:Object.values(seen).filter(p=>p.attack).length};
        });
        assert.equal(seen.n,6);assert(seen.walk>=3&&seen.attack>=3,'they walk and strike: '+JSON.stringify(seen));
        await page.evaluate(()=>{for(const n of S.npcs)hurtNPC(n,99,S.players[0],'');draw()});
        assert(await T.until(page,'six bodies on the sand',()=>{const d=CV107.stats.d3;draw();return S.npcs.length===6&&S.npcs.every(n=>!n.alive)&&CV107.stats.d3-d===6&&!Wild438.stats().pending},null,30000));
        const e=await page.evaluate(async()=>{await __W.frames(5);const w=Wild438.stats();
          const r=cv.getBoundingClientRect();return {ok:w.peak>0&&w.peak<=w.limit,errors:w.errors,failed:!!w.failed,peak:w.peak,
            fans:ROMA471.seats().filter(s=>spectAt91({clientX:r.left+s.x,clientY:r.top+s.y-TW*.225})?.id===s.id).length,roma:ROMA471.active()}});
        assert.deepEqual([e.ok,e.errors,e.failed,e.fans,e.roma],[true,0,false,32,true]);
        if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'/bodies-'+light+'.png'});
        await leave(page);console.log('ok   Roma, '+light+': aim, bases, zoom, '+JSON.stringify(seen)+', six bodies, peak '+e.peak);
      }
      assert(keys.every(k=>asked.includes(k+'-rest.webp')));assert.deepEqual(errors,[]);await page.close();
    }
    if(!part||part==='cards'){
      const {page,errors,asked}=await open(browser,url);
      await page.evaluate(()=>{menuHide();startEvent({ev:'democritus',loc:6,seed:438,order:[0,1,2,3],opts:{spect:4,mods:false},
        seats:['soldier','venatore','royalty','amazonia'].map(cls=>({cls,cpu:false}))})});
      assert(await T.until(page,'Democritus opens',()=>{document.getElementById('evIntro')?.click();
        if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
        return __W.isTurnReady(true)&&S.npcs.every(n=>Wild438.ready(bst100Key(n))===true)},null,60000));
      const wild=await page.evaluate(()=>S.npcs.map(n=>bst100Key(n)));
      for(const k of ['valencia','moechus','ursa','brutum'])assert.equal(asked.includes(k+'-rest.webp'),wild.includes(k),k);
      assert(!asked.some(f=>/^(leo|leaena)-/.test(f)),'no lion before a card');
      await page.evaluate(()=>{spawnNPC('lion','Leo',[6,6]);spawnNPC('lion','Leaena',[6,8]);spawnNPC('lion','Leo',[4,4]);render();draw()});
      assert(await T.until(page,'both lions',()=>{draw();const l=S.npcs.filter(n=>n.t==='lion');return l.length===2&&l.every(n=>Wild438.sample(n))},null,40000));
      assert(asked.includes('leo-rest.webp')&&asked.includes('leaena-rest.webp'));assert.deepEqual(errors,[]);await page.close();
      console.log('ok   Democritus opens with '+wild.join(' ')+'; the lions come with their cards, each once');
    }
    if(!part||part==='fail')for(const [name,broken] of [['the whole pack',/./],['one beast',/^ursa-/]]){
      const {page,errors}=await open(browser,url,broken);await roma(page,'day');
      const r=await page.evaluate(async()=>{await __W.until(()=>{draw();return !Wild438.stats().pending},'settled',30000).catch(()=>0);
        for(const n of S.npcs)n.alive=n.key==='Ursa';const u=S.npcs.find(n=>n.key==='Ursa');
        S.players[1].cpu=true;const hp=u.hp;hurtNPC(u,1,S.players[0],'');await npcAct(u,S.players[1]);draw();return {roma:ROMA471.active(),hurt:u.hp<hp,pos:u.alive}});
      assert.deepEqual(r,{roma:true,hurt:true,pos:true},name);assert.deepEqual(errors,[],name);await page.close();
      console.log('ok   without the pictures of '+name+' the beasts still fight in Roma');
    }
    console.log('PASS',engine,'the six beasts in Roma, from cards and without their pictures');console.log('ERRS []');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
