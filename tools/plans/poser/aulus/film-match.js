// Capture the actual opening via the local review site in a fresh browser.
// Use a new directory for every take. See README for build and serve steps.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {strict:assert}=require('node:assert');
const env=process.env;
const errors=[],poses=[];
const target=new URL(process.argv[3]||'http://127.0.0.1:8041/?film');
assert.equal(target.hostname,'127.0.0.1');
const out=path.resolve(process.argv[2]||path.join(__dirname,'out/match/take'));
const fps=Number(env.FPS||30),start=Number(env.FROM_MS||3880);
const limit=Number(env.FRAME_LIMIT||0);
const width=Number(env.WIDTH||1440), height=Number(env.HEIGHT||900);
const file=name=>path.join(out,name);
const name=n=>String(n).padStart(5,'0')+'.jpg';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 assert(!fs.existsSync(file(name(0))), 'Use a fresh output directory');
 const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--disable-background-timer-throttling']});
 try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'});
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   return url.origin===target.origin && ['GET','HEAD'].includes(route.request().method())?route.continue():route.abort();
  });
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.text().startsWith('match:')||m.type()==='error')console.log(m.text().slice(0,240))});
  await page.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  await page.clock.install({time:new Date()});
  await page.goto(target.href,{waitUntil:'domcontentloaded',timeout:180000});
  await page.waitForFunction(()=>window.AULUS_READY===true,null,{timeout:240000});
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  const now=await page.evaluate(()=>Date.now());
  await page.clock.pauseAt(new Date(now+1200));
  // Synchronize CSS animations with the JS clock as well. Leave the running game's inputs,
  // rendering, timing, RNG and rules untouched. Page.captureScreenshot never advances a timer.
  const session=await page.context().newCDPSession(page);
  await session.send('Animation.enable');
  await session.send('Animation.setPlaybackRate',{playbackRate:0});
  await page.evaluate(()=>{
    const origins=new WeakMap();
    window.captureStamp=()=>{
      const t=performance.now();
      for(const a of document.getAnimations()){
        if(a.playState==='paused'||a.playState==='finished'||!a.playbackRate)continue;
        if(!origins.has(a))origins.set(a,t-(a.currentTime||0)/a.playbackRate);
        const time=(t-origins.get(a))*a.playbackRate;
        const end=a.effect?.getComputedTiming().endTime;
        if(Number.isFinite(end)&&time>=end)a.finish();else a.currentTime=time;
      }
      const {done,phase,step}=window.AULUS_MATCH.status();
      if(phase==='walk'){
        const banner=document.querySelector('.banner.on');
        if(banner&&Number(getComputedStyle(banner).opacity)>.1)throw Error('Title overlaps the walk');
      }
      const pieces=S.players.map(p=>window.AULUS_RENDER.sample(p));
      return {done,phase,step,t,pieces};
    };
    window.captureZero=performance.now();
    window.addEventListener('aulus-step',e=>console.log('match: '+(performance.now()-window.captureZero)+'ms '+e.detail.phase+' '+(e.detail.log.at(-1).actor||'')));
    Promise.resolve(window.AULUS_BEGIN()).catch(e=>{window.captureError=String(e.stack||e)});
  });
  let elapsed=0,frame=0,finish=Infinity;
  // Sample the unrecorded opening too. Otherwise the CSS title begins
  // at the first saved frame and covers the fighter during his walk.
  while(elapsed+50<start){
    await page.clock.runFor(50);
    elapsed+=50;
    await page.evaluate(()=>{window.captureStamp()});
  }
  while(elapsed<=finish){
    assert(elapsed<45000,'Match did not resolve');
    const next=start+Math.round(frame*1000/fps);
    // Unlike fastForward(), runFor() executes every intervening timeout, interval and RAF.
    if(next>elapsed)await page.clock.runFor(next-elapsed);
    elapsed=next;
    const stamp=await page.evaluate(()=>{if(window.captureError)throw Error(window.captureError);return window.captureStamp()});
    poses.push(stamp.pieces);
    if(stamp.done&&!Number.isFinite(finish))finish=elapsed+780;
    const {data}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:96,fromSurface:true,captureBeyondViewport:false});
    fs.writeFileSync(file(name(frame)),Buffer.from(data,'base64'));
    if(frame%fps===0)console.log(frame,elapsed+'ms',stamp.phase,Math.round(stamp.t));
    frame++;
    if(limit&&frame>=limit)break;
  }
  const status=await page.evaluate(()=>window.AULUS_MATCH.status());
  fs.writeFileSync(file('take.json'),JSON.stringify({fps,width,height,start,frame,status,errors,poses},null,2));
  if(!limit){
    assert.deepEqual(errors,[]);
    assert(status.done&&status.phase==='done','Incomplete watch path');
    assert.equal(status.log.filter(x=>x.phase==='attack').length,4);
    const {r,c}=status.log.find(x=>x.phase==='arrive');
    assert.deepEqual([r,c],[7,6]);
    assert.equal(status.log.at(-1).turn,5);
    const walk=new Set(poses.flat().filter(p=>p?.name==='walk').map(p=>p.i));
    assert.equal(walk.size,8,'Missing steps');
    const lead=poses.map(pair=>pair[0]);
    const opening=status.log.find(e=>e.phase==='walk').actor;
    assert.equal(opening.toLowerCase(),status.order[0]);
    assert.equal(status.log.at(-1).actor,opening);
    for(const name of ['launch','plant','stance']){
      const seen=new Set(lead.filter(p=>p?.name===name).map(p=>p.i));
      assert(seen.size>=4,'Missing '+name);
    }
    const locate=name=>lead.findIndex(p=>p?.name===name);
    assert(locate('launch') < locate('walk') && locate('walk') < locate('plant') &&
      locate('plant') < locate('attack') && locate('attack') < locate('stance'),'Out of order');
    const approach=lead.slice(locate('launch'),locate('plant')+1).map(p=>p?.name);
    assert.deepEqual(approach.filter((name,i)=>name!==approach[i-1]),
      ['launch','walk','plant'],'Interrupted stride on the approach');
    const pivot=lead.filter(p=>p?.name==='plant');
    assert.equal((pivot.at(-1).face-pivot[0].face+8)%8,1,'No turn into guard');
    for(const [seat,role] of status.order.entries()){
      const actor=poses.map(pair=>pair[seat]);
      assert(actor.every(p=>p?.role===role),role+' switched kit');
      for(const name of ['attack','block','stance'])
        assert(actor.some(p=>p.name===name&&p.i>0),role+' missing '+name);
      assert(poses.some(pair=>pair.some(p=>p?.role===role && p.name==='attack' && p.i===p.contact) &&
        pair.some(p=>p?.name==='block' && p.i===p.contact)),role+' block missed contact');
    }
    // An armor-only blow stays a block. Require the actual health loss
    // (if any) to agree with the drawn reactions, regardless of seat order.
    const resolutions=status.log.filter(e=>e.phase==='resolve');
    assert.equal(resolutions.length,4);
    assert(resolutions.some(e=>e.apLost>0),'No armor damage recorded');
    for(const [seat,id] of status.order.entries()){
      const losses=resolutions.filter(e=>e.target.toLowerCase()===id&&e.hpLost>0).length;
      const reactions=poses.filter((pair,i)=>pair[seat].name==='hit'&&poses[i-1]?.[seat].name!=='hit').length;
      assert.equal(reactions,losses,id+' health reaction count');
      assert.equal(poses.at(-1)[seat].name,'idle',id+' did not settle');
    }
    assert(await page.evaluate(()=>humanTurn()&&cur().id===0&&!S.busy&&!CUR_MODAL));
  }
  console.log('Captured',frame,'frames');
 }finally{await browser.close()}
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-n','-framerate',String(fps),'-i',file('%05d.jpg'),
   '-an','-c:v','libx264','-threads','3','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',file('Duel.mp4')],{stdio:'inherit'});
 console.log(file('Duel.mp4'));
})().catch(e=>{console.error(e);process.exitCode=1});
