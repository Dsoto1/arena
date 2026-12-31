/* 435-v117asave • v1.17a F1, F2, F3, F5. Store owns the write result.
   Browser-only restore uses a recovery slot in the existing IndexedDB shelf.
   flavius_v117asaveoff=1 silences notifications and disables lifecycle flushes.
   Validation and rollback always protect existing data. */
const SAVE117A=(()=>{
const off=()=>{try{return localStorage.getItem('flavius_v117asaveoff')==='1'}catch(e){return false}};
let warned=false,restoring=false,readers=0;
/* the banner: once per page session */
function banner(){if(warned||typeof document==='undefined'||!document.body)return;warned=true;
  try{if(!document.getElementById('save117astyle')){const st=document.createElement('style');st.id='save117astyle';st.textContent=`#save117a{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:100002;width:min(560px,calc(100vw - 32px));display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;border:1px solid #c9a24e;border-radius:8px;background:#3a1a10;color:#f1e4c4;box-shadow:0 6px 24px rgba(0,0,0,.5);font-size:14px}#save117a b{flex:1 1 220px}#save117a .btn{min-width:44px;min-height:44px;white-space:normal}`;document.head.appendChild(st)}
    const d=document.createElement('div');d.id='save117a';d.setAttribute('role','alert');
    d.innerHTML=`<b>${esc(_T('Progress could not be saved. Check your browser’s storage.'))}</b><button type="button" class="btn primary" data-s117dl>${esc(_T('Download a backup'))}</button><button type="button" class="btn" data-s117x aria-label="${esc(_T('Close'))}">✕</button>`;
    d.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;if(t.hasAttribute('data-s117x')){d.remove();return}
      if(t.hasAttribute('data-s117dl')){
        t.disabled=true;
        try{await downloadSnapshot(await snapshotAll())}
        catch(err){if(!err?.refused)mToastSafe(_T('⚠ The backup could not be made here.'))}
        finally{t.disabled=false}
      }});
    document.body.appendChild(d)}catch(e){}}
function fail(col,id,op,err){
  if(off())return;
  Store.lastError={col,id,op,at:Date.now(),err};
  try{BUS.emit('saveFail',{col,id,op,err})}catch(e){}
  banner();
}
function flush(){
  if(!off()&&!restoring&&mgrSaveT!==null&&mgrPendingWorld===W_())return saveWorld(true);
}
addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});

// Only a failed Manager save should replace an on-disk record in the rescue download.
// Never write the rescue data back to the browser without the player's consent.
const rescue=new Map();
function remember(data){rescue.set(data.id,data)}
function forget(id){rescue.delete(id)}
// Exports can overlap. A restore and an export must never interleave.
async function capture(){
  if(restoring)throw new Error('Restore in progress');
  readers++;
  try{
    await flush();
    const result=await readBackup(),cols=result.cols;
    if(rescue.size)cols.mgrCareers=[...cols.mgrCareers.filter(r=>!rescue.has(r.id)),...rescue.values()];
    return result;
  }finally{readers--}
}
function validRows(c,rows){
  if(!Array.isArray(rows))return false;
  const ids=new Set();
  for(const d of rows){
    if(!d||!(typeof d.id==='string'&&d.id.length||Number.isFinite(d.id))||ids.has(d.id))return false;
    ids.add(d.id);
    if(c==='mgrCareers'){
      if(typeof d.world!=='string')return false;
      const w=JSON.parse(d.world);
      if(!w||w.id!==d.id||!Array.isArray(w.mgrs)||!Array.isArray(w.glads)||w.playerId==null||
         !w.mgrs.some(m=>m&&m.id===w.playerId)||!Number.isFinite(w.week)||!Number.isFinite(w.season))return false;
    }
  }
  return true;
}
// Sign-in and connection state belongs to the browser. Also filter older shelf
// saves at the download and restore boundaries, without changing the saved originals.
const privateKey=k=>/^flavius_(onl|patron82\.|tab84|tab92|newestver|v117asaveoff|draft475|draft477)/.test(k);
const prefKey=k=>!privateKey(k)&&k.startsWith('flavius_')&&k!=='flavius_infamis'&&!SAVE_COLS.includes(k.slice(8));
const matchKeys=[...MSAVE_SLOTS,HS_SLOT].map(MSAVE_KEY);
function validatePref(k,v){
  if(!prefKey(k)||typeof v!=='string')throw new Error('Invalid preference');
  if(matchKeys.includes(k)&&!validMatchSave(JSON.parse(v)))throw new Error('Invalid match');
}
async function readBackup(){
  const cols={},ls={};
  for(const c of SAVE_COLS){
    // An origin already at quota may lack space for the slider migration.
    if(c==='crowd'&&!Store.db){
      const raw=localStorage.getItem('flavius_crowd');
      if(raw&&raw.trimStart().startsWith('{')&&crowdPrefsShape(JSON.parse(raw))){
        cols.crowd=[];ls[crowdPrefsKey]=raw;continue;
      }
    }
    const rows=await Store.list(c,true);
    if(!validRows(c,rows))throw new Error('Invalid collection '+c);
    cols[c]=rows;
  }
  for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    if(!k||!prefKey(k))continue;
    const value=localStorage.getItem(k);
    validatePref(k,value);
    ls[k]=value;
  }
  return {cols,ls,matchSlots:matchKeys.filter(k=>k in ls)};
}
function restoreAllowed(){
  return !saveBlocked76()&&!TAB84.pend&&!RPP.on&&!e94Testing()&&!onl80Rec()&&!hsRec()&&!dc100NoRec();
}
function prepare(snap){
  const object=o=>o&&typeof o==='object'&&!Array.isArray(o);
  if(!snap||snap.game!=='flavius-rule'||!object(snap.cols)||!object(snap.ls)||
     !/^\d+\.\d+[a-z]?$/.test(snap.v)||verCmp(snap.v,GAME_VER)>0)throw new Error('Invalid backup');
  const cols={},prefs=Object.entries(snap.ls).filter(([k])=>!privateKey(k));
  // Old backups predate some designers. Never treat an absent collection as empty.
  if(!Object.keys(snap.cols).length||Object.keys(snap.cols).some(c=>!SAVE_COLS.includes(c)))throw new Error('Unknown collection');
  for(const c of SAVE_COLS){
    const rows=snap.cols[c];
    if(c==='crowd'&&crowdPrefsShape(rows)){
      if(!(crowdPrefsKey in snap.ls))prefs.push([crowdPrefsKey,JSON.stringify(rows)]);
      continue;
    }
    if(rows===undefined&&verCmp(snap.v,'0.69')<0)continue;
    if(!validRows(c,rows))throw new Error('Incomplete backup');
    cols[c]=c==='mgrCareers'?rows.map(upgradeCareer51):rows;
  }
  for(const [k,v] of prefs)validatePref(k,v);
  // An explicitly complete modern backup replaces match slots too. Don't resume
  // an unrelated match after restoring a backup from a different browser.
  let drop=[];
  // Older exports could silently omit keys after a read error. Only a manifest
  // from a completed read can authorize removing unlisted match slots.
  if(snap.matchSlots!==undefined){
    if(!Array.isArray(snap.matchSlots)||snap.matchSlots.some(k=>!matchKeys.includes(k)||!(k in snap.ls))||
       matchKeys.some(k=>k in snap.ls&&!snap.matchSlots.includes(k)))throw new Error('Incomplete match slots');
    drop=[...matchKeys,R102.KEY].filter(k=>!(k in snap.ls));
  }
  return {cols,prefs,drop};
}
// Prepare all incoming data alongside any old-only records. The final pass removes
// old-only records after all writes (including settings) have been read back.
// No await between the first mutation and the last write or synchronous rollback.
function applyLocal(plan,baseline){
  const staged=[],cleanup=[],writes=[];
  for(const [c,rows] of Object.entries(plan.cols)){
    const key='flavius_'+c,ids=new Set(rows.map(d=>d.id));
    const keep=baseline.cols[c].filter(d=>!ids.has(d.id));
    staged.push([key,JSON.stringify(rows.concat(keep))]);
    if(keep.length)cleanup.push([key,JSON.stringify(rows)]);
  }
  function write(k,v){
    const old=localStorage.getItem(k);
    if(v===old||old===null&&v==='[]'&&!prefKey(k))return;
    if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
    writes.push([k,old]);
    if(localStorage.getItem(k)!==v)throw new Error('Write refused');
  }
  try{
    for(const [k,v] of staged.concat(plan.prefs,cleanup))write(k,v);
    for(const k of plan.drop)write(k,null);
    return 'ok';
  }catch(e){
    let recovered=true;
    for(const [k,v] of writes.reverse()){
      try{
        if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
        if(localStorage.getItem(k)!==v)recovered=false;
      }catch(err){recovered=false}
    }
    return recovered?'stopped':'recovery';
  }
}
async function restore(snap){
  if(restoring||readers){mToastSafe(_T('That did not work. Try again.'));return false}
  let plan;
  try{plan=prepare(snap)}catch(e){mToastSafe(_T('That is not a Flavius Rule save.'));return false}
  restoring=true;
  mToastSafe(_T('Restoring the save…'));
  let slot=null,status='stopped';
  try{
    // A host DB has no multi-collection transaction in this adapter. Never issue
    // partial shared deletes or quietly substitute private writes for shared ones.
    if(await Store.get()){mToastSafe(_T('A shared database cannot be restored safely here.'));return false}
    if(!restoreAllowed())throw new Error('Saving blocked');
    const old=await readBackup(),at=new Date().toISOString();
    const copy={game:'flavius-rule',v:GAME_VER,at,id:'undo-'+Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0],
      name:_T('Before restore'),...old};
    if(!await savesIDB('put',copy)){
      mToastSafe(_T('Restore stopped. A recovery copy could not be saved.'));
      return false;
    }
    slot=copy.id;
    // During the IndexedDB transaction another tab (or an autosave) may have changed data.
    const current=await readBackup();
    if(!restoreAllowed()||JSON.stringify(old)!==JSON.stringify(current))throw new Error('Data changed');
    status=applyLocal(plan,old);
    if(status==='ok'){
      cancelWorldSave();rescue.clear();
      setTimeout(()=>location.reload(),400);
      return true;
    }
  }catch(e){status='stopped'}
  finally{
    if(status!=='ok')restoring=false;
    // Interrupted or incomplete recovery leaves a named, loadable copy on the saves shelf.
    if(slot&&status!=='recovery')await savesIDB('del',slot);
  }
  if(status==='recovery'){
    mToastSafe(_T('Restore failed. Open Settings → Saves and load “Before restore”.'));
    await refreshSaves();
  }else mToastSafe(_T('Restore stopped. Your original saves are unchanged.'));
  return false;
}
return {fail,capture,restore,remember,forget,prefKey,validRows};
})();
