/* A14 · Painted portraits, only in the Character designer. The existing
   character stores choices, never pixels. Keep the SVG and all its options. */
(()=>{
  if(typeof DF99==='undefined'||DF99.off||!FACE2.on||FACE99.off||!window.customElements||!/^https?:$/.test(location.protocol))return;
  try{if(localStorage.getItem('flavius_paint458off')==='1')return}catch{}
  const models=[
    {id:'lucia',name:'Lucia',woman:true,skin:3,hair:2,eyes:1,cloak:0,hs:['','curly','braid','crop','long','twinbraid'],cut:['Ivory band','Curls','Braided crown','Short','Loose waves','Twin braids'],start:{ear:'hoop'}},
    {id:'valeria',name:'Valeria',woman:true,skin:7,hair:1,eyes:0,cloak:1,hs:['','curly','braid','bald','long','twinbraid'],cut:['Ivory band','Curls','Braided crown','Shaved','Loose waves','Twin braids'],start:{hs:'twinbraid',mark:'scar',fx:'00000000002',ear:'1'}},
    {id:'vibius',name:'Vibius',woman:false,skin:5,hair:1,eyes:1,cloak:1,hs:['','curly','crop','bald'],cut:['Swept back','Curls','Caesar','Bald'],start:{bs:'full'}},
    {id:'felix',name:'Felix',woman:false,skin:11,hair:0,eyes:0,cloak:2,hs:['','curly','braid','bald'],cut:['Close curls','Full curls','Braids','Bald'],start:{bs:'goatee',hs:'braid'}}
  ];
  const cloaks=['#b47832','#912e22','#2c625b','#334963','#684257','#5a4d39'];
  const cloakNames=['Ochre','Madder','Malachite','Indigo','Tyrian','Walnut'];
  const marks=['','scar','scarX','freckles','woad','kohl','mole','paint'];
  const whiskers=['','full','stubble','stache','goatee'];
  const limits={bs:whiskers,mark:marks,helm:['none','laurel','galea'],face:['','nosering'],garb:[''],neck:[''],smile:['']};
  const resolve=p=>models.find(m=>m.id===p.paintId&&m.woman===!!p.fem)||models[p.fem?0:2];
  const views=new WeakMap(), choices=new WeakMap();
  const classic=d=>!!(views.get(d)??!d.portrait.paintId);
  function classicDetail(d){
    if(!classic(d))views.set(d,'auto');
  }
  const ix=(a,v,i)=>a.includes(v)?a.indexOf(v):i;
  function fresh(m,bg){
    return {paintId:m.id,fem:m.woman,skin:SKINS[m.skin],hair:HAIRS[m.hair],eyes:EYES[m.eyes][0],
      paintCloak:m.cloak,bg,helm:'none',hs:'',...m.start}
  }
  /* Keep the original random draws and identity. Only seed fresh Studio
     characters, never a saved look, team, class or tournament recruit. */
  const blank=blankChar;
  blankChar=function(){
    const c=blank.apply(this,arguments);
    if(typeof ST!=='undefined'&&ST.tab==='chars'&&c.portrait){
      const p=c.portrait,m=models[(p.fem?0:2)+(Math.abs(hashStr(c.name||''))%2)];
      c.portrait=fresh(m,p.bg);
    }
    return c;
  };
  function choose(d,m){
    const p=d.portrait;
    let looks=choices.get(d);
    if(!looks)choices.set(d,looks=new Map());
    if(p.paintId===resolve(p).id)looks.set(p.paintId,{...p});
    d.portrait={...(looks.get(m.id)||fresh(m,p.bg))};
    if(m.woman)clearPortraitBeard(d.portrait);
    views.delete(d);
  }
  function shuffle(d){
    const m=resolve(d.portrait),p=fresh(m,d.portrait.bg);
    const roll=n=>Math.floor(Math.random()*n);
    Object.assign(p,{hair:HAIRS[roll(10)],skin:SKINS[Math.min(12,Math.max(0,m.skin+roll(7)-3))],
      eyes:pickOne(EYES)[0],hs:pickOne(m.hs),helm:pickOne(['none','none','none','laurel','galea']),
      mark:roll(2)?'':pickOne(marks),ear:roll(2)?'':pickOne(EARRINGS)[0],paintCloak:roll(6),
      fx:fx99Pack(fx99Roll(Math.random,{fem:m.woman,fighter:true}))});
    if(!m.woman)p.bs=pickOne(whiskers);
    d.portrait=p;
  }
  function translate(p){
    const m=resolve(p),style=p.hs||(p.long?'long':''),mark=p.mark||(p.scar?'scar':p.paint?'paint':'');
    const out={id:m.id,skin:ix(SKINS,p.skin,m.skin),hair:ix(HAIRS,p.hair,m.hair),
      eye:ix(EYES.map(x=>x[0]),p.eyes,m.eyes),style:ix(m.hs,style,0),
      helm:p.helm||'none',ear:p.ear===true||p.ear==='1'?'gold':p.ear==='double'?'stud':p.ear||'none',
      cloak:Number.isInteger(p.paintCloak)&&cloaks[p.paintCloak]?p.paintCloak:m.cloak,
      noseRing:p.face==='nosering',mark:mark||'none',fx:fx99Pack(fx99Parts(p))};
    if(!m.woman)out.beard=portraitBeard(p)||'none';
    return out;
  }
  function supported(k,v,m){
    if(k==='hs')return m.hs.includes(v);
    return !limits[k]||limits[k].includes(v);
  }
  const field=(root,k)=>root.querySelector('[data-f="portrait.'+k+'"]');
  function palette(root,k,title,colors,names,selected){
    const box=df99El('div','p458-palette p458-'+k);
    const label=df99El('label','p458-field');
    label.textContent=_T(title);
    let sel=field(root,k);
    if(!sel){
      sel=df99El('select','tin');
      sel.dataset.p458Cloak='1';
      names.forEach((s,i)=>sel.add(new Option(_T(s),String(i),i===selected,i===selected)));
    }
    label.append(sel);
    box.append(label);
    const row=df99El('div','p458-colors');
    row.setAttribute('role','group');row.setAttribute('aria-label',_T(title));
    box.append(row);
    const dyes=k==='hair'?df99El('div','p458-colors p458-dyes'):null;
    if(dyes){
      dyes.setAttribute('role','group');dyes.setAttribute('aria-label',_T('Hair dyes'));
      dyes.append(df99El('span','',_T('Dyes')));
      box.append(dyes);
    }
    colors.forEach((color,i)=>{
      const b=df99El('button','p458-dot');
      b.type='button';b.dataset.p458Color=k;b.dataset.ix=i;
      b.style.setProperty('--swatch',color);
      b.title=(k==='hair'&&i>=10?_T('Dye')+' · ':'')+names[i];
      b.setAttribute('aria-label',b.title);
      b.setAttribute('aria-pressed',String(i===selected));
      (dyes&&i>=10?dyes:row).append(b);
    });
    return box;
  }
  function mount(fragment){
    const root=fragment.querySelector('.df99.ch99'),d=ST.draft,p=d.portrait;
    const side=root?.querySelector('.df99pv'),pane=root?.querySelector('.df99look');
    if(!side||!p||!pane||!side.querySelector('#stPortrait'))return false;
    const m=resolve(p),v=translate(p),head=pane.querySelector('.df99panehd');
    const [left,right]=pane.querySelectorAll(':scope>.df99col');
    const [face,back,features]=left.children,[attire,tokens]=right.children;
    if(!face||!attire||!features?.classList.contains('fx99card')||!tokens)return false;
    root.classList.add('p458');
    const people=df99El('div','p458-models');
    people.setAttribute('role','group');people.setAttribute('aria-label',_T('Portrait bases'));
    models.forEach((person,i)=>{
      const button=df99El('button','p458-model',`<i style="--slot:${i*100/3}%"></i><span>${person.name}</span>`);
      button.type='button';button.dataset.p458Id=person.id;
      button.setAttribute('aria-pressed',String(person===m&&!!p.paintId));
      button.title=_T('Use portrait')+' · '+person.name;
      people.append(button);
    });
    head.querySelector('span').replaceWith(people);
    const roll=head.querySelector('[data-st="rlook"]');
    if(roll){roll.textContent=_T('Random look');roll.classList.add('p458-roll')}
    const inks=DF99.card(_T('Palette'),'','p458-inks',[]);
    const cols=df99El('div','p458-pair');
    cols.append(palette(root,'eyes','Eyes',EYES.map(x=>x[0]),EYES.map(x=>x[1]),v.eye),
      palette(root,'paintCloak','Mantle',cloaks,cloakNames,v.cloak));
    DF99.put(inks,palette(root,'skin','Skin',SKINS,SKIN_NAMES,v.skin),
      palette(root,'hair','Hair',HAIRS,HAIR_NAMES,v.hair),cols);
    const grid=df99El('div','p458-fields');
    const only=[];
    let hair;
    for(const k of ['fem','hs','helm','bs','mark','ear','face','smile','garb','neck']){
      const sel=field(root,k);if(!sel)continue;
      const label=sel.closest('label');
      if(!label)continue;
      if(k==='fem'){sel.options[0].textContent=_T('Man');sel.options[1].textContent=_T('Woman')}
      if(k==='hs')hair=sel;
      label.style.removeProperty('grid-column');
      for(const o of sel.options){
        if(supported(k,o.value,m))continue;
        if(o.selected)only.push(o.textContent);
        o.textContent+=' · '+_T('Classic');
      }
      grid.append(label);
    }
    const details=DF99.card(_T('Appearance'),'','p458-details',[grid]);
    if(String(p.bg||'').startsWith('flag:'))only.push(_T('Banner'));
    if(only.length&&p.paintId&&!views.has(d))classicDetail(d);
    if(!only.length&&views.get(d)==='auto')views.delete(d);
    if(hair&&!classic(d))for(const o of hair.options){
      const i=m.hs.indexOf(o.value);
      if(i>=0)o.textContent=_T(m.cut[i]);
    }
    back.querySelector('header').innerHTML=`<b>${_T('Classic backdrop')}</b>`;
    tokens.querySelector('header').innerHTML=`<b>${_T('Board tokens')}</b>`;
    features.querySelector('header').innerHTML=`<b>${_T('Facial features')}</b>`;
    pane.replaceChildren(head,inks,details,features,back,tokens);
    const status=df99El('div','p458-note');
    if(only.length)status.textContent=_T('Shown in Classic')+' · '+only.join(', ');
    side.querySelector('.df99pvh').replaceWith(df99El('div','p458-modes',
      `<button type="button" data-p458-mode="paint">${_T('Painted')}</button><button type="button" data-p458-mode="classic">${_T('Classic')}</button>`));
    const card=df99El('fr-portrait','p458-frame',`<button type="button" class="p458-zoom" aria-label="${_T('Enlarge portrait')}"><canvas data-p458-view width="418" height="418"></canvas><span aria-hidden="true"></span></button>`);
    card.style.setProperty("--slot",models.indexOf(m)*100/3+"%");
    side.querySelector('#stPortrait').before(card);
    side.querySelector('.df99pvname').after(status);
    side.dataset.p458State=classic(d)?'classic':'pending';
  }
  const original=studioHTML;
  studioHTML=function(){
    const h=original.apply(this,arguments);
    if(ST.tab==='chars'&&ST.view==='edit'&&ST.draft?.portrait&&typeof h==='string'&&h.includes('df99pane'))return df99Xform(h,mount);
    return h;
  };
  /* Every full redraw replaces #studio's children. A feature edit changes
     only the SVG and selector contents. Observe just these local changes. */
  let renderer,last,release;
  function copy(source,canvas){
    canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
  }
  function enlarge(el){
    const dialog=document.createElement('dialog');
    dialog.className='p458-large';
    dialog.innerHTML=`<canvas width="418" height="418"></canvas><div><b></b><button type="button">${_T('Close')}</button></div>`;
    copy(el.querySelector('canvas'),dialog.querySelector('canvas'));
    dialog.querySelector('b').textContent=ST.draft.name;
    dialog.querySelector('button').onclick=()=>dialog.close();
    dialog.onclick=e=>{if(e.target===dialog||e.target.tagName==='CANVAS')dialog.close()};
    dialog.onclose=()=>dialog.remove();
    dialog.onkeydown=e=>e.stopPropagation();
    el.append(dialog);dialog.showModal();
  }
  class PaintView extends HTMLElement {
    connectedCallback(){
      clearTimeout(release);
      this.root=this.closest('.p458');
      if(!this.root||!this.closest('#studio'))return;
      this.side=this.closest('.df99pv');
      this.modal=this.closest('#modal');
      this.observer=new MutationObserver(()=>this.update());
      this.observer.observe(this.side.querySelector('#stPortrait'),{childList:true});
      this.observer.observe(this.root,{attributes:true,attributeFilter:['data-tab']});
      if(this.modal)this.observer.observe(this.modal,{attributes:true,attributeFilter:['hidden']});
      this.update();
    }
    disconnectedCallback(){
      this.observer?.disconnect();
      this.stop();
      clearTimeout(release);
      release=setTimeout(()=>{
        if(document.querySelector('#studio fr-portrait'))return;
        last=null;
        renderer?.reset();
      },0);
    }
    stop(){
      this.task=null;
      clearTimeout(this.timer);
      this.visible?.disconnect();
    }
    show(image,key,model){
      const canvas=this.querySelector('canvas');
      copy(image,canvas);canvas.dataset.key=key;canvas.dataset.model=model;
      this.side.dataset.p458State='ready';
    }
    async update(){
      this.stop();
      if(!this.isConnected)return;
      // Exiting Studio hides the modal but retains its children until the
      // next dialog. Stop the worker and release bitmap memory immediately.
      if(this.modal?.hidden){
        last=null;
        renderer?.reset();
        const c=this.querySelector('canvas[data-p458-view]');
        c.width=c.width;delete c.dataset.key;delete c.dataset.model;
        this.root.querySelectorAll('.fx99o canvas').forEach(el=>el.remove());
        this.side.dataset.p458State='pending';
        return;
      }
      const d=ST.draft;
      if(!d?.portrait||ST.tab!=='chars')return;
      const old=classic(d);
      for(const btn of this.side.querySelectorAll('[data-p458-mode]'))btn.setAttribute('aria-pressed',String((btn.dataset.p458Mode==='classic')===old));
      this.root.classList.toggle('p458-classic',old);
      if(old){this.side.dataset.p458State='classic';return}
      if(this.root.dataset.tab==='list')return;
      const job=this.task={},current=()=>this.isConnected&&this.task===job&&ST.draft===d;
      const data=translate(d.portrait),key=JSON.stringify(data);
      const reuse=last?.draft===d&&last.model===data.id;
      if(reuse)this.show(last.image,last.key,last.model);
      try{
        if(!renderer){
          const loaded=await import(new URL(assetURL('paint458-render.js'),document.baseURI).href);
          if(!current())return;
          renderer=loaded;
        }
        const input={...data,...renderer.unpack(data.fx)};
        const image=reuse&&last.key===key?last.image:await renderer.portrait(input);
        if(!current())return;
        last={key,image,model:data.id,draft:d};
        this.show(image,key,data.id);
        if(this.root.dataset.tab==='look'&&renderer.stats.worker)this.samples(input,current);
      }catch(e){
        if(!current()||e.name==='AbortError')return;
        this.side.dataset.p458State='error';
        this.side.querySelector('.p458-note').textContent=_T('Painting unavailable. Showing Classic.');
      }
    }
    /* Paint option thumbnails only when visible and settled. Limit the queue
       to one extra render and never compose thumbnails on the main thread. */
    samples(input,current){
      const options=this.root.querySelector('.fx99opts');
      if(!options||!window.IntersectionObserver)return;
      const run=async()=>{
        for(const b of options.querySelectorAll('[data-fx99o]')){
          if(!current()||!b.isConnected||!renderer.stats.worker)return;
          const [part,value]=b.dataset.fx99o.split(':');
          const fx=fx99Pack({...fx99Parts(ST.draft.portrait),[part]:value});
          try{
            const source=fx===input.fx?last.image:await renderer.portrait({...input,...renderer.unpack(fx)});
            if(!current()||!b.isConnected)return;
            const thumb=b.querySelector('canvas')||document.createElement('canvas');
            thumb.width=thumb.height=112;copy(source,thumb);
            if(!thumb.parentNode)b.prepend(thumb);
          }catch{return}
        }
      };
      this.visible=new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting&&current()){
          this.visible.disconnect();this.timer=setTimeout(run,260);
        }
      });
      this.visible.observe(options);
    }
  }
  customElements.define('fr-portrait',PaintView);
  function activate(){
    const d=ST.draft;
    d.portrait.paintId=resolve(d.portrait).id;
    views.set(d,false);
  }
  function refresh(button){
    const focus=button===document.activeElement&&button.matches(':focus-visible');
    const sel=button.dataset.p458Id?'[data-p458-id="'+button.dataset.p458Id+'"]':
      button.dataset.p458Mode?'[data-p458-mode="'+button.dataset.p458Mode+'"]':
      button.dataset.p458Color?'[data-p458-color="'+button.dataset.p458Color+'"][data-ix="'+button.dataset.ix+'"]':'[data-st="rlook"]';
    studioRedraw();
    if(focus)document.querySelector('#studio .p458 '+sel)?.focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('button');
    if(!b||!b.closest('#studio .p458'))return;
    const d=ST.draft,k=b.dataset.p458Color,mode=b.dataset.p458Mode;
    if(!d?.portrait)return;
    if(b.dataset.p458Id){
      const m=models.find(x=>x.id===b.dataset.p458Id);
      if(!m)return;
      choose(d,m);
    }else if(mode){
      if(mode==='paint')activate();else views.set(d,true);
    }else if(k){
      const idx=+b.dataset.ix,p=d.portrait;
      if(k==='paintCloak'){activate();p.paintCloak=idx}
      else if(k==='eyes')p.eyes=EYES[idx][0];
      else if(k==='skin')p.skin=SKINS[idx];
      else if(k==='hair')p.hair=HAIRS[idx];
      else return;
    }else if(b.matches('.p458-zoom')){
      e.preventDefault();e.stopPropagation();enlarge(b.closest('fr-portrait'));return;
    }else if(b.dataset.st==='rlook'&&!classic(d)){
      shuffle(d);
    }else{
      if(b.dataset.st==='pbg')classicDetail(d);
      return;
    }
    e.preventDefault();e.stopPropagation();refresh(b);
  },true);
  document.addEventListener('change',e=>{
    const t=e.target;
    if(!t.closest?.('#studio .p458')||t.tagName!=='SELECT'||!ST.draft?.portrait)return;
    const d=ST.draft,p=d.portrait;
    if(t.dataset.p458Cloak){activate();p.paintCloak=+t.value;studioRedraw();return}
    if(!t.dataset.f?.startsWith('portrait.'))return;
    const k=t.dataset.f.slice(9);
    if(k==='fem'&&p.paintId&&!!p.fem!==!!t.value){
      p.paintId=t.value?'lucia':'vibius';
      if(t.value)clearPortraitBeard(p);
    }
    if(k==='bg'&&!t.value.startsWith('flag:'))views.set(d,true);
    else if(k==='bg'||!supported(k,t.value,resolve(p)))classicDetail(d);
    else if(k==='hs'&&!classic(d))p.helm='none';
  },true);
  const css=document.createElement('style');
  css.id='paint458style';
  css.textContent=`
  #studio .p458{--p458-ink:#122823;--p458-brass:#d4a665;--p458-stroke:#95734980;--p458-cream:#f3dca9;--p458-type:var(--fr-heading,Georgia,serif)}
  #studio .p458 :is(.p458-model,.p458-dot,.p458-zoom),#studio .p458 .p458-modes button{appearance:none;cursor:pointer;color:inherit;background:none;box-shadow:none;padding:0;min-width:0;min-height:0;border:0;font:inherit;touch-action:manipulation}
  #studio .p458 button:focus-visible{outline:2px solid #ffda94;outline-offset:3px}
  #studio .p458 .df99look:not([hidden]){grid-template-columns:minmax(0,1.16fr) minmax(0,1fr);gap:12px;align-items:stretch}
  #studio .p458 .df99panehd{display:flex;gap:10px;flex-wrap:nowrap;min-width:0}
  #studio .p458 .p458-models{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;flex:1;min-width:0}
  #studio .p458 .p458-model{position:relative;padding:7px;display:flex;gap:9px;align-items:center;font:500 17px/1.2 var(--fr-body,Georgia,serif);color:#eedbb5;background:linear-gradient(115deg,#203934,#142825);border:1px solid var(--p458-stroke);border-radius:6px}
  #studio .p458 .p458-model i{width:clamp(38px,4vw,62px);aspect-ratio:1;display:block;border-radius:50%;border:1px solid #cea664;background:#342818 url("assets/paint458-faces.webp") var(--slot) center/400% 100%;box-shadow:0 0 0 2px #071511,0 0 0 3px #ab8b4d55}
  #studio .p458 .p458-model:hover{border-color:#dbbb78}
  #studio .p458 .p458-model[aria-pressed=true]{border-color:#e2b667;color:#ffe8b2;background:linear-gradient(125deg,#533124,#362417);box-shadow:inset 0 0 0 2px #422017,inset 0 0 0 3px #aa753878}
  #studio .p458 .p458-model[aria-pressed=true]::after{content:"";position:absolute;width:6px;height:6px;transform:rotate(45deg);background:#f3cb83;top:7px;right:7px}
  #studio .p458 .p458-roll{font-size:15px;padding:8px 10px}
  #studio .p458 .df99look .df99card{background:#142924;border:1px solid var(--p458-stroke);border-radius:6px}
  #studio .p458 .df99look .df99card>header{background:linear-gradient(98deg,#22382e,#182e29);border-bottom:1px solid var(--p458-stroke);padding:8px 13px}
  #studio .p458 .df99look .df99card>header b{color:#ebc789;font:500 16px/1.25 var(--p458-type);text-transform:none;letter-spacing:.035em}
  #studio .p458 .df99look .df99card>header b::before{content:'';display:inline-block;width:6px;height:6px;transform:rotate(45deg);margin:0 9px 2px 0;border:1px solid #d8b673;background:#996530}
  #studio .p458 .df99look .df99card>.df99in{padding:11px 13px}
  #studio .p458 .p458-fields,#studio .p458 .p458-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px;min-width:0}
  #studio .p458 .p458-fields label{display:grid;gap:3px;font:400 14px/1.08 var(--fr-body,Georgia,serif);min-width:0;color:#ddcaaa}
  #studio .p458 .p458-fields select{width:100%;min-width:0;margin:0;border-radius:4px;background-color:#0d201d;font-size:15px;min-height:32px;padding:4px 7px;text-overflow:ellipsis}
  #studio .p458 .p458-inks .df99in{display:flex;flex-direction:column;justify-content:space-between;gap:10px;height:calc(100% - 38px)}
  #studio .p458 .p458-field{display:flex;align-items:center;justify-content:space-between;gap:5px;min-width:0;color:#ebd5ae;font:400 16px/1.1 var(--fr-body,Georgia,serif)}
  #studio .p458 .p458-field select{margin:0;max-width:72%;width:auto;color:#f4d698;background:#12231e;border:1px solid #9172467a;font-size:14px;min-height:28px;padding:3px 5px;text-overflow:ellipsis}
  #studio .p458 .p458-colors{display:flex;gap:2px;justify-content:space-between;padding:6px 0 0}
  #studio .p458 .p458-dot{position:relative;flex:1;min-height:32px;display:grid;place-items:center}
  #studio .p458 .p458-dot:before{content:'';display:block;width:calc(100% - 3px);max-width:28px;aspect-ratio:1;border-radius:50%;background:linear-gradient(142deg,#fff1,transparent 50%,#0003),var(--swatch);box-shadow:inset 0 0 0 1px #fff3,0 1px 2px #0008}
  #studio .p458 .p458-dot:hover:before{outline:1px solid #dfbd81;outline-offset:1px}
  #studio .p458 .p458-dot[aria-pressed=true]:before{box-shadow:0 0 0 2px #0e1b19,0 0 0 4px #f0c480;z-index:1}
  #studio .p458 .p458-dot[aria-pressed=true]:after{content:"";position:absolute;left:calc(50% - 3px);bottom:-6px;width:6px;height:6px;background:#ffdc9b;transform:rotate(45deg)}
  #studio .p458 .p458-dyes{align-items:center;margin-top:4px}
  #studio .p458 .p458-dyes span{flex:4;color:#d7bf95;font:400 14px/1.1 var(--fr-body,Georgia,serif);padding-left:3px}
  #studio .p458 .p458-palette{min-width:0}
  #studio .p458 .p458-inks .df99in>.p458-palette{border-bottom:1px solid var(--p458-stroke);padding-bottom:12px}
  #studio .p458 .p458-pair{padding-bottom:5px}
  #studio .p458 .fx99card{grid-column:1/-1}
  #studio .p458 .fx99tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin-bottom:10px}
  #studio .p458 .fx99t{border-radius:4px;padding:6px 8px;font:500 14px/1.12 var(--fr-body,Georgia,serif);min-width:0}
  #studio .p458 .fx99t small{font:400 12px/1.2 var(--fr-body,Georgia,serif);color:#b7b9a7}
  #studio .p458 .fx99t.on,#studio .p458 .fx99o.on{background:#503022;border-color:#e3b775;color:#ffe5ad}
  #studio .p458 .fx99opts{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-start}
  #studio .p458 .fx99o{flex:1;max-width:120px;min-width:68px;font:400 14px var(--fr-body,Georgia,serif);min-height:84px}
  #studio .p458 .fx99o canvas{width:58px;height:58px;border-radius:50%;box-shadow:0 0 0 1px #a9804f}
  #studio .p458:not(.p458-classic) .fx99o canvas~svg,#studio .p458-classic .fx99o canvas{display:none}
  #studio .p458 .fx99o>span{max-width:100%;font-size:13px}
  #studio .p458 .df99save{z-index:5}
  #studio .p458 .df99pv{background:linear-gradient(160deg,#263a2f,#10231e 63%,#192f27);border:1px solid #c1995c;border-radius:7px;padding:14px;box-shadow:inset 0 0 0 3px #12211d,inset 0 0 0 4px #ac844742}
  #studio .p458 .p458-modes{display:flex;justify-self:stretch;border:1px solid #af8b52a1;border-radius:4px;background:#0c1d19;overflow:hidden}
  #studio .p458 .p458-modes button{flex:1;font:500 15px var(--fr-body,Georgia,serif);color:#ccbea6;min-height:33px}
  #studio .p458 .p458-modes button[aria-pressed=true]{background:linear-gradient(#9d3f29,#6e2218);color:#ffebc7;box-shadow:inset 0 0 0 1px #e6ad64a8}
  #studio .p458 .p458-frame{display:block;width:100%;position:relative;min-width:0;aspect-ratio:1;padding:6px;background:linear-gradient(125deg,#e2b575,#774421 29%,#c08a57 53%,#8a5326 75%,#efce86);box-shadow:0 3px 13px #0009,inset 0 0 0 1px #efd391,inset 0 0 0 3px #3c2417;border-radius:3px;box-sizing:border-box}
  #studio .p458 .p458-zoom{display:block;width:100%;height:100%;cursor:zoom-in;background:#36281d}
  #studio .p458 .p458-zoom canvas{width:100%;height:auto;display:block;box-shadow:0 0 0 1px #2f1b11}
  #studio .p458 .p458-zoom:before,#studio .p458 .p458-zoom:after{content:'';position:absolute;inset:8px;pointer-events:none;background:
    linear-gradient(#e6c183,#e6c183) left top /22px 2px no-repeat,linear-gradient(#e6c183,#e6c183) left top /2px 22px no-repeat,
    linear-gradient(#e6c183,#e6c183) right top /22px 2px no-repeat,linear-gradient(#e6c183,#e6c183) right top /2px 22px no-repeat}
  #studio .p458 .p458-zoom:after{transform:rotate(180deg)}
  #studio .p458 .p458-zoom span{position:absolute;right:14px;bottom:14px;width:29px;height:29px;border:1px solid #eac8819c;border-radius:50%;background:#100d09ac}
  #studio .p458 .p458-zoom span:before{content:'';position:absolute;left:7px;top:6px;width:8px;height:8px;border:1.5px solid #ffe4a5;border-radius:50%}
  #studio .p458 .p458-zoom span:after{content:'';position:absolute;width:8px;height:2px;left:15px;top:17px;transform:rotate(45deg);background:#ffe4a5}
  #studio .p458 [data-p458-state=pending] .p458-frame:after{content:'';position:absolute;inset:6px;background:#1c2d25 url("assets/paint458-faces.webp") var(--slot) center/400% 100%;pointer-events:none}
  #studio .p458 [data-p458-state=pending] .p458-zoom{pointer-events:none}
  #studio .p458 [data-p458-state=ready] #stPortrait,#studio .p458 [data-p458-state=pending] #stPortrait,
  #studio .p458 [data-p458-state=classic] .p458-frame,#studio .p458 [data-p458-state=error] .p458-frame,
  #studio .p458 .p458-note:empty,#studio .p458 .df99pv [data-df99v=nick]:empty{display:none!important}
  #studio .p458 .df99pvtok:has([data-df99v=t3d]>.t93none){grid-template-columns:repeat(2,1fr)}
  #studio .p458 .df99pvtok>div:has([data-df99v=t3d]>.t93none){display:none}
  #studio .p458 .p458-note{text-align:center;color:#e8c995;font-size:14px;line-height:1.25;overflow-wrap:anywhere}
  #studio .p458 .df99pvname b{font:500 23px/1.14 var(--p458-type);color:#f2d49b}
  #studio .p458 .df99pvname span{font:italic 16px/1.15 var(--fr-body,Georgia,serif)}
  #studio .p458 .df99pvname small{font:400 14px/1.15 var(--fr-body,Georgia,serif);color:#ccbc99}
  #studio .p458 .p458-large{border:2px solid #d0a35c;max-width:min(94vw,82vh,448px);padding:10px;box-shadow:0 20px 90px #000c;background:#132822;color:#efdfb3}
  #studio .p458 .p458-large::backdrop{background:#04110fe8}
  #studio .p458 .p458-large canvas{display:block;width:100%;cursor:zoom-out}
  #studio .p458 .p458-large div{display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:10px;font:500 19px var(--p458-type)}
  #studio .p458 .p458-large button{background:#733122;border:1px solid #d2a062;color:#ffe8bb;cursor:pointer;padding:6px 15px}
  @media(min-width:1181px){
    #studio .p458:not([data-tab=list]) .df99body{grid-template-columns:minmax(0,1fr) clamp(292px,24vw,368px)}
  }
  @media(max-width:1300px){
    #studio .p458 .p458-model{gap:6px;font-size:15px}
    #studio .p458 .p458-model i{width:40px}
    #studio .p458 .p458-roll{padding:7px;font-size:14px}
    #studio .p458 .p458-pair{grid-template-columns:1fr}
    #studio .p458 .p458-fields{gap:15px 10px}
  }
  @media(max-width:1150px){
    #studio .p458 .p458-model{flex-direction:column}
    #studio .p458 .p458-model i{width:46px}
    #studio .p458 .df99look:not([hidden]){grid-template-columns:1fr}
    #studio .p458 .p458-fields{gap:9px}
    #studio .p458 .p458-pair{grid-template-columns:repeat(2,minmax(0,1fr))}
    #studio .p458 .fx99tabs{grid-template-columns:repeat(4,minmax(0,1fr))}
  }
  @media(max-width:930px){
    #studio .p458 .df99panehd{display:grid;grid-template-columns:1fr}
    #studio .p458 .df99panehd .mbtns{justify-content:end}
    #studio .p458 .p458-models{gap:5px}
    #studio .p458 .fx99tabs{grid-template-columns:repeat(3,minmax(0,1fr))}
  }
  @media(max-width:700px){
    #studio .p458 .df99pv{position:sticky;top:0;z-index:3;padding:10px;gap:7px 12px;grid-template-columns:clamp(86px,30vw,150px) minmax(0,1fr)}
    #studio .p458 .p458-frame,#studio .p458 #stPortrait{grid-column:1;grid-row:1/3}
    #studio .p458 .df99pvname{grid-column:2;grid-row:1}
    #studio .p458 .p458-modes{grid-column:2;grid-row:2}
    #studio .p458 .p458-note{grid-column:1/-1;font-size:13px}
    #studio .p458 .p458-modes button{font-size:14px;min-height:32px}
    #studio .p458 .df99pvname b{font-size:18px}
    #studio .p458 .df99pvtok{display:none}
    #studio .p458 .p458-zoom span{display:none}
    #studio .p458 .p458-model{padding:8px 2px}
    #studio .p458 .p458-fields select,#studio .p458 .p458-field select{font-size:16px;min-height:36px}
    #studio .p458 .p458-skin .p458-colors{display:grid;grid-template-columns:repeat(7,1fr)}
    #studio .p458 .p458-hair .p458-colors:not(.p458-dyes){display:grid;grid-template-columns:repeat(5,1fr)}
    #studio .p458 .p458-dyes span{flex:1.35}
    #studio .p458 .p458-dot{min-height:36px}
    #studio .p458 .p458-pair{grid-template-columns:1fr}
    #studio .p458 .df99look .df99card>.df99in{padding:10px}
    #studio .p458 .p458-large{max-width:94vw}
  }
  @media(max-width:520px){
    #modal #mboxEl:has(#studio .p458) #mClose.saveq{font-size:0;width:39px;height:39px;padding:0}
    #modal #mboxEl:has(#studio .p458) #mClose.saveq::after{content:'×';font:400 25px/1 Georgia,serif}
    #modal #mboxEl:has(#studio .p458) #mTitle{font-size:21px}
  }
  @media(max-height:600px){#studio .p458 .df99pv{position:static}}
  `;
  document.head.append(css);
})();
