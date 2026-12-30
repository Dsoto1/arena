/* A29 · Verify the selectable likenesses in the actual portrait worker and
   Studio controls, including round trips through the existing token format. */
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');

async function run(){
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch();
  try{
    const pg=await browser.newPage({viewport:{width:1440,height:960},serviceWorkers:'block'});
    pg.setDefaultTimeout(60000);
    const errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    const origin=new URL(url).origin;
    await pg.context().route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    await T.boot(pg,{seed:29,ls:{flavius_tok93auto:'0'}});
    await pg.goto(url,{timeout:180000});
    await T.ready(pg,120000);
    const {faces,failed}=await pg.evaluate(async()=>{
      const {faces,models,token,fromToken,normalize}=await import(new URL(assetURL('paint458-catalog.js'),document.baseURI).href);
      const failed=[];
      for(const {id,female} of models)for(const [i,likeness] of faces.entries()){
        const expected=female===((i>=7&&i<=9)||i>=20)?likeness:'original';
        const d={id,likeness,beard:'full',helm:'galea',garb:'lorica',mark:'scar'};
        const value=fromToken(token(d));
        if(normalize(d).likeness!==expected||value?.likeness!==expected||value.garb!=='lorica'||
          value.helm!=='galea'||value.mark!=='scar'||(female?value.beard!==undefined:value.beard!=='full')){
          failed.push({id,likeness,expected,value});
        }
      }
      return {faces,failed};
    });
    assert.deepEqual(failed,[],'the same likeness, clothing and mark survive a token round trip with sex guards');
    assert.deepEqual(faces.slice(0,10),['original','decimus','varinius','thraex','trajan','cato','gallic','tullia','meroe','junia']);
    assert.deepEqual(faces.slice(10,14),['octavius','mors','acer','silanus']);
    assert.equal(new Set(faces.slice(0,26)).size,26);
    await pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await __W.frames(2)}
      menuHide();openStudio('chars');
    });
    const ui=pg.locator('#studio .ch99');
    const tab=k=>ui.locator('[data-df99t="'+k+'"]').click();
    const face=ui.locator('select[data-p459-face]'),garb=ui.locator('[data-f="portrait.garb"]');
    const portrait=()=>pg.evaluate(()=>ST.draft.portrait);
    const identity=()=>pg.evaluate(()=>{
      const {name,city,classRef,arm,R,L,stats,pers,items,coin}=ST.draft;
      return {name,city,classRef,arm,R,L,stats,pers,items,coin};
    });
    // A worker may show the last face briefly. Require a matching render key
    // and compare only pixels from the face, away from clothing and backdrop.
    async function painted(likeness){
      await pg.waitForFunction(l=>{
        const c=document.querySelector('#studio [data-p458-state="ready"] [data-p458-view]');
        return c?.offsetWidth&&ST.draft.portrait.likeness===l&&
          c.dataset.key===JSON.stringify(PAINT458.translate(ST.draft.portrait));
      },likeness);
      return ui.locator('[data-p458-view]').evaluate(c=>{
        const bytes=c.getContext('2d').getImageData(160,120,100,110).data;
        let hash=0;
        for(const v of bytes)hash=(Math.imul(hash,31)+v)|0;
        return hash;
      });
    }
    if(await ui.locator('[data-df99t="basics"]').getAttribute('aria-selected')!=='true')await tab('basics');
    await ui.locator('#stName').fill('Praesens');
    const before=await identity();
    await tab('look');
    assert.equal(await ui.locator('[data-p459-class]').count(),8);
    for(const [base,first,end] of [['vibius',10,20],['lucia',20,26]]){
      await ui.locator('[data-p458-id="'+base+'"]').click();
      const expected=faces.slice(first,end);
      const listed=await face.evaluate(s=>Array.from(s.options,o=>o.value));
      assert.deepEqual(listed.filter(v=>faces.indexOf(v)>=10).sort(),expected.slice().sort());
      const female=base==='lucia';
      assert.equal(await ui.locator('[data-p459-example]').count(),female?0:4);
      if(female)assert.equal(await ui.locator('[data-f="portrait.bs"]').count(),0);
      const pixels=new Set();
      for(const id of expected){
        await face.selectOption(id);
        pixels.add(await painted(id));
      }
      assert.equal(pixels.size,expected.length,base+' distinct face paintings on the same foundation');
      if(female)continue;
      const prior=await portrait();
      for(const id of faces.slice(10,14)){
        await ui.locator('[data-p459-example="'+id+'"]').click();
        await painted(id);
        assert.equal(await face.inputValue(),id);
        assert.deepEqual(await identity(),before,'sample changed fighter data');
      }
      const other=await garb.inputValue()==='lorica'?'ash':'lorica';
      await garb.selectOption(other);
      await painted('silanus');
      assert.equal((await portrait()).garb,other);
      await ui.locator('[data-p459-revert]').click();
      await painted(prior.likeness);
      assert.deepEqual(await portrait(),prior);
    }
    assert.deepEqual(await identity(),before);
    assert.equal(await pg.evaluate(()=>CUSTOM.chars.length),0);
    // Cross the real character store boundary with a new female likeness.
    // The sample gallery itself must remain unsaved.
    await face.selectOption('mei');
    const hash=await painted('mei'),look=await portrait();
    await ui.locator('.df99save [data-st="save"]').click();
    await pg.waitForFunction(()=>CUSTOM.chars.length===1&&ST.draft.name!=='Praesens');
    const saved=await pg.evaluate(()=>Store.getDoc('customChars',CUSTOM.chars[0].id));
    assert.equal(saved.name,'Praesens');
    assert.deepEqual(saved.portrait,look);
    await tab('list');
    await ui.locator('[data-st="edit"][data-id="'+saved.id+'"]').click();
    await tab('look');
    assert.equal(await painted('mei'),hash,'saved face returns to the editor unchanged');
    assert.deepEqual(await portrait(),look);
    assert.deepEqual(errors,[]);
    console.log('PASS faceRange · 16 new editable likenesses, sample/revert, save/reopen, token and gender guards');
  }finally{await browser.close()}
}
run().catch(e=>{console.error('FAIL',e);process.exitCode=1});
