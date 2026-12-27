/* A14 · Printed fighters in Creator Studio. Only the disposable browser saves
   a character. Use the actual page over loopback so the painter can import
   its worker and assets on file-based regression workers too. */
const {chromium}=require('./_browser'),T=require('./_wait');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const file=path.resolve(process.argv[2]||'flavius-arena.html'),assets=path.join(path.dirname(file),'assets');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css',
  '.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
  const absent=()=>{res.writeHead(404);res.end()};
  const url=req.url.split('?')[0];
  let target;
  if(url==='/flavius-arena.html')target=file;
  else if(url.startsWith('/assets/')){
    try{target=path.resolve(assets,decodeURIComponent(url.slice(8)))}catch{return absent()}
    if(!target.startsWith(assets+path.sep)||target.includes('\0'))return absent();
  }else return absent();
  fs.stat(target,(err,st)=>{
    if(err||!st.isFile())return absent();
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream'});
    fs.createReadStream(target).on('error',()=>res.destroy()).pipe(res);
  });
});

(async()=>{
  const browser=await chromium.launch();
  try{
    await new Promise((ok,no)=>server.once('error',no).listen(0,'127.0.0.1',ok));
    const origin='http://127.0.0.1:'+server.address().port;
    const pg=await browser.newPage({viewport:{width:1440,height:980},serviceWorkers:'block'});
    pg.setDefaultTimeout(60000);
    const errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.context().route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    await T.boot(pg,{seed:false,ls:{flavius_tok93auto:'0'}});
    await pg.goto(origin+'/flavius-arena.html',{timeout:180000});
    await T.ready(pg,120000);
    await pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await new Promise(r=>setTimeout(r,300))}
      menuHide();openStudio('chars');
    });
    const ui=pg.locator('#studio .ch99'),tab=k=>ui.locator('[data-df99t="'+k+'"]').click();
    const choose=k=>ui.locator('button[data-p459-class="'+k+'"]').click();
    const inputs={helm:'[data-f="portrait.helm"]',garb:'[data-f="portrait.garb"]',likeness:'select[data-p459-face]'};
    const draft=()=>pg.evaluate(()=>{
      const {name,city,classRef,portrait,stats,pers}=ST.draft;
      return {name,city,classRef,portrait,stats,pers};
    });
    // A quick redraw can show the previous bitmap until the worker replies.
    // Wait for the selected recipe, then compare the visible RGBA pixels.
    async function painting(){
      await pg.waitForFunction(()=>{
        const c=document.querySelector('#studio .ch99 [data-p458-state="ready"] canvas[data-p458-view]');
        if(!c?.offsetWidth||!c.dataset.key)return false;
        const p=ST.draft.portrait,k=JSON.parse(c.dataset.key);
        return k.id===p.paintId&&k.helm===p.helm&&k.garb===(p.garb||'')&&k.likeness===p.likeness;
      });
      return ui.locator('canvas[data-p458-view]').evaluate(c=>{
        const ctx=c.getContext('2d'),pixels=ctx.getImageData(0,0,c.width,c.height).data;
        if(!pixels[4*((c.height>>1)*c.width+(c.width>>1))+3])throw Error('Transparent portrait');
        let hash=0;
        for(const value of pixels)hash=(Math.imul(31,hash)+value)|0;
        return hash;
      });
    }
    await tab('basics');
    await ui.locator('#stName').fill('Tertia Prima');
    await tab('look');
    const original=await draft();
    const classes=await pg.evaluate(()=>BASE_CLS.slice());
    assert.equal(classes.length,8);
    const buttons=await ui.locator('button[data-p459-class]').evaluateAll(nodes=>nodes.map(n=>n.dataset.p459Class));
    assert.deepEqual(buttons.sort(),classes.slice().sort(),'the eight printed classes each have one preset');
    const hashes=new Set(),faces=new Set(),garbs=new Set();
    // Finish on the Gladiatrix to exercise the female save and beard guards.
    const order=classes.filter(k=>k!=='amazonia').concat('amazonia');
    for(const key of order){
      await choose(key);
      const state=await ui.evaluate((root,key)=>{
        const d=ST.draft,p=d.portrait,c=CLASSES[key],ref='cls:'+key,gear=classLoadout(ref);
        const value=sel=>root.querySelector(sel)?.value;
        return {
          identity:[d.name,d.city,d.classRef,value('#stName'),value('[data-f="classRef"]')],
          expected:[c.hero,c.city,ref,c.hero,ref],id:d.id,count:CUSTOM.chars.length,
          gear,actual:Object.fromEntries(Object.keys(gear).map(k=>[k,d[k]])),
          selected:[value('[data-f="portrait.helm"]'),value('[data-f="portrait.garb"]'),value('select[data-p459-face]')],
          look:[p.helm,p.garb,p.likeness],female:!!p.fem,beard:!!(p.bs||p.beard||root.querySelector('[data-f="portrait.bs"]'))
        };
      },key);
      assert.deepEqual(state.identity,state.expected,key+' printed identity and editable fields');
      assert.deepEqual(state.actual,state.gear,key+' normal class loadout');
      assert.ok(!state.id&&!state.count,key+' stays a new, unsaved draft');
      assert.equal(state.female,key==='amazonia',key+' build');
      if(state.female)assert.equal(state.beard,false,'no female beard or beard control');
      assert.deepEqual(state.selected,state.look,key+' uses the ordinary wardrobe and likeness controls');
      assert.equal(await ui.locator('[data-df99h="chip"]').textContent(),await pg.evaluate(k=>CLASSES[k].name,key),'new class in the header');
      const hash=await painting();
      assert.ok(!hashes.has(hash),key+' has distinct pixels');
      hashes.add(hash);faces.add(state.look[2]);garbs.add(state.look[1]);
      if(key===order[0]){
        await ui.locator('button[data-p459-return]').click();
        assert.deepEqual(await draft(),original,'leave the preset and recover the unsaved draft');
      }
    }
    assert.ok(faces.size>1&&garbs.size>1,'presets use more than one face and costume');

    const printed=await draft(),before=await painting();
    await ui.locator('.p459-open').click();
    const sheet=ui.locator('.p459-sheet[open]');
    assert.ok((await sheet.innerText()).includes('Tullia'));
    assert.ok((await sheet.locator('figcaption img').getAttribute('src')).includes('ptokf81_amazonia.webp'));
    await sheet.locator('button').click();
    for(const [k,selector] of Object.entries(inputs)){
      const field=ui.locator(selector),value=printed.portrait[k];
      const alternate=k==='helm'?(value==='none'?'galea':'none'):k==='garb'?(value?'':'eagle'):
        await field.evaluate(s=>[...s.options].find(o=>!o.disabled&&!o.selected)?.value);
      assert.ok(alternate!==undefined&&alternate!==value,'alternate '+k+' available');
      await field.selectOption(alternate);
      assert.equal((await draft()).portrait[k]??'',alternate,k+' updates the actual draft');
      assert.notEqual(await painting(),before,k+' changes pixels');
      await field.selectOption(value);
      assert.equal(await painting(),before,k+' restores the original painting');
    }
    assert.deepEqual(await draft(),printed,'appearance edits preserve identity, ratings and personality');
    await ui.locator('.df99save [data-st="save"]').click();
    await pg.waitForFunction(n=>CUSTOM.chars.length===1&&CUSTOM.chars[0].name===n&&ST.draft.name!==n,printed.name);
    const row=await pg.evaluate(()=>Store.getDoc('customChars',CUSTOM.chars[0].id));
    assert.deepEqual(row.portrait,printed.portrait,'ordinary saved portrait data');
    await tab('list');
    await ui.locator('[data-st="edit"][data-id="'+row.id+'"]').click();
    await tab('look');
    assert.deepEqual(await draft(),printed,'reopen printed character as an editable custom character');
    assert.equal(await painting(),before,'reopened portrait');
    await pg.setViewportSize({width:390,height:844});
    await choose('damnatio');
    await painting();
    assert.ok(await ui.evaluate(root=>{
      const box=document.querySelector('#mBody'),p=root.querySelector('canvas[data-p458-view]').getBoundingClientRect();
      return box.scrollWidth<=box.clientWidth+2&&p.left>=-1&&p.right<=innerWidth+1&&p.width>0;
    }),'preset strip must not widen the phone page');
    assert.equal(await pg.evaluate(()=>CUSTOM.chars.length),1,'browsing other presets did not save');
    assert.deepEqual(errors,[]);
    console.log('PASS portraitcast459 · eight printed fighters, editable looks, draft return, save/reopen and phone');
  }finally{
    await browser.close();server.close();server.closeAllConnections?.();
  }
})().catch(e=>{console.error('FAIL',e);process.exitCode=1});
