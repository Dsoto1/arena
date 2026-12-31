/* Files fetched ahead (462) on a slow line: the first step and a first change of hands find their files already here (no request at that
   moment; how many frames the decode takes is printed, not judged: it depends on the machine), only seated fighters are fetched, nothing ahead is decoded, and the data saver and the kill switch stop it. */
const {chromium}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const assert=require('node:assert/strict'),path=require('node:path');
const {npcPage}=require('../fighter-packs');
const file=path.resolve(process.argv[2]||'flavius-arena.html');
async function run(browser,url,mode){
  const page=await browser.newPage({viewport:{width:1024,height:768}}),errors=[],files=[];
  try{
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/\/fighters\//,async r=>{
      const u=r.request().url();if(!npcPage(u))files.push(u);
      await new Promise(k=>setTimeout(k,150));r.continue().catch(()=>{});
    });
    await T.boot(page,{seed:437});
    await page.addInitScript(mode=>{
      performance.setResourceTimingBufferSize(3000);
      if(mode==='off')localStorage.setItem('flavius_aheadoff','1');
      if(mode==='saver')Object.defineProperty(Navigator.prototype,'connection',{configurable:true,get:()=>({saveData:true,effectiveType:'4g'})});
    },mode);
    await page.goto(url,{timeout:120000});await T.ready(page,90000);
    const out=await page.evaluate(async mode=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';applySettings(false);menuHide();
      startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},
        seats:['royalty','hero','venatore','damnatio'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
      const turn=()=>{if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}return __W.isTurnReady(true)};
      if(!await __W.until(turn,'turn',90000))throw Error('no turn');
      if(S.phase==='choice')act(()=>takeChoice(cur(),'coin'));
      if(!await __W.until(()=>S.phase==='action'&&turn()&&!Fitted437.stats().loading&&!Fitted437.stats().pending,'action',60000))throw Error('no action');
      const ahead=()=>Fitted437.stats().ahead;
      if(mode!=='on'){await new Promise(r=>setTimeout(r,1200));return {ahead:ahead()}}
      if(!await __W.until(()=>ahead().files>8&&!ahead().queued,'ahead',60000))throw Error('nothing ahead');
      const me=cur(),pages=Fitted437.stats().pages;
      // One step, any direction: its page is here, only the decode is left.
      const [k]=[...HL].find(([,h])=>h.t==='move'&&h.cost===1);
      let miss=0;const paint=an100Cell;
      an100Cell=function(src){const m=Fitted437.stats().misses,r=paint.apply(this,arguments);if(src?.frames&&AN100.cur===me&&Fitted437.stats().misses>m)miss++;return r};
      window.__mark=performance.now();onTile(Math.floor(k/N),k%N);
      await __W.until(()=>me.r*N+me.c===k&&!S.busy,'moved',20000);
      const step=miss;an100Cell=paint;
      const other=S.players[1],was=[other.wR,other.wL];let stock=0;
      other.wR=null;other.wL=null;
      const t0=performance.now();
      const asked=(from,to,re)=>performance.getEntriesByType('resource').filter(e=>e.startTime>=from&&e.startTime<=to&&re.test(e.name)).map(e=>e.name);
      const late=asked(window.__mark,window.__mark+100,/varinius-.*stride/);
      while(performance.now()-t0<5000){draw();if(an100SrcFor(other,tokenForP(other))?.body)break;stock++;await __W.frames(1)}
      const lost=asked(t0,performance.now(),/thraex-.*grips1\/(.*json|.*idle)/);
      [other.wR,other.wL]=was;draw();
      return {step,stock,late,lost,moved:me.r*N+me.c===k,pages,ahead:ahead(),cap:Ahead462.cap,stats:Fitted437.stats()};
    },mode);
    assert.deepEqual(errors,[]);
    if(mode!=='on'){
      assert(!out.ahead||!out.ahead.files,mode+' '+JSON.stringify(out.ahead));
      assert(!files.some(f=>f.includes('/grips1/')),mode+' fetched changed hands');
      return;
    }
    console.log(JSON.stringify(out));
    assert(out.moved);
    assert.deepEqual([out.late,out.lost],[[],[]],'asked for a file at the moment it was needed');
    assert(files.every(f=>/\/(varinius|thraex|trajan|damnatio)-/.test(f)),'unseated fighter');
    assert(out.pages<=10&&out.stats.peak<=out.stats.limit&&out.ahead.bytes<=out.cap+1e6,JSON.stringify(out));
  }finally{await page.close()}
}
// One fighter's picture hangs: the others appear without it. A change of quality at that moment is clean.
async function opening(browser,url){
  const page=await browser.newPage({viewport:{width:1024,height:768}}),errors=[];let free;const held=new Promise(k=>free=k);
  try{
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/enhanced-thraex-idle\.webp/,async r=>{await held;r.continue().catch(()=>{})});
    await T.boot(page,{seed:437});await page.goto(url,{timeout:120000});await T.ready(page,90000);
    const roles=()=>page.evaluate(()=>S.players.map(p=>an100SrcFor(p,tokenForP(p))?.role||null));
    await page.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';applySettings(false);menuHide();
      startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},
        seats:['royalty','hero','venatore','damnatio'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
      if(!await __W.until(()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return S.players.filter(p=>an100SrcFor(p,tokenForP(p))?.role).length===3},'three of four',60000))throw Error('nobody appeared');
    });
    assert.deepEqual(await roles(),['varinius',null,'trajan','damnatio']);
    await page.evaluate(async()=>{SETTINGS.fighterDetail='standard';applySettings(false);for(let i=0;i<20;i++){draw();await __W.frames(1)}
      if(!await __W.until(()=>!Fitted437.stats().loading&&Fitted437.stats().quality==='standard','standard',60000))throw Error('no standard')});
    assert.deepEqual(await roles(),['varinius','thraex','trajan','damnatio']);
    free();await page.evaluate(async()=>{for(let i=0;i<20;i++){draw();await __W.frames(1)}});
    assert.deepEqual(await roles(),['varinius','thraex','trajan','damnatio']);
    assert.deepEqual(errors,[]);
  }finally{free();await page.close()}
}
(async()=>{
  const url=await serve(file),browser=await chromium.launch();
  try{await run(browser,url,'on');await Promise.all([run(browser,url,'off'),run(browser,url,'saver')]);await opening(browser,url)}finally{await browser.close()}
  console.log('PASS files ahead\nERRS []');
})().catch(e=>{console.error(e);process.exitCode=1});
