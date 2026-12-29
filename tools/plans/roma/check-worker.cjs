'use strict';
// node check-worker.cjs webkit ./path/to/runtime/ 6 98
// Requires Playwright and a built engine.bin beside runner.js.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const http=require('node:http');
const pw=require('playwright');
const [, , engine='chromium', dir='.', ...requested]=process.argv;
const seeds=requested.length ? requested.map(Number) : [6];
async function verify(){
  const errors=[];
  let bundles=0;
  const server=http.createServer((req,res)=>{
    const send=(type,body)=>{res.setHeader('Content-Type',type);res.end(body)};
    if(req.url==='/')return send('text/html','<!doctype html><link rel="icon" href="data:,"><script src="/runner.js"></script>');
    if(req.url==='/runner.js')return send('text/javascript',fs.readFileSync(path.join(dir,'runner.js')));
    if(req.url==='/engine.bin'&&req.headers.cookie==='test=isolated'){
      bundles++;
      return send('application/octet-stream',fs.readFileSync(path.join(dir,'engine.bin')));
    }
    errors.push('Unexpected request, or preview cookie missing: '+req.url);
    res.writeHead(404).end();
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  server.unref();
  const root='http://127.0.0.1:'+server.address().port+'/';
  const browser=await pw[engine].launch();
  try {
    const page=await browser.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{
      if(!r.url().startsWith(root)&&!r.url().startsWith('blob:'+root))errors.push('External request: '+r.url().slice(0,90));
    });
    await page.goto(root);
    await page.evaluate(()=>{
      document.cookie='test=isolated';
      localStorage.test='retained';
      sessionStorage.test='retained';
    });
    await assert.rejects(page.evaluate(()=>playRoma(0)),/Invalid match seed/);
    assert.equal(bundles,0,'Engine must stay unloaded until a valid seed is requested');
    for(const seed of seeds){
      const report=await page.evaluate(async seed=>{
        const start=performance.now();
        const job=playRoma(seed);
        window.postMessage({seed,result:{seed,events:[],hash:'fake'}}, location.origin);
        const out=await job;
        return {seed:out.seed,n:out.events.length,hash:out.hash,turns:out.turns,
          winner:out.winner,ms:Math.round(performance.now()-start)};
      },seed);
      assert.equal(report.seed,seed);
      assert.ok(report.n>0&&report.turns>0&&report.hash&&report.hash!=='fake');
      assert.ok([0,1].includes(report.winner));
      console.log(JSON.stringify({engine,...report}));
    }
    assert.ok(bundles>0);
    assert.deepEqual(await page.evaluate(()=>[document.cookie,{...localStorage},{...sessionStorage}]),
      ['test=isolated',{test:'retained'},{test:'retained'}]);
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();server.close();
  }
}
verify().catch(e=>{console.error(e);process.exitCode=1});
