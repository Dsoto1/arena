/* tlinkdraft475 · C16-studio: a character's draft survives the trip to the class designer (475-linkdraft).
   Save & use, Cancel, the rail, a shared class (Edit for all / Make a copy), a failed save, a reload (Continue / Discard), 390 px, the switch. */
const {chromium:type,url:fix}=require('./_browser');
const url=/^https?:/.test(process.argv[2])?process.argv[2]:'file://'+require('path').resolve(process.argv[2]);
const errs=[],bad=[];
const is=(name,ok,info)=>{console.log((ok?'ok   ':'FAIL ')+name+(ok||info===undefined?'':' '+JSON.stringify(info)));if(!ok)bad.push(name)};
(async()=>{
  const b=await type.launch();
  const ctx=await b.newContext({viewport:{width:1280,height:900}});
  const pg=await ctx.newPage();
  pg.setDefaultTimeout(8000);pg.setDefaultNavigationTimeout(90000);
  /* WebKit reports every load a reload cuts short ("… due to access control checks"): not an error while this test reloads, one at any other time. */
  let leaving=false;
  pg.on('pageerror',e=>{if(!(leaving&&/ due to access control checks\.$/.test(e.message)))errs.push(e.message)});
  const reload=async()=>{leaving=true;await pg.reload();leaving=false};
  const boot=async()=>{await pg.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:60000});
    await pg.evaluate(()=>{menuHide();if(CUR_MODAL)CUR_MODAL.done(null)})};
  const open=async tab=>{await pg.evaluate(t=>{openStudio(t)},tab);await pg.waitForSelector('#studio .df99')};
  const press=sel=>pg.evaluate(s=>{const x=document.querySelector('#studio '+s);if(!x||x.disabled)throw Error((x?'disabled ':'no ')+s);x.click()},sel);
  const at=t=>pg.waitForFunction(t=>ST.tab===t&&document.querySelector('#studio .df99'),t);
  const set=(f,v)=>pg.evaluate(([f,v])=>{const x=document.querySelector(`#studio [data-f="${f}"]`);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))},[f,v]);
  const tab=k=>press(`[data-df99t="${k}"]`);
  const st=()=>pg.evaluate(()=>({tab:ST.tab,name:ST.draft&&ST.draft.name,nick:ST.draft&&ST.draft.nickname,ref:ST.draft&&ST.draft.classRef,skin:ST.draft&&ST.draft.portrait&&ST.draft.portrait.skin,
    classes:CUSTOM.classes.map(c=>c.name),chars:CUSTOM.chars.map(c=>[c.name,c.classRef,c.coin]),pane:(document.querySelector('#studio .df99')||{dataset:{}}).dataset.tab,scroll:mBody.scrollTop,line:(document.querySelector('#studio .lk475')||{}).textContent||'',kept:!!localStorage.getItem('flavius_draft475')}));
  await pg.goto(fix(url));await boot();

  /* 1 · name kept, class made, both ways back */
  await open('chars');
  await set('name','Fulvia Prima');await set('nickname','the Tide');await set('classRef','cls:soldier');
  await tab('fight');
  await pg.evaluate(()=>{mBody.scrollTop=60;window.__d=ST.draft});
  const s0=await st();
  await press('[data-clsa="copybase"]');await at('classes');
  let s=await st();
  is('the class designer names the character',/Fulvia Prima/.test(s.line),s);
  is('Save & use and Cancel stand together',await pg.evaluate(()=>{const x=document.querySelector('#studio [data-clsa="save"]'),y=x.nextElementSibling;return y.dataset.lk475==='cancel'&&x.offsetWidth>0&&y.offsetWidth>0}));
  await press('[data-lk475="cancel"]');await at('chars');
  s=await st();
  is('Cancel returns the same draft',await pg.evaluate(()=>ST.draft===window.__d)&&s.name==='Fulvia Prima'&&s.nick==='the Tide'&&s.ref==='cls:soldier'&&s.skin===s0.skin,s);
  is('same tab and scroll',s.pane==='fight'&&Math.abs(s.scroll-s0.scroll)<3,[s0.scroll,s.scroll,s.pane]);
  is('Cancel saves nothing',!s.classes.length&&!s.chars.length,s);
  await press('[data-clsa="copybase"]');await at('classes');
  await set('name','Tide Guard');await set('coin','1');
  /* the rail: to the character, back to the class, nothing lost */
  await press('[data-st="tab"][data-v="chars"]');await at('chars');
  s=await st();is('the rail brings the character back',s.name==='Fulvia Prima'&&/Tide Guard/.test(s.line),s);
  await press('[data-st="tab"][data-v="classes"]');await at('classes');
  s=await st();is('and the open class',s.name==='Tide Guard',s);
  /* a failed save keeps everything */
  await pg.evaluate(()=>{window.__s=Store.save;Store.save=async()=>{window.__n=(window.__n||0)+1;return false}});
  await press('[data-clsa="save"]');await pg.waitForTimeout(150);
  is('the save was really tried',await pg.evaluate(()=>window.__n===1));
  s=await st();is('a failed save stays in the class designer',s.tab==='classes'&&s.name==='Tide Guard'&&!s.classes.length&&/Fulvia/.test(s.line),s);
  await pg.evaluate(()=>{Store.save=window.__s});
  await set('name','Soldier');await press('[data-clsa="save"]');await pg.waitForTimeout(150);
  s=await st();is('a taken name stays there too',s.tab==='classes'&&!s.classes.length,s);
  await set('name','Tide Guard');await pg.waitForFunction(()=>!document.querySelector('#studio [data-clsa="save"]').disabled);await press('[data-clsa="save"]');await at('chars');
  s=await st();
  is('Save & use returns with the class on',s.name==='Fulvia Prima'&&/^ccl:/.test(s.ref)&&s.classes.join()==='Tide Guard'&&!s.chars.length&&s.pane==='fight',s);
  is('the draft wears it',await pg.evaluate(()=>ST.draft.coin===1&&document.querySelector('#studio [data-f="classRef"]').value===ST.draft.classRef));

  /* 2 · reload before the character is saved */
  await pg.waitForFunction(()=>/ccl:/.test(localStorage.getItem('flavius_draft475')||''));
  await reload();await boot();await open('all').catch(()=>{});
  s=await st();
  is('after a reload the Studio offers the draft',/Fulvia Prima/.test(s.line),s);
  is('it is not a saved creation',!s.chars.length&&s.classes.length===1,s);
  await press('[data-st="tab"][data-v="chars"]');await at('chars');
  s=await st();is('and does not open it by itself',s.name!=='Fulvia Prima'&&/Fulvia Prima/.test(s.line),s);
  await press('[data-lk475="go"]');
  s=await st();is('Continue opens it',s.name==='Fulvia Prima'&&s.nick==='the Tide'&&/^ccl:/.test(s.ref)&&!/Unsaved draft/.test(s.line),s);
  await press('[data-st="save"]');await pg.waitForFunction(()=>CUSTOM.chars.length===1);
  await pg.waitForFunction(()=>!localStorage.getItem('flavius_draft475'));
  s=await st();is('a saved character ends the draft',!s.line&&s.chars[0][0]==='Fulvia Prima',s);

  /* 3 · a shared class */
  await pg.evaluate(async()=>{const c=JSON.parse(JSON.stringify(CUSTOM.chars[0]));Object.assign(c,{id:'t475b',name:'Marcus Other'});CUSTOM.chars.push(c);await Store.save('customChars',c.id,c);registerCustoms()});
  const edit=n=>pg.evaluate(n=>{const c=CUSTOM.chars.find(c=>c.name===n);document.querySelector(`#studio [data-st="edit"][data-id="${c.id}"]`).click()},n);
  await press('[data-st="tab"][data-v="chars"]');await edit('Fulvia Prima');
  await press('[data-clsa="edit"]');await at('classes');
  s=await st();is('says how many others use it',/: 1/.test(s.line),s.line);
  await press('[data-lk475="copy"]');await set('coin','0');
  is('a copy says it is only for this one',await pg.evaluate(()=>/Only Fulvia Prima/.test(document.querySelector('#studio .lk475').textContent)&&document.querySelector('#studio [data-clsa="save"]').textContent==='Save copy & use'));
  is('the copy has its own name',(await st()).name==='Tide Guard II');
  await press('[data-clsa="save"]');await at('chars');
  s=await st();
  is('Make a copy leaves the others alone',s.classes.length===2&&s.chars.find(c=>c[0]==='Marcus Other')[2]===1&&await pg.evaluate(()=>ST.draft.coin===0),s);
  await press('[data-st="save"]');await pg.waitForFunction(()=>CUSTOM.chars.find(c=>c.name==='Fulvia Prima').coin===0);
  await pg.evaluate(async()=>{const m=CUSTOM.chars.find(c=>c.name==='Marcus Other'),f=CUSTOM.chars.find(c=>c.name==='Fulvia Prima');f.classRef=m.classRef;applyClassToChar(f);await Store.save('customChars',f.id,f)});
  await press('[data-st="tab"][data-v="chars"]');await edit('Fulvia Prima');
  await press('[data-clsa="edit"]');await at('classes');
  await press('[data-lk475="copy"]');await press('[data-lk475="all"]');await set('coin','2');
  await press('[data-clsa="save"]');await at('chars');
  s=await st();is('Edit for all updates both',s.classes.length===2&&s.chars.every(c=>c[2]===2),s);

  /* 3b · a write that fails part way leaves everything as it was: the class, the first fighter, a later one; then a retry */
  const kept=()=>pg.evaluate(async()=>{const m=CUSTOM.chars.find(c=>c.name==='Marcus Other'),k=m.classRef.slice(4);
    const row=await Store.getDoc('customClasses',k),cs=await Store.list('customChars');
    return JSON.stringify([row.coin,row.name,cs.filter(c=>c.classRef===m.classRef).map(c=>c.coin),CUSTOM.classes.find(c=>c.id===k).coin,CUSTOM.chars.filter(c=>c.classRef===m.classRef).map(c=>c.coin),CUSTOM.classes.length])});
  const was=await kept();
  for(const [what,n] of [['the class',1],['the first fighter',2],['a later fighter',3]]){
    await press('[data-clsa="edit"]');await at('classes');await set('coin','1');
    is('the button says who changes · '+what,await pg.evaluate(()=>document.querySelector('#studio [data-clsa="save"]').textContent==='Save for all'));
    await pg.evaluate(n=>{let i=0;window.__s=Store.save;Store.save=function(){if(++i===n)return Promise.resolve(false);return window.__s.apply(this,arguments)}},n);
    await press('[data-clsa="save"]');await pg.waitForTimeout(300);
    await pg.evaluate(()=>{Store.save=window.__s});
    s=await st();const now=await kept();
    is('failing on '+what+' changes nothing',s.tab==='classes'&&now===was&&await pg.evaluate(()=>ST.draft.coin===1),[was,now,s.tab]);
    if(n===3){await press('[data-clsa="save"]');await at('chars');const a=JSON.parse(await kept());is('a retry applies it once to all',a[0]===1&&a[2].length===2&&a[2].every(x=>x===1)&&a[4].every(x=>x===1)&&a[5]===2,a)}
    else{await press('[data-lk475="cancel"]');await at('chars');is('and Cancel keeps the originals',await kept()===was&&await pg.evaluate(()=>ST.draft.coin===2))}
  }
  /* 3c · a waiting pair is not replaced without a word */
  await press('[data-clsa="edit"]');await at('classes');await press('[data-st="tab"][data-v="chars"]');await at('chars');await press('[data-st="new"]');
  await press('[data-clsa="new"]');await pg.waitForTimeout(100);
  s=await st();is('another class for another character warns first',s.tab==='chars'&&/Fulvia Prima/.test(s.line),s);
  await press('[data-lk475="go"]');await at('classes');await press('[data-lk475="cancel"]');await at('chars');

  /* 4 · a phone, German-length labels, Discard */
  await pg.setViewportSize({width:390,height:844});
  await press('[data-clsa="edit"]');await at('classes');
  const ph=await pg.evaluate(()=>{const L=document.querySelector('#studio .lk475'),r=L.getBoundingClientRect();
    return {fit:r.left>=0&&r.right<=innerWidth+1&&L.scrollWidth<=L.clientWidth+1,btn:[...document.querySelectorAll('#studio [data-lk475],#studio [data-clsa="save"]')].map(x=>{const q=x.getBoundingClientRect();return [x.textContent,Math.round(q.width),Math.round(q.height),Math.round(q.right)]})}});
  is('fits 390 px',ph.fit&&ph.btn.every(x=>x[1]>40&&x[2]>=30&&x[3]<=391),ph);
  await set('name','Half Done');
  await pg.waitForFunction(()=>/Half Done/.test(localStorage.getItem('flavius_draft475')||''));
  await reload();await boot();await open('classes');
  s=await st();is('an open class waits after a reload',/Fulvia Prima/.test(s.line)&&/Half Done/.test(s.line)&&s.name!=='Half Done',s);
  await press('[data-lk475="go"]');
  s=await st();is('Continue opens the class for its character',s.name==='Half Done'&&/Fulvia Prima/.test(s.line),s);
  await reload();await boot();await open('chars');
  await press('[data-lk475="drop"]');
  is('Discard asks first',(await st()).kept);
  await press('[data-lk475="drop"]');
  s=await st();is('then clears only the draft',!s.kept&&!s.line&&s.chars.length===2&&s.classes.length===2,s);
  is('a backup does not carry the draft',await pg.evaluate(()=>!SAVE117A.prefKey('flavius_draft475')&&SAVE117A.prefKey('flavius_df99tab')));

  /* 5 · the switch */
  await pg.evaluate(()=>localStorage.setItem('flavius_linkdraft475off','1'));
  await reload();await boot();await open('chars');
  await press('[data-clsa="copybase"],#studio [data-clsa="edit"]');await at('classes');
  is('switched off, the old page',await pg.evaluate(()=>!document.querySelector('#studio [data-lk475],#studio .lk475')));
  console.log('ERRS',JSON.stringify(errs));
  await b.close();
  process.exit(bad.length||errs.length?1:0);
})().catch(e=>{console.log('FAIL',e.message,'ERRS',JSON.stringify(errs));process.exit(1)});
