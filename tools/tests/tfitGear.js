/* The numbers in 460-castgear are the ones baked with the art, and the kill switch flavius_castfiveoff gives the five fighters of 28 Dec 2026
   their stock board art back while the first three stay. */
const {chromium}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const assert=require('node:assert/strict'),path=require('node:path');
const {npcPage}=require('../fighter-packs');
const F=require('../../src/board/436-fighterpages'),G=require('../../src/board/460-castgear');
const file=path.resolve(process.argv[2]||'flavius-arena.html');
const sockets=id=>require('../../assets/fighters/'+F.cast.find(f=>f.id===id).pack+'/grips1/'+id+'-sockets.json');
function numbers(){
  const spear=sockets('trajan'),sling=sockets('damnatio');
  assert.deepEqual(G.hastaGrips,Object.fromEntries(Object.entries(spear).map(([k,v])=>[k,[...v.R.slice(3,6),...v.R.slice(9)]])));
  assert.deepEqual(G.slingGrips,Object.fromEntries(Object.entries(sling).map(([k,v])=>[k,v.R.slice(9)])));
  for(const [id,track] of Object.entries(G.bladeTracks)){
    const f=F.cast.find(f=>f.id===id);
    assert.equal(track.weapon,f.weapon);
    if(track.points)for(const key of f.clips.attack)assert.equal(track.points[key]?.length,3,id+' '+key);
  }
}
async function seats(url,browser,off){
  const page=await browser.newPage({viewport:{width:1024,height:768}}),errors=[],files=[];
  try{
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(r.url().includes('/fighters/')&&!npcPage(r.url()))files.push(r.url())});
    await T.boot(page,{seed:437});
    if(off)await page.addInitScript(()=>localStorage.setItem('flavius_castfiveoff','1'));
    await page.goto(url,{timeout:120000});await T.ready(page,90000);
    const roles=await page.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='standard';applySettings(false);menuHide();
      startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3,4,5,6,7],opts:{spect:0,mods:false},
        seats:['soldier','amazonia','slave','royalty','hero','veteranus','venatore','damnatio'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
      if(!await __W.until(()=>{if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
        return __W.isTurnReady(true)&&!Fitted437.stats().loading&&Fitted437.stats().quality},'eight seats',90000))throw Error('no turn');
      draw();
      return S.players.map(p=>an100SrcFor(p,tokenForP(p))?.role||null);
    });
    assert.deepEqual(roles,['decimus','tullia','don',...(off?[null,null,null,null,null]:['varinius','thraex','cato','trajan','damnatio'])]);
    if(off)assert(!files.some(f=>/\/(varinius|thraex|cato|trajan|damnatio)-/.test(f)),files.join());
    assert.deepEqual(errors,[]);
  }finally{await page.close()}
}
(async()=>{
  numbers();
  const url=await serve(file),browser=await chromium.launch();
  try{await Promise.all([seats(url,browser,false),seats(url,browser,true)])}finally{await browser.close()}
  console.log('PASS baked numbers, eight seats and the kill switch\nERRS []');
})().catch(e=>{console.error(e);process.exitCode=1});
