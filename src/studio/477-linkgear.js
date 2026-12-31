/* 477-linkgear · C16-studio, second part: a weapon or a piece of armor made for the class on the table (docs/audits/astra/STUDIO.md).
   - Classes: every weapon and armor list has a small button beside it: ✚ makes a new piece for that place, ✎ opens the custom piece it holds.
     The class draft (and 475's character behind it) waits unchanged.
   - The gear designer then says which class the piece is for. "Save & use" saves it, offers it in the loadouts (the rolls' own switch: without
     it a class cannot list a weapon; the market is not touched) and puts it in that place; "Cancel" returns to the class unchanged.
   - A piece other classes use: "Edit for all" or "Make a copy". A piece that does not fit the place is not saved: the page says so.
   - The pair is kept in this browser (localStorage flavius_draft477) until saved or discarded; after a reload the Studio offers it.
   The saves are 26's own; no save field, collection or rule changes. Kill switch flavius_linkgear477off=1. Global LinkGear477. Test tlinkgear477. */
const LinkGear477=(()=>{
  const KEY='flavius_draft477';
  let off=false;
  try{off=localStorage.getItem('flavius_linkgear477off')==='1'}catch(e){}
  /* link = {cls, field, kind:'w'|'a', item, back, scroll, src, all, copyName, live, chained}
     cls      the class draft itself (never copied while the page lives); chained = 475 holds the same class for a character
     item     the piece on the table; back = the piece that was there before, put back afterwards
     src      {id,name,created} of the saved piece being edited; all = false while it is a copy for this class */
  let link=null,busy=false,read=false,warned=false,timer=0;
  const api={off,get link(){return link}};
  if(off)return api;
  const copy=x=>JSON.parse(JSON.stringify(x));
  const FIELDS={R:['w'],L:['w'],
    'arm.head':['a','head','helm',0],'arm.chest':['a','chest','chest',0],
    'arm.rarm.upper':['a','arm','upper',0],'arm.rarm.lower':['a','arm','lower',0],
    'arm.larm.upper':['a','arm','upper',0],'arm.larm.lower':['a','arm','lower',0],
    'arm.legU':['a','leg','upper',1],'arm.legL':['a','leg','lower',1]};
  const list=()=>CUSTOM[link.kind==='w'?'weapons':'armor']||[];
  const pre=k=>k==='w'?'cw_':'ca_';
  const table=()=>link.kind==='w'?ST.cw:ST.ca;
  const put=d=>{if(link.kind==='w')ST.cw=d;else ST.ca=d};
  const at=(k,f)=>f.split('.').reduce((o,p)=>o&&o[p],k);
  const wear=(k,f,v)=>{const p=f.split('.'),z=p.pop();p.reduce((o,x)=>o[x],k)[z]=v};
  const body=()=>document.getElementById('mBody');
  const chain=()=>typeof LinkDraft475!=='undefined'&&LinkDraft475.link;
  const shown=()=>!!link&&link.live&&ST.tab==='gear'&&(ST.gearSub||'w')===link.kind;
  const place=f=>({R:_T('Right hand'),L:_T('Left hand'),'arm.head':_T('Head'),'arm.chest':_T('Chest'),
    'arm.rarm.upper':_T('Right arm')+' · '+_T('Upper'),'arm.rarm.lower':_T('Right arm')+' · '+_T('Lower'),
    'arm.larm.upper':_T('Left arm')+' · '+_T('Upper'),'arm.larm.lower':_T('Left arm')+' · '+_T('Lower'),
    'arm.legU':_T('Legs, upper (pair)'),'arm.legL':_T('Legs, lower (pair)')})[f];

  /* ---------- kept in this browser ---------- */
  function store(){
    clearTimeout(timer);timer=0;
    try{
      if(!link){localStorage.removeItem(KEY);return}
      if(shown())link.item=table();
      const {live,back,...keep}=link;
      localStorage.setItem(KEY,JSON.stringify({v:1,...keep}));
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
      if(x&&x.v===1&&FIELDS[x.field]&&FIELDS[x.field][0]===x.kind&&x.item&&x.item.id&&(x.kind==='a'||x.item.stats&&x.item.art)&&
        x.cls&&x.cls.arm&&x.cls.arm.rarm&&x.cls.arm.larm&&Array.isArray(x.cls.items)){delete x.v;link={...x,live:false,back:null}}
    }catch(e){}
  }

  /* ---------- the way there and back ---------- */
  function open(field,redraw){
    const [kind,slot,pt,pair]=FIELDS[field],cls=ST.draft,key=at(cls,field)||'',box=body(),c=chain();
    link={cls,field,kind,item:null,back:null,scroll:box?box.scrollTop:0,src:null,all:true,live:true,chained:!!(c&&c.live&&c.cls===cls)};
    link.back=table()||null;
    const own=key.startsWith(pre(kind))&&list().find(x=>pre(kind)+x.id===key);
    if(own){put(copy(own));link.src={id:own.id,name:own.name,created:own.created}}
    else if(kind==='w')put(blankCW());
    else{const d=blankCA();Object.assign(d,{slot,pt,pair,eq:slot==='head'||slot==='chest'?slot:(ARM_PT_AT[slot]||{})[pt]});put(d)}
    link.item=table();
    ST.tab='gear';ST.gearSub=kind;ST.view='list';ST.draft=null;
    if(typeof DF99!=='undefined')DF99.jump=0;
    store();redraw();
    if(box)box.scrollTop=0;
  }
  function toClass(redraw){
    const l=link,c=chain(),box=body();
    put(l.back);link=null;store();
    /* after a reload 475 has its own copy of the same class: go on with that one, its character is behind it */
    let k=l.cls;
    if(l.chained&&c&&c.stage==='class'){if(c.cls!==k){for(const x in c.cls)delete c.cls[x];Object.assign(c.cls,k);k=c.cls}c.live=true}
    ST.tab='classes';ST.view='list';ST.draft=k;
    if(typeof DF99!=='undefined')DF99.jump=0;
    redraw();
    if(box)box.scrollTop=l.scroll||0;
    const f=document.querySelector(`#studio [data-f="${l.field}"]`);
    if(f&&f.offsetParent)f.focus({preventScroll:true});
    /* 475 and the live card learn of the new piece the way they learn of any change */
    if(f)f.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function resume(redraw){
    link.live=true;link.back=table()||null;
    put(link.item);
    ST.tab='gear';ST.gearSub=link.kind;ST.view='list';ST.draft=null;
    redraw();
    if(body())body().scrollTop=0;
  }
  /* Another piece may be put on the table by the designer's own buttons (Copy, Edit, Surprise me): ask the table, not the start. */
  function look(){
    const d=table();
    if(!d||d===link.item)return;
    link.item=d;
    const own=list().find(x=>x.id===d.id);
    link.src=own?{id:own.id,name:own.name,created:own.created}:null;
    link.all=true;
  }
  const users=()=>{
    if(!link.src)return [];
    const key=pre(link.kind)+link.src.id;
    return (CUSTOM.classes||[]).filter(c=>c.id!==link.cls.id&&Object.keys(FIELDS).some(f=>FIELDS[f][0]===link.kind&&at(c,f)===key));
  };
  function forAll(all){
    const d=table(),s=link.src;
    if(!s||link.all===all)return;
    link.all=all;
    if(all){d.id=s.id;if(d.name===link.copyName)d.name=s.name;if(s.created)d.created=s.created}
    else{
      d.id=(link.kind==='w'?blankCW():blankCA()).id;delete d.created;
      if(d.name===s.name)d.name=link.copyName=nameSuggest(link.kind==='w'?'weapons':'armor',s.name,d.id);
    }
  }
  function fits(d){
    if(link.kind==='w')return true;
    const [,slot,pt]=FIELDS[link.field];
    return d.slot===slot&&(slot==='head'||slot==='chest'||d.pt===pt)&&(slot==='head'||!d.stack);
  }
  async function save(b,redraw){
    const d=table(),rolls=copy(d.rolls||{});
    if(!fits(d)){mToast(_T`⚠ This piece does not fit there: ${place(link.field)}`);return}
    d.rolls={...rolls,loadout:true};
    busy=true;
    const n=d.v||0;
    try{await gear.call(this,b,()=>{})}finally{busy=false}
    const row=list().find(x=>x.id===d.id);
    if(!row||(row.v||0)!==(d.v||0)||(d.v||0)===n){d.rolls=rolls;d.v=n;store();return}
    const key=pre(link.kind)+d.id;
    if(link.kind==='w'&&!(W[key]&&W[key].cwLoadout)){mToast(_T`⚠ This piece does not fit there: ${place(link.field)}`);store();redraw();return}
    wear(link.cls,link.field,key);
    toClass(redraw);
  }

  const gear=gearStudioClick;
  gearStudioClick=async function(b,redraw){
    const a=b.dataset.gs;
    if(busy)return;
    if(!shown())return gear.apply(this,arguments);
    if(a==='wsave'||a==='asave')return save(b,redraw);
    const r=await gear.apply(this,arguments);
    if(shown()&&table()!==link.item){look();store();redraw()}
    return r;
  };
  {const base=stReady;stReady=function(fresh){
    const r=base.apply(this,arguments);
    if(!fresh&&link&&link.live&&ST.tab==='classes'&&!link.chained)ST.draft=link.cls;
    if(!fresh&&link&&link.live&&ST.tab==='gear'&&(ST.gearSub||'w')===link.kind)put(link.item);
    return r;
  }}
  {const base=openStudio;openStudio=function(){
    if(typeof modalBusy==='function'&&!modalBusy()){load();if(link)link.live=false}
    return base.apply(this,arguments);
  }}

  /* ---------- what the player sees ---------- */
  const btn=(k,text,cls,on)=>`<button type="button" class="btn tksm${cls||''}" data-lk477="${k}"${on==null?'':` aria-pressed="${on}"`}>${text}</button>`;
  function head(){
    const who='<b>'+esc(link.cls.name||_T('New class'))+'</b>',box=document.createElement('div');
    box.className='lk475 lk477';box.setAttribute('role','group');
    if(shown()){
      const n=users().length;
      box.innerHTML=`<span>${_T`For the class ${who}`} · ${place(link.field)}</span>`+(n?`<span class="lk475n">${_T`Other classes using it: ${n}`}</span>`+
        `<span class="lk475b">${btn('all',_T('Edit for all'),link.all?' on':'',link.all)}${btn('copy',_T('Make a copy'),link.all?'':' on',!link.all)}</span>`:'');
    }else{
      box.classList.add('wait');
      const nm=link.item&&link.item.name?` · <b>${esc(link.item.name)}</b>`:'';
      box.innerHTML=`<span>${_T`Unsaved draft: ${who}`} · ${place(link.field)}${nm}</span><span class="lk475b">${btn('go',link.kind==='w'?_T('Resume weapon'):_T('Resume armor'),' primary')}${btn('drop',_T('Discard'))}</span>`;
    }
    return box;
  }
  function beside(root){
    for(const f in FIELDS){
      const s=root.querySelector(`select[data-f="${f}"]`);
      if(!s)continue;
      const key=at(ST.draft,f)||'',kind=FIELDS[f][0],own=key.startsWith(pre(kind))&&(CUSTOM[kind==='w'?'weapons':'armor']||[]).some(x=>pre(kind)+x.id===key);
      const row=document.createElement('span'),b=document.createElement('button');
      const what=own?_T('Edit this piece'):kind==='w'?_T('Make a new weapon'):_T('Make a new piece');
      row.className='pk477';b.type='button';b.className='btn';b.dataset.lk477='open';b.dataset.v=f;
      b.textContent=own?'✎':'✚';b.title=what;b.setAttribute('aria-label',what+' · '+place(f));
      s.before(row);row.append(s,b);
      /* the arm cards are too narrow for two lists with a button each */
      const g=/^arm\..arm\./.test(f)&&row.closest('.formgrid');if(g)g.style.gridTemplateColumns='1fr';
    }
  }
  {const base=studioHTML;let deep=0;studioHTML=function(){
    let h;
    deep++;
    try{h=base.apply(this,arguments)}finally{deep--}
    if(deep||typeof h!=='string'||!['classes','gear','chars','all'].includes(ST.tab))return h;
    const here=shown(),cls=ST.tab==='classes'&&ST.draft&&ST.draft._cls;
    if(here)look();
    const wait=link&&!here;
    if(!here&&!cls&&!wait)return h;
    return df99Xform(h,root=>{
      if(cls)beside(root);
      if(!link)return;
      const rail=root.querySelector('.sttabs'),box=head();
      if(wait)for(const x of root.querySelectorAll('.lk475.wait'))x.remove(); /* one offer at a time: the innermost first */
      if(rail)rail.after(box);else root.prepend(box);
      if(!here)return;
      const s=root.querySelector(`[data-gs="${link.kind}save"]`);
      if(!s)return;
      s.textContent=!users().length?_T('Save & use'):link.all?_T('Save for all'):_T('Save copy & use');
      const no=document.createElement('button');
      no.type='button';no.className='btn';no.dataset.lk477='cancel';no.textContent=_T('Cancel');
      s.after(no);
    });
  }}
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('#studio [data-lk477]');
    if(!b)return;
    e.preventDefault();e.stopPropagation();
    const a=b.dataset.lk477,redraw=()=>studioRedraw();
    if(busy)return;
    if(a==='open'){
      if(link&&link.live&&link.cls===ST.draft&&link.field===b.dataset.v){resume(redraw);return}
      if(link&&b.dataset.lose!=='1'){
        b.dataset.lose='1';
        mToast(_T`⚠ The unsaved draft of ${esc(link.item.name||place(link.field))} would be lost. Press again to go on.`);
        return;
      }
      open(b.dataset.v,redraw);return;
    }
    if(!link)return;
    if(a==='cancel')toClass(redraw);
    else if(a==='go')resume(redraw);
    else if(a==='all'||a==='copy'){forAll(a==='all');store();redraw();const x=document.querySelector(`#studio [data-lk477="${a}"]`);if(x)x.focus()}
    else if(a==='drop'){
      if(!b.dataset.armed){b.dataset.armed='1';b.textContent=_T('Confirm');return}
      link=null;store();redraw();
    }
  },true);
  for(const t of ['input','change','click'])document.addEventListener(t,e=>{if(link&&e.target.closest&&e.target.closest('#studio'))later()});
  addEventListener('pagehide',()=>{if(timer)store()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)store()});

  const st=document.createElement('style');
  st.textContent=`
#studio .pk477{display:flex;gap:6px;align-items:stretch;min-width:0}
#studio .pk477>select{flex:1 1 auto;min-width:0}
#studio .pk477>.btn{flex:0 0 36px;width:36px;min-height:34px;padding:0;margin:0;text-align:center;justify-content:center;font-size:15px}
#studio [data-lk477="cancel"]{text-align:center;justify-content:center;width:auto}
@media(max-width:700px){#studio .pk477>.btn{flex-basis:44px;width:44px;min-height:40px}}`;
  document.head.appendChild(st);
  return api;
})();
