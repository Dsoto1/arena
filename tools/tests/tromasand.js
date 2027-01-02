/* Regular local events use their actual rules, seats and camera, with or without artwork. */
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
async function run(browser,url){
  const page=await browser.newPage({viewport:{width:1344,height:920},serviceWorkers:'block'});
  const files=[],errors=[];
  let broken=false,slow=0;
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async r=>{
    const u=new URL(r.request().url());
    if(u.origin!==new URL(url).origin||r.request().method()!=='GET')return r.abort();
    if(u.pathname.includes('roma471-')){
      files.push(u.pathname.split('/').pop());
      if(slow)await new Promise(done=>setTimeout(done,slow));
      if(broken&&u.pathname.endsWith('day.webp'))return r.fulfill({status:503,body:''});
    }
    return r.continue();
  });
  await T.boot(page,{seed:439,ls:{flavius_speed111:'fast'}});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(page,90000);
  await page.evaluate(async()=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=false;menuHide();await seedEmpireCrowd();
    window.readSand=()=>{
      draw();
      const seats=ROMA471.seats(),rect=cv.getBoundingClientRect();
      const hit=seats.filter(s=>{
        const pt=CR91.T.transformPoint(new DOMPoint(s.x,s.y-TW*SIZE91*.45));
        return spectAt91({clientX:rect.left+pt.x*rect.width/cv.width,clientY:rect.top+pt.y*rect.height/cv.height})?.id===s.id;
      });
      const ids=S.spect.filter(s=>!s.gone).map(s=>[s.id,s.sec]);
      return {active:ROMA471.active(),hits:hit.length,ids,seats:seats.map(s=>[s.id,s.sec]).sort((a,b)=>a[0]-b[0]),
        turn:ROT89.k,seed:RNG.s,ev:S.evKey,host:S.locIdx};
    };
  });
  assert.deepEqual(files,[],'no upfront downloads');
  await page.evaluate(()=>{
    startEvent({ev:'democritus',loc:6,seed:438,order:[0,1,2,3],opts:{spect:96,mods:false},
      omen:OMENS.find(o=>o.k==='clear'),seats:['soldier','venatore','royalty','amazonia'].map(cls=>({cls,cpu:false}))});
  });
  assert(await T.until(page,'first local turn',()=>{
    document.getElementById('evIntro')?.click();
    if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
    return __W.isTurnReady(true);
  },null,90000));
  assert.equal(await page.evaluate(()=>SPEED),'fast','keep the selected pace through arena loading');
  const opening=await page.evaluate(()=>readSand());
  console.log(engine,'first turn',opening.active,opening.ev,opening.turn,opening.hits,opening.seats.length);
  assert(opening.active);assert.equal(opening.host,6);assert.equal(opening.ids.length,96);
  assert.deepEqual(opening.seats,opening.ids);assert.equal(opening.hits,96);
  assert(files.includes('roma471-day.webp')&&!files.includes('roma471-night.webp'));
  if(process.env.ROMA_SHOTS)await page.screenshot({path:path.join(process.env.ROMA_SHOTS,engine+'-sand.jpg'),quality:90});
  const count=files.length;
  const turns=await page.evaluate(async()=>{
    if(!matchSlotPut('1',matchSnapshot('Arena check')))throw Error('Slot');
    const list=[],first=S.players[0],start=first.start;
    const quality=SETTINGS.quality110,rung=Q110.rung,height=cv.style.height;
    SETTINGS.quality110='low';Q110.refresh();
    if(!lite84On()||ROMA471.active())throw Error('Quality Low ignored');
    SETTINGS.quality110='auto';
    // Auto may lighten the drawing on a slow phone, but never changes the arena in a match.
    for(const step of [3,2,0]){
      Q110.rung=step;Q110.refresh();
      if(lite84On()!==(step===3)||!readSand().active||cv.style.height!==height)throw Error('Auto step '+step+' changed the arena');
    }
    SETTINGS.quality110=quality;Q110.rung=rung;Q110.refresh();
    const bounds=cv.getBoundingClientRect();
    for(const seat of ROMA471.seats()){
      if(!seat.back)continue;
      const edgeY=OY+N*TH-Math.abs(seat.x-OX)*TH/TW;
      const pt=CR91.T.transformPoint(new DOMPoint(seat.x,edgeY-1));
      if(spectAt91({clientX:bounds.left+pt.x*bounds.width/cv.width,clientY:bounds.top+pt.y*bounds.height/cv.height}))
        throw Error('spectator took an edge tile');
    }
    for(const p of S.players)p.cpu=p!==first;
    for(const corner of [[12,12],[0,12],[0,0],[12,0]]){
      first.start=corner;
      const read=readSand();
      list.push([read.turn,read.hits,read.active,read.seed]);
    }
    first.start=start;
    for(const p of S.players)p.cpu=false;
    const ri=S.ri;S.ri=1;
    let shaded=0;
    const fill=ctx.fill;
    try{
      ctx.fill=function(mode){if(mode==='evenodd')shaded++;return fill.apply(this,arguments)};
      draw();
    }finally{ctx.fill=fill;S.ri=ri}
    if(!shaded)throw Error('missing shrinking-zone shade');
    const attended=S.spect[0];attended.gone=true;
    if(readSand().seats.length!==95)throw Error('departed regular still seated');
    attended.gone=false;
    for(const z of [1.25,2.25,1]){Zoom444.manual(z,true);await __W.frames(2)}
    return list;
  });
  assert.deepEqual(turns,[0,1,2,3].map(k=>[k,96,true,opening.seed]));
  assert.equal(files.length,count,'no requests during zoom or rotation');
  // The letters and numbers on the far walls belong to the tiles in front of them in every view.
  // Opposite views read the same wall backwards, and no view may keep another view's letters.
  const plates=await page.evaluate(()=>{
    const first=S.players[0],keep=first.start,pieces=S.npcs,at=S.players.map(p=>p.alive),shots=[];
    for(const p of S.players){p.cpu=p!==first;p.alive=false}
    S.npcs=[];const pillars=S.pillars;S.pillars=[];
    try{
      for(const corner of [[12,12],[0,12],[0,0],[12,0]]){
        first.start=corner;draw();draw();
        const k=TW/101.4,ox=OX-755*k,oy=OY+N*TH/2-602*k,walls=[];
        for(const side of [-1,1])for(const i of [1,2,3,4,5,7,8,9,10,11]){
          const pt=CR91.T.transformPoint(new DOMPoint(ox+(755.5+side*(36.5+50.1*i))*k,oy+(261+25.3*i)*k));
          const d=ctx.getImageData(Math.round(pt.x)-7,Math.round(pt.y)-7,15,15).data;
          walls.push(Array.from({length:225},(_,j)=>d[4*j]+d[4*j+1]+d[4*j+2]));
        }
        shots[ROT89.k]=walls;
      }
    }finally{S.npcs=pieces;S.pillars=pillars;S.players.forEach((p,i)=>{p.cpu=false;p.alive=at[i]});first.start=keep}
    const gap=(a,b)=>a.reduce((n,v,i)=>n+Math.abs(v-b[i]),0)/a.length;
    const wall=(a,b,w,turn)=>[0,1,2,3,4,5,6,7,8,9].reduce((n,i)=>n+gap(a[w*10+i],b[w*10+(turn?9-i:i)]),0)/10;
    return {
      reversed:[[0,2],[1,3]].flatMap(([a,b])=>[0,1].map(w=>[wall(shots[a],shots[b],w,true),wall(shots[a],shots[b],w,false)].map(Math.round))),
      kept:[0,1,2].flatMap(k=>[0,1].map(w=>Math.round(wall(shots[k],shots[3],w,false))))};
  });
  console.log(engine,'plaques',JSON.stringify(plates));
  for(const [turned,same] of plates.reversed)assert(turned<same*.9,'opposite views read the wall backwards '+JSON.stringify(plates));
  for(const d of plates.kept)assert(d>25,'a turned view keeps the painted letters '+JSON.stringify(plates));
  for(broken of [true,false]){
    const reloaded=await page.evaluate(async()=>{
      menuShow();
      if(ROMA471.active())throw Error('stale scene');
      const loading=matchLoad('1');
      if(!S.busy||matchSaveOK())throw Error('unfinished restore was eligible for autosave');
      if(!await loading||S.busy)throw Error('load');
      return readSand();
    });
    assert.equal(reloaded.active,!broken);
    assert.deepEqual(reloaded.ids,opening.ids);
    assert.equal(reloaded.seed,opening.seed);
    if(!broken)assert.equal(reloaded.hits,96);
  }
  const before=files.length;
  await page.evaluate(async()=>{
    const saved=matchSlotGet('1');
    // Replay and online call matchLoad without awaiting it.
    for(const slot of ['rp100','onl']){
      matchSlotPut(slot,saved);
      const restore=matchLoad(slot);
      matchSlotDel(slot);
      SPEED='pause';
      document.getElementById('log').textContent=slot;
      if(!await restore||S.busy||ROMA471.active()||SPEED!=='pause'||
          document.getElementById('log').textContent!==slot)throw Error('asynchronous '+slot+' restore');
    }
  });
  assert.equal(files.length,before,'replay and online restores must be synchronous');
  await page.evaluate(async()=>{
    const restoring=matchLoad('1');
    menuShow();
    if(await restoring||S.busy||!S.over||ROMA471.active()||document.getElementById('mainMenu').hidden)
      throw Error('abandoned restore reopened the board');
  });
  // A slow connection: the game's cover stays down and says why. The plain board is never seen first.
  slow=2500;
  await page.evaluate(()=>{
    menuShow();menuHide();transitUncover();
    window.bare=0;window.slowLoad=matchLoad('1');
    const look=()=>{
      const on=!!document.querySelector('.transit.on');
      if(!ROMA471.active()&&!on)bare++;
      if(!ROMA471.active()||on)requestAnimationFrame(look);else window.lifted=true;
    };
    look();
  });
  await page.waitForFunction(()=>document.querySelector('.transit.on .tlbl')?.textContent==='Opening the arena…',null,{timeout:2000});
  // Other screens ask for the cover to lift while the arena is still on its way.
  assert(await page.evaluate(()=>{transitUncover();return !ROMA471.active()&&!!document.querySelector('.transit.on')}),'the cover waits for the arena');
  assert(await page.evaluate(()=>slowLoad));
  await page.waitForFunction(()=>window.lifted,null,{timeout:5000});
  assert.equal(await page.evaluate(()=>bare),0,'the plain board showed before the arena');
  slow=0;
  assert.deepEqual(errors,[]);
  console.log('PASS',engine,'local Roma, all rotations, 96 fans, zones, zoom, restore and unavailable art\nERRS []');
}
(async()=>{
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html')),browser=await chromium.launch();
  try{await run(browser,url)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
