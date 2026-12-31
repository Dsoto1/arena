/* tlinkgear477 · C16-studio: a weapon or armor piece made from the class designer comes back to that class (477-linkgear), with the character
   behind it (475). Save & use, Cancel, a failed save, a piece that does not fit, a shared piece, a reload, 390 px, the switch. */
const {chromium:type,url:fix}=require('./_browser');
const url=/^https?:/.test(process.argv[2])?process.argv[2]:'file://'+require('path').resolve(process.argv[2]);
const errs=[],bad=[];
const is=(name,ok,info)=>{console.log((ok?'ok   ':'FAIL ')+name+(ok||info===undefined?'':' '+JSON.stringify(info)));if(!ok)bad.push(name)};
(async()=>{
  const b=await type.launch(),ctx=await b.newContext({viewport:{width:1280,height:900}}),pg=await ctx.newPage();
  pg.setDefaultTimeout(8000);pg.setDefaultNavigationTimeout(90000);
  let leaving=false;
  pg.on('pageerror',e=>{if(!(leaving&&/ due to access control checks\.$/.test(e.message)))errs.push(e.message)});
  const boot=async()=>{await pg.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:60000});await pg.evaluate(()=>{menuHide();if(CUR_MODAL)CUR_MODAL.done(null)})};
  const reload=async()=>{leaving=true;await pg.reload();leaving=false;await boot();await pg.waitForFunction(()=>CUSTOM.weapons&&CUSTOM.classes)};
  const open=async t=>{await pg.evaluate(t=>{openStudio(t)},t);await pg.waitForSelector('#studio .sttabs')};
  const press=sel=>pg.evaluate(s=>{const x=document.querySelector('#studio '+s);if(!x||x.disabled)throw Error((x?'disabled ':'no ')+s);x.click()},sel);
  const at=t=>pg.waitForFunction(t=>ST.tab===t,t);
  const set=(sel,v)=>pg.evaluate(([s,v])=>{const x=document.querySelector('#studio '+s);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))},[sel,v]);
  const make=async f=>{await press(`[data-lk477="open"][data-v="${f}"]`);await at('gear')};
  const st=()=>pg.evaluate(()=>({tab:ST.tab,cls:ST.draft&&ST.draft._cls?[ST.draft.name,ST.draft.R,ST.draft.arm.head,ST.draft.arm.legU]:null,name:ST.draft&&ST.draft.name,
    w:CUSTOM.weapons.map(x=>[x.name,!!x.rolls.loadout,!!x.rolls.market]),a:CUSTOM.armor.map(x=>[x.name,x.slot,x.pt,x.pair]),line:(document.querySelector('#studio .lk477')||{}).textContent||'',
    save:(document.querySelector('#studio [data-gs="wsave"],#studio [data-gs="asave"]')||{}).textContent}));
  await pg.goto(fix(url));await boot();

  /* 1 · Vesper, for a class, for a character */
  await open('chars');await set('[data-f="name"]','Cassian');await set('[data-f="classRef"]','cls:soldier');
  await press('[data-clsa="copybase"]');await at('classes');await set('[data-f="name"]','Sun Guard');
  await pg.evaluate(()=>{window.__k=ST.draft;window.__was=ST.draft.R;ST.cw=blankCW();ST.cw.name='Half made'});
  await make('R');let s=await st();
  is('the forge names the class and the hand',/Sun Guard/.test(s.line)&&/Right hand/.test(s.line)&&s.save==='Save & use',s);
  await set('[data-cwf="name"]','Scrap');await press('[data-lk477="cancel"]');await at('classes');
  is('Cancel returns the same class, nothing saved',await pg.evaluate(()=>ST.draft===window.__k&&ST.draft.R===window.__was&&!CUSTOM.weapons.length&&ST.cw.name==='Half made'));
  await make('R');await set('[data-cwf="name"]','Vesper');await set('[data-cwf="a.type"]','axe');
  await pg.evaluate(()=>{window.__s=Store.save;Store.save=async()=>false});await press('[data-gs="wsave"]');await pg.waitForTimeout(200);await pg.evaluate(()=>{Store.save=window.__s});
  s=await st();is('a failed save stays at the forge',s.tab==='gear'&&!s.w.length&&await pg.evaluate(()=>ST.cw.name==='Vesper'&&!ST.cw.rolls.loadout),s);
  await press('[data-gs="wsave"]');await at('classes');s=await st();
  is('Save & use puts it in the right hand',/^cw_/.test(s.cls[1])&&s.cls[0]==='Sun Guard'&&await pg.evaluate(()=>{const x=document.querySelector('#studio [data-f="R"]');return x.value===ST.draft.R}),s);
  is('offered in loadouts, not in the market',JSON.stringify(s.w)==='[["Vesper",true,false]]',s.w);
  is('an axe stays an axe',await pg.evaluate(()=>CUSTOM.weapons[0].type==='axe'&&CUSTOM.weapons[0].art.type==='axe'));
  is('the 3D figure holds the chosen type, not a guess from name and range',await pg.evaluate(()=>{
    const t=(type,r,name)=>{cwReg({...blankCW(),id:'probe',name,type,stats:{...blankCW().stats,r},art:{...blankCW().art,type}});const x=t93Weapon('cw_probe').t;delete W.cw_probe;return x};
    return t93Weapon(ST.draft.R).t==='axe'&&t('axe',2,'Vesper')==='axe'&&t('dagger',3,'Old Bow')==='dagger'&&t('hammer',1,'Dusk')==='hammer'&&t('none',1,'Vesper Axe')==='axe'&&t('none',2,'Vesper')==='spear'}));
  is('the button now edits it',await pg.evaluate(()=>document.querySelector('#studio [data-lk477="open"][data-v="R"]').textContent==='✎'));

  /* 2 · armor starts in its place and must fit it */
  await make('arm.legU');
  is('a leg piece starts as a pair for the upper leg',await pg.evaluate(()=>ST.ca.slot==='leg'&&ST.ca.pt==='upper'&&!!ST.ca.pair));
  await set('[data-caf="name"]','Sun Tassets');await set('[data-caeq2]','head');await press('[data-gs="asave"]');await pg.waitForTimeout(150);
  s=await st();is('a head piece is not saved for the legs',s.tab==='gear'&&!s.a.length,s);
  await set('[data-caeq2]','thigh');await press('[data-gs="asave"]');await at('classes');s=await st();
  is('the fitting piece is worn',/^ca_/.test(s.cls[3])&&s.a.length===1,s);
  await pg.waitForFunction(()=>!document.querySelector('#studio [data-clsa="save"]').disabled).catch(()=>pg.evaluate(()=>{ST.draft.sandbox=true;studioRedraw()}));
  await press('[data-clsa="save"]');await at('chars');
  is('and the character comes back wearing all of it',await pg.evaluate(()=>ST.draft.name==='Cassian'&&/^cw_/.test(ST.draft.R)&&/^ca_/.test(ST.draft.arm.legU)));

  /* 3 · a weapon two classes use */
  await pg.evaluate(async()=>{const k=JSON.parse(JSON.stringify(CUSTOM.classes[0]));k.id='k2';k.name='Moon Guard';k.color='#123456';await Store.save('customClasses','k2',k);CUSTOM.classes.push(k)});
  await press('[data-clsa="edit"]');await at('classes');await make('R');s=await st();
  is('says another class uses it',/Other classes using it: 1/.test(s.line)&&s.save==='Save for all',s);
  await press('[data-lk477="copy"]');s=await st();is('a copy gets its own name',s.save==='Save copy & use'&&await pg.evaluate(()=>ST.cw.name!=='Vesper'&&ST.cw.id!==CUSTOM.weapons[0].id),s);
  await press('[data-gs="wsave"]');await at('classes');
  is('the copy is worn here, the other class keeps Vesper',await pg.evaluate(()=>{const v=CUSTOM.weapons.find(x=>x.name==='Vesper'),k=CUSTOM.classes.find(x=>x.id==='k2');return CUSTOM.weapons.length===2&&k.R==='cw_'+v.id&&ST.draft.R!==k.R}));

  /* 4 · a reload in the middle: the piece, then the class, then the character */
  await make('L');await set('[data-cwf="name"]','Dusk');await pg.waitForTimeout(600);
  await reload();await open('gear:w').catch(()=>{});await pg.evaluate(()=>{ST.tab='all';studioRedraw()});
  is('the Studio offers the piece, once',await pg.evaluate(()=>{const l=[...document.querySelectorAll('#studio .lk475.wait')];return l.length===1&&/Dusk/.test(l[0].textContent)}));
  await press('[data-lk477="go"]');await at('gear');
  is('Resume opens it',await pg.evaluate(()=>ST.cw.name==='Dusk'));
  await press('[data-gs="wsave"]');await at('classes');s=await st();
  is('back in the class with it',s.cls[0]==='Sun Guard'&&await pg.evaluate(()=>/^cw_/.test(ST.draft.L)&&!!document.querySelector('#studio .lk475:not(.lk477):not(.wait)')),s);
  await press('[data-lk475="cancel"]');await at('chars');
  is('and Cancel still finds the character',await pg.evaluate(()=>ST.draft.name==='Cassian'));

  /* 5 · a class on its own, a phone, discard, the backup, the switch */
  await pg.setViewportSize({width:390,height:844});
  await press('[data-st="tab"][data-v="classes"]');await at('classes');await pg.evaluate(()=>{ST.draft=blankClass();ST.draft.name='Alone';studioRedraw()});
  is('fits 390 px, buttons easy to hit',await pg.evaluate(()=>{const r=document.querySelector('#studio').getBoundingClientRect();return [...document.querySelectorAll('#studio .pk477')].every(x=>{const q=x.getBoundingClientRect(),z=x.lastElementChild.getBoundingClientRect();return !q.width||q.right<=r.right+1&&z.width>=40&&z.height>=34})&&document.documentElement.scrollWidth<=innerWidth+1}));
  await make('arm.head');await set('[data-caf="name"]','Lost Helm');await press('[data-st="tab"][data-v="chars"]');await at('chars');
  s=await st();is('elsewhere the open piece is offered',/Alone/.test(s.line)&&/Lost Helm/.test(s.line),s);
  await press('[data-lk477="drop"]');await press('[data-lk477="drop"]');s=await st();
  is('Discard asks once, then clears only the draft',!s.line&&s.w.length===3&&!await pg.evaluate(()=>localStorage.getItem('flavius_draft477')),s);
  await pg.evaluate(()=>localStorage.setItem('flavius_linkgear477off','1'));await reload();await open('classes');
  is('switched off, the old page',await pg.evaluate(()=>!document.querySelector('#studio .pk477')&&!!document.querySelector('#studio [data-f="R"]')));
  console.log('ERRS '+JSON.stringify(errs.concat(bad)));await b.close();process.exit(errs.length||bad.length?1:0);
})().catch(e=>{console.error('FAIL '+e.message);console.log('ERRS ["crash"]');process.exit(1)});
