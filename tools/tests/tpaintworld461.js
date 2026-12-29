/* A14 · Test all accessory choices without redrawing the full editor for each,
   then follow a real Manager roster. Only a disposable browser and local assets. */
const {chromium}=require('./_browser'),T=require('./_wait');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const file=path.resolve(process.argv[2]||'flavius-arena.html'),assets=path.join(path.dirname(file),'assets');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css',
  '.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
let block=false,failed=0;
const reads=new Set();
let repeats=0;
const server=http.createServer((req,res)=>{
  const absent=()=>{res.writeHead(404);res.end()};
  const url=req.url.split('?')[0];
  let target;
  if(url==='/flavius-arena.html')target=file;
  else if(url.startsWith('/assets/')){
    try{target=path.resolve(assets,decodeURIComponent(url.slice(8)))}catch{return absent()}
    if(!target.startsWith(assets+path.sep)||target.includes('\0'))return absent();
    if(block&&/^paint458-.*\.webp$/.test(path.basename(target))){failed++;return absent()}
    if(/^paint458-.*\.webp$/.test(path.basename(target))){
      if(reads.has(target))repeats++;
      reads.add(target);
    }
  }else return absent();
  fs.stat(target,(err,st)=>{
    if(err||!st.isFile())return absent();
    res.writeHead(200,{'Cache-Control':'no-store','Content-Type':mime[path.extname(target)]||'application/octet-stream'});
    fs.createReadStream(target).on('error',()=>res.destroy()).pipe(res);
  });
});

(async()=>{
  const browser=await chromium.launch();
  try{
    await new Promise((ok,no)=>server.once('error',no).listen(0,'127.0.0.1',ok));
    const origin='http://127.0.0.1:'+server.address().port;
    const pg=await browser.newPage({viewport:{width:1440,height:1040},serviceWorkers:'block'});
    pg.setDefaultTimeout(60000);
    const errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.context().route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    await T.boot(pg,{seed:461,ls:{flavius_tok93auto:'0'}});
    await pg.goto(origin+'/flavius-arena.html',{timeout:240000});
    await T.ready(pg,120000);
    await pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await new Promise(r=>setTimeout(r,300))}
      menuHide();openStudio('chars');
    });
    const ui=pg.locator('#studio .ch99'),field=k=>ui.locator('[data-f="portrait.'+k+'"]');
    await ui.locator('[data-df99t="look"]').click();
    await ui.locator('[data-p458-id="vibius"]').click();
    const painted=()=>pg.waitForFunction(()=>{
      const c=document.querySelector('#studio .ch99 [data-p458-state="ready"] canvas[data-p458-view]');
      return c?.offsetWidth&&c.dataset.key===JSON.stringify(PAINT458.translate(ST.draft.portrait));
    });
    await painted();
    assert.equal(await ui.locator('#stPortrait fr-paint461[data-p461="ready"]').count(),0,'no second painter in the Studio preview');

    // Use actual select menus as the source and compare every option against
    // the same bare head, with no beard or helmet to obscure marks or jewellery.
    reads.clear();repeats=0;
    const coverage=await pg.evaluate(async()=>{
      const lib=await import(new URL(assetURL('paint458-render.js'),document.baseURI).href);
      const base={...ST.draft.portrait,hs:'',bs:'',beard:false,smile:false,garb:'',helm:'none',face:'',mark:'',neck:'',ear:''};
      async function sample(p){
        const data=PAINT458.translate(p);
        const c=await lib.portrait({...data,...lib.unpack(data.fx)});
        const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        if(!a[4*((c.height>>1)*c.width+(c.width>>1))+3])throw Error('Transparent painting '+JSON.stringify(p));
        return a;
      }
      const plain=await sample(base),missing=[],counts={};
      const lists={helm:HELMS,garb:GARBS,hs:HAIRSTYLES,bs:BEARDS,mark:MARKS,ear:EARRINGS,face:FACES,neck:NECKS,smile:[[''],['1']]};
      for(const [k,list] of Object.entries(lists)){
        const el=document.querySelector('#studio .ch99 [data-f="portrait.'+k+'"]');
        const choices=[...el.options];
        for(const [v] of list)if(!choices.some(o=>o.value===v))missing.push([k,v,'no control']);
        counts[k]=0;
        for(const option of choices){
          const v=option.value;
          if(!v||v==='none')continue;
          if(option.disabled||/· Classic$/.test(option.textContent))missing.push([k,v,'unsupported']);
          const a=await sample({...base,[k]:k==='smile'?true:v});
          if(!a.some((value,i)=>value!==plain[i]))missing.push([k,v,'unchanged']);
          counts[k]++;
        }
      }
      return {counts,missing,worker:lib.stats.worker};
    });
    assert.deepEqual(coverage.missing,[],'each listed accessory must paint pixels');
    console.log('Painted choices',JSON.stringify(coverage.counts),'worker',coverage.worker,'reads',reads.size,'repeats',repeats);
    if(coverage.worker)assert.equal(repeats,0,'one fetch per compressed sheet despite changing tiles');
    for(const [k,v] of Object.entries({bs:'forked',hs:'topknot',helm:'phrygian',garb:'robe',neck:'bulla',face:'brow',mark:'tears',ear:'pearl',smile:'1'})){
      await field(k).selectOption(v);
      await painted();
      assert.equal(await field(k).inputValue(),v,'edited '+k);
    }
    const legacy=await pg.evaluate(()=>({...ST.draft.portrait,paintId:'vibius',beard:true,bs:'longbeard',fem:false}));
    await pg.locator('#mClose').click();
    await pg.locator('#modal').waitFor({state:'hidden'});
    const idle=()=>pg.waitForFunction(()=>!PAINT461.stats.cached&&!PAINT461.stats.queued,{},{timeout:18000});
    await idle();

    // A missing source sheet must preserve the frame without an old face. The next mount
    // can recover. Make two identical copies without touching player storage.
    const mount=async(p,count)=>pg.evaluate(({p,count})=>{
      const box=document.createElement('div');
      box.id='castProbe';
      box.style.cssText='position:fixed;inset:16px auto auto 16px;z-index:999999';
      const person={name:'Vibia',fem:true,portrait:p};
      const before=JSON.stringify(person);
      box.innerHTML=Array.from({length:count},()=>portraitHTML(person,'md')).join('');
      if(JSON.stringify(person)!==before)throw Error('Portrait markup rewrote its input');
      document.body.append(box);
    },{p,count});
    const remove=()=>pg.evaluate(()=>document.getElementById('castProbe').remove());
    const stats=()=>pg.evaluate(()=>({...PAINT461.stats}));
    block=true;
    await mount(legacy,1);
    await pg.locator('#castProbe fr-paint461[data-p461="error"]').waitFor({state:'attached'});
    assert.ok(failed>0,'blocked a portrait sheet');
    if(coverage.worker)assert.ok(await pg.evaluate(async()=>{
      const lib=await import(new URL(assetURL('paint458-render.js'),document.baseURI).href);
      return lib.stats.worker;
    }),'a missing file does not move other portraits onto the main thread');
    const failedFrame=pg.locator('#castProbe .portrait');
    assert.equal(await failedFrame.locator('svg,canvas').count(),0,'no old face or stale paint on failure');
    assert.ok(await failedFrame.locator('fr-paint461').evaluate(h=>h.offsetWidth>0&&getComputedStyle(h).backgroundImage!=='none'),'seal on failed art');
    await remove();
    block=false;
    await idle();
    const before=await stats();
    await mount(legacy,2);
    const duplicates='#castProbe fr-paint461[data-p461="ready"]';
    await pg.waitForFunction(s=>document.querySelectorAll(s).length===2,duplicates);
    const paintedData=el=>{
      const c=(el.shadowRoot||el).querySelector('canvas');
      const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let hash=0;
      for(const x of a)hash=(Math.imul(31,hash)+x)|0;
      return {hash,opaque:a[4*((c.height>>1)*c.width+(c.width>>1))+3],look:JSON.parse(el.dataset.look)};
    };
    const one=await pg.locator(duplicates).first().evaluate(paintedData);
    assert.ok(one.opaque,'painted image has content');
    assert.ok(['lucia','valeria'].includes(one.look.id)&&(!one.look.beard||one.look.beard==='none'),'legacy woman cannot inherit a male base or beard');
    assert.deepEqual(await pg.locator(duplicates).last().evaluate(paintedData),one,'identical looks produce identical pixels');
    const both=await stats();
    assert.ok(both.renders-before.renders<=1,'duplicate requests share the same composition');
    await pg.evaluate(p=>document.getElementById('castProbe').insertAdjacentHTML('beforeend',portraitHTML({name:'Vibia',fem:true,portrait:p},'md')),legacy);
    await pg.waitForFunction(s=>document.querySelectorAll(s).length===3,duplicates);
    await pg.waitForFunction(h=>PAINT461.stats.hits>h,both.hits);
    assert.equal((await stats()).renders,both.renders,'the next mount uses the warm cache');
    await pg.evaluate(()=>{
      const C=CLASSES.soldier,box=document.getElementById('castProbe');
      const player={name:C.hero,cls:'soldier',fem:false,color:C.color};
      box.innerHTML=classArt('soldier','md')+pArt(player,'md');
    });
    await pg.waitForFunction(s=>document.querySelectorAll(s).length===2,duplicates);
    const printed=await pg.locator(duplicates).first().evaluate(paintedData);
    assert.equal(printed.look.likeness,'decimus','printed Soldier class art');
    assert.deepEqual(await pg.locator(duplicates).last().evaluate(paintedData),printed,'printed Soldier in player results');
    assert.ok(await pg.locator('#castProbe .ptok').count(),'results keep the original figure alongside the portrait');
    // Settings still control in-game portraits. Keep the moving stands cheap
    // and static exports vector. Exercise online markup locally, no account.
    const routing=await pg.evaluate(()=>{
      const raw=PAINT458.recipe('soldier');
      const player={name:'Decimus',cls:'soldier',look:{portrait:raw}};
      const has=html=>html.includes('<fr-paint461');
      const results=[
        has(onl80Face(player,'md')),
        has(mgrPortrait({name:player.name,portrait:raw},'sm')),
        has(portraitSVG(raw)),
        has(face99Spect({},{px:58})),
        !has(face99Spect({},{px:20}))&&face99Spect({},{px:20}).includes('paint458-faces.webp'),
        !has(classCardSVG({name:'Legion',portrait:raw}))
      ];
      const stale=document.createElement('div');
      stale.id='mgrBody';
      const modal=document.getElementById('modal');
      modal.append(stale);
      try{results.push(modal.hidden&&!has(face99Spect({},{px:20})))}
      finally{stale.remove()}
      const prior=SETTINGS.face99;
      try{
        for(const mode of ['light','off']){
          SETTINGS.face99=mode;
          results.push(has(onl80Face(player,'md'))&&has(portraitSVG(raw))&&!onl80Face(player,'md').includes('<svg'));
        }
      }finally{SETTINGS.face99=prior}
      return results;
    });
    assert.deepEqual(routing,Array(9).fill(true),'player, manager, advisor, small crowd, export and detail routes');
    await remove();
    await idle();

    // Create a seeded, in-memory league, preserving the league's generated
    // faces and actual Manager roster markup, including the city banner choice.
    await pg.evaluate(()=>{menuHide();MM.fromMenu=true;openManager()});
    assert.ok(await T.mgrDrawn(pg,'#mgrBody',60000));
    // A Lanista's live preview and their actual feature options must have
    // the same identity, even after a fast edit while requests are pending.
    await pg.locator('#mgrBody [data-mg="create"]').first().click();
    const editor=pg.locator('.ln99mgr');
    await editor.locator('[data-df99t="look"]').first().click();
    await editor.locator('[data-fx99p="ns"]').click();
    await editor.locator('[data-fx99o="ns:brk"]').click();
    await editor.locator('[data-nmpt="helm"]').selectOption('laurel');
    await editor.locator('.fx99opts').scrollIntoViewIfNeeded();
    await pg.waitForFunction(()=>document.querySelectorAll('.ln99mgr .fx99o fr-paint461[data-p461="ready"]').length===6);
    await editor.locator('#nmPortrait fr-paint461[data-p461="ready"]').waitFor();
    assert.equal(await editor.locator('#nmPortrait svg,.fx99o svg').count(),0);
    assert.ok(await pg.evaluate(()=>{
      const look=document.querySelector('#nmPortrait fr-paint461').dataset.look;
      return JSON.parse(look).helm==='laurel'&&look===JSON.stringify(PAINT458.translate(NEWMGR.portrait,NEWMGR))&&
        document.querySelector('.ln99mgr .fx99o.on fr-paint461').dataset.look===look&&
        [...document.querySelectorAll('.ln99mgr .fx99o fr-paint461')].every(h=>JSON.parse(h.dataset.look).helm==='laurel');
    }),'Lanista preview and each painted choice reflect the current design');
    await pg.evaluate(()=>{NEWMGR=null;MGR.view=null});
    await pg.evaluate(()=>{
      newWorld({type:'pre',key:MGR_PRE[0].key});
      const w=W_(),m=me();
      w.welc99=1;
      while(rosterOf(m).length<3){
        const g=freeAgents().find(x=>!x.inj)||genGlad({});
        if(!gById(g.id))w.glads.push(g);
        g.contract={mgr:m.id,wage:5,weeks:8,since:w.week};
      }
      MGR.view=null;MGR.tab='roster';MGR.lsel=rosterOf(m)[0].id;MGR_REDRAW();
    });
    const roster='#mgrBody [data-mg="lsel"][data-id] .portrait fr-paint461[data-p461="ready"]';
    await pg.waitForFunction(s=>document.querySelectorAll(s).length>=2,roster);
    const first=pg.locator(roster).first();
    const id=await first.evaluate(n=>n.closest('[data-mg="lsel"]').dataset.id);
    const face=await first.evaluate(paintedData);
    assert.ok(face.opaque,'generated Manager portrait has a painted centre');
    await pg.evaluate(()=>MGR_REDRAW());
    const same=pg.locator('#mgrBody [data-mg="lsel"][data-id="'+id+'"] .portrait fr-paint461[data-p461="ready"]').first();
    await same.waitFor({state:'attached'});
    assert.deepEqual(await same.evaluate(paintedData),face,'Manager redraw preserves identity');
    // Measure the actual shadow canvases. A correctly sized outer ring can
    // still conceal either a magnified face or a layer spanning the button.
    await pg.evaluate(()=>{
      const g=rosterOf(me())[0],w=W_();
      const box=document.createElement('div');
      box.id='castProbe';
      box.style.cssText='position:fixed;inset:16px auto auto 16px;z-index:999999;width:520px';
      const night={...w.night,bye:false,bouts:[{tier:'under',ents:[g.id]}]};
      box.innerHTML=bf100Seat({...g,alive:true,mgrGid:g.id})+lu100MatchCard({...w,night},me());
      document.body.append(box);
    });
    for(const target of ['.bf100fc','.lu100mw .bc u']){
      const slot=pg.locator('#castProbe '+target);
      await slot.locator('fr-paint461[data-p461="ready"]').waitFor({state:'attached'});
      const fits=await slot.evaluate(ring=>{
        const r=ring.getBoundingClientRect();
        const c=ring.querySelector('fr-paint461').shadowRoot.querySelector('canvas').getBoundingClientRect();
        return c.width===ring.clientWidth&&c.height===ring.clientHeight&&c.width===c.height&&
          Math.abs(c.x-r.x-ring.clientLeft)<1&&Math.abs(c.y-r.y-ring.clientTop)<1;
      });
      assert.ok(fits,'whole portrait inside '+target);
    }
    await remove();
    // Safari can paint a foreignObject canvas outside the Council medallion
    // even when the browser reports the right bounding rect. Check both
    // the HTML frame and the absence of a second rendered face.
    await pg.evaluate(()=>{MGR.view=null;MGR.tab='ludus';MGR_REDRAW()});
    const council='#mgrBody .lu100t.k-adv',rings=council+' .c83f';
    await pg.locator(council).scrollIntoViewIfNeeded();
    async function checkAdvisors(selector,count){
      await pg.waitForFunction(({selector,count})=>{
        const rows=[...document.querySelectorAll(selector)];
        return rows.length===count&&rows.every(r=>r.querySelector('fr-paint461')?.shadowRoot?.querySelector('canvas'));
      },{selector,count});
      const fits=await pg.locator(selector).evaluateAll(rows=>rows.every(r=>{
        const h=r.querySelector('fr-paint461'),svg=r.querySelector('svg.sface');
        const c=h.shadowRoot.querySelector('canvas').getBoundingClientRect(),b=r.getBoundingClientRect();
        return !h.closest('svg')&&!svg&&
          c.width>0&&c.width===c.height&&c.width<=b.width&&c.width>=b.width-12&&
          Math.abs(c.x+c.width/2-b.x-b.width/2)<1&&Math.abs(c.y+c.height/2-b.y-b.height/2)<1;
      }));
      assert.ok(fits,'one painted advisor centred inside each '+selector);
    }
    await checkAdvisors(rings,6);
    const fallback=await pg.locator(rings+' fr-paint461').first().evaluate(h=>{
      h.clear();
      const visible=!h.shadowRoot.querySelector('canvas')&&!h.querySelector('svg')&&getComputedStyle(h).backgroundImage!=='none';
      h.enqueue();
      return visible;
    });
    assert.ok(fallback,'clearing the painting shows only a neutral seal');
    await pg.evaluate(()=>MGR_REDRAW());
    await checkAdvisors(rings,6);
    await pg.locator(council+' [data-c83="doctore"]').first().click();
    await checkAdvisors('#lu100pop .pf',1);
    await pg.locator('#lu100pop .x').click();
    await pg.locator('#lu100pop').waitFor({state:'detached'});
    const used=await stats();
    assert.ok(used.cached>0&&used.cached<=48&&used.bytes>0&&used.bytes<=3*1024*1024,'bounded thumbnail cache');
    await pg.evaluate(()=>CUR_MODAL.done(null));
    await pg.locator('#modal').waitFor({state:'hidden'});
    await idle();
    assert.equal((await stats()).bytes,0,'finished thumbnails released after the modal closes');
    assert.deepEqual(errors,[]);
    console.log('PASS paintworld461 · accessory pixels, Studio controls, missing sheet, reuse, legacy guard, Manager roster, Council and cleanup');
  }finally{
    await browser.close();server.close();server.closeAllConnections?.();
  }
})().catch(e=>{console.error('FAIL',e);process.exitCode=1});
