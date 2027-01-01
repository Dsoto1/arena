/* v1.20: Roma through the real Practice picker, on top of troma471. Every fighter on the list enters Roma, by day and by night, against another one;
   leaving gives the pictures and canvases back however often it is entered; each picture failing on its own (missing, damaged, wrong) leaves a playable
   ordinary board; and the same computer duel ends each turn the same with and without the painting. */
const assert=require('node:assert/strict');
const file=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const {chromium,engine}=require('./_browser');
const T=require('./_wait'),serve=require('../perf95/serve');
const part=process.env.ROMA120||'';   /* cast | fail | dice: one part alone */

async function open(browser,url,broken){
  const page=await browser.newPage({viewport:{width:1280,height:820},serviceWorkers:'block'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
  await page.route('**/*',async r=>{
    const u=new URL(r.request().url());
    if(u.origin!==new URL(url).origin||r.request().method()!=='GET')return r.abort();
    if(broken.file&&u.pathname.endsWith(broken.file)){
      if(broken.how==='missing')return r.fulfill({status:404,body:''});
      if(broken.how==='damaged')return r.fulfill({status:200,contentType:'image/webp',body:Buffer.alloc(4000,7)});
      if(broken.how==='cut')return r.abort('connectionreset');
      return r.fulfill({status:200,contentType:'application/json',body:'{"size":120,"places":[],"meta":[],"box":{"count":0,"indices":[]},"rails":[]}'});
    }
    return r.continue();
  });
  await page.addInitScript(()=>{
    /* every canvas and decoded picture ever made here, to weigh what is still held */
    window.__c=[];window.__b=[];
    const make=document.createElement;document.createElement=function(n){const e=make.apply(this,arguments);if(String(n).toLowerCase()==='canvas')__c.push(new WeakRef(e));return e};
    if(window.createImageBitmap){const cib=window.createImageBitmap;window.createImageBitmap=async function(){const b=await cib.apply(this,arguments);__b.push(b);return b}}
    window.__held=()=>({plates:__b.filter(b=>b.width>=1500).length,
      canvas:+(__c.reduce((n,r)=>{const c=r.deref();return n+(c?c.width*c.height*4:0)},0)/1048576).toFixed(1)});
  });
  await T.boot(page,{seed:439});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
  await T.ready(page,90000);
  await page.evaluate(async()=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=false;await seedEmpireCrowd();menuShow();
  });
  return {page,errors};
}
async function enter(page,arena,i,j,watch){
  await page.click('#mainMenu [data-mm="play"]');
  await page.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
  assert(await T.until(page,'the list',()=>document.querySelectorAll('#mBtns .pick439').length>=10));
  if(arena)await page.selectOption('#duel439arena',arena);
  const cpus=await page.locator('#duel439cpu option').evaluateAll(l=>l.map(o=>o.value).filter(Boolean));
  if(j!=null)await page.selectOption('#duel439cpu',cpus[j%cpus.length]);
  const b=page.locator('#mBtns .pick439').nth(i),name=(await b.locator('.name439').innerText().catch(()=>b.innerText())).split('\n')[0];
  await b.click();
  assert(await T.until(page,'the first turn · '+name,()=>DUEL439.active()&&e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
  await page.evaluate(()=>{document.getElementById('evIntro')?.click();draw()});
  if(watch)assert(await T.until(page,'Roma · '+name,()=>ROMA471.active()));
  return {name,cpus:cpus.length};
}
async function leave(page){
  await page.evaluate(()=>menuAsk());
  assert(await T.until(page,'the menu again',()=>!E94T.live&&!E94T.snap&&!$('#mainMenu').hidden));
  assert(await page.evaluate(()=>!ROMA471.active()&&!ROMA471.seats().length));
}

(async()=>{
  const url=await serve(file),browser=await chromium.launch();
  try{
    if(!part||part==='cast'){
      const {page,errors}=await open(browser,url,{}),held=[],cdp=engine==='chromium'?await page.context().newCDPSession(page):null;let n=10;
      for(let i=0;i<n;i++){
        const light=i%2?'night':'day',g=await enter(page,light,i,(i+3)%10===i?(i+4)%10:(i+3)%10,true);
        if(i===0)n=g.cpus;
        const s=await page.evaluate(()=>{
          draw();const r=cv.getBoundingClientRect(),seats=ROMA471.seats();
          return {fans:S.spect.length,night:!!S.night,k:ROT89.k,
            hit:seats.filter(s=>spectAt91({clientX:r.left+s.x,clientY:r.top+s.y-TW*.225})?.id===s.id).length,
            cls:S.players.map(p=>p.cls),alive:S.players.every(p=>p.alive),held:__held()};
        });
        assert.deepEqual([s.fans,s.hit,s.night,s.k,s.alive],[32,32,light==='night',3,true],g.name);
        assert.notEqual(s.cls[0],s.cls[1]);
        await leave(page);
        if(cdp)await cdp.send('HeapProfiler.collectGarbage');
        held.push(await page.evaluate(()=>__held()));
        console.log('ok   '+g.name+' · '+light+' · in Roma '+JSON.stringify(s.held)+' · after '+JSON.stringify(held[i]));
      }
      assert.equal(n,10,'eight printed fighters, Aulus and Cassius');
      assert(held.every(h=>h.plates===0),'no Roma picture is kept after leaving');
      const early=Math.max(...held.slice(0,4).map(h=>h.canvas)),late=held[n-1].canvas;
      if(cdp)assert(late<=early+24,'canvases do not pile up: '+early+' → '+late+' MiB');
      assert.deepEqual(errors,[]);await page.close();
    }
    if(!part||part==='fail'){
      const broken={},{page,errors}=await open(browser,url,broken);
      for(const [f,how] of [['roma471-v1.json','missing'],['roma471-v1.json','wrong'],['roma471-night.webp','cut'],['roma471-seats.webp','damaged'],['roma471-box.webp','missing']]){
        Object.assign(broken,{file:f,how});
        await enter(page,'night',0,null,false);
        const s=await page.evaluate(async()=>{
          const t={active:ROMA471.active(),fans:S.spect.length,night:!!S.night,held:__held().plates};
          if(S.phase==='choice')document.querySelector('#actions [data-act="coin"]')?.click();
          document.querySelector('#actions [data-act="end"]')?.click();return t;
        });
        assert.deepEqual(s,{active:false,fans:32,night:true,held:0},f+' '+how);
        assert(await T.until(page,'the turn passes',()=>S.turnNo>=2||cur()===S.players[1]));
        await leave(page);console.log('ok   '+f+' '+how+' → the ordinary arena, playable');
      }
      broken.file='';
      await enter(page,'night',0,null,true);await leave(page);console.log('ok   and Roma again once the pictures arrive');
      assert.deepEqual(errors,[]);await page.close();
    }
    if(!part||part==='dice'){
      const run=async miss=>{
        const {page,errors}=await open(browser,url,miss?{file:'roma471-day.webp',how:'missing'}:{});
        await enter(page,'day',0,null,!miss);
        await page.evaluate(()=>{window.__t=[];
          BUS.on('phase',e=>e.to==='choice'&&__t.push([S.turnNo,S.cur,RNG.s,S.players.map(p=>[p.r,p.c,p.hp,p.ap,p.alive])]));
          return seatToggle(S.players[0])});
        assert(await T.until(page,'eight computer turns',()=>S.turnNo>=9||S.over,null,90000));
        const t=await page.evaluate(()=>__t.slice(0,7));
        assert.equal(await page.evaluate(()=>ROMA471.active()),!miss);
        assert.deepEqual(errors,[]);await page.close();return t;
      };
      const [a,b]=await Promise.all([run(false),run(true)]);
      assert(a.length>=5,'turns were recorded: '+a.length);assert.deepEqual(a,b);
      console.log('ok   '+a.length+' computer turns, dice and fighters the same with and without the painting');
    }
    console.log('PASS',engine,'Roma for every fighter, memory, broken pictures, same rules');console.log('ERRS []');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
