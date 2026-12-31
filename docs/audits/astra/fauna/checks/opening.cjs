const fs=require('fs'),path=require('path'),root=process.cwd(),{chromium,engine}=require(root+'/tools/tests/_browser'),T=require(root+'/tools/tests/_wait'),serve=require(root+'/tools/perf95/serve');
(async()=>{
  const url=await serve(path.resolve('flavius-arena.html'));
  const b=await chromium.launch();
  try{
    const p=await b.newPage({viewport:{width:1776,height:1120},deviceScaleFactor:1.5,serviceWorkers:'block'});
    p.setDefaultTimeout(115000);
    const errors=[],pages=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',r=>{
      const u=new URL(r.request().url());
      if(u.pathname.includes('/fauna-'))pages.push(u.pathname.split('/').at(-1));
      return u.origin===new URL(url).origin?r.continue():r.abort()
    });
    await T.boot(p,{seed:438,ls:{flavius_firstrun:'shown',flavius_tok93auto:'0'}});
    await p.goto(url,{waitUntil:'domcontentloaded'});await T.ready(p,110000);
    await p.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=SETTINGS.bases101=false;
      SETTINGS.fighterDetail='enhanced';SETTINGS.quality110='high';applySettings(false);menuHide();
      startEvent({ev:'democritus',loc:6,seed:438,order:[0,1,2,3],opts:{spect:4,mods:false},
         seats:['soldier','venatore','royalty','amazonia'].map(cls=>({cls,cpu:false}))});
    });
    await p.waitForFunction(()=>{
      document.getElementById('evIntro')?.click();
      if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
      return __W.isTurnReady(true)&&S.npcs.every(n=>Wild438.ready(bst100Key(n))===true)&&!Fitted437.stats().pending;
    });
    console.log('Opening',engine,await p.evaluate(()=>({stage:S.phase,actors:S.players.map(v=>v.name),
       pieces:S.npcs.map(n=>[n.key,n.r,n.c,Wild438.sample(n)?.page]),count:Wild438.stats().requests})));
    const snap=async (name,z)=>{
      const s=await p.evaluate(async z=>{Zoom444.manual(z,true);draw();await __W.frames(5);draw();return cv.toDataURL('image/jpeg',.964).split(',')[1]},z);
      fs.writeFileSync(path.resolve(process.env.OUT||'.')+'/'+engine+'-'+name+'.jpg',Buffer.from(s,'base64'));
    };
    await p.waitForTimeout(1200);
    await snap('match',1);
    const baseline=pages.length;
    await snap('bears',2);
    const info=await p.evaluate(async()=>{
      for(const z of [1.7,1.4,1.2,1,1.35,1.75,2.1,1.4,1]){
        Zoom444.manual(z,true);draw();await __W.frames(2);
      }
      return {peak:Wild438.stats().peak,limit:Wild438.stats().limit,count:Wild438.stats().requests};
    });
    console.log(info,pages,'requests during zoom',pages.length-baseline,'errors',errors);
    if(pages.length!==baseline||errors.length||!pages.includes('ursa-rest.webp')||!pages.includes('moechus-rest.webp'))throw Error('Unexpected requests');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
