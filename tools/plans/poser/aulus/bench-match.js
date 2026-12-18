// Real-time replay on a cold local page. No screenshot capture, paused
// timers or simulated clocks during the measured run. Keep runs serial.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=new URL(process.argv[2]||'http://127.0.0.1:8041/');
assert.equal(base.hostname,'127.0.0.1');
const out=path.resolve(process.argv[3]||path.join(__dirname,'out/bench'));
const round=x=>Math.round(x*10)/10;
const cases=process.argv.slice(4);
if(!cases.length)for(const n of [2,4,8])for(const t of ['enhanced','standard','ultra'])cases.push(t+'-'+n);
function stats(values){
  const a=values.sort((a,b)=>a-b),n=a.length;
  assert(n>0,'No samples');
  return {n,median:round(a[n>>1]),p95:round(a[Math.floor(n*.95)]),over50:a.filter(v=>v>50).length};
}

async function measure(name){
  const [quality,size]=name.split('-'),count=Number(size);
  assert(['standard','enhanced','ultra'].includes(quality)&&[2,4,8].includes(count));
  const url=new URL(base);
  url.search=new URLSearchParams({film:'',quality,players:count});
  const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--disable-background-timer-throttling']});
  const rss=[],errors=[];
  let job,reading=false;
  try{
    const cdp=await browser.newBrowserCDPSession();
    const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1,serviceWorkers:'block'});
    page.on('pageerror',e=>errors.push(e.message.slice(0,240)));
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'webdriver',{get:()=>false});
      performance.setResourceTimingBufferSize(3000);
    });
    // Optional Linux renderer RSS, including the game, renderer and board.
    if(fs.existsSync('/proc/self/status'))job=setInterval(async()=>{
      if(reading)return;
      reading=true;
      try{
        const r=await cdp.send('SystemInfo.getProcessInfo');
        let sum=0;
        for(const p of r.processInfo)if(p.type==='renderer'){
          try{sum+=Number(fs.readFileSync('/proc/'+p.id+'/status','utf8').match(/VmRSS:\s+(\d+)/)[1])}catch{}
        }
        if(sum)rss.push(sum/1024);
      }catch{}finally{reading=false}
    },300);
    await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});
    await page.waitForFunction(()=>window.AULUS_READY,null,{timeout:120000});
    const raw=await page.evaluate(async()=>{
      const resources=()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/pieces/'))
        .map(e=>[e.name.split('/').pop(),e.encodedBodySize]);
      const ready=performance.now(),boot=resources(),draws=[],cells=[],frames=[],seen=new Set();
      const layers=drawLayers93,drawFighter=an100DrawP;
      drawLayers93=function(){
        const t=performance.now();
        try{return layers.apply(this,arguments)}finally{draws.push([t,performance.now()-t])}
      };
      an100DrawP=function(){
        const t=performance.now(),p=AN100.cur;
        const value=drawFighter.apply(this,arguments);
        if(p&&AULUS_RENDER.sample(p))seen.add(p.id);
        cells.push([t,performance.now()-t]);
        return value;
      };
      let active=true;
      requestAnimationFrame(function tick(){
        frames.push(performance.now());
        if(active)requestAnimationFrame(tick);
      });
      await AULUS_BEGIN();
      active=false;
      const status=AULUS_MATCH.status();
      return {ready,boot,loaded:resources(),frames,cells,draws,status,cache:AULUS_RENDER.stats(),
        seats:S.players.map(p=>[p.name,p.wR?.key,p.wL?.key,AULUS_RENDER.sample(p)?.role]),
        seen:[...seen],handed:!!(status.done&&humanTurn()&&!S.busy&&!CUR_MODAL&&cur().id===0)};
    });
    const {frames,draws,cells,status,cache}=raw,attacks=status.log.filter(e=>e.phase==='attack');
    const start=status.log.find(e=>e.phase==='walk').time,finish=status.log.at(-1).time;
    const windowed=rows=>rows.filter(([t])=>t>=start&&t<=finish).map(row=>row[1]);
    const deltas=frames.slice(1).map((end,i)=>[end,end-frames[i]]);
    const combat=deltas.filter(([t])=>attacks.some(a=>t>=a.time&&t<a.time+900));
    const bytes=rs=>rs.reduce((n,row)=>n+row[1],0);
    const result={name,quality,count,readyMs:Math.round(raw.ready),bootBytes:bytes(raw.boot),
      totalBytes:bytes(raw.loaded),peakRendererMiB:rss.length?round(Math.max(...rss)):null,
      cache,boardMs:stats(windowed(draws)),fighterMs:stats(windowed(cells)),frameMs:stats(windowed(deltas)),
      attackFrameMs:stats(windowed(combat)),damage:status.log.filter(e=>e.phase==='resolve').map(e=>[e.apLost,e.hpLost]),
      turn:status.log.at(-1).turn,errors};
    fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({result,raw}));
    console.log(JSON.stringify(result));
    assert.deepEqual(errors,[]);
    assert.equal(cache.quality,quality);
    assert.equal(raw.boot.length,3);
    assert(raw.loaded.every(([file,size])=>file.startsWith(quality)&&size>0));
    assert(cache.peak<=cache.limit&&cache.errors===0);
    assert.equal(raw.seen.length,count);
    assert.deepEqual(raw.seats.map(s=>s[3]),status.order);
    assert.equal(attacks.length,Math.max(4,count));
    assert(raw.handed&&result.turn===attacks.length+1);
    if(count===2)assert.deepEqual(result.damage,[[1,0],[2,0],[0,0],[2,0]]);
    return result;
  }finally{clearInterval(job);await browser.close()}
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const bySize=new Map();
  for(const name of cases){
    if(!/^(standard|enhanced|ultra)-(2|4|8)(-[a-z0-9]+)?$/.test(name))throw Error('Invalid case '+name);
    console.log(new Date().toISOString(),name);
    const result=await measure(name);
    if(bySize.has(result.count))assert.deepEqual(result.damage,bySize.get(result.count));
    bySize.set(result.count,result.damage);
  }
})().catch(e=>{console.error(e);process.exitCode=1});
