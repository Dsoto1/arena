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
  await pg.waitForFunction(()=>document.getElementById('angle').textContent==='90°');
  await pg.evaluate(()=>document.fonts.ready);
  await pg.waitForFunction(()=>duel.duration===18 && duel.readyState>=2);
  const pauseAt=target=>pg.waitForFunction(t=>duel.paused&&!duel.seeking&&Math.abs(duel.currentTime-t)<.01,target);
  for(const start of [0,6,12]){
    await pg.click('[data-second="'+start+'"]');
    await pg.waitForFunction(t=>!duel.paused&&!duel.seeking&&duel.currentTime>=t,start);
    const hit=[31,27,24][start/6];
    for(const [stop,frame] of [['release',12],['flight',Math.round((12+hit)/2)],['impact',hit],['counter',85]]){
      await pg.click('[data-stop="'+stop+'"]');
      const target=start+(frame+.5)/24;
      await pauseAt(target);
      assert.equal(await pg.getAttribute('#angles [aria-pressed=true]','data-second'),String(start));
      assert.equal(await pg.getAttribute('#moments [aria-pressed=true]','data-stop'),stop);
      if(stop==='release')for(const step of [1,-1]){
        await pg.click('[data-step="'+step+'"]');
        await pauseAt(target+(step===1?1/24:0));
      }
    }
  }
  await pg.click('a[href="#inspection"]');
  assert.equal(await pg.getAttribute('#poses [aria-pressed=true]','data-key'),'release');
  await pg.click('[data-key="open"]');
  await pg.evaluate(()=>draw());
  assert.equal(await pg.getAttribute('#poses [aria-pressed=true]','data-key'),'open');
  await pg.click('#next');
  await pg.waitForFunction(()=>document.getElementById('angle').textContent==='135°');
  await pg.locator('#piece').press('ArrowRight');
  await pg.waitForFunction(()=>document.getElementById('angle').textContent==='Back');
  await pg.click('#previous');
  await pg.waitForFunction(()=>document.getElementById('angle').textContent==='135°');
  await pg.click('#compare');
  for(const actor of ['trajan','damnatio']){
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
   const count=[],anchor=[],castBase=[];
   const cords=await load('grips1/damnatio-sockets.json');
   const actorCells=(await load('cast1/damnatio-ultra.json')).cells.damnatio;
   const sockets=await load('grips1/trajan-sockets.json');
   const cells=(await load('cast1/trajan-ultra.json')).cells.trajan;
   // Recover the actual tile scale and base of the drawn figure independently of the layout.
   const blit=ctx.drawImage;
   let rect;
   ctx.drawImage=function(...args){rect=args.slice(5);return blit.apply(this,args)};
   const val=async k=>{
    const target=document.querySelector('[data-key="'+k+'"]');
    target.click();await draw();
    if(document.documentElement.scrollWidth>innerWidth)throw Error('Wide page');
   };
   const temp=document.createElement('canvas');temp.width=152;temp.height=136;
   const c=temp.getContext('2d',{willReadFrequently:true});
   for(const actor of ['damnatio','trajan']){
     await val(actor);
     const token=document.querySelector('#fighters [aria-pressed=true] img');
     if(!token.naturalWidth||token.src!==el('token').href)throw Error('Missing token for '+actor);
     for(const k of [...document.querySelectorAll('#kits button')].map(x=>x.dataset.key)){
      await val(k);
      for(const pos of [...document.querySelectorAll('#poses button')].map(x=>x.dataset.key)){
       await val(pos);
       const ranged=actor==='trajan'&&k==='stock'&&['ready','thrust','follow'].includes(pos);
       for(const distance of ranged?['near','far']:[null]){
        if(distance)await val(distance);
        for(let i=0;i<8;i++){
         face=i;await draw();
         c.clearRect(0,0,152,136);c.drawImage(piece,0,0,152,136);
         let pix=c.getImageData(0,0,152,136).data,edges=0,pixels=0;
         for(let j=3;j<pix.length;j+=4){
          const x=(j>>2)%152,y=Math.floor((j>>2)/152);
          if(pix[j]>32){pixels++;if(!x||!y||x===151||y===135)edges++}
         }
         if(actor==='damnatio'&&k==='stock'){
           const key={guard:'0',step:'w2',ready:'47',snap:'51',release:'52',open:'53',follow:'56',return:'59'}[pos];
           const [,,,w,,ax,ay,unit]=actorCells[key][i];
           const scale=rect[2]/w,tw=unit*scale,x=rect[0]+ax*scale,y=rect[1]+ay*scale;
           if(pos==='guard')castBase[i]={tw,x,y};
           const ref=castBase[i];
           if(Math.hypot(tw-ref.tw,x-ref.x,y-ref.y)>1e-6)throw Error('Camera moved at '+pos+' '+i);
           const tool=Sling.pose(cords[key],i,key);
           if(!tool.pouch||!tool.grip)throw Error('Sling missing at '+pos+' '+i);
           if(pos==='release'&&!tool.stone)throw Error('Early release');
           if(['open','follow','return'].includes(pos)&&tool.stone)throw Error('Stone still seated at '+pos);
           for(const pt of [tool.pouch,tool.grip,tool.loose,tool.stone].filter(Boolean)){
             const u=x+tw*pt.x,v=y+tw*pt.y;
             if(!(u>=6&&u<=piece.width-6&&v>=6&&v<=piece.height-6))throw Error('Sling outside viewer '+pos+' '+i);
             if(!ctx.getImageData(u-5,v-5,11,11).data.some((val,j)=>j%4===3&&val>32))throw Error('Sling missing '+pos+' '+i);
           }
         }
         if(actor==='trajan'&&k==='stock'){
          const key={guard:'0',step:'w2',ready:'47',thrust:distance==='near'?'53':'52',follow:'59'}[pos];
          const [,,,w,,ax,ay,unit]=cells[key][i];
          const scale=rect[2]/w,tw=unit*scale,x=rect[0]+ax*scale,y=rect[1]+ay*scale;
          const weapon=Hasta.pose(sockets[key],i,key,distance==='near'?1:2);
          for(const end of [weapon.tip,weapon.butt]){
           const u=x+tw*end.x,v=y+tw*end.y;
           if(!(u>=5&&u<=piece.width-5&&v>=5&&v<=piece.height-5))throw Error('Spear outside viewer '+pos+' '+i);
           if(!ctx.getImageData(u-4,v-4,9,9).data.some((val,j)=>j%4===3&&val>32))throw Error('Spear missing '+pos+' '+i);
          }
          if(distance==='near')anchor[i]={x,y,tw,tip:weapon.tip};
          if(distance==='far'){
           const a=anchor[i];
           if(Math.hypot(x-a.x,y-a.y,tw-a.tw)>1e-6)throw Error('Base or scale moved between ranges '+i);
           if(Math.hypot(weapon.tip.x-a.tip.x,weapon.tip.y-a.tip.y)<(pos==='thrust' ? .25 : .02))throw Error('Same reach '+i);
          }
         }
         count.push([actor,k,pos,i,pixels,edges,distance]);
        }
       }
      }
     }
   }
   ctx.drawImage=blit;
   return count;
  });
  // Framing the full spear leaves fewer body pixels at some angles.
  const faults=test.filter(([actor,kit,,,pixels,edges])=>pixels<(actor==='trajan'&&kit==='stock'?600:1350)||edges>0);
  console.log(engine,test.length,'poses tested, faults',faults.slice(0,5));
  assert.equal(test.filter(row=>row[0]==='damnatio').length,80);
  assert(await pg.evaluate(()=>images.size<=8));
  assert.equal(test.length,160);assert.deepEqual(faults,[]);
  await pg.click('summary');
  await pg.waitForFunction(()=>document.querySelector('details img').naturalWidth>0);
  for(const width of [768,390,320]){
    await pg.setViewportSize({width,height:850});
    for(const actor of ['damnatio','trajan']){
      await pg.click('[data-key="'+actor+'"]');
      await pg.click('[data-key="'+(actor==='damnatio'?'release':'far')+'"]');
      if(actor==='trajan'){
        assert.equal(await pg.getAttribute('#poses [aria-pressed=true]','data-key'),'thrust');
        await pg.click('[data-key="near"]');
        assert.equal(await pg.getAttribute('#ranges [aria-pressed=true]','data-key'),'near');
      }
      assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await pg.click('[data-key="empty"]');
      await pg.evaluate(()=>draw());
      assert.equal(await pg.getAttribute('#poses [aria-pressed=true]','data-key'),'guard');
    }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
