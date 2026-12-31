// A36 visual rig. Real Roma Practice renderer, deliberately staged roster and
// positions. This does not represent a legal Practice setup or determine a match result.
const root=process.cwd(), path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(root+'/tools/tests/_browser'),T=require(root+'/tools/tests/_wait'),serve=require(root+'/tools/perf95/serve');
const env=process.env;
async function once(browser,url,light){
  if(!['day','night'].includes(light))throw Error('LIGHT=day or night or day,night');
  const dir=path.join(output,light);fs.mkdirSync(dir,{recursive:true});
  const errors=[];
  const p=await browser.newPage({viewport:{width:+env.WIDTH||1776,height:+env.HEIGHT||1120},deviceScaleFactor:+env.DPR||1,serviceWorkers:'block'});
  try{
    p.setDefaultTimeout(120000);
    p.on('pageerror',e=>{errors.push(e.message);console.error(light,'pageerror',e.message.slice(0,230))});
    await p.clock.install({time:new Date()});
    await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin && ['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
    await T.boot(p,{seed:439,ls:{flavius_firstrun:'shown',flavius_tok93auto:'0'}});
    await p.goto(url,{waitUntil:'domcontentloaded',timeout:180000});await T.ready(p,120000);
    await p.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';SETTINGS.quality110='high';SETTINGS.xray='off';applySettings(false);menuShow();
    });
    if(!await p.evaluate(()=>typeof ROMA471!=='undefined'))throw Error('Use a combined build with Roma Practice');
    await p.click('#mainMenu [data-mm="play"]');
    await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
    await p.selectOption('#duel439arena',light);
    const detail=p.locator('#mBody [data-fighter-detail]');
    if(await detail.count()&&await detail.isEnabled())await detail.selectOption('enhanced');
    await p.locator('#mBtns button').filter({hasText:'Aulus'}).first().click();
    await p.waitForFunction(()=>DUEL439.active()&&S&&humanTurn()&&!CUR_MODAL&&['choice','action'].includes(S.phase)&&ROMA471.active());
    await p.evaluate(()=>document.getElementById('evIntro')?.click());
    await p.mouse.move(0,0);
    await p.waitForFunction(()=>S.players.every(p=>Fitted437.sample(p)?.role)&&!Fitted437.stats().pending,null,{timeout:55000,polling:120});
    console.log(await p.evaluate(async()=>{
      SPEED='slow';await document.fonts.ready;
      const origin={night:!!S.night,stands:ROMA471.seats().length,k:ROT89.k,stage:[N,TW,TH,cv.width,cv.height],initial:S.players.map(v=>[v.name,v.r,v.c]),props:S.pillars.map(v=>[v.r,v.c])};
      const p0=S.players[0],p1=S.players[1];
      Object.assign(p0,{r:6,c:6,cpu:true});Object.assign(p1,{r:7,c:4});
      const roster=[['bear','Ursa',6,2],['bear','Brutum',6,10],['lion','Leo',4,4],['lion','Leaena',8,8],['wolf','Valencia',2,6],['wolf','Moechus',10,6]];
      S.npcs=roster.map(([type,name,r,c],i)=>mkNPC(type,name,r,c));
      S.npcs.forEach(n=>face82(n,p0));face82(p1,S.npcs[0]);face82(p0,S.npcs[3]);S.phase='resolve';S.mode=null;HL.clear();draw();
      for(let n=0;n<180&&S.npcs.some(v=>!Wild438.sample(v));n++){await __W.frames(1);draw()}
      return {...origin,figs:S.npcs.map(v=>Wild438.sample(v)),stats:Wild438.stats()};
    }));
    await p.waitForFunction(()=>S.players.every(p=>Fitted437.sample(p)?.role)&&!Fitted437.stats().pending&&S.npcs.every(v=>Wild438.sample(v)),null,{timeout:22000,polling:120});
    await p.clock.pauseAt(new Date((await p.evaluate(()=>Date.now()))+1500));
    const snap=async(name,z)=>{
      const data=await p.evaluate(({z})=>{if(z)Zoom444.manual(z,true);draw();
        return cv.toDataURL('image/jpeg',.964).split(',')[1]},{z});
      const file=path.join(dir,name+'.jpg');
      fs.writeFileSync(file,Buffer.from(data,'base64'));console.log(file);
    };
    await snap('normal',1);await snap('zoom',+env.ZOOM||2.25);
    if(+env.FRAMES)await require('./motion.cjs')(p,dir);
    assert.deepEqual(errors,[]);
  }finally{await p.close()}
}
const output=path.resolve(env.OUT||'capture');
(async()=>{
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const b=await chromium.launch();
  try{
    for(const light of (env.LIGHT||'day').split(','))await once(b,url,light.trim());
  }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
