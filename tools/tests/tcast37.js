/* A37 · menu, stands, forum and training actors. Exercise the actual
   baked cells and registration points over HTTP, including WebKit. */
const {chromium,engine}=require('./_browser'),T=require('./_wait');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const serve=require('../perf95/serve');
(async()=>{
  const page=path.resolve(process.argv[2]),url=await serve(page),b=await chromium.launch();
  try{
    const p=await b.newPage({viewport:{width:1440,height:956},serviceWorkers:'block'});
    const errors=[],art=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{
      if(/\/(mm100|city107|crowd100)_/.test(r.url())){art.push(r.url());if(!r.ok())errors.push(r.status()+' '+r.url())}
    });
    await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0'}});
    await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(p,120000);
    await p.waitForFunction(()=>MM100S.on&&!MM105.wait,null,{timeout:60000});
    // The old sheets have different cell boundaries. A returning browser must
    // get a fresh URL even when it does not check the server again.
    const files=fs.readdirSync(path.join(path.dirname(page),'assets')).filter(f=>f.endsWith('.webp'));
    const changed=await p.evaluate(list=>list.filter(f=>assetURL(f)!=='assets/'+f),files);
    const expected=files.filter(f=>/^(mm100|city107|crowd100)_/.test(f));
    for(const key of ['brutum','commodus','leaena','leo','moechus','tholo','ursa','valencia','zora'])
      expected.push('figure437_'+key+'.webp');
    assert.equal(expected.length,54); // 53 replacements and the new mm100_zora.webp
    assert.deepEqual(changed.sort(),expected.sort());
    assert.equal(await p.evaluate(()=>{
      const original=window.ASSET_DATA;
      try{
        window.ASSET_DATA={'mm100_g_soldier.webp':'data:image/webp;base64,ABCD'};
        return assetURL('mm100_g_soldier.webp');
      }finally{window.ASSET_DATA=original}
    }),'data:image/webp;base64,ABCD');
    const menu=await p.evaluate(async()=>{
      const check=(v,label)=>{if(!v)throw Error(label)};
      if(MM.raf){cancelAnimationFrame(MM.raf);MM.raf=0}
      const plan=MM.plan,cv=document.querySelector('#mmCv');
      const keys=mm100Keys(plan);
      check(keys.length===(plan.duel?16:15),'Visit load set');
      check(!Object.keys(V107C.img).length,'Forum sheets loaded before the forum');
      await mm100Load(Object.keys(MM100_META.a));
      for(const [key,a] of Object.entries(MM100_META.a)){
        const {ok,im}=MM100S.img[key];check(ok&&im.naturalWidth===a.w&&im.naturalHeight===a.h,key);
        for(const [frame,[x,w,h,ax,ay]] of Object.entries(a.c))
          check(w>0&&h>0&&x>=0&&x+w<=a.w&&h<=a.h&&Number.isFinite(ax+ay),key+frame);
      }
      for(const k of mm100Cls()){
        const g=MM100_META.a['g_'+k],d=MM100_META.a['d_'+k];
        check(g.c.walk7&&g.c.flex&&g.c.lift&&d.c.atk4&&d.c.kneel&&d.c.kneel[4]<g.c.idle0[4],k);
      }
      check(MM100_TIP.commodus[1]<-150,'Commodus raised blade');
      const before=MM100S.drawn;plan.duel=true;plan.tEnd=34;
      const flight=new Set(),draw=mm100Spr;
      try{
        mm100Spr=function(c,k,frame,...args){if(k==='zora')flight.add(frame);return draw(c,k,frame,...args)};
        for(const t of [3.4,5.7,11.7,11.8,11.9,12,12.1,12.2,13,15,18,23,28.4,29,32]){
          MM.t0=performance.now()-t*1000;mm100Loop();
          if(MM.raf){cancelAnimationFrame(MM.raf);MM.raf=0}
        }
      }finally{mm100Spr=draw}
      check(flight.size>=4,'Flight did not advance');
      return {visiting:keys.length,available:Object.keys(MM100_META.a).length,drawn:MM100S.drawn-before,width:cv.width};
    });
    assert.equal(menu.available,23);assert(menu.drawn>50);
    if(process.env.CAST37_SHOTS){
      for(const [label,t] of [['company',3.4],['flight',12.08],['challenge',23],['duel',29.45],['kneel',31.8]]){
        const url=await p.evaluate(t=>{
          MM.plan.rival=mm100Cls().filter(k=>k!=='damnatio').indexOf('hero');
          MM.t0=performance.now()-t*1000;mm100Loop();if(MM.raf)cancelAnimationFrame(MM.raf);MM.raf=0;
          return document.querySelector('#mmCv').toDataURL();
        },t);
        fs.writeFileSync(path.join(process.env.CAST37_SHOTS,label+'.png'),Buffer.from(url.split(',')[1],'base64'));
      }
    }
    await p.evaluate(async()=>{
      for(let i=0;i<8&&CUR_MODAL;i++){CUR_MODAL.done(null);await __W.frames(3)}
      menuHide();window.travelOK=()=>true;window.travelBlock=()=>false;newWorld({type:'pre',key:MGR_PRE[0].key});openCitySquare(W_().night.loc,{prematch:true});
      for(const k of C107_CLS)c107Img(k);
      cr100Load(CR100_SKEYS);
    });
    await p.waitForFunction(()=>CITY.open&&!CITY.warm100&&C107_CLS.every(c107Img)&&cr100StandsReady(),null,{timeout:120000});
    const city=await p.evaluate(()=>{
      const check=(v,label)=>{if(!v)throw Error(label)};
      const clock=Date.now(),seen=new Set();
      for(const k of C107_CLS){
        const {rows}=CITY107_META[k];
        check(rows.walk.length===8,k+' stride');
        for(let i=0;i<8;i++){
          const c=c107Glad(k,i,false,k,C107_FG,false);
          check(c?.actor107&&c.width>0&&c.height>0,k+' facing '+i);seen.add(c);
        }
      }
      for(const k of ['hero','soldier']){
        const yard=CITY107_META[k].yard;
        check(yard.brace&&yard.give&&yard.atk3&&c107Yard('yd'+k)?.actor107,k+' practice');
      }
      for(const k of CR100_SKEYS){
        const m=cr100Meta(k),im=CR100.img[k];
        check(m.mx&&m.r.sit.length===4&&m.r.standcheer.length===4&&im.naturalWidth===m.w,k+' crowd');
        for(const row of ['sit','stand','standfist','walk3']){
          const [x,y,w,h]=m.r[row][0];
          check(x+w+m.mx<=m.w&&y+h<=m.h,k+' mask bounds');
        }
        const a=cr100Sprite(k,'sit',0,'#e34024',1);
        const c=cr100Sprite(k,'sit',0,'#2440e3',1);
        check(a.toDataURL()!==c.toDataURL(),k+' tunic tint');
      }
      return {views:seen.size,looks:CR100_SKEYS.length,ms:Date.now()-clock};
    });
    if(process.env.CAST37_SHOTS)await p.screenshot({path:path.join(process.env.CAST37_SHOTS,'forum.png')});
    assert.equal(city.views,64);assert.equal(city.looks,6);assert.deepEqual(errors,[]);
    console.log('PASS',engine,JSON.stringify({menu,city,assets:art.length}));
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
