// Run against the standalone study served over HTTP. Never opens the game.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:3976/tools/plans/portraits/';
const engine=process.env.PW_BROWSER==='webkit'?webkit:chromium;
(async()=>{
 const b=await engine.launch(),p=await b.newPage({viewport:{width:390,height:844},acceptDownloads:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
 p.on('request',r=>{if(new URL(r.url()).origin!==new URL(url).origin)errors.push(r.url())});
 p.setDefaultTimeout(40000);
 if(process.env.NO_WORKER)await p.addInitScript(()=>{window.Worker=undefined});
 try{
  const idle=async()=>p.waitForFunction(()=>document.querySelector('#face[data-look][aria-busy=false]')!=null);
  const hash=()=>p.locator('#face').getAttribute('data-look');
  const touch=async s=>{await p.locator(s).click();await idle()};
  const edit=async (k,v)=>touch('button[data-key="'+k+'"][data-value="'+v+'"]');
  const sameFrame=async()=>p.locator('#face').evaluate(c=>c.toDataURL());
  const noBeard=async()=>assert.equal(await p.locator('button[data-key=beard]').count(),0);
  const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg',quality:90,fullPage:true})};
  await p.goto(url);await idle();await p.evaluate(()=>document.fonts.ready);
  const first=await hash();
  assert.match(first,/^lucia\./);
  await edit('tab','Hair');await noBeard();
  assert.equal(await p.locator('[aria-label="Natural hair"] button').count(),10);
  assert.equal(await p.locator('[aria-label="Optional dyes"] button').count(),6);
  await edit('hair',12);assert.equal((await hash()).split('.')[2][2],'c');
  await touch('#undo');assert.equal(await hash(),first);
  await edit('style','5');await edit('tab','Details');
  await edit('ear','hoop');await edit('mark','scar');await edit('ag',2);
  await edit('tab','Face');await edit('group','ns');await edit('ns',1);
  await edit('group','ey');await edit('ey',1);
  const custom=await hash(),pixel=await sameFrame();assert.notEqual(first,custom);
  console.log('Lucia',custom);
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.copiedLook=s}},configurable:true}));
  await touch('#copy');assert.equal(await p.evaluate(()=>window.copiedLook),p.url());
  await touch('#compare');assert.equal(await hash(),first);
  await touch('#compare');assert.equal(await hash(),custom);
  assert((await p.evaluate(async()=>(await import('./render.js')).stats.hits))>=1,'Compare must reuse a cached portrait');
  await touch('#undo');assert.notEqual(await hash(),custom);
  await touch('#redo');assert.equal(await hash(),custom);
  await touch('#inspect');assert.equal(await p.locator('#scale canvas').count(),4);await shot('zoom');await touch('#zoom button');
  await edit('tab','Hair');await edit('sex','men');
  assert.equal(await p.locator('button[data-key=beard]').count(),5);
  await edit('beard','goatee');
  const goatee=await sameFrame();
  await edit('beard','stubble');assert((await sameFrame())!==goatee);
  await edit('beard','stache');await edit('helm','galea');
  const male=await hash();console.log('Vibius',male);await shot('vibius');
  await edit('sex','women');await noBeard();assert.equal(await hash(),custom);
  assert.equal(pixel===await sameFrame(),true);
  await edit('model','valeria');await noBeard();await edit('helm','laurel');await edit('tab','Colors');
  await edit('eye',4);await edit('cloak',2);await edit('tab','Details');await edit('ear','pearl');await edit('mark','freckles');
  console.log('Valeria',await hash());await shot('valeria');
  await edit('sex','men');assert.equal(await hash(),male);await edit('model','felix');
  await edit('tab','Hair');await edit('beard','full');await edit('style',2);
  console.log('Felix',await hash());await shot('felix');
  await edit('sex','women');await noBeard();await edit('model','lucia');
  await touch('#roll');await noBeard();await touch('#undo');
  assert.equal(await hash(),custom);
  const link=p.url();await p.reload();await idle();
  assert.equal(p.url(),link);assert.equal(await hash(),custom);assert.equal(pixel===await sameFrame(),true);
  const dl=p.waitForEvent('download');await touch('#download');const file=await dl;
  assert.equal(file.suggestedFilename(),'Flavius-Rule-Lucia.png');assert.equal(await file.failure(),null);
  for(const width of [320,390,768,820,1080,1440]){
    await p.setViewportSize({width,height:844});
    for(const t of ['Hair','Details','Colors','Face']){
      await edit('tab',t);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+t);
    }
  }
  await shot('lucia');
  // URI manipulation must not restore a male option on either woman's portrait.
  for(const id of ['lucia','valeria']){
    await p.goto(url+'#'+male.replace('vibius.',id+'.'));await p.waitForFunction(i=>document.querySelector('#face').dataset.look?.startsWith(i+'.'),id);
    await edit('tab','Hair');await noBeard();assert.equal((await hash()).split('.')[2].length,9);
  }
  await touch('#reset');
  if(!process.env.QUICK){
    const report=await p.evaluate(async()=>{
      const {groups,skinTones,hairColors,eyeColors}=await import('./traits.js');
      const {models,initial,beards,earrings,marks,helmets,mantles}=await import('./catalog.js');
      const {portrait,stats}=await import('./render.js');
      const changed=[],unchanged=[],ms=[];
      for(const m of models){
        const d={...initial(m.id)};
        const base=await portrait(d);
        const bytes=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,418,418).data;
        const before=bytes(base);
        const numeric={skin:skinTones,hair:hairColors,eye:eyeColors,style:m.styles,cloak:mantles};
        groups.forEach(g=>numeric[g.key]=g.values);
        const keys=Object.fromEntries(Object.entries(numeric).map(([k,v])=>[k,v.map((_,i)=>i)]));
        Object.assign(keys,{helm:helmets,ear:earrings,mark:marks,noseRing:[true]});
        if(!m.female)keys.beard=beards;
        for(const [k,opts] of Object.entries(keys))for(const v of opts)if(v!==d[k]){
          const c=await portrait({...d,[k]:v});
          const after=bytes(c);
          if(m.female&&k==='hair'){
            // The centre of the ivory band must stay the same colour, even with dye.
            const y=m.id==='lucia'?42:55;
            const start=4*(418*y+205);
            for(let i=start;i<start+44;i++)if(after[i]!==before[i])throw Error(m.id+' tinted band');
          }
          const count=after.some((n,i)=>Math.abs(n-before[i])>2);
          (count?changed:unchanged).push([m.id,k,v]);ms.push(stats.drawMs);
        }
        if(m.female){
          const unsafe=await portrait({...d,beard:'full'});
          if(!bytes(unsafe).every((n,i)=>n===before[i]))throw Error('Unexpected facial hair');
        }
      }
      ms.sort((a,b)=>a-b);
      return {altered:changed.length,unchanged,ms:[ms[ms.length>>1],ms[Math.floor(ms.length*.95)]],...stats};
    });
    console.log(report);assert.deepEqual(report.unchanged,[]);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',engine.name(),await p.evaluate(async()=>(await import('./render.js')).stats));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
