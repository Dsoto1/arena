/* v1.17a save safety. Inject faults at the browser API so the tests also exercise
   the real Store catches. Each case has its own browser storage. */
const {chromium,url}=require('./_browser');
const T=require('./_wait');
const page=url('file://'+require('path').resolve(process.argv[2]||'flavius-arena.html'));

(async()=>{
  const b=await chromium.launch(),miss=[],errs=[];
  async function test(name,ls,run){
    const cx=await b.newContext({viewport:{width:1280,height:900}});
    try{
      const pg=await cx.newPage();
      pg.on('pageerror',e=>errs.push(name+' '+e.message));
      await pg.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
      await T.boot(pg,{ls,seed:117});
      await pg.addInitScript(()=>{
        const proto=Storage.prototype,get=proto.getItem,set=proto.setItem;
        const f=window.fault={read:null,write:null,hits:0};
        proto.getItem=function(k){
          if(this===localStorage&&k===f.read)throw new DOMException('blocked','SecurityError');
          return get.apply(this,arguments);
        };
        proto.setItem=function(k){
          if(this===localStorage&&k===f.write){
            f.hits++;
            if(!f.nth||f.hits===f.nth||f.sticky&&f.hits>f.nth)throw new DOMException('quota','QuotaExceededError');
          }
          return set.apply(this,arguments);
        };
        window.careerJSON=(id,extra={})=>JSON.stringify({id,ver:GAME_VER,week:1,season:1,playerId:'player',
          mgrs:[{id:'player',isPlayer:true,coin:100}],glads:[],...extra});
        window.toastText=()=>document.querySelector('#mToast')?.textContent||'';
      });
      await pg.goto(page,{waitUntil:'domcontentloaded',timeout:120000});
      await T.ready(pg,120000);
      const result=await run(pg);
      await pg.close(); /* regcov collects per-page coverage before the context closes */
      console.log(name,JSON.stringify(result));
      for(const [key,pass] of Object.entries(result))if(pass!==true)miss.push(name+' '+key);
    }finally{await cx.close()}
  }

  await test('writes and backups',{flavius_crowd:'{"act":120,"t":{}}'},pg=>pg.evaluate(async()=>{
    const out={},key='flavius_mgrCareers',events=[];
    out.sliderMigration=CROWD.act===120&&JSON.parse(localStorage.getItem('flavius_crowdCfg'))?.act===120;
    await Store.put('crowd','fan',{name:'Regular'});
    CROWD.act=130;
    saveCrowdCfg();
    const split=await snapshotAll();
    out.independent=split.cols.crowd.some(r=>r.id==='fan')&&JSON.parse(split.ls.flavius_crowdCfg)?.act===130;
    BUS.on('saveFail',e=>events.push(e.col));
    await Store.put('mgrCareers','c1',{name:'A',world:careerJSON('c1')});
    const before=localStorage.getItem(key);
    fault.write=key;
    RPP.on=true;
    try{await Store.put('mgrCareers','c9',{name:'Z'});await Store.del('mgrCareers','c1')}
    finally{RPP.on=false}
    out.noop=!fault.hits&&!Store.lastError&&!events.length&&!document.querySelector('#save117a');
    await Store.put('mgrCareers','c1',{name:'B'});
    const first=document.querySelector('#save117a');
    await Store.put('mgrCareers','c1',{name:'C'});
    fault.write=null;
    out.oneBanner=!!first?.querySelector('[data-s117dl]')&&first.isConnected&&document.querySelectorAll('#save117a').length===1;
    out.reported=events.join(',')==='mgrCareers,mgrCareers'&&Store.lastError?.col==='mgrCareers';
    out.kept=JSON.parse(before)[0].name==='A'&&localStorage.getItem(key)===before;

    async function refused(){
      const toast=document.querySelector('#mToast');
      if(toast)toast.textContent='';
      try{await snapshotAll();return false}catch(e){return !!toastText()}
    }
    fault.read=key;
    out.readDenied=await refused();
    await Store.put('mgrCareers','c2',{name:'B'});
    fault.read=null;
    out.noBlindOverwrite=localStorage.getItem(key)===before;
    localStorage.setItem(key,'[{invalid');
    out.corrupt=await refused();
    localStorage.setItem(key,'{}');
    out.nonArray=await refused();
    localStorage.setItem(key,before);
    const list=Store.list;
    const copies=await Promise.all([snapshotAll(),snapshotAll()]);
    out.overlap=Store.list===list&&copies[0].id!==copies[1].id&&copies.every(s=>JSON.stringify(s.cols.mgrCareers)===before);

    const ongoing=snapshotAll();
    out.noCrossedRestore=await loadSnapshot(copies[0])===false;
    await ongoing;
    /* Keep the Manager case in this isolated tab to avoid a fresh game boot.
       Read the on-disk change without yielding to the 400 ms debounce timer. */
    localStorage.removeItem(key);
    newWorld({type:'pre',key:MGR_PRE[0].key});
    await saveWorld(true);
    const id=MGR.world.id;
    me().coin=12345;
    saveWorld();
    const pending=await Store.getDoc('mgrCareers',id);
    dispatchEvent(new Event('pagehide'));
    const flushed=await Store.getDoc('mgrCareers',id);
    out.pagehide=!!pending&&pending.coin!==12345&&flushed?.coin===12345;

    /* Rescue the latest playable world on quota failure, then retire the rescue
       when the next save is durable. */
    me().coin=12346;
    fault.write=key;
    const failed=await saveWorld(true);
    const rescue=(await snapshotAll()).cols.mgrCareers.filter(d=>d.id===id);
    out.rescue=failed===false&&rescue.length===1&&rescue[0].coin===12346&&
      worldMe(JSON.parse(rescue[0].world)).coin===12346&&(await Store.getDoc('mgrCareers',id)).coin===12345;
    fault.write=null;
    me().coin=12347;
    await saveWorld(true);
    out.recovered=(await snapshotAll()).cols.mgrCareers.find(d=>d.id===id)?.coin===12347;

    const draft={id:'trial',name:'Trial'};
    fault.write='flavius_customFlags';
    const created=await stSaveCreation('flags','customFlags',draft);
    out.studioFailed=!created&&!(CUSTOM.flags||[]).some(d=>d.id===draft.id);
    fault.write=null;
    out.studioRetry=!!await stSaveCreation('flags','customFlags',draft)&&
      CUSTOM.flags.some(d=>d.id===draft.id)&&!!await Store.getDoc('customFlags',draft.id);
    const savedDB=Store.db;
    try{
      const original=Store.lastError;
      Store.db={collection:()=>({doc:()=>({set:async()=>{throw new Error('offline')}}),get:async()=>({docs:[{id:'fallback',data:()=>({name:'Stale'})}]})})};
      out.dbFallback=await Store.save('crowd','fallback',{name:'Local'})&&
        !!(await Store.getDoc('crowd','fallback'))?._local&&Store.lastError===original;
      Store.db={collection:()=>({get:async()=>{throw new Error('offline')}})};
      out.dbUnreadable=await refused();
    }finally{Store.db=savedDB}
    return out;
  }));

  await test('restore',{},async pg=>{
    /* The game seeds the empire's regulars up to 140 from a timer 3.5 s after load (src/manager/50-v48.js
       seedEmpireCrowd), writing them one Store.put at a time. A restore or a before/after comparison of
       flavius_crowd must not straddle that, so wait until the cache holds 140 and every one is stored. */
    if(!await T.until(pg,'empire crowd seeded and stored',()=>{
      if(typeof CROWD_CACHE==='undefined'||CROWD_CACHE.length<140)return false;
      let rows;try{rows=JSON.parse(localStorage.getItem('flavius_crowd')||'[]')}catch(e){return false}
      if(!Array.isArray(rows))return false;
      const ids=new Set(rows.map(r=>r&&r.id));
      return CROWD_CACHE.every(r=>ids.has(r.id));
    },null,60000))throw new Error('crowd seeding never finished');
    const out=await pg.evaluate(async()=>{
      const result={},keys=['flavius_crowd','flavius_mgrCareers','flavius_testpref','flavius_lastpref'];
      await Store.put('crowd','same',{name:'Original'});
      await Store.put('mgrCareers','old',{name:'Old',world:careerJSON('old')});
      localStorage.setItem('flavius_testpref','old pref');
      const read=()=>keys.map(k=>localStorage.getItem(k));
      const original=read(),backup=await snapshotAll();
      backup.cols.crowd=[{id:'same',name:'Changed'}];
      backup.cols.mgrCareers=[{id:'new',name:'New',world:careerJSON('new')}];
      backup.ls.flavius_testpref='new pref';
      backup.ls.flavius_lastpref='new key';
      async function rejected(snap,key=null){
        const toast=document.querySelector('#mToast');
        if(toast)toast.textContent='';
        fault.write=key;fault.hits=0;
        const r=await loadSnapshot(snap);
        fault.write=null;
        return r===false&&(!key||fault.hits>0)&&!!toastText()&&!document.querySelector('#save117a')&&
          read().every((v,i)=>v===original[i]);
      }
      result.sameId=await rejected(structuredClone(backup),'flavius_mgrCareers');
      result.lateQuota=await rejected(structuredClone(backup),'flavius_lastpref');
      /* The second career write removes old-only rows. Its failure must roll
         back the preceding writes, including the new preference. */
      fault.nth=2;
      result.cleanup=await rejected(structuredClone(backup),'flavius_mgrCareers')&&fault.hits>=2;
      fault.nth=0;
      result.noSpareCopies=(await savesIDB('list')).length===0;
      const partial=structuredClone(backup);
      delete partial.cols.mgrCareers;
      result.missingCollection=await rejected(partial);
      const malformed=structuredClone(backup);
      malformed.cols.mgrCareers={};
      result.badShape=await rejected(malformed);
      const invalid=structuredClone(backup);
      invalid.cols.mgrCareers[0].world='[{broken';
      result.badWorld=await rejected(invalid);
      invalid.cols.mgrCareers[0].world=JSON.stringify({id:'new'});
      result.incompleteWorld=await rejected(invalid);
      const badMatch=structuredClone(backup);
      badMatch.ls[MSAVE_KEY('1')]='{';
      result.invalidSlot=await rejected(badMatch);
      const missingSlot=structuredClone(backup);
      missingSlot.matchSlots=[MSAVE_KEY('1')];
      result.incompleteSlots=await rejected(missingSlot);
      const foreign=structuredClone(backup);
      foreign.ls.otherApp='x';
      result.foreignKey=await rejected(foreign)&&!localStorage.getItem('otherApp');
      const conflict=structuredClone(backup);
      conflict.ls.flavius_mgrCareers='[]';
      result.keyCollision=await rejected(conflict);

      /* If the browser also blocks the undo write, keep the original data
         on the IndexedDB shelf and direct the player to it. */
      fault.write='flavius_mgrCareers';fault.nth=2;fault.sticky=true;fault.hits=0;
      const stopped=await loadSnapshot(backup);
      fault.write=null;fault.nth=0;fault.sticky=false;
      const slots=await savesIDB('list');
      const copy=slots[0];
      result.undoFailed=stopped===false&&fault.hits>=3&&slots.length===1&&!!copy.name&&toastText().includes(copy.name)&&
        JSON.stringify(copy.cols.mgrCareers)===original[1]&&JSON.stringify(copy.cols.crowd)===original[0]&&copy.ls.flavius_testpref===original[2];
      return result;
    });
    /* Failed restores must not schedule the normal delayed reload. */
    out.stayed=await pg.waitForEvent('framenavigated',{predicate:f=>f===pg.mainFrame(),timeout:1200})
      .then(()=>false,e=>{if(e.name==='TimeoutError')return true;throw e});
    if(!out.stayed)await T.ready(pg,120000);
    const [,restore]=await Promise.all([
      pg.waitForEvent('framenavigated',{predicate:f=>f===pg.mainFrame(),timeout:30000}),
      pg.evaluate(async()=>{
        /* A legacy file must not move sign-in details to another browser. */
        const keys=['flavius_onltok','flavius_onlserver'];
        for(const k of keys)localStorage.setItem(k,'local-sentinel');
        const snap=await snapshotAll();
        const excluded=keys.every(k=>!(k in snap.ls));
        for(const k of keys)snap.ls[k]='file-sentinel';
        snap.v='0.48';
        snap.cols.crowd=[{id:'new',name:'Restored'}];
        snap.cols.mgrCareers=[{id:'legacy',name:'Legacy',world:careerJSON('legacy',{ver:'0.48',offers:[{}]})}];
        snap.ls.flavius_testpref='restored';
        localStorage.setItem(MSAVE_KEY('1'),JSON.stringify({game:'flavius-match',S:JSON.stringify({evKey:'democritus',players:[{}]})}));
        const loaded=await loadSnapshot(snap);
        const crowd=JSON.parse(localStorage.getItem('flavius_crowd'));
        const preserved=keys.every(k=>localStorage.getItem(k)==='local-sentinel');
        for(const k of keys)localStorage.removeItem(k);
        return {excluded,preserved,removedStale:!matchSlotGet('1'),exactBeforeReload:loaded&&crowd.length===1&&crowd[0].id==='new'};
      })
    ]);
    Object.assign(out,restore);
    await T.ready(pg,120000);
    let downloads=0;
    pg.on('download',()=>downloads++);
    const buttons=await pg.evaluate(async()=>{
      menuHide();SET84.armed=true;openSettings('saves');
      if(!await __W.until(()=>document.querySelector('#setBody [data-gover]'),'recovery copy on Saves shelf'))return false;
      const original=JSON.stringify(await savesIDB('list'));
      fault.read='flavius_mgrCareers';
      const press=async selector=>{
        document.querySelector('#mToast')?.replaceChildren();
        const btn=document.querySelector('#setBody '+selector);
        if(!btn)return false;
        if(btn.hasAttribute('data-gover'))btn.click(); /* arm overwrite */
        btn.click();
        return __W.until(()=>/could not be read/.test(toastText()),'backup refusal '+selector,3000);
      };
      const refused=await press('[data-gsave]')&&await press('[data-gdl="now"]')&&await press('[data-gover]');
      fault.read=null;
      return refused&&JSON.stringify(await savesIDB('list'))===original;
    });
    out.safeButtons=buttons&&downloads===0;
    return {...out,...await pg.evaluate(()=>{
      const crowd=JSON.parse(localStorage.getItem('flavius_crowd'));
      const rows=JSON.parse(localStorage.getItem('flavius_mgrCareers'));
      const world=JSON.parse(rows[0]?.world||'{}');
      return {
        /* The boot sequence can recruit additional regulars. */
        replaced:crowd.some(r=>r.id==='new')&&!crowd.some(r=>r.id==='same')&&rows.length===1&&rows[0].id==='legacy',
        preference:localStorage.getItem('flavius_testpref')==='restored',
        migrated:world.ver===GAME_VER&&world.founded===-99&&world.offers.length===0
      };
    })};
  });

  /* Failure and successful retry back to back, including in a translated UI.
     A timed filter on English text can suppress the wrong message in both directions. */
  for(const lang of ['en','es'])await test('imports and matches '+lang,{
    flavius_lang:lang,flavius_v102foff:lang==='en'?'1':'0'
  },pg=>pg.evaluate(async lang=>{
    const out={language:LANG===lang};
    const file=data=>new File([JSON.stringify(data)],'save.json');
    const career=name=>file({ludus:name,world:careerJSON(name)});
    const noId=file({ludus:'MissingId',v:GAME_VER,world:JSON.stringify({ver:GAME_VER})});
    out.invalidCareer=await saveUpload(noId)===false&&!localStorage.getItem('flavius_mgrCareers');
    fault.write='flavius_mgrCareers';
    const failed=await saveUpload(career('FailedCareer'));
    out.failedCareer=failed===false&&!toastText().includes('FailedCareer')&&!localStorage.getItem(fault.write)&&!!document.querySelector('#save117a');
    fault.write=null;
    const saved=await saveUpload(career('NewCareer'));
    out.savedCareer=saved===true&&toastText().includes('NewCareer')&&!!(await Store.getDoc('mgrCareers','NewCareer'));
    menuHide();
    newState({ev:'democritus',loc:6,seats:[{cls:'slave',cpu:false},{cls:'hero',cpu:true}],opts:{}});
    const invalidMatch=file({game:'flavius-match',name:'Empty',S:'{}',v:GAME_VER});
    out.invalidMatch=await saveUpload(invalidMatch)===false&&!matchSlotGet('1');
    const match=name=>file(matchSnapshot(name));
    fault.write=MSAVE_KEY('1');
    const badSlot=await saveUpload(match('FailedMatch'));
    out.failedSlot=badSlot===false&&!matchSlotGet('1')&&!toastText().includes('FailedMatch');
    fault.write=null;
    const goodSlot=await saveUpload(match('NewMatch'));
    out.savedSlot=goodSlot===true&&matchSlotGet('1')?.name==='NewMatch'&&toastText().includes('NewMatch');

    /* Exercise each autosave path in the same two contexts. */
    S.phase='action';S.busy=false;S.pending=null;
    const failures=[];
    BUS.on('saveFail',e=>failures.push([e.col,e.id]));
    out.autosaveMode=R102_OFF===(lang==='en');
    if(R102_OFF){
      fault.write=MSAVE_KEY('auto');
      matchAutosave();
      out.autoFailed=S._autoRot!==S.rotation&&!matchSlotGet('auto')&&failures.length===1;
      fault.write=null;
      matchAutosave();
      out.autoRetried=S._autoRot===S.rotation&&!!matchSlotGet('auto');
    }else{
      fault.write=R102.KEY;
      out.pointerFailed=r102Write('idle')===false&&!r102Ptr()&&!!matchSlotGet('auto')&&
        failures.length===1&&failures[0][0]==='matchSave'&&failures[0][1]==='auto';
      fault.write=null;
      out.pointerRetried=r102Write('idle')===true&&r102Ptr()?.slot==='auto';
    }
    S.over=true;
    if(lang==='en'){
      const row={p:S.players[0],won:true,f:32};
      fault.write='flavius_gladiators';
      out.unsaved=await saveGladiator(row)===null&&!row.p.saved&&!row.savedDone;
      fault.write=null;
      const rec=await saveGladiator(row);
      out.saved=!!rec&&row.p.saved===rec.id&&row.savedDone===true&&!!(await Store.getDoc('gladiators',rec.id));
    }
    return out;
  },lang));

  await test('off',{flavius_v117asaveoff:'1'},pg=>pg.evaluate(async()=>{
    fault.write='flavius_mgrCareers';
    await Store.put('mgrCareers','c1',{name:'B'});
    return {quiet:fault.hits>0&&!document.querySelector('#save117a')&&!Store.lastError};
  }));

  console.log('MISS',JSON.stringify(miss));
  console.log('ERRS',JSON.stringify(errs));
  await b.close();
  process.exit(miss.length||errs.length?1:0);
})().catch(e=>{console.log('FATAL',e.stack);process.exit(1)});
