'use strict';
// node check-cast-perf.cjs webkit http://127.0.0.1:3000/roma-cast/
// WIDTH=390 HEIGHT=844 DPR=2. Set ?cast=3 to time another bout first.
// Use one quiet browser. GPU costs cover requested texture storage only.
// Layout emulation and callback timings cannot substitute for physical Safari.
const pw=require('playwright'),sharp=require('sharp'),assert=require('node:assert/strict');
const {observe}=require('./check-memory.cjs');
const [engine='webkit',url='http://127.0.0.1:3000/roma-cast/']=process.argv.slice(2);
const site=new URL(url);
const width=+(process.env.WIDTH||390),height=+(process.env.HEIGHT||844),dpr=+(process.env.DPR||2);
const first=Number(site.searchParams.get('cast')||0),bouts=5;
assert(Number.isInteger(first)&&first>=0&&first<bouts);
site.searchParams.set('cast',String(first));
site.searchParams.set('renderer','gpu');
const mib=x=>+(x/1048576).toFixed(2),round=x=>+x.toFixed(1);

function inspect(){
  const ref=view.getContext('webgl'),s=audit23.snap(),p=sprites.stats();
  if(!ctx.gpu||ref.getError()||s.losses||s.unsupported.length)
    throw Error('Expected a valid WebGL frame and measurable RGBA textures '+s.unsupported);
  const rect=view.getBoundingClientRect();
  if(document.documentElement.scrollWidth>innerWidth+1||document.body.scrollWidth>innerWidth+1||
    rect.left< -1||rect.top< -1||rect.bottom>innerHeight+1||rect.right>innerWidth+1||rect.width<32||
    $('more').getBoundingClientRect().right>innerWidth+1)
    throw Error('Viewport overflow '+innerWidth+'x'+innerHeight+' '+JSON.stringify(rect));
  if(house.people.length!==32||!s.draws||!s.uploads||!s.liveBytes)throw Error('Missing arena');
  return {...s,screen:[view.width,view.height],spriteBytes:p.bytes,pages:p.pages.sort(),hash:show.record.hash};
}

async function zoom(){
  // Same six 20-tick wheel sweeps and pivots as measure.cjs. No pixel
  // readback, GL error queries, texture snapshots or logging while sampling.
  const tick=()=>new Promise(r=>requestAnimationFrame(r));
  show.reset();$('sunny').click();$('fitview').click();focus(WIDTH/2,HEIGHT/2,1,true);
  pause(false);
  for(let i=0;i<8;i++)await tick();
  const b=view.getBoundingClientRect(),resolution=view.width;
  const times=[],scales=[];
  let stamp=rendered,last=performance.now(),redraws=0;
  for(let i=0;i<120;i++){
    const [x,y]=[[.5,.53],[.24,.73],[.76,.29]][Math.floor(i/20)%3];
    view.dispatchEvent(new WheelEvent('wheel',{clientX:b.x+b.width*x,clientY:b.y+b.height*y,
      deltaY:i%20<10?-56:56,bubbles:true,cancelable:true,deltaMode:0}));
    await tick();
    const t=performance.now();
    times.push(t-last);last=t;
    if(rendered!==stamp){redraws++;stamp=rendered}
    scales.push(cam.z);
    if(document.hidden||settings.paused||view.width!==resolution)throw Error('Interrupted zoom');
  }
  pause(true);
  return {times,redraws,min:Math.min(...scales),max:Math.max(...scales),end:cam.z};
}

function exercise(){
  // Use deterministic stepping outside the timed section. Sample every
  // event and both sides of impact, including the terminal fall and salute.
  pause(true);show.reset();
  const game=show.record;
  let draws=0,strikes=0;
  for(const [i,e] of game.events.entries()){
    const j=show.job;
    if(j.event!==e||!(j.total>0))throw Error('Wrong event '+i);
    if(i%4===0)$(settings.night?'sunny':'dark').click();
    if(i%5===0)$('ringside').click();
    const samples=[.5*j.total];
    if(e.type==='attack'){
      strikes++;
      samples.push(j.wind-1,j.wind+1,j.total-1);
      if(Number.isFinite(j.launch))samples.push(.5*(j.launch+j.wind));
    }
    for(const t of samples.sort((a,b)=>a-b)){
      if(!(t>=0&&t<j.total))throw Error('Invalid pose time '+i);
      show.advance(t-show.elapsed);camera(180);render();draws++;
    }
    if(e.type==='end')break;
    show.advance(j.total-show.elapsed);
  }
  if(show.job.type!=='end'||!strikes)throw Error('Incomplete match');
  $('sunny').click();$('fitview').click();focus(WIDTH/2,HEIGHT/2,1,true);render();
  return {pair:game.pair,events:game.events.length,strikes,draws};
}

function stable(a,b){
  assert(b.draws>a.draws,'Expected visible draws');
  for(const k of ['hash','live','uploads','deletes','creates','bufferCreates','bufferAllocations',
    'bufferDeletes','liveBytes','pages','textureSizes','spriteBytes'])
    assert.deepEqual(b[k],a[k],k+' changed inside '+a.hash);
}
async function picture(p){
  // Read the presented image, outside the timed interval. A black or
  // solid-color canvas may leave the score and text perfectly readable.
  await p.evaluate(async()=>{for(let i=0;i<6;i++)await new Promise(r=>requestAnimationFrame(r))});
  const image=await p.locator('#view').screenshot({type:'jpeg',quality:85});
  const {channels:[l]}=await sharp(await sharp(image).greyscale().resize(64,44).png().toBuffer()).stats();
  assert(l.mean>15&&l.stdev>4,'Blank board '+JSON.stringify(l));
  return [round(l.mean),round(l.stdev)];
}
module.exports={zoom};
if(require.main===module)(async()=>{
  const b=await pw[engine].launch(),errors=[];
  try{
    const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:true,reducedMotion:'no-preference'});
    p.setDefaultTimeout(120000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    await p.addInitScript(observe);
    await p.goto(site.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>loaded||$('loader').textContent.includes('Unable'));
    await p.evaluate(()=>{if(!loaded)throw Error('Cast failed to load');pause(true);render()});
    const day=await picture(p);
    const boot=await p.evaluate(inspect);
    const z=await p.evaluate(zoom),ms=z.times.reduce((a,b)=>a+b,0);
    assert.equal(z.times.length,120);assert(z.redraws>0&&z.max>3&&z.min<1.05&&z.end<1.05);
    const timing={samples:z.times.length,redraws:z.redraws,redrawsPerSec:round(1000*z.redraws/ms),
      p95ms:round(z.times.sort((a,b)=>a-b)[113]),over50:z.times.filter(t=>t>50).length,
      zoom:[z.min,z.max,z.end].map(round)};
    let state=await p.evaluate(inspect);
    stable(boot,state);
    const rows=[],seen=new Set();
    for(let n=0;n<=bouts;n++){
      const index=(first+n)%bouts;
      if(n){
        await p.evaluate(async i=>{pause(true);await show.choose(i);pause(true);render()},index);
        state=await p.evaluate(inspect);
        assert.equal(state.liveBytes-state.spriteBytes,boot.liveBytes-boot.spriteBytes,'Untracked texture growth');
        assert.equal(state.live-state.pages.length,boot.live-boot.pages.length,'Untracked texture count');
        if(n===bouts)break;
      }
      assert(!seen.has(state.hash),'Repeated bout '+state.hash);seen.add(state.hash);
      const detail=await p.evaluate(exercise);
      stable(state,await p.evaluate(inspect));
      rows.push({index,...detail,hash:state.hash,liveMiB:mib(state.liveBytes),textures:state.live});
    }
    for(const k of ['hash','live','liveBytes','spriteBytes','pages','textureSizes','buffers'])
      assert.deepEqual(state[k],boot[k],'Cycle failed to restore '+k);
    await p.setViewportSize({width:height,height:width});
    await p.evaluate(()=>{$('dark').click();$('ringside').click();camera(900);render()});
    const night=await picture(p);
    const final=await p.evaluate(inspect);
    stable(state,final);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,version:b.version(),viewport:[width,height,dpr],canvas:boot.screen,
      day,night,timing,rows,peakMiB:mib(final.peakBytes),returnMiB:mib(final.liveBytes),
      uploadsDuringBouts:0,uploadsDuringZoom:0,pass:true}));
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
