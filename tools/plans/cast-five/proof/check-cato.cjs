// Point at the assembled review on a local server. No access to the game or saves.
const assert=require('node:assert/strict'),pw=require('playwright');
(async()=>{
 const url=new URL(process.argv[2]);
 assert(url.protocol==='http:'&&url.hostname==='127.0.0.1');
 const engine=process.argv[3]||'chromium';
 assert(['chromium','webkit'].includes(engine));
 const browser=await pw[engine].launch();
 try{
  const pg=await browser.newPage({viewport:{width:1280,height:940},deviceScaleFactor:1});
  const errors=[];
  pg.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push('http '+r.status()+' '+r.url())});
  pg.on('pageerror',e=>errors.push(e.message));
  pg.setDefaultTimeout(45000);
  await pg.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  await pg.goto(url.href);
  await pg.waitForFunction(()=>document.getElementById('angle').textContent==='315°');
  await pg.evaluate(()=>document.fonts.ready);
  await pg.waitForFunction(()=>duel.duration===18 && duel.readyState>=2);
  const pauseAt=target=>pg.waitForFunction(t=>duel.paused&&!duel.seeking&&Math.abs(duel.currentTime-t)<.01,target);
  for(const start of [0,6,12]){
    await pg.click('[data-second="'+start+'"]');
    await pg.waitForFunction(t=>!duel.paused&&!duel.seeking&&duel.currentTime>=t,start);
    for(const stop of [0,3]){
      await pg.click('[data-stop="'+stop+'"]');
      const target=start+stop+13.5/24;
      await pauseAt(target);
      assert.equal(await pg.getAttribute('#angles [aria-pressed=true]','data-second'),String(start));
      for(const step of [-1,1]){
        await pg.click('[data-step="'+step+'"]');
        await pauseAt(target+(step===-1?-1/24:0));
      }
    }
  }
  await pg.click('a[href="#inspection"]');
  await pg.click('#next');
  await pg.waitForFunction(()=>document.getElementById('angle').textContent==='Front');
  await pg.locator('#piece').press('ArrowRight');
  await pg.waitForFunction(()=>document.getElementById('angle').textContent==='45°');
  await pg.click('#previous');
  await pg.waitForFunction(()=>document.getElementById('angle').textContent==='Front');
  await pg.click('#compare');
  for(const actor of ['thraex','cato']){
    await pg.click('[data-key="'+actor+'"]');
    await pg.waitForFunction(()=>{
      const token=document.querySelector('#token img');
      return token.naturalWidth&&token.src===document.querySelector('#fighters [aria-pressed=true] img').src;
    });
    assert(await pg.locator('#token img').isVisible());
    assert(!await pg.locator('#kitPanel').isVisible());
  }
  await pg.click('#compare');
  const test=await pg.evaluate(async()=>{
   const count=[];
   const val=async k=>{
    const target=document.querySelector('[data-key="'+k+'"]');
    target.click();await draw();
    if(document.documentElement.scrollWidth>innerWidth)throw Error('Wide page');
   };
   const temp=document.createElement('canvas');temp.width=152;temp.height=136;
   const c=temp.getContext('2d',{willReadFrequently:true});
   for(const actor of ['cato','thraex']){
     await val(actor);
     const token=document.querySelector('#fighters [aria-pressed=true] img');
     if(!token.naturalWidth||token.src!==el('token').href)throw Error('Missing token for '+actor);
     for(const k of [...document.querySelectorAll('#kits button')].map(x=>x.dataset.key)){
      await val(k);
      for(const pos of [...document.querySelectorAll('#poses button')].map(x=>x.dataset.key)){
       await val(pos);
       for(let i=0;i<8;i++){
        face=i;await draw();
        c.clearRect(0,0,152,136);c.drawImage(piece,0,0,152,136);
        let pix=c.getImageData(0,0,152,136).data,edges=0,pixels=0;
        for(let j=3;j<pix.length;j+=4){
         const x=(j>>2)%152,y=Math.floor((j>>2)/152);
         if(pix[j]>32){pixels++;if(!x||!y||x===151||y===135)edges++}
        }
        count.push([actor,k,pos,i,pixels,edges]);
       }
      }
     }
   }
   return count;
  });
  const faults=test.filter(row=>row[4]<1350||row[5]>0);
  console.log(engine,test.length,'poses tested, faults',faults.slice(0,5));
  assert.equal(test.filter(row=>row[0]==='cato').length,64);
  assert(await pg.evaluate(()=>images.size<=8));
  assert.equal(test.length,208);assert.deepEqual(faults,[]);
  await pg.click('summary');
  await pg.waitForFunction(()=>document.querySelector('details img').naturalWidth>0);
  for(const width of [768,390,320]){
    await pg.setViewportSize({width,height:850});
    for(const actor of ['cato','thraex']){
      await pg.click('[data-key="'+actor+'"]');
      await pg.click('[data-key="'+(actor==='cato'?'cut':'block')+'"]');
      assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await pg.click('[data-key="empty"]');
      await pg.evaluate(()=>draw());
      assert.equal(await pg.getAttribute('#poses [aria-pressed=true]','data-key'),'guard');
    }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
