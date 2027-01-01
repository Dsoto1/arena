// A37 · Both challengers and Zora with a live arena and the real page cache.
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {champions:{pack,keys},wildLimit}=require('../../src/board/436-fighterpages');
const assets=path.resolve(__dirname,'../../assets');
const tier=require(path.join(assets,'fighters',pack,'index.json'));

function dimensions(file){
  const b=fs.readFileSync(file);
  assert.equal(b.toString('ascii',8,16),'WEBPVP8X',file+' must have alpha');
  assert.equal(b.readUInt32LE(4)+8,b.length,file);
  assert(b[20]&16,file+' has no alpha');
  return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
}
function inspect(){
  assert.match(pack,/^champions-[a-f0-9]{8}$/);
  assert.deepEqual([...keys].sort(),['commodus','tholo','zora']);
  let idle=0,largest=0,files=0;
  for(const [id,p] of Object.entries(tier.pages)){
    const bytes=4*p.w*p.h;
    if(id.endsWith('-rest'))idle+=bytes;
    else largest=Math.max(largest,bytes);
    if(!keys.includes(id.split('-')[0]))continue;
    assert.deepEqual(dimensions(path.join(assets,'fighters',pack,p.file)),[p.w,p.h],id);
    files++;
  }
  assert.equal(files,51);assert(idle+2*largest<=wildLimit);
  const source=fs.readFileSync(path.resolve(__dirname,'../../src/board/438-wild.js'),'utf8');
  for(const key of keys){
    const poses=tier.cells[key],front=poses.idle0[7];
    assert.deepEqual(dimensions(path.join(assets,'figure437_'+key+'.webp')),front.slice(3,5));
    assert(source.includes(key+':['+front.slice(5).join(',')+']'),'Wrong cold front anchor for '+key);
    const views=Object.values(poses).flat();
    assert.equal(views.length,160);
    assert.equal(new Set(views.map(r=>r.slice(0,5).join(':'))).size,160);
    assert(views.every(r=>r[7]===front[7]));
  }
  return idle+2*largest;
}
async function test(page,url){
  const errors=[],loads=[],origin=new URL(url).origin;
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin!==origin||r.request().method()!=='GET')return r.abort();
    if(u.pathname.startsWith('/assets/fighters/'))loads.push(u.pathname.split('/').slice(-2).join('/'));
    return r.continue();
  });
  await T.boot(page,{seed:437});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
  await T.ready(page,90000);
  await page.evaluate(async()=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=SETTINGS.bases101=false;
    SETTINGS.fighterDetail='enhanced';applySettings(false);menuHide();
    startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},
      seats:['soldier','hero','amazonia','venatore'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
  });
  await page.waitForFunction(()=>{
    if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
    return __W.isTurnReady(true);
  });
  await page.evaluate(async keys=>{
    if(S.phase==='choice')await act(()=>takeChoice(cur(),'coin'));
    SPEED='normal';XRAY='off';S.pillars=[];S.spikes=[];S.tunnels=[];
    S.npcs=keys.map((k,i)=>mkNPC(k,k[0].toUpperCase()+k.slice(1),5,4+i*2));
    render();draw();
  },keys);
  await page.waitForFunction(()=>{
    draw();return S.npcs.every(n=>Wild438.sample(n)?.pose==='idle0');
  });
  const samples=await page.evaluate(async keys=>{
    // Frame selection here is deterministic, independent of decode speed.
    // Read through 438 at the actual board scale without synthetic bitmaps.
    const poses=[],legacy=[],outline=Foot437.outline;
    Foot437.outline=function(k,...args){if(keys.includes(k))legacy.push(k);return outline.call(this,k,...args)};
    try{
      for(const n of S.npcs){
        const k=bst100Key(n),dir=7,{x,y}=center(n.r,n.c);
        for(const [clip,count] of [['walk',6],['attack',5],['hit',3],['die',5]]){
          const paint=i=>bst100Cell(k,dir,{name:clip+i,act:clip!=='walk'},x,y);
          paint(0);
          if(!await __W.until(()=>!Wild438.stats().pending,k+'/'+clip,20000))throw Error('Waiting for '+clip);
          poses.push({k,clip,top:Array.from({length:count},(_,i)=>paint(i))});
        }
      }
    }finally{Foot437.outline=outline}
    return {poses,legacy,stats:Wild438.stats()};
  },keys);
  for(const {k,clip,top} of samples.poses){
    assert(top.every(Number.isFinite),k+' '+clip);
    assert.equal(new Set(top).size,1,'Bouncing bar for '+k+' '+clip);
  }
  assert.deepEqual(samples.legacy,[]);
  for(const k of keys)for(const suffix of ['rest','walk-7','act-7'])
    assert(loads.includes(pack+'/'+k+'-'+suffix+'.webp'),k+' '+suffix);
  assert(!loads.some(f=>keys.some(k=>f.startsWith('wild1/'+k+'-'))));
  const s=samples.stats;
  assert.equal(s.errors,0);assert(!s.failed&&s.peak>0&&s.peak<=wildLimit);
  assert.deepEqual(errors,[]);
  return s.peak;
}
(async()=>{
  const needed=inspect(),url=await serve(process.argv[2]||'flavius-arena.html');
  const browser=await chromium.launch();
  try{
    const pg=await browser.newPage({viewport:{width:1280,height:880},serviceWorkers:'block'});
    pg.setDefaultTimeout(90000);
    console.log('PASS',engine,pack,'480 views, all idle + two largest actions',needed,'observed peak',await test(pg,url),'bytes\nERRS []');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
