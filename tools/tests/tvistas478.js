/* A37. Exercise the actual screen builders in a disposable offline profile. */
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
(async()=>{
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage({viewport:{width:1440,height:960},serviceWorkers:'block'});
    const requested=new Set(),errors=[];
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{
      const file=r.url().match(/vista478_(\w+)\.webp/);
      if(file)requested.add(file[1]);
    });
    await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0'}});
    await p.goto(url,{timeout:180000,waitUntil:'domcontentloaded'});await T.ready(p,120000);
    const close=()=>p.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await __W.frames(3)}
      menuHide();
    });
    const painted=async(q,key,pseudo=null)=>{
      const el=p.locator(q).first();
      await el.waitFor({state:'visible'});
      assert(await el.evaluate(async(e,[key,pseudo])=>{
        const css=getComputedStyle(e,pseudo);
        const src=css.backgroundImage.match(/url\("([^"]*vista478_\w+\.webp)"\)/)?.[1];
        if(!src?.endsWith('vista478_'+key+'.webp')||css.display==='none'||parseFloat(css.height)<30)return false;
        const img=new Image();img.src=src;await img.decode();return img.naturalHeight>100;
      },[key,pseudo]),q+' '+key);
    };
    await close();
    assert.equal(requested.size,0,'no scenery fetch on boot');
    await p.evaluate(()=>{showRules('learn')});
    await painted('.ls98[data-lesson478="classic"] .art','lesson');
    await painted('.ls98[data-lesson478="manager"] .art','manager');
    assert.deepEqual(requested,new Set(['lesson','manager']));
    await close();
    await p.evaluate(()=>{openHall('trophies')});
    await painted('.annals478 .tcase-top','honours','::before');
    await close();
    await p.evaluate(()=>{openStudio('all')});
    await painted('#studio .workshop478','workshop');
    assert.equal(await p.locator('#allQ').count(),1);
    await close();
    // Render the production lobby against an empty local room list. No sign-in.
    await p.evaluate(()=>{
      ONL.acct={id:'preview',name:'Preview'};ONL.lobbies=[];
      modal('Online','<div id="onl">'+onlLobbyHTML()+'</div>',[],{wide:1,full:1});
    });
    await painted('#onl .w100tabs','forum','::before');
    await close();
    await p.evaluate(()=>{ONL.acct=null;openManager()});
    assert(await T.mgrDrawn(p,'#mgrBody [data-mg=create]',90000));
    await p.evaluate(()=>{
      newWorld({type:'pre',key:'crispus'});W_().welc99=1;
      MGR.view=null;MGR.tab='night';MGR.confirmEnd=false;MGR_REDRAW();
    });
    await p.waitForSelector('.bill472 .field472');
    const host=await p.evaluate(()=>mw105City(W_()).toLowerCase().split(' ')[0]);
    await painted('.games472',host,'::before');
    await painted('.field472','daylight');
    const cities=await p.evaluate(()=>LOCATIONS.slice(1).map(L=>L.n.toLowerCase().split(' ')[0]));
    assert.deepEqual(cities.filter(k=>requested.has(k)),[host],'only current city');
    await p.evaluate(()=>{
      const w=W_(),n=w.night;
      n.loc=11;n.travel={cost:travelCost(w),paid:false,gone:false,offer:null,deal:null,from:LOCATIONS[travelHome(me())].n};
      MW105.open=new Set([1]);MGR_REDRAW();
    });
    await painted('.games472','pola','::before');
    assert.match(await p.locator('.night472').first().evaluate(e=>getComputedStyle(e).backgroundImage),/ludus456_night/);
    for(const width of [1440,1060,800,390]){
      await p.setViewportSize({width,height:900});
      assert(await p.evaluate(async()=>{
        await __W.frames(4);
        const hd=document.querySelector('.games472'),flag=hd.querySelector('.flag472').getBoundingClientRect();
        return hd.scrollWidth<=hd.clientWidth+1&&[...hd.querySelectorAll('.phase466,.roomttl')].every(e=>{
          const r=e.getBoundingClientRect();
          return r.left>=flag.right-1||r.top>=flag.bottom-1;
        });
      }),'standard and title fit '+width);
    }
    await p.setViewportSize({width:1440,height:960});
    await p.evaluate(()=>{MGR.tab='imp';WD100.city=11;MGR_REDRAW()});
    await painted('.wd100cc:visible .hd','pola');
    const event=p.locator('.wd100wev [data-dispatch478]').first();
    await painted('.wd100wev [data-dispatch478]',await event.getAttribute('data-dispatch478'));
    await p.evaluate(()=>{MGR.tab='news';WD100.nf='e';MGR_REDRAW()});
    await p.waitForSelector('.wd100pn [data-dispatch478]:not([data-dispatch478=""])');
    // Only now request the full set for a packaging/decode check.
    const scenes=await p.evaluate(async cities=>{
      const keys=[...cities,...Object.keys(WORLD_TYPES),'daylight','lesson','manager','workshop','honours','forum'];
      for(const k of keys){
        const i=new Image();i.src=assetURL('vista478_'+k+'.webp');await i.decode();
        if(i.naturalWidth<(cities.includes(k)?1024:200))throw Error(k);
      }
      return new Set(keys).size;
    },cities);
    assert.equal(scenes,26);
    assert.deepEqual(errors,[]);
    console.log('PASS '+engine+' · 26 illustrations, lazy host, daylight, night, travel, news, Imperium, Studio, lessons, Annals and offline lobby');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
