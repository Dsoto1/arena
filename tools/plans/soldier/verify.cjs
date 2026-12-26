// Scoped viewer tests. Serve the generated study from a loopback-only static directory.
const assert=require('node:assert/strict');
const fs=require('node:fs'),{join}=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:3000/soldier-2a/';
const engine=process.argv[3]||'chromium';
assert.equal(new URL(url).hostname,'127.0.0.1');
function validate(dir,n){
  const {pages,cells,layers,clips,aliases}=require('./'+dir+'/index.json');
  if(dir==='art'){
    const raw=fs.readFileSync(join(__dirname,dir,'index.json'));
    const packed=fs.readFileSync(join(__dirname,dir,'index.gz'));
    assert.ok(require('node:zlib').gunzipSync(packed).equals(raw));
    for(const [f,key] of Object.entries(aliases||{}))assert.deepEqual(cells[f],cells[key]);
    assert.deepEqual(Object.values(clips).map(frames=>frames.length),[1,6,8,8,8,11,15,15,8]);
  }
  assert.equal(Object.keys(cells).length,n);
  for(const {file,w,h,bytes} of Object.values(pages)){
    assert.ok(Math.max(w,h)<=2048&&w*h*4<=3*1024**2);
    assert.equal(fs.statSync(join(__dirname,dir,file)).size,bytes);
  }
  for(const views of Object.values(cells)){
    assert.equal(views.length,8);
    for(const view of views){
      assert.deepEqual(Object.keys(view).filter(k=>k!=='plinth').slice(0,3),['base','skin','tunic']);
      for(const item of new Set([...layers,...Object.keys(view)])){
        if(!view[item]&&['paint','scar'].includes(item))continue;
        const [id,x,y,w,h,dx,dy]=view[item];
        assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=pages[id].w&&y+h<=pages[id].h);
        assert.ok(isFinite(dx)&&isFinite(dy));
      }
    }
  }
}
async function run(){
  validate('art',69);validate('detail',1);
  const browser=await require('playwright')[engine].launch();
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
    const errors=[],requests=[];
    p.setDefaultTimeout(90000);
    p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>requests.push(r.url()));
    p.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push(r.status()+': '+r.url())});
    await p.goto(url+'?off=1');
    assert(!requests.some(u=>/\/(art|detail)\//.test(u)));
    await p.goto(url);
    await p.waitForFunction(()=>enabled&&visible.length===1);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
    const cold=await p.evaluate(()=>[debug.bytes,pages.used,poses.used]);
    const button=async selector=>p.locator(selector).click();
    const part=async name=>button('[data-part="'+name+'"]');
    const face=async i=>button('[data-face="'+i+'"]');
    await face(1);
    await part('helmet');await part('lorica');await part('pugio');await part('shield');
    await face(2);await part('greaves');
    await face(1);
    assert(await p.evaluate(()=>kit[1].weapon==='pugio'&&kit[1].shield&&kit[1].helmet&&kit[1].lorica&&kit[2].greaves&&!kit[0].shield));
    await button('[data-trait=paint]');
    await button('[data-trait=longhair]');
    await p.waitForFunction(()=>current?.ticket===sequence);
    assert(await p.evaluate(()=>!kit[1].helmet&&kit[1].longhair&&kit[1].paint&&kit[1].beard));
    const traits=await p.evaluate(async()=>{
      const seen=new Set(),urls=new Set();
      await prepare(detail,[{...party()[0],action:'idle',dir:0}],sequence);
      for(let mask=0;mask<16;mask++){
        const unit=party()[0];unit.dir=0;
        for(const [i,k] of ['beard','longhair','scar','paint'].entries())unit.gear[k]=!!(mask&(1<<i));
        seen.add(poseKey(detail,unit,'0'));
        urls.add(compose(detail,unit,'0').c.toDataURL());
      }
      return [seen.size,urls.size];
    });
    assert.deepEqual(traits,[16,16]);
    await button('#reset');await face(0);
    await button('#reference');await p.locator('#paper .close').click();
    await button('#bench');await p.locator('#timing .close').click();
    const go=async selector=>{
      await button(selector);
      await p.waitForFunction(()=>animating);
      await p.waitForFunction(()=>!animating&&current.units[0].action==='idle'&&current.set===detail);
    };
    await go('[data-move="walk"]');
    await go('#spar');
    await go('[data-move="block"]');
    assert(await p.evaluate(()=>visible.length===2&&kit[0].shield));
    await button('#spar');
    await p.waitForFunction(()=>visible.length===1);
    await button('#compare');
    await p.waitForFunction(()=>current?.ticket===sequence&&visible.length===3);
    const sequenceViews=await p.evaluate(async()=>{
      const posesSeen=new Set();
      for(const move of ['walk','plant','hit','attack','block']){
        await play(move);
        if(!enabled||!animating)throw Error('Unable to run '+move);
        for(let i=0;i<current.beats.length;i++){
          $('rail').value=i;$('rail').oninput();
          const beat=current.beats[i];posesSeen.add(beat.frame);
          if(current.index!==i||animating||visible.length!==3)throw Error('Bad scrub');
          if(visible.some(v=>Math.abs(v.s-visible[0].s)>.00001))throw Error('Scale mismatch');
          if(beat.turn&&move!=='plant')throw Error('Unexpected turn');
        }
      }
      $('closer').click();
      if($('home').hidden||visible.length!==3)throw Error('Incorrect home plate');
      return posesSeen.size;
    });
    assert.equal(sequenceViews,69);
    await button('#compare');await p.waitForFunction(()=>current.ticket===sequence&&visible.length===1);
    const device=await p.evaluate(async()=>{
      $('timing').showModal();
      const output=await measureSoldiers();
      $('timing').close();
      return output;
    });
    assert.deepEqual(device.results.map(x=>x.n),[2,4,8]);
    const result=await p.evaluate(async()=>{
      const report=a=>({samples:a.length,median:percentile(a,.5),p95:percentile(a,.95),max:percentile(a,.99999)});
      const ui={compose:report(debug.compositions),draw:report(debug.draws)};
      for(let i=0;i<8;i++){UI.dir=i;await play('idle')}
      // Reversal stress. Use the same kit and cancel intermediate turns.
      for(let i=0;i<24;i++)turn(i%3===0?-1:1);
      await play('idle');
      if(current.units[0].dir!==UI.dir)throw Error('stale direction');
      // Study-only board scale. Compare eight different views / kits with
      // the identical page, alternating zoom on a phone-sized canvas.
      const units=Array.from({length:8},(_,i)=>({who:i%3,dir:i,action:'idle',
        gear:{...defaults(),helmet:i%2===0,shield:i%3===1,greaves:i>2,weapon:i<4?'gladius':'pugio'}}));
      poses.clear();pages.clear();
      await prepare(art,units,sequence);
      debug.compositions.length=0;
      const eight=units.map(u=>compose(art,u,'0'));
      const cost=poses.used;
      const canvas=document.createElement('canvas');canvas.width=780;canvas.height=900;
      const g=canvas.getContext('2d'),timings=[];
      for(let step=0;step<60;step++){
        await new Promise(requestAnimationFrame);
        const start=performance.now();
        g.clearRect(0,0,780,900);
        const zoom=step%2?.62:1;
        for(const [i,{c}] of eight.entries())
          g.drawImage(c,30+i%4*180,120+Math.floor(i/4)*360,c.width*zoom,c.height*zoom);
        timings.push(performance.now()-start);
      }
      if(debug.compositions.length!==8)throw Error('unexpected compose');
      const old=debug.compositions.splice(0);
      for(let i=0;i<8;i++){
        const u=units[i];compose(art,{...u,gear:{...u.gear,helmet:!u.gear.helmet}},'0');
      }
      return {ui,liveMisses:debug.liveMisses,sourcePeak:debug.sourcePeak,starts:debug.starts,eightBytes:cost,idle:report(old),swaps:report(debug.compositions),eightDraw:report(timings),
        pagePeak:pages.peak,posePeak:poses.peak,usedStorage:[localStorage.length,sessionStorage.length]};
    });
    if(result.sourcePeak){
      assert.equal(result.liveMisses,0);
      assert(result.sourcePeak<=10*1024**2&&result.pagePeak<=7*1024**2&&result.posePeak<=6.875*1024**2);
    }else assert(result.pagePeak<=20*1024**2&&result.posePeak<=8*1024**2);
    assert.deepEqual(result.usedStorage,[0,0]);assert.deepEqual(errors,[]);
    assert(requests.every(u=>u.startsWith(url)||u.startsWith('data:')));
    console.log(JSON.stringify({engine,version:browser.version(),cold,traits,sequenceViews,device,...result}));
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
