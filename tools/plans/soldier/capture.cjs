// From the lead checkout root with Playwright Chrome installed.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
const destination=path.resolve(process.argv[2]);
const T=require(path.resolve('tools/tests/_wait'));
const serve=require(path.resolve(process.env.ARENA_SERVE ?? 'tools/perf95/serve.js'));
(async()=>{
  const url=await serve(path.resolve('flavius-arena.html')),browser=await chromium.launch();
  try{
    const p=await browser.newPage({viewport:{width:1490,height:1030},deviceScaleFactor:2});
    p.setDefaultTimeout(120000);
    p.on('pageerror',e=>console.log('Error',e.message));
    await p.route('**/*',r=>r.request().url().startsWith(url.slice(0,url.lastIndexOf('/')+1))?r.continue():r.abort());
    await T.boot(p,{seed:444});
    await p.goto(url,{timeout:180000});
    await T.ready(p);
    console.log('ready');
    await p.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;
      SETTINGS.quality110='high';applySettings(false);
      menuShow();playNowMenu();
    });
    await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
    await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
    await p.waitForFunction(()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase));
    const state=await p.evaluate(async()=>{
      SPEED='pause';CAM.z=null;S.zoomIn=false;DUEL.on=false;DUEL.t0=-2000;DUEL.from=DUEL.z=1;
      for(const layer of ['floor','decals','highlights','pieces','overlays','crowdtop','flavius','fx','duel']) LAYERS93.dbg.add(layer);
      await __W.frames(12);draw();
      return [cv.width,cv.height,TW,TH,OX,OY,devicePixelRatio,N,ROT89.k];
    });
    console.log(state);
    const metadata={};
    for(const [name,T,r,c] of [['near',438,1.5,1.5],['home',134,5.5,5.5]]){
      const {data,...info}=await p.evaluate(({T,r,c})=>{
        const d=devicePixelRatio;
        CAM.z=T/(d*Z100.u.tw);
        const old=camFocus;
        camFocus=(W,H)=>({r:r+.5,c:c+.5,x:W*.5,y:H*.56});
        Z100.force=true;
        try{draw();draw()}finally{Z100.force=false;camFocus=old}
        return {data:cv.toDataURL(),width:cv.width,height:cv.height,tw:TW*d,th:TH*d,ox:OX*d,oy:OY*d,center:[(OX+(c-r)*TW/2)*d,(OY+(c+r+1)*TH/2)*d]};
      },{T,r,c});
      metadata[name]=info;
      console.log(name,JSON.stringify(info));
      fs.writeFileSync(path.join(destination,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
    }
    fs.writeFileSync(path.join(destination,'meta.json'),JSON.stringify(metadata,null,2));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
