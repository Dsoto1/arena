/* A14 · the real Character designer. The disposable browser's Store is the only
   save target. Serve the built page and assets locally so module workers load. */
const {chromium}=require('./_browser');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const page=path.resolve(process.argv[2]||'flavius-arena.html'),assets=path.join(path.dirname(page),'assets');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json',
  '.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const loads=new Set();
let missing=false,failed=0;
const server=http.createServer((req,res)=>{
  const absent=()=>{res.writeHead(404);res.end()};
  const url=req.url.split('?')[0];
  let file;
  if(url==='/flavius-arena.html')file=page;
  else if(url.startsWith('/assets/')){
    try{file=path.resolve(assets,decodeURIComponent(url.slice(8)))}catch{return absent()}
    if(!file.startsWith(assets+path.sep)||file.includes('\0'))return absent();
    const name=path.basename(file);
    if(name.startsWith('paint458-'))loads.add(name);
    if(missing&&/^paint458-(lucia|valeria|vibius|felix)\.webp$/.test(name)){failed++;return absent()}
  }else return absent();
  fs.stat(file,(err,st)=>{
    if(err||!st.isFile())return absent();
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  });
});

(async()=>{
  const b=await chromium.launch();
  try{
    await new Promise((ok,no)=>server.once('error',no).listen(0,'127.0.0.1',ok));
    const origin='http://127.0.0.1:'+server.address().port;
    const pg=await b.newPage({viewport:{width:1440,height:940},serviceWorkers:'block'});
    const errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.context().route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    await pg.addInitScript(()=>{
      Object.defineProperty(navigator,'webdriver',{get:()=>false});
      localStorage.setItem('flavius_firstrun','shown');
      localStorage.setItem('flavius_tok93auto','0');
    });
    pg.setDefaultTimeout(60000);
    await pg.goto(origin+'/flavius-arena.html',{timeout:180000});
    await pg.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:120000});
    assert.deepEqual([...loads],[],'no portrait bundle or artwork at game startup');
    await pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await new Promise(r=>setTimeout(r,300))}
      menuHide();openStudio('chars');
    });
    const studio=pg.locator('#studio'),designer=studio.locator('.ch99');
    const tab=k=>designer.locator('[data-df99t="'+k+'"]').click();
    const choose=id=>designer.locator('[data-p458-id="'+id+'"]').click();
    const oldFaces=designer.locator('#stPortrait:visible,.fx99o svg:visible');
    const field=k=>designer.locator('[data-f="portrait.'+k+'"]');
    const portrait=()=>pg.evaluate(()=>ST.draft.portrait);
    const identity=()=>pg.evaluate(()=>{
      const {name,nickname,city,backstory,pers,arm,R,L,abil,coin,items}=ST.draft;
      return {name,nickname,city,backstory,pers,arm,R,L,abil,coin,items};
    });
    // A changed cache key alone would not catch a blank canvas or stale bitmap.
    async function rendered(id,previous){
      await pg.waitForFunction(({id,old})=>{
        const c=document.querySelector('#studio [data-p458-state="ready"] canvas[data-p458-view]');
        return c&&c.offsetWidth&&c.dataset.model===id&&c.dataset.key&&c.dataset.key!==old;
      },{id,old:previous?.key});
      const result=await designer.locator('canvas[data-p458-view]').evaluate(c=>{
        const sample=document.createElement('canvas');sample.width=sample.height=64;
        const ctx=sample.getContext('2d');ctx.drawImage(c,0,0,64,64);
        const a=ctx.getImageData(0,0,64,64).data;
        let hash=0;
        for(const byte of a)hash=(Math.imul(31,hash)+byte)|0;
        return {key:c.dataset.key,hash,opaque:a[4*(32*64+32)+3]};
      });
      assert.ok(result.opaque,'centre of portrait is painted');
      if(previous)assert.notEqual(result.hash,previous.hash,'feature change should change visible pixels');
      return result;
    }
    const clean=async id=>{
      const p=await portrait();
      assert.ok(p.fem&&!p.bs&&!p.beard,'female portrait discards both beard fields');
      if(id)assert.equal(p.paintId,id);
      assert.equal(await field('bs').count(),0);
    };

    await tab('basics');
    const name='Tertia Volumnia';
    await designer.locator('#stName').fill(name);
    const kept=await identity();
    assert.equal(kept.name,name);
    await tab('look');
    // Inspect the first layout synchronously, before any worker response.
    assert.ok(await designer.evaluate(root=>{
      const id=PAINT458.translate(ST.draft.portrait).id==='vibius'?'lucia':'vibius';
      root.querySelector('[data-p458-id="'+id+'"]').click();
      const view=document.querySelector('#studio .ch99');
      const pending=view.querySelector('[data-p458-state="pending"] .p458-frame');
      return pending&&pending.getBoundingClientRect().width>0&&
        getComputedStyle(pending,'::after').backgroundImage!=='none'&&
        !view.querySelector('[data-p458-mode]')&&
        [...view.querySelectorAll('#stPortrait,.fx99o svg')].every(n=>!n.getBoundingClientRect().width);
    }),'a neutral frame replaces the old portrait and feature thumbnails during loading');
    await choose('vibius');
    await rendered('vibius');
    assert.equal((await portrait()).paintId,'vibius');
    await field('bs').selectOption('goatee');
    assert.equal((await portrait()).bs,'goatee');
    await field('fem').selectOption('1');
    await clean();
    await choose('lucia');
    await rendered('lucia');
    await clean('lucia');
    await designer.locator('[data-st="rlook"]').click();
    await rendered('lucia');
    await clean('lucia');
    assert.ok(await pg.evaluate(()=>HAIRS.indexOf(ST.draft.portrait.hair)<10),'dye only on request');
    await choose('felix');
    await rendered('felix');
    assert.ok(!(await portrait()).fem&&await field('bs').count()===1);
    await choose('valeria');
    const initial=await rendered('valeria');
    await clean('valeria');
    assert.ok(loads.has('paint458-valeria.webp'));
    const skin=await field('skin').inputValue();
    await field('skin').selectOption(skin==='#a86b43'?'#e0ac7e':'#a86b43');
    const recolored=await rendered('valeria',initial);
    await designer.locator('.fx99card [data-fx99p="ns"]').click();
    await designer.locator('.fx99card [data-fx99o^="ns:"][aria-pressed="false"]').first().click();
    const edited=await rendered('valeria',recolored);
    assert.deepEqual(await identity(),kept,'portrait choices must not reroll character data');
    assert.equal(await oldFaces.count(),0,'feature edits never expose an old face');

    await field('helm').selectOption('phrygian');
    const cap=await rendered('valeria',edited);
    assert.equal((await portrait()).helm,'phrygian','the Phrygian cap now stays painted');
    await field('helm').selectOption('none');
    assert.deepEqual(await rendered('valeria',cap),edited,'return to the same painting after removing the cap');
    await choose('vibius');
    await choose('valeria');
    assert.deepEqual(await rendered('valeria'),edited,'restore edited portrait after comparing bases');
    await designer.locator('.p458-zoom').click();
    await designer.locator('dialog.p458-large[open] button').click();
    await designer.locator('dialog.p458-large').waitFor({state:'detached'});
    const saved=await portrait();
    await designer.locator('.df99save [data-st="save"]').click();
    await pg.waitForFunction(n=>CUSTOM.chars.some(c=>c.name===n)&&ST.draft.name!==n,name);
    const stored=await pg.evaluate(async n=>{
      const row=CUSTOM.chars.find(c=>c.name===n);
      return {id:row.id,portrait:(await Store.getDoc('customChars',row.id)).portrait};
    },name);
    assert.deepEqual(stored.portrait,saved,'persist the raw look, not cached pixels');
    await tab('list');
    await designer.locator('[data-st="edit"][data-id="'+stored.id+'"]').click();
    await tab('look');
    assert.deepEqual(await portrait(),saved,'reopened draft');
    assert.deepEqual(await rendered('valeria'),edited,'reopened painting');
    await pg.setViewportSize({width:390,height:844});
    await rendered('valeria');
    assert.ok(await pg.evaluate(()=>{
      const box=document.querySelector('#mBody'),c=box.querySelector('canvas[data-p458-view]').getBoundingClientRect();
      return box.scrollWidth<=box.clientWidth+2&&c.left>=-1&&c.right<=innerWidth+1&&c.width>0;
    }),'390px Appearance must fit');
    await pg.setViewportSize({width:1440,height:940});
    const section=k=>studio.locator('[data-st="tab"][data-v="'+k+'"]').click();
    await section('lanistas');
    await studio.locator('.ln99studio').waitFor();
    assert.equal(await studio.locator('canvas[data-p458-view],[data-p458-id]').count(),0,'character-only controls');

    // A failed sheet must keep the frame, hide the old face and allow retry.
    missing=true;
    await section('chars');
    await tab('look');
    await choose('lucia');
    await designer.locator('[data-p458-state="error"]').first().waitFor({state:'attached'});
    assert.ok(failed>0,'expected an unavailable sheet');
    assert.equal(await oldFaces.count(),0,'missing sheets never expose an old face');
    assert.ok(await designer.locator('.p458-frame').isVisible());
    assert.ok(await designer.locator('.p458-zoom').isDisabled());
    await clean('lucia');
    const failedLook=await portrait();
    missing=false;
    await designer.locator('.p458-retry').click();
    await rendered('lucia');
    assert.deepEqual(await portrait(),failedLook,'retry preserves the edited look');
    assert.ok(await designer.locator('.p458-retry').isHidden());
    const memory=()=>pg.evaluate(async()=>{
      const {stats}=await import(new URL(assetURL('paint458-render.js'),document.baseURI).href);
      return stats.cached+Number(stats.worker);
    });
    assert.ok(await memory(),'renderer active after recovery');
    await pg.locator('#mClose').click();
    await pg.locator('#modal').waitFor({state:'hidden'});
    assert.equal(await memory(),0,'exit releases the worker and cached portraits');
    assert.deepEqual(errors,[]);
    console.log('PASS portraits458 · four foundations, guards, colours, features, save/reopen, phone, placeholders, retry and cleanup');
  }finally{
    await b.close();
    server.close();
    server.closeAllConnections?.();
  }
})().catch(e=>{console.error('FAIL',e);process.exitCode=1});
