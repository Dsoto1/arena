/* 475-linkdraft · C16-studio, first part: a character and the class being made for it stay together (docs/audits/astra/STUDIO.md).
   - Characters → "Edit this class", "Copy into a new class" or "Design a class" keeps the whole character draft (name, look, tab, scroll,
     look undo). It used to be thrown away: coming back showed a new character with a generated name.
   - The class designer then says who the class is for. "Save & use" saves the class and returns to that character wearing it; "Cancel"
     returns to the character unchanged. When other characters share the class: "Edit for all" or "Make a copy" for this one.
   - A drafted pair is not a saved creation. It is kept in this browser (localStorage flavius_draft475) until the character is saved or the
     draft is discarded; after a reload the Studio offers "Resume" or "Discard" and never opens it by itself.
   - A failed save (full storage, a taken name) leaves the class designer open with everything in it, and nothing half saved (57).
   The saves themselves are 57's and 15's own: no save field, collection or rule changes. Kill switch flavius_linkdraft475off=1.
   Global LinkDraft475. Test tlinkdraft475. */
const LinkDraft475=(()=>{
  const KEY='flavius_draft475';
  let off=false;
  try{off=localStorage.getItem('flavius_linkdraft475off')==='1'}catch(e){}
  const api={off,get link(){return link}};
  /* link = {parent, cls, stage:'class'|'char', live, step, scroll, src, all, saved}
     parent, cls  the two drafts themselves (the look undo in 458 is keyed by the object, so they are never copied while the page lives)
     live         false after the Studio opens again: the pair waits for the player's choice
     src          {id,name,color} of the class being edited; all = false while it is a copy for this character
     saved        the character was saved while its class was still open: go back to the saved one */
  let link=null,busy=false,read=false,warned=false,timer=0;
  if(off)return api;
  const copy=x=>JSON.parse(JSON.stringify(x));
  const nameOf=c=>String(c&&c.name||'').trim()||_T('New character');
  const body=()=>document.getElementById('mBody');
  const pending=()=>link&&(link.stage==='class'?link.cls:link.parent);
  const shown=()=>!!link&&link.live&&ST.draft===pending()&&ST.tab===(link.stage==='class'?'classes':'chars');

  /* ---------- kept in this browser ---------- */
  function store(){
    clearTimeout(timer);timer=0;
    try{
      if(!link){localStorage.removeItem(KEY);return}
      const {parent,cls,stage,step,scroll,src,all,saved,made,from,copyName,copyColor}=link;
      localStorage.setItem(KEY,JSON.stringify({v:1,parent,cls,stage,step,scroll,src,all,saved,made,from,copyName,copyColor}));
    }catch(e){
      if(!warned&&typeof mToast==='function'){warned=true;mToast(_T('⚠ This browser has no room to keep the draft. Save before you close the page.'))}
    }
  }
  const later=()=>{if(link&&!timer)timer=setTimeout(store,400)};
  function load(){
    if(read)return;
    read=true;
    try{
      const x=JSON.parse(localStorage.getItem(KEY)||'null');
      const ok=x&&x.v===1&&x.parent&&typeof x.parent==='object'&&x.parent.portrait&&x.parent.stats!==null&&
        (x.stage==='char'||x.stage==='class'&&x.cls&&x.cls.arm&&x.cls.arm.rarm&&x.cls.arm.larm&&Array.isArray(x.cls.items));
      if(ok)link={...x,live:false};
    }catch(e){}
  }

  /* ---------- the way there and back ---------- */
  function begin(b){
    const root=b.closest('.df99'),box=body();
    return {parent:ST.draft,stage:'class',live:true,step:root?root.dataset.tab:'',scroll:box?box.scrollTop:0,src:null,all:true,saved:false,made:!!(link&&link.parent===ST.draft&&link.made)};
  }
  /* The character to return to. A saved one that was deleted or locked meanwhile comes back as a new character, never over it. */
  function parentNow(){
    const id=link.parent.id,row=id&&(CUSTOM.chars||[]).find(c=>c.id===id);
    if(row&&link.saved&&!row.locked)link.parent=copy(row);
    else if(id&&(!row||row.locked)){link.parent.id=null;delete link.parent.created;delete link.parent.locked}
    link.saved=false;
    return link.parent;
  }
  function toParent(redraw){
    const d=parentNow(),box=body();
    link.stage='char';link.cls=null;link.live=true;
    ST.tab='chars';ST.view='edit';ST.draft=d;
    if(typeof DF99!=='undefined'){DF99.jump=0;if(link.step)df99MemSet('char',link.step)}
    store();redraw();
    if(box)box.scrollTop=link.scroll||0;
    const f=document.querySelector('#studio [data-f="classRef"]');
    if(f&&f.offsetParent)f.focus({preventScroll:true});
  }
  function resume(redraw){
    link.live=true;
    if(link.stage==='char'){toParent(redraw);return}
    ST.tab='classes';ST.view='list';ST.draft=link.cls;
    redraw();
    if(body())body().scrollTop=0;
  }
  const others=()=>link.src?(CUSTOM.chars||[]).filter(c=>c.classRef==='ccl:'+link.src.id&&c.id!==link.parent.id):[];
  /* A free name for the copy, at most the 20 letters the name box takes. */
  function freeName(name){
    const used=new Set([...(CUSTOM.classes||[]).map(c=>c.name),...BASE_CLS.map(k=>CLASSES[k].name)].map(n=>String(n).toLowerCase()));
    for(let i=2;;i++){
      const end=' '+(['II','III','IV','V','VI','VII'][i-2]||i),n=String(name).slice(0,20-end.length).trim()+end;
      if(!used.has(n.toLowerCase()))return n;
    }
  }
  function forAll(all){
    const k=link.cls,src=link.src;
    if(!src||link.all===all)return;
    link.all=all;
    if(all){k.id=src.id;if(k.name===link.copyName)k.name=src.name;if(k.color===link.copyColor)k.color=src.color;if(src.created)k.created=src.created;if(src.from)k.from=src.from}
    else{k.id=null;delete k.created;delete k.from;if(k.name===src.name)k.name=link.copyName=freeName(src.name);
      if(k.color===src.color)k.color=link.copyColor=uniqueClassColor(null)}
  }
  function noteClass(){
    link.cls=ST.draft;
    const k=ST.draft;
    link.src=k&&k.id?{id:k.id,name:k.name,color:k.color,created:k.created,from:k.from}:null;
    link.all=true;
  }

  {const base=classStudioClick;classStudioClick=async function(b,redraw){
    const a=b.dataset.clsa,v=b.dataset.v;
    if(busy)return;
    if(ST.tab==='chars'&&ST.draft&&ST.view==='edit'&&['edit','copybase','new'].includes(a)){
      /* the same button again while that class is still open: go on with it */
      if(link&&link.live&&link.stage==='class'&&link.parent===ST.draft&&link.from===a+':'+(v||'')){resume(redraw);return}
      /* one pair waits at a time: say so before another takes its place */
      if(link&&!(link.parent===ST.draft&&link.stage==='char')&&b.dataset.lose475!=='1'){
        b.dataset.lose475='1';
        mToast(_T`⚠ The unsaved draft of ${esc(nameOf(link.parent))} would be lost. Press again to go on.`);
        return;
      }
      const next=begin(b),draft=ST.draft;
      const r=await base.apply(this,arguments);
      if(ST.tab==='classes'&&ST.draft&&ST.draft!==draft){
        link=next;link.from=a+':'+(v||'');noteClass();
        if(a==='copybase')link.cls.name=freeName(CLASSES[v].name);
        store();redraw();
      }
      return r;
    }
    if(!shown()||link.stage!=='class')return base.apply(this,arguments);
    if(a==='save'){
      const before=ST.draft;
      busy=true;
      try{await base.call(this,b,()=>{})}finally{busy=false}
      /* 57 puts the stored class in the draft only when every write went through. */
      const made=ST.draft;
      if(made===before||!made||!made.id){store();redraw();return}
      const d=parentNow();
      d.classRef='ccl:'+made.id;applyClassToChar(d);
      link.made=true;
      toParent(redraw);
      return;
    }
    if(a==='del'&&link.parent.classRef==='ccl:'+v&&!(CUSTOM.chars||[]).some(c=>c.classRef==='ccl:'+v)){
      const c=CUSTOM.classes.find(x=>x.id===v);
      if(c)mToast(_T`🎭 ${esc(c.name)} is used by ${esc(nameOf(link.parent))}${''}. Give them another class first.`);
      return;
    }
    const before=ST.draft;
    const r=await base.apply(this,arguments);
    if(ST.tab==='classes'&&ST.draft&&ST.draft!==before){noteClass();store();redraw()}
    return r;
  }}

  /* The rail: Characters brings the character back, Classes the class. "Start fresh" and a finished save still give a new one. */
  {const base=stReady;stReady=function(fresh){
    const r=base.apply(this,arguments);
    if(!fresh&&link&&link.live){
      if(ST.tab==='chars'){ST.draft=link.saved?parentNow():link.parent;ST.view='edit'}
      else if(ST.tab==='classes'&&link.stage==='class')ST.draft=link.cls;
    }
    return r;
  }}
  {const base=stSaveDraft;stSaveDraft=async function(){
    const d=ST.draft,mine=ST.tab==='chars'&&link&&link.parent===d;
    const r=await base.apply(this,arguments);
    if(r&&mine&&link&&link.parent===d){
      if(link.stage==='char')link=null;else link.saved=true;
      store();
    }
    return r;
  }}
  {const base=openStudio;openStudio=function(){
    if(typeof modalBusy==='function'&&!modalBusy()){load();if(link)link.live=false}
    return base.apply(this,arguments);
  }}

  /* ---------- what the player sees ---------- */
  function btn(k,text,cls,on){
    return `<button type="button" class="btn tksm${cls||''}" data-lk475="${k}"${on==null?'':` aria-pressed="${on}"`}>${text}</button>`;
  }
  function head(){
    const who='<b>'+esc(nameOf(link.parent))+'</b>';
    const box=document.createElement('div');
    box.className='lk475';box.setAttribute('role','group');
    if(shown()&&link.stage==='class'){
      const n=others().length;
      box.innerHTML=`<span>${_T`Class for ${who}`}</span>`+(n?`<span class="lk475n">${_T`Other characters using it: ${n}`}</span>`+
        (link.all?'':`<span class="lk475n">${_T`Only ${who} will use this copy`}</span>`)+
        `<span class="lk475b">${btn('all',_T('Edit for all'),link.all?' on':'',link.all)}${btn('copy',_T('Make a copy'),link.all?'':' on',!link.all)}</span>`:'');
    }else if(shown()){
      box.innerHTML=`<span>${_T`Save ${who} to keep the new class.`}</span>`;
    }else{
      box.classList.add('wait');
      const k=link.stage==='class'?` · <b>${esc(link.cls.name||'')}</b>`:'';
      box.innerHTML=`<span>${_T`Unsaved draft: ${who}`}${k}</span><span class="lk475b">${btn('go',link.stage==='class'?_T('Resume class'):_T('Resume character'),' primary')}${btn('drop',_T('Discard'))}</span>`;
    }
    return box;
  }
  {const base=studioHTML;let deep=0;studioHTML=function(){
    let h;
    deep++;
    try{h=base.apply(this,arguments)}finally{deep--}
    /* 15 builds the list under a form by calling this again: only the outer page gets the line. */
    if(deep||!link||typeof h!=='string'||!['chars','classes','all'].includes(ST.tab))return h;
    const here=shown();
    if(here&&link.stage==='char'&&!link.made)return h;
    return df99Xform(h,root=>{
      const rail=root.querySelector('.sttabs'),box=head();
      if(rail)rail.after(box);else root.prepend(box);
      if(!here)return;
      const save=root.querySelector('[data-clsa="save"]');
      if(!save)return;
      save.textContent=!others().length?_T('Save & use'):link.all?_T('Save for all'):_T('Save copy & use');
      const no=document.createElement('button');
      no.type='button';no.className='btn';no.dataset.lk475='cancel';no.textContent=_T('Cancel');
      save.after(no);
      /* the line above already says who else uses it */
      const n=no.nextElementSibling;
      if(n&&n.matches('.rc-sub'))n.remove();
    });
  }}
  function click(e){
    const b=e.target.closest&&e.target.closest('#studio [data-lk475]');
    if(!b)return;
    e.preventDefault();e.stopPropagation();
    if(!link||busy)return;
    const a=b.dataset.lk475,redraw=()=>studioRedraw();
    if(a==='cancel')toParent(redraw);
    else if(a==='go')resume(redraw);
    else if(a==='all'||a==='copy'){forAll(a==='all');store();redraw();const x=document.querySelector(`#studio [data-lk475="${a}"]`);if(x)x.focus()}
    else if(a==='drop'){
      if(!b.dataset.armed){b.dataset.armed='1';b.textContent=_T('Confirm');return}
      const gone=pending();
      link=null;store();
      if(ST.draft===gone)stReady(true);
      redraw();
    }
  }
  document.addEventListener('click',click,true);
  for(const t of ['input','change','click'])document.addEventListener(t,e=>{if(link&&e.target.closest&&e.target.closest('#studio'))later()});
  addEventListener('pagehide',()=>{if(timer)store()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)store()});

  const st=document.createElement('style');
  st.textContent=`
#studio .lk475{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:0 0 10px;padding:8px 12px;border:1px solid var(--line2);border-left:3px solid var(--gold,#e8c96a);border-radius:5px;font-size:15px}
#studio .lk475>span:first-child{min-width:0;overflow-wrap:anywhere}
#studio [data-lk475="cancel"]{text-align:center;justify-content:center;width:auto}
#studio .lk475n{opacity:.85}
#studio .lk475b{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}
#studio .lk475 .btn[aria-pressed="true"]{outline:2px solid var(--gold,#e8c96a);outline-offset:-2px}
@media(max-width:700px){#studio .lk475{font-size:14px}#studio .lk475b{margin-left:0;width:100%}#studio .lk475b .btn{flex:1 1 0;min-height:40px}}`;
  document.head.appendChild(st);
  return api;
})();
