// Point at the assembled review on a local server. No access to the game or saves.
const assert=require('node:assert/strict'),pw=require('playwright');
(async()=>{
 const url=new URL(process.argv[2]);
 assert(url.protocol==='http:'&&url.hostname==='127.0.0.1');
 const browser=await pw.chromium.launch();
 try{
  const pg=await browser.newPage({viewport:{width:1280,height:940},deviceScaleFactor:1});
  const errors=[];
  pg.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push('http '+r.status()+' '+r.url())});
  pg.on('pageerror',e=>errors.push(e.message));
  pg.setDefaultTimeout(45000);
  await pg.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  await pg.goto(url.href);
  await pg.waitForFunction(()=>document.getElementById('angle').textContent);
  await pg.evaluate(()=>document.fonts.ready);
  await pg.waitForFunction(()=>duel.duration===18 && duel.readyState>=2);
  for(const start of [0,3,6,12]){
    await pg.click('[data-second="'+start+'"]');
    await pg.waitForFunction(t=>!duel.paused&&!duel.seeking&&duel.currentTime>=t,start);
    for(const stop of [0,3]){
      await pg.click('[data-stop="'+stop+'"]');
      const target=Math.floor(start/6)*6+stop+13.5/24;
      await pg.waitForFunction(t=>duel.paused&&!duel.seeking&&Math.abs(duel.currentTime-t)<.025,target);
    }
  }
  await pg.waitForFunction(()=>compare.duration===7&&compare.readyState>=2);
  for(const t of [.875,4.625]){
    await pg.click('[data-time="'+t+'"]');
    await pg.waitForFunction(t=>compare.paused&&!compare.seeking&&Math.abs(compare.currentTime-t)<.025,t);
  }
  const test=await pg.evaluate(async()=>{
   const count=[];
   const val=async k=>{
    let target=document.querySelector('[data-key="'+k+'"]');
    target.click();await draw();
    if(document.documentElement.scrollWidth>innerWidth)throw Error('Wide page');
   };
   for(let actor of ['thraex','varinius']){
     await val(actor);
     for(let k of [...document.querySelectorAll('#kits button')].map(x=>x.dataset.key)){
      await val(k);
      for(let pos of [...document.querySelectorAll('#poses button')].map(x=>x.dataset.key)){
       await val(pos);
       for(let i=0;i<8;i++){
        face=i;await draw();
        let temp=document.createElement('canvas');temp.width=152;temp.height=136;
        const c=temp.getContext('2d');c.drawImage(piece,0,0,152,136);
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
  let faults=test.filter(row=>row[4]<1350||row[5]>0);console.log(test.length,'tested, faults',faults.slice(0,5));
  await pg.evaluate(async()=>{fighter='thraex';face=5;kit='stock';pose='block';controls();await draw();document.querySelector('#inspection').scrollIntoView()});
  await pg.setViewportSize({width:390,height:850});
  await pg.evaluate(()=>{scrollTo(0,0)});
  assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await pg.locator('[data-key="empty"]').click();
  await pg.evaluate(async()=>{await draw();document.querySelector('#inspection').scrollIntoView()});
  assert.equal(test.length,200);assert.deepEqual(errors,[]);assert.deepEqual(faults,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
