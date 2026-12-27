/* Manager actions in a disposable career. Use real tab and action handlers,
   including the redraw after a selection, a booking or a building project. */
const {chromium}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const b=await chromium.launch();
  try{
    const p=await b.newPage({viewport:{width:390,height:844}}),errors=[],requests=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.url().includes('ludus457_'))requests.push(r.url())});
    await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(p,{seed:1});
    await p.goto(url,{timeout:150000});await T.ready(p,100000);
    const wait=async selector=>{
      assert(await T.mgrDrawn(p,selector,90000),selector);
      await p.evaluate(()=>__W.frames(2));
      assert(await p.evaluate(()=>{const m=document.getElementById('mgrBody');return m.scrollWidth<=m.clientWidth+2}),selector);
    };
    const hit=async (selector,after)=>{
      await p.evaluate(sel=>{
        const el=document.querySelector(sel);
        if(!el||el.disabled||el.hasAttribute('data-dis'))throw Error('Unavailable action '+sel);
        el.click();
      },selector);
      await wait(after);
    };
    const go=(id,sel)=>hit('#mgrBody .mtabs button[data-mg=tab][data-id="'+id+'"]',sel);
    const paintings=async parent=>{
      const pics=await p.evaluate(async s=>{
        const images=[...document.querySelectorAll(s+' img.scene457')];
        await Promise.all(images.map(i=>i.decode()));
        return images.map(i=>i.offsetWidth&&i.offsetHeight&&i.src.split('/').pop());
      },parent);
      assert(!pics.includes(0),parent);
      return pics;
    };
    await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}menuHide();openManager()});
    await wait('#mgrBody [data-mg=create]');
    await p.evaluate(()=>{newWorld({type:'pre',key:'crispus'});W_().welc99=1;MGR.view=null;MGR.tab='ludus';MGR_REDRAW()});
    await wait('#council83');
    assert.deepEqual(requests,[],'Do not fetch action cards on the weekly desk');

    await go('recruit','.rc1act');
    const step='.rc1steps[data-person457]';
    assert.equal((await paintings('.rc1acts')).length,5);
    assert(await p.evaluate(()=>{
      const row=document.querySelector('#recTable tr[data-mg=sel]'),cell=row.children[3];
      return cell.offsetWidth>=24&&cell.getBoundingClientRect().right<=row.getBoundingClientRect().right+1;
    }),'Interest fits its column');
    const left=await p.evaluate(()=>rec98Left(W_()));
    await hit('.rc1act[data-rec98a=watch]','.rc1act.done');
    assert.equal(await p.evaluate(()=>rec98Left(W_())),left-1);
    await hit('[data-recstep="2"]','.rc1pit');
    assert.equal((await paintings('.rc1pg')).length,6);
    await hit('[data-recstep="3"]','#ofWage');
    assert.equal(await p.getAttribute(step,'data-person457'),await p.evaluate(()=>gById(MGR.sel).name));
    assert(await p.evaluate(()=>{
      const input=document.getElementById('ofWage'),ledger=document.querySelector('[data-rc100tab]');
      const total=()=>+ledger.querySelector('.rc1tr>span:last-child').textContent;
      const matches=()=>total()===Number(input.value)*Number(document.getElementById('ofWeeks').value);
      if(!matches())throw Error('First preview does not match the offer slider');
      const before=ledger.textContent;input.value=input.value===input.max?input.min:input.max;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      return ledger.textContent!==before&&matches();
    }),'Contract responds to changed wages');

    await go('practice','.y105doc');
    const hours=await p.evaluate(()=>thLeft(W_()));
    await hit('[data-y105="doc|1"]','.y105doc:not(.idle)');
    await hit('[data-y105="dr|1"]','[data-y105k=iron]');
    assert.deepEqual(await paintings('.y105dt'),['ludus457_iron.webp']);
    assert.deepEqual(await paintings('.y105tt'),['ludus457_spar.webp']);
    await hit('.y92r[data-y92k=spd] .y92b.plus','.y105ses');
    assert.equal(await p.evaluate(()=>thLeft(W_())),hours-2);

    const patient=await p.evaluate(()=>{
      const w=W_(),[a,c]=rosterOf(me());
      a.inj={until:w.week+2,label:'a twisted ankle',pen:1,wk102:w.week};c.fat=55;
      MGR.inf90=a.id;MGR.w104for=null;return c.id;
    });
    await go('infirm','[data-v104p=medic]');
    const available=await p.evaluate(()=>mh101Left(W_(),me()));
    assert((await paintings('.w104plates')).includes('ludus457_medic.webp'));
    await hit('[data-v104p=medic]','[data-v104p=medic].on');
    assert.equal(await p.evaluate(()=>mh101Left(W_(),me())),available-2);
    await hit('[data-inf90="'+patient+'"]','[data-v104p=rub]');
    assert.equal(await p.getAttribute('.w104tabs','data-person457'),await p.evaluate(id=>gById(id).name,patient));
    await hit('[data-v104p=rub]','.w104mid');
    assert.equal(await p.evaluate(id=>gFat(gById(id)),patient),45);

    await go('ludus','#council83');
    await hit('#council83 [data-lu100adv=doctore]','#lu100pop[data-office457=doctore]');
    assert(await p.evaluate(()=>document.querySelector('#lu100pop .x').offsetWidth>=44));
    await hit('#lu100pop [data-mg=build][data-id=yard]','#lu100pop .bp104bld');
    assert.equal(await p.evaluate(()=>me().bp104.k),'yard');
    await hit('#lu100pop .x','#council83');
    assert.equal(await p.locator('#lu100pop').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS scouting, pitches, wage preview, training, treatment, recovery and Council project');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
