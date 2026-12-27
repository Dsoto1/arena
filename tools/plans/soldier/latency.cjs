// Same physical controls on both studies. Include sheet preparation and
// decode in input-to-ready times. Never use a partial redraw as completion.
const assert=require('node:assert/strict');
const [url,engine='chromium']=process.argv.slice(2);
assert.equal(new URL(url).hostname,'127.0.0.1');
async function run(){
  const browser=await require('playwright')[engine].launch();
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url);
    await p.waitForFunction(()=>enabled&&visible.length===1);
    const measurements=await p.evaluate(async()=>{
      const now=performance.now.bind(performance);
      const phases=[];
      const snapResult=(name,t,at,prev)=>{
        const costs=debug.compositions.slice(at);
        phases.push({name,ready:+(now()-t).toFixed(1),bytes:debug.bytes-prev,count:costs.length,
          p95:costs.length?+percentile(costs,.95):null});
      };
      const cold=debug.bytes;
      const test=async name=>{
        const t=now(),at=debug.compositions.length,prev=debug.bytes;
        await play(name);
        if(!enabled)throw Error('viewer stopped');
        snapResult(name,t,at,prev);
        if(name!=='idle'){
          const n=debug.compositions.length;
          while(animating||current.set!==detail)await new Promise(requestAnimationFrame);
          phases[phases.length-1].after=debug.compositions.length-n;
        }
      };
      for(let i=0;i<3;i++){
        UI.who=i;
        for(const part of ['helmet','belt','wraps','shield']){
          kit[i][part]=!kit[i][part];
          await test('idle');
        }
      }
      for(let i=0;i<3;i++)kit[i]=defaults();
      UI.who=0;
      await test('idle');await test('walk');
      UI.pair=true;
      await test('attack');await test('attack');await test('block');
      const data={cold,phases,peak:debug.sourcePeak||pages.peak,resident:pages.peak,
        posePeak:poses.peak,misses:debug.liveMisses,
        comp:debug.compositions.map(x=>+x.toFixed(2)),draw:debug.draws.map(x=>+x.toFixed(2))};
      return data;
    });
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,...measurements}));
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
