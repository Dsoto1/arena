/* A14 · Painted portraits, authoring and shared portrait choices. The existing
   character stores choices, never pixels. Keep the shared form controls. */
(()=>{
  /* i18n:skip-begin · portrait names */
  const faces=[
    {decimus:'Decimus',varinius:'Varinius',thraex:'Thraex',trajan:'Trajan',cato:'Cato',gallic:'Damnatio',
      octavius:'Octavius',mors:'Mors',acer:'Acer',silanus:'Silanus',liang:'Liang',manu:'Manu',
      oleg:'Oleg',amaru:'Amaru',brennus:'Brennus',arun:'Arun'},
    {tullia:'Tullia',meroe:'Meroë',junia:'Junia',mei:'Mei',moana:'Moana',
      mila:'Mila',killa:'Killa',livia:'Livia',asha:'Asha'}
  ];
  /* i18n:skip-end */
  // Choose once, on arrival. A saved fighter may never have been drawn
  // (look === null), so choosing on first display would recast old careers.
  // Save the same likeness key as Studio. The id supplies the variation
  // without spending a draw from either the league or the match.
  const pool=faces.map(group=>['original',...Object.keys(group)]);
  function newLook(g){
    const p=gladPortrait(g.id,g.cls,g.fem);
    const choices=pool[+!!p.fem];
    p.likeness=choices[(hashStr('portrait|'+g.id)>>>8)%choices.length];
    return p;
  }
  const generate=genGlad;
  genGlad=function(){
    const g=generate.apply(this,arguments);
    if(g.src==='gen'&&!g.look&&BASE_CLS.includes(g.cls))g.look=newLook(g);
    return g;
  };
  // The city and both travelling markets finish creating their lots with
  // these modifiers. A change of class here precedes the first save or draw.
  // Later career reclassifications must never change a known face.
  if(typeof AUCTION_WOES!=='undefined')for(const entry of AUCTION_WOES){
    const apply=entry[1];
    entry[1]=function(g){
      const {cls,fem}=g;
      const result=apply.apply(this,arguments);
      if(g.src==='gen'&&(cls!==g.cls||fem!==g.fem))g.look=newLook(g);
      return result;
    };
  }
  // File mode and the drawing switch affect presentation only. A new
  // recruit must keep this identity when the career next opens over HTTP.
  if(typeof DF99==='undefined'||DF99.off||!FACE2.on||FACE99.off||!window.customElements||!/^https?:$/.test(location.protocol))return;
  try{if(localStorage.getItem('flavius_paint458off')==='1')return}catch{}
  /* i18n:skip-begin · these tables are translated where they are shown (_T(name)); their keys are in tools/i18n/src/part-166.json */
  const models=[
    {id:'lucia',name:'Lucia',woman:true,skin:3,hair:2,eyes:1,cloak:0,hs:['','curly','braid','crop','long','twinbraid'],cut:['Ivory band','Curls','Braided crown','Short','Loose waves','Twin braids'],start:{ear:'hoop'}},
    {id:'valeria',name:'Valeria',woman:true,skin:7,hair:1,eyes:0,cloak:1,hs:['','curly','braid','bald','long','twinbraid'],cut:['Ivory band','Curls','Braided crown','Shaved','Loose waves','Twin braids'],start:{hs:'twinbraid',mark:'scar',fx:'00000000002',ear:'1'}},
    {id:'vibius',name:'Vibius',woman:false,skin:5,hair:1,eyes:1,cloak:1,hs:['','curly','crop','bald'],cut:['Swept back','Curls','Caesar','Bald'],start:{bs:'full'}},
    {id:'felix',name:'Felix',woman:false,skin:11,hair:0,eyes:0,cloak:2,hs:['','curly','braid','bald'],cut:['Close curls','Full curls','Braids','Bald'],start:{bs:'goatee',hs:'braid'}}
  ];
  const cloaks=['#b47832','#912e22','#2c625b','#334963','#684257','#5a4d39'];
  const cloakNames=['Ochre','Madder','Malachite','Indigo','Tyrian','Walnut'];
  const marks=MARKS.map(([id])=>id);
  const whiskers=BEARDS.map(([id])=>id);
  // Portrait recipes only. No class-specific rendering path exists. All
  // indices map directly to visible Studio controls, including the base.
  const recipes={
    soldier:  ['vibius','decimus','crested','eagle',1,4,1,1,'curly'],
    royalty:  ['vibius','varinius','horned','musculata',3,4,1,5,''],
    hero:     ['vibius','thraex','murmillo','gryphon',2,6,1,1,'curly'],
    slave:    ['felix','original','iron','manica',0,8,0,1,''],
    veteranus:['vibius','cato','flavian','lorica',5,5,8,5,'','full'],
    amazonia: ['lucia','tullia','diadem','scale',0,4,5,2,'braid','','hoop'],
    venatore: ['felix','trajan','hunter','falcon',4,11,0,0,''],
    damnatio: ['vibius','gallic','none','ash',5,2,6,3,'curly']
  };
  const equipment={
    helm:{crested:'Legionary crest',horned:'Horned cassis',murmillo:'Murmillo grille',iron:'Steel cap',flavian:'Sun helm',hunter:'Hunter helm',diadem:'Turquoise diadem',band:'Leather band',lion:'Lion pelt'},
    garb:{bare:'Leather harness',eagle:'Eagle harness',musculata:'Gilded cuirass',gryphon:'Gryphon guard',manica:'Saffron wrap',lorica:'Silver pauldrons',scale:'Sun scales',falcon:'Falcon harness',ash:'Ash sash & collar',fur:'Wolf mantle'}
  };
  // The Match Week examples are appearance recipes. Unlike the printed
  // archetypes they never replace a character's name, class, gear or stats.
  const examples={
    octavius:['vibius','eagle',1,5,1,1,'curly','full',''],
    mors:['felix','bare',5,10,8,0,'bald','goatee','scarX'],
    acer:['vibius','lorica',3,4,0,1,'long','',''],
    silanus:['vibius','fur',5,2,5,3,'bald','full','']
  };
  /* i18n:skip-end */
  const previews=new WeakMap();
  function sample(d,key){
    if(!Object.hasOwn(examples,key)||d.portrait.fem)return;
    if(!previews.has(d))previews.set(d,{prior:d.portrait,visits:new Map()});
    const state=previews.get(d);
    if(state.current)state.visits.set(state.current,d.portrait);
    const [paintId,garb,paintCloak,skin,hair,eye,hs,bs,mark]=examples[key];
    d.portrait=state.visits.get(key)||{paintId,garb,paintCloak,skin:SKINS[skin],hair:HAIRS[hair],
      eyes:EYES[eye][0],hs,bs,mark,helm:'none',fem:false,likeness:key,bg:state.prior.bg};
    state.current=key;
  }
  function exampleRow(d){
    const group=df99El('div','p459-examples');
    group.setAttribute('role','group');group.setAttribute('aria-label',_T('Use portrait'));
    for(const id of Object.keys(examples)){
      const btn=df99El('button','',faces[0][id]);
      btn.type='button';btn.dataset.p459Example=id;
      btn.title=_T('Use portrait')+' · '+faces[0][id];
      btn.setAttribute('aria-pressed',String(d.portrait.likeness===id));
      group.append(btn);
    }
    if(previews.has(d)){
      const btn=df99El('button','p459-return','↶ '+_T('Undo')+' · '+_T('Appearance'));
      btn.type='button';btn.dataset.p459Revert='1';group.append(btn);
    }
    return group;
  }
  function recipeData(key){
    if(!Object.hasOwn(recipes,key))return null;
    const [paintId,likeness,helm,garb,paintCloak,skin,hair,eye,hs,bs,ear]=recipes[key];
    const m=models.find(x=>x.id===paintId);
    const p={paintId,likeness,fem:m.woman,helm,garb,paintCloak,skin:SKINS[skin],hair:HAIRS[hair],eyes:EYES[eye][0],hs};
    if(bs&&!m.woman)p.bs=bs;
    if(ear)p.ear=ear;
    return p;
  }
  function preset(key){
    return make459ClassDraft(key,recipeData(key));
  }
  // Keep the original draft, including unsaved edits, and the per-preset
  // drafts only for the lifetime of this browsing session.
  const sessions=new WeakMap();
  function browse(d,key){
    if(!BASE_CLS.includes(key)||!recipes[key])return;
    const state=sessions.get(d)||{prior:d,visits:new Map()};
    let next=state.visits.get(key);
    if(!next){
      next=preset(key);
      if(!next)return;
      state.visits.set(key,next);
      sessions.set(next,state);
    }
    ST.draft=next;
  }
  function roster(root,d){
    const state=sessions.get(d);
    const strip=df99El('section','p459-roster');
    const title=df99El('div','p459-title','<b>'+_T('Printed fighters')+'</b>');
    if(state){
      const back=df99El('button','p459-return','↶ '+_T('Back to draft'));
      back.dataset.p459Return='1';back.type='button';title.append(back);
    }else title.append(df99El('span','',_T('Choose a starting character')));
    const list=df99El('div','p459-list');
    list.setAttribute('role','group');list.setAttribute('aria-label',_T('Printed fighters'));
    for(const key of BASE_CLS){
      if(!recipes[key])continue;
      const c=CLASSES[key],b=df99El('button','p459-pick');
      b.type='button';b.dataset.p459Class=key;
      b.setAttribute('aria-pressed',String(state?.visits.get(key)===d&&d.classRef==='cls:'+key));
      b.style.setProperty('--tint',c.color);
      b.title=c.hero+' · '+c.city;
      const token=document.createElement('img');
      token.src=assetURL('ptokf81_'+key+'.webp');token.alt='';token.width=52;token.height=52;
      const name=df99El('span');name.textContent=c.name;
      b.append(token,name);list.append(b);
    }
    strip.append(title,list);
    root.querySelector('.df99body').before(strip);
    if(state){
      const ref=d.classRef?.slice(4);
      if(BASE_CLS.includes(ref)){
        const base=root.querySelector('.df99pvname');
        const art=document.createElement('img');
        art.className='p459-origin';art.alt=CLASSES[ref].name;art.src=assetURL('ptokf81_'+ref+'.webp');
        art.title=_T('Original token');base.prepend(art);
      }
    }
  }
  function faceList(m,p){
    const label=df99El('label','',_T('Likeness'));
    const list=df99El('select','tin');
    list.dataset.p459Face='1';
    const extra=faces[+m.woman];
    const selected=Object.hasOwn(extra,p.likeness)?p.likeness:'original';
    for(const [id,name] of Object.entries({original:m.name,...extra})){
      list.add(new Option(name,id,id===selected,id===selected));
    }
    label.append(list);
    return label;
  }
  const options=(a,more={})=>[...new Set([...a.map(([k])=>k),...Object.keys(more)])];
  const limits={helm:options(HELMS,equipment.helm),face:options(FACES),
    hs:options(HAIRSTYLES),garb:options(GARBS,equipment.garb),neck:options(NECKS)};
  // Keep the foundations stable as the hair, clothes, age or mantle change.
  const resolve=p=>models.find(m=>m.id===p.paintId&&m.woman===!!p.fem)||
    models[(p.fem?0:2)+(SKINS.indexOf(p.skin)>7?1:0)];
  const choices=new WeakMap();
  const ix=(a,v,i)=>a.includes(v)?a.indexOf(v):i;
  function fresh(m,bg){
    return {paintId:m.id,likeness:'original',garb:'',fem:m.woman,skin:SKINS[m.skin],hair:HAIRS[m.hair],eyes:EYES[m.eyes][0],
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
  }
  function shuffle(d){
    const m=resolve(d.portrait),p=fresh(m,d.portrait.bg);
    const roll=n=>Math.floor(Math.random()*n);
    Object.assign(p,{hair:HAIRS[roll(10)],skin:SKINS[Math.min(12,Math.max(0,m.skin+roll(7)-3))],
      eyes:pickOne(EYES)[0],hs:pickOne(limits.hs),
      mark:roll(2)?'':pickOne(marks),ear:roll(2)?'':pickOne(EARRINGS)[0],paintCloak:roll(6),
      face:roll(6)?'':pickOne(limits.face),neck:roll(3)?'':pickOne(limits.neck),smile:!roll(4),
      fx:fx99Pack(fx99Roll(Math.random,{fem:m.woman,fighter:true}))});
    p.likeness=pickOne(['original',...Object.keys(faces[+m.woman])]);
    p.garb=pickOne(limits.garb);
    p.helm=pickOne(['none','none','none',...limits.helm]);
    if(!m.woman)p.bs=pickOne(whiskers);
    d.portrait=p;
  }
  function closestColor(a,value,def){
    if(a.includes(value))return a.indexOf(value);
    if(!/^#[0-9a-f]{6}$/i.test(value))return def;
    const diff=c=>[1,3,5].reduce((acc,i)=>acc+(parseInt(c.slice(i,i+2),16)-parseInt(value.slice(i,i+2),16))**2,0);
    return a.reduce((i,c,j)=>diff(c)<diff(a[i])?j:i,def);
  }
  const irises=EYES.map(([c])=>c);
  function translate(input,who){
    const p=who?portraitOf({...who,portrait:input}):input;
    const identity=who?.look&&isGen99(who.look)?who.look:p;
    const m=resolve(p),norm=faceNorm99(identity),style=norm.hs,extra=!m.hs.includes(style);
    // Old automatically assigned colours include festival dyes. Respect an
    // explicit dye, but use natural hair for a generated recruit.
    const generated=!p.paintId&&isGen99(identity);
    const hair=closestColor(HAIRS,p.hair,m.hair);
    const fx=fx99Parts(norm);
    const seed=Math.abs(hashStr([p.skin,p.fem,norm.fx].join('|')));
    const variation=m.woman?['original','tullia','junia','meroe']:['original','decimus','varinius','thraex','cato','trajan','gallic'];
    const likeness=Object.hasOwn(faces[+m.woman],p.likeness)?p.likeness:
      !generated||p.likeness?'original':variation[seed%variation.length];
    if(!p.paintId&&!fx.ag&&who?.age>=45)fx.ag=who.age>=60?'old':'wth';
    const out={id:m.id,skin:closestColor(SKINS,p.skin,m.skin),hair:generated&&hair>9?hair%8:hair,
      eye:closestColor(irises,p.eyes,m.eyes),style:ix(m.hs,style,0),hairpiece:extra?style:'',
      likeness,garb:p.garb||'',helm:p.helm||'none',ear:p.ear===true||p.ear==='1'?'gold':p.ear==='double'?'stud':p.ear||'none',
      cloak:Number.isInteger(p.paintCloak)&&cloaks[p.paintCloak]?p.paintCloak:m.cloak,
      noseRing:p.face==='nosering',piercing:p.face||'',necklace:p.neck||'',grin:!!p.smile,
      mark:norm.mark||'none',second:norm.mark2||'',fx:fx99Pack(fx)};
    if(p.bg&&p.bg!==BGS[0]&&(/^#[a-f0-9]{6}$/i.test(p.bg)||/^flag:[a-z0-9:_-]{1,80}$/i.test(p.bg)))out.back=p.bg;
    if(!m.woman)out.beard=portraitBeard(p)||'none';
    return out;
  }
  window.PAINT458=Object.freeze({translate,recipe:recipeData,
    printed(key){const p=recipeData(key);return p?translate(p):null},
    banner(key){return typeof flagURIk==='function'?flagURIk(key):null}});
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
      b.title=(k==='hair'&&i>=10?_T('Dye')+' · ':'')+_T(names[i]);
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
    roster(root,d);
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
    /* i18n:skip-begin · palette() translates its title */
    cols.append(palette(root,'eyes','Eyes',EYES.map(x=>x[0]),EYES.map(x=>x[1]),v.eye),
      palette(root,'paintCloak','Mantle',cloaks,cloakNames,v.cloak));
    DF99.put(inks,palette(root,'skin','Skin',SKINS,SKIN_NAMES,v.skin),
      palette(root,'hair','Hair',HAIRS,HAIR_NAMES,v.hair),cols);
    /* i18n:skip-end */
    const grid=df99El('div','p458-fields');
    let hair;
    for(const k of ['fem','hs','helm','garb','bs','mark','ear','face','smile','neck']){
      const sel=field(root,k);if(!sel)continue;
      const label=sel.closest('label');
      if(!label)continue;
      if(k==='fem'){sel.options[0].textContent=_T('Man');sel.options[1].textContent=_T('Woman')}
      if(k==='hs')hair=sel;
      if(equipment[k]){
        // Add visual variants locally. The shared option lists, random
        // rolls and class equipment definitions remain unchanged.
        const first=sel.options[0];
        if(k==='garb')first.textContent=_T('Draped mantle');
        let after=first;
        for(const [id,name] of Object.entries(equipment[k])){
          const current=[...sel.options].find(o=>o.value===id);
          const opt=current||new Option(_T(name),id,p[k]===id,p[k]===id);
          opt.textContent=_T(name);
          after.after(opt);after=opt;
        }
        if(p[k])sel.value=p[k];
      }
      label.style.removeProperty('grid-column');
      grid.append(label);
      if(k==='fem')grid.append(faceList(m,p));
    }
    const details=DF99.card(_T('Appearance'),'','p458-details',m.woman?[grid]:[exampleRow(d),grid]);
    if(hair)for(const o of hair.options){
      const i=m.hs.indexOf(o.value);
      if(i>=0)o.textContent=_T(m.cut[i]);
    }
    back.querySelector('header').innerHTML=`<b>${_T('Backdrop')}</b>`;
    tokens.querySelector('header').innerHTML=`<b>${_T('Board tokens')}</b>`;
    features.querySelector('header').innerHTML=`<b>${_T('Facial features')}</b>`;
    pane.replaceChildren(head,inks,details,features,back,tokens);
    const retry=df99El('button','p458-retry',_T('↻ Try again'));
    retry.type='button';
    const card=df99El('fr-portrait','p458-frame',`<button type="button" class="p458-zoom" disabled aria-label="${_T('Enlarge portrait')}"><canvas data-p458-view width="418" height="418"></canvas><span aria-hidden="true"></span></button>`);
    side.querySelector('#stPortrait').before(card);
    const sheet=df99El('button','p459-open',_T('View portrait recipe')+'  ›');
    sheet.type='button';
    side.querySelector('.df99pvname').after(retry,sheet);
    side.dataset.p458State='pending';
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
  // Recipe is read back from the live form, never from a preset. It also
  // works on a new character built by hand or on a reopened custom save.
  function recipe(el){
    const root=el.closest('.p458'),d=ST.draft,m=resolve(d.portrait);
    const dialog=document.createElement('dialog');
    dialog.className='p459-sheet';
    dialog.setAttribute('aria-label',_T('Portrait recipe'));
    dialog.innerHTML='<header><strong></strong><button type="button">×</button></header>'+
      '<section><figure><canvas width="418" height="418"></canvas></figure><article><h3>'+_T('Portrait recipe')+'</h3><dl></dl></article></section>';
    dialog.querySelector('strong').textContent=d.name;
    const exit=dialog.querySelector('button');
    exit.setAttribute('aria-label',_T('Close'));exit.onclick=()=>dialog.close();
    const figure=dialog.querySelector('figure'),list=dialog.querySelector('dl');
    copy(root.querySelector('[data-p458-view]'),figure.querySelector('canvas'));
    const key=d.classRef?.slice(4);
    if(BASE_CLS.includes(key)){
      const cap=document.createElement('figcaption'),token=new Image();
      token.src=assetURL('ptokf81_'+key+'.webp');token.alt=CLASSES[key].name;
      const text=document.createElement('span');
      text.textContent=CLASSES[key].name+' · '+_T('Original token');
      cap.append(token,text);figure.append(cap);
    }
    function add(title,s){
      if(!s)return;
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=title;dd.textContent=s;list.append(dt,dd);
    }
    const read=sel=>sel?.selectedOptions[0]?.textContent;
    add(_T('Base'),m.name);
    add(_T('Likeness'),read(root.querySelector('select[data-p459-face]')));
    for(const [key,title] of Object.entries({skin:'Skin',hair:'Hair',eyes:'Eyes',hs:'Hairstyle',helm:'Headgear',garb:'Garb',bs:'Beard',ear:'Earring',mark:'Marks',neck:'Neck',face:'Face',smile:'Expression'})){ /* i18n:skip · add() below translates the title */
      const sel=field(root,key);
      if(sel&&(sel.value||key==='hs'||key==='garb'))add(_T(title),read(sel));
    }
    add(_T('Mantle'),read(root.querySelector('select[data-p458-cloak]')));
    const custom=fx99Parts(d.portrait);
    for(const btn of root.querySelectorAll('[data-fx99p]')){
      if(custom[btn.dataset.fx99p])add(btn.firstChild.textContent,btn.querySelector('small')?.textContent);
    }
    if(custom.kh)add(_T('Keep hair colour'),_T('Yes'));
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    dialog.onclose=()=>dialog.remove();
    dialog.onkeydown=e=>e.stopPropagation();
    root.append(dialog);dialog.showModal();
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
      const pick=this.root.querySelector('.p459-pick[aria-pressed=true]');
      if(pick&&window.ResizeObserver){
        const list=pick.parentElement;
        this.resize=new ResizeObserver(()=>{
          if(list.clientWidth)list.scrollLeft=pick.offsetLeft-(list.clientWidth-pick.offsetWidth)/2;
        });
        this.resize.observe(list);
      }
      this.side=this.closest('.df99pv');
      this.modal=this.closest('#modal');
      this.observer=new MutationObserver(()=>this.update());
      this.observer.observe(this.side.querySelector('#stPortrait'),{childList:true});
      this.observer.observe(this.root,{attributes:true,attributeFilter:['data-tab']});
      if(this.modal)this.observer.observe(this.modal,{attributes:true,attributeFilter:['hidden']});
      this.update();
    }
    disconnectedCallback(){
      this.observer?.disconnect();this.resize?.disconnect();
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
      this.querySelector('.p458-zoom').disabled=false;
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
      if(this.root.dataset.tab==='list')return;
      const job=this.task={},current=()=>this.isConnected&&this.task===job&&ST.draft===d;
      const data=translate(d.portrait),key=JSON.stringify(data);
      const reuse=last?.draft===d&&last.model===data.id;
      if(reuse)this.show(last.image,last.key,last.model);
      else{
        this.querySelector('.p458-zoom').disabled=true;
        this.side.dataset.p458State='pending';
      }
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
      }catch{
        if(!current())return;
        this.querySelector('.p458-zoom').disabled=true;
        this.side.dataset.p458State='error';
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
  }
  function refresh(button){
    const focus=button===document.activeElement&&button.matches(':focus-visible');
    const sel=button.dataset.p459Example?'[data-p459-example="'+button.dataset.p459Example+'"]':
      button.dataset.p459Revert?'[data-p459-face]':button.dataset.p459Class?'[data-p459-class="'+button.dataset.p459Class+'"]':
      button.dataset.p459Return?'[data-df99t="look"]':button.dataset.p458Id?'[data-p458-id="'+button.dataset.p458Id+'"]':
      button.dataset.p458Color?'[data-p458-color="'+button.dataset.p458Color+'"][data-ix="'+button.dataset.ix+'"]':'[data-st="rlook"]';
    studioRedraw();
    if(focus)document.querySelector('#studio .p458 '+sel)?.focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('button');
    if(!b||!b.closest('#studio .p458'))return;
    const d=ST.draft,k=b.dataset.p458Color;
    if(!d?.portrait)return;
    if(b.dataset.p459Example){
      sample(d,b.dataset.p459Example);
    }else if(b.dataset.p459Revert){
      const state=previews.get(d);
      if(state)d.portrait=state.prior;
      previews.delete(d);
    }else if(b.dataset.p459Class){
      browse(d,b.dataset.p459Class);
    }else if(b.dataset.p459Return){
      const state=sessions.get(d);
      if(state)ST.draft=state.prior;
    }else if(b.dataset.p458Id){
      const m=models.find(x=>x.id===b.dataset.p458Id);
      if(!m)return;
      previews.delete(d);choose(d,m);
    }else if(b.matches('.p458-retry')){
      e.preventDefault();e.stopPropagation();b.closest('.df99pv').querySelector('fr-portrait').update();return;
    }else if(k){
      const idx=+b.dataset.ix,p=d.portrait;
      if(k==='paintCloak'){activate();p.paintCloak=idx}
      else if(k==='eyes')p.eyes=EYES[idx][0];
      else if(k==='skin')p.skin=SKINS[idx];
      else if(k==='hair')p.hair=HAIRS[idx];
      else return;
    }else if(b.matches('.p459-open')){
      e.preventDefault();e.stopPropagation();recipe(b);return;
    }else if(b.matches('.p458-zoom')){
      e.preventDefault();e.stopPropagation();enlarge(b.closest('fr-portrait'));return;
    }else if(b.dataset.st==='rlook'){
      previews.delete(d);shuffle(d);
    }else{
      return;
    }
    e.preventDefault();e.stopPropagation();refresh(b);
  },true);
  document.addEventListener('change',e=>{
    const t=e.target;
    if(!t.closest?.('#studio .p458')||t.tagName!=='SELECT'||!ST.draft?.portrait)return;
    const d=ST.draft,p=d.portrait;
    if(t.dataset.p459Face){activate();p.likeness=t.value;studioRedraw();return}
    if(t.dataset.p458Cloak){activate();p.paintCloak=+t.value;studioRedraw();return}
    if(!t.dataset.f?.startsWith('portrait.'))return;
    const k=t.dataset.f.slice(9);
    if(k==='fem'&&!!p.fem!==!!t.value){
      previews.delete(d);p.paintId=t.value?'lucia':'vibius';p.likeness='original';
      if(t.value)clearPortraitBeard(p);
    }
    if(k==='hs'&&!['diadem','band','circlet','flowers','goldwreath'].includes(p.helm))p.helm='none';
  },true);
  const css=document.createElement('style');
  css.id='paint458style';
  css.textContent=`
  #studio .p458{--p458-ink:#122823;--p458-brass:#d4a665;--p458-stroke:#95734980;--p458-cream:#f3dca9;--p458-type:var(--fr-heading,Georgia,serif)}
  #studio .p458 :is(.p458-model,.p458-dot,.p458-zoom){appearance:none;cursor:pointer;color:inherit;background:none;box-shadow:none;padding:0;min-width:0;min-height:0;border:0;font:inherit;touch-action:manipulation}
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
  /* The shared form still updates #stPortrait and creates SVG feature
     samples. Keep them out of every frame, including network failures. */
  #studio .p458 #stPortrait,#studio .p458 .fx99o svg{display:none!important}
  #studio .p458 .fx99o canvas,#studio .p458 .fx99o:not(:has(canvas))::before{width:58px;height:58px;border-radius:50%;box-shadow:0 0 0 1px #a9804f}
  #studio .p458 .fx99o:not(:has(canvas))::before{content:""}
  #studio .p458 .fx99o>span{max-width:100%;font-size:13px}
  #studio .p458 .df99save{z-index:5}
  #studio .p458 .df99pv{background:linear-gradient(160deg,#263a2f,#10231e 63%,#192f27);border:1px solid #c1995c;border-radius:7px;padding:14px;box-shadow:inset 0 0 0 3px #12211d,inset 0 0 0 4px #ac844742}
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
  #studio .p458 .df99pv:not([data-p458-state=ready]) .p458-zoom{visibility:hidden}
  #studio .p458 .df99pv:not([data-p458-state=ready]) .p458-frame:after{content:"";position:absolute;inset:6px;pointer-events:none}
  /* One static seal scales from tiny medallions to the editor frame.
     It needs no sheet request, worker, animation or extra DOM node. */
  fr-paint461:not([data-p461=ready]),
  #studio .p458 .fx99o:not(:has(canvas))::before,
  #studio .p458 .df99pv:not([data-p458-state=ready]) .p458-frame:after{
    background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='25' fill='none' stroke='%239d7945'/%3E%3Cpath fill='%23ab8045' d='M37 37 50 43 63 37 57 50 63 63 50 57 37 63 43 50Z'/%3E%3Cpath fill='%23e4bd78' d='M50 29 55 45 71 50 55 55 50 71 45 55 29 50 45 45Z'/%3E%3Ccircle cx='50' cy='50' r='3' fill='%236f4526'/%3E%3C/svg%3E") center/contain no-repeat,radial-gradient(circle,#364135,#182f27 40%,#0b1715)
  }
  #studio .p458 .df99pv:not([data-p458-state=error]) .p458-retry,#studio .p458 .df99pv [data-df99v=nick]:empty{display:none!important}
  #studio .p458 .df99pvtok:has([data-df99v=t3d]>.t93none){grid-template-columns:repeat(2,1fr)}
  #studio .p458 .df99pvtok>div:has([data-df99v=t3d]>.t93none){display:none}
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
    #studio .p458 .p458-frame{grid-column:1;grid-row:1/3}
    #studio .p458 .df99pvname{grid-column:2;grid-row:1}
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
  css.textContent+=`
  #studio .p458:not([data-tab=look]) .p459-roster{display:none}
  #studio .p458 .p459-examples{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(67px,100%),1fr));gap:5px;margin-bottom:9px}
  #studio .p458 .p459-examples button[data-p459-example]{appearance:none;cursor:pointer;min-width:0;min-height:35px;padding:4px 0;background:linear-gradient(#213d37,#122722);color:#f3e3c4;border:1px solid #867249;border-radius:4px;font:500 14px var(--fr-body,Georgia,serif)}
  #studio .p458 .p459-examples button:is(:hover,[aria-pressed=true]){color:#ffdf9c;border-color:#dcb674;background:#4e3720}
  #studio .p458 .p459-examples .p459-return{grid-column:1/-1;justify-self:end}
  #studio .p458 .p459-roster{display:grid;gap:6px;min-width:0}
  #studio .p458 .p459-title{display:flex;align-items:baseline;justify-content:space-between;min-height:24px;gap:5px}
  #studio .p458 .p459-title b{color:#efd499;font:500 18px var(--p458-type);letter-spacing:.045em}
  #studio .p458 .p459-title span{font:italic 15px var(--fr-body,Georgia,serif);color:#bfbca7}
  #studio .p458 .p459-return{cursor:pointer;color:#f2cd8a;border:none;background:none;font:500 15px var(--fr-body,Georgia,serif);padding:3px 0 3px 12px}
  #studio .p458 .p459-return:hover{text-decoration:underline}
  #studio .p458 .p459-list{position:relative;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;min-width:0;overflow-x:auto;scrollbar-width:thin;scrollbar-color:#936e3e60 transparent;overscroll-behavior-x:contain}
  #studio .p458 .p459-pick{cursor:pointer;appearance:none;overflow:hidden;border:1px solid #665335;color:#eddbb6;background:linear-gradient(135deg,#20342f,#101e1b);display:flex;gap:7px;align-items:center;justify-content:center;padding:7px 4px;border-radius:5px;position:relative;min-width:0;font:500 15px/1.14 var(--fr-body,Georgia,serif)}
  #studio .p458 .p459-pick::before{content:"";position:absolute;inset:0;border-bottom:3px solid var(--tint);background:linear-gradient(105deg,var(--tint),transparent 83%);opacity:.19}
  #studio .p458 .p459-pick[aria-pressed=true]{border-color:#f7cd7c;color:#fff0bf;box-shadow:inset 0 0 0 2px #32271c,inset 0 0 0 3px #d8b46f}
  #studio .p458 .p459-pick:hover::before,#studio .p458 .p459-pick[aria-pressed=true]::before{opacity:.64}
  #studio .p458 .p459-pick img{display:block;border-radius:50%;width:clamp(40px,3.55vw,56px);height:auto;position:relative;box-shadow:0 2px 6px #0009}
  #studio .p458 .p459-pick span{position:relative;overflow:hidden;text-overflow:ellipsis}
  #studio .p458 .p459-pick:focus-visible{outline-offset:-4px}
  #studio .p458 .df99pvname:has(.p459-origin){display:grid;column-gap:12px;grid-template-columns:74px 1fr;text-align:left;align-items:center;justify-self:center}
  #studio .p458 .p459-origin{grid-column:1;grid-row:1/4;width:74px;border-radius:50%;box-shadow:0 3px 9px #000a}
  #studio .p458 .df99pvname:has(.p459-origin) :is(b,span,small){grid-column:2}
  #studio .p458 .p458-model:not([aria-pressed=true]){background:#132622}
  #studio .p458 .p458-model{font-size:16px;padding:6px 8px}
  #studio .p458 .p458-model i{width:42px}
  #studio .p458 .p458-fields{gap:7px 10px}
  #studio .p458 .p458-fields label:last-child:nth-child(odd){grid-column:1/-1}
  @media(max-width:1330px){
    #studio .p458 .p459-pick{flex-direction:column;gap:5px;padding:6px 2px;font-size:14px}
    #studio .p458 .p459-pick img{width:48px}
    #studio .p458 .df99pvname:has(.p459-origin){grid-template-columns:48px 1fr;column-gap:8px}
    #studio .p458 .p459-origin{width:48px}
    #studio .p458 .df99pvname b{font-size:19px}
    #studio .p458 .p458-model{font-size:14px;padding:6px 3px}
  }
  @media(max-width:920px){
    #studio .p458 .p459-list{display:flex;scroll-snap-type:x proximity;padding-bottom:3px}
    #studio .p458 .p459-pick{flex:1 0 80px;scroll-snap-align:center}
  }
  @media(max-width:700px){
    #studio .p458 .p459-title{align-items:center}
    #studio .p458 .p459-title b{font-size:16px}
    #studio .p458 .p459-title span{font-size:13px}
    #studio .p458 .p459-pick{flex:0 0 76px}
    #studio .p458 .p459-pick img{width:44px}
    #studio .p458 .p459-origin{display:none}
    #studio .p458 .df99pvname:has(.p459-origin){display:block;justify-self:start}
    #studio .p458 .df99pvname:has(.p459-origin) :is(b,span,small){display:block}
    #studio .p458 .p458-model i{width:40px}
  }

  `;
  css.textContent+=`
  #studio .p458 :is(.p459-open,.p458-retry){background:transparent;box-shadow:none;color:#edd099;font:500 14px/1.25 var(--fr-body,Georgia,serif);border:1px solid #b38d504f;cursor:pointer;padding:5px 12px;border-radius:4px;width:100%}
  #studio .p458 :is(.p459-open,.p458-retry):hover{background:#273d32;border-color:#e8c18c}
  #studio .p458 .df99pv:not([data-p458-state=ready]) .p459-open{display:none}
  #studio .p458 .p459-sheet{max-width:min(94vw,710px);width:100%;max-height:90vh;overflow:auto;margin:auto;border:1px solid #dbb780;box-shadow:0 15px 60px #000d,inset 0 0 0 3px #14231f,inset 0 0 0 4px #80683f;background:linear-gradient(155deg,#1b362d,#0f211c 70%);color:var(--p458-cream);padding:20px}
  #studio .p458 .p459-sheet::backdrop{background:#05100fe0}
  #studio .p458 .p459-sheet header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:12px}
  #studio .p458 .p459-sheet strong{font:500 25px/1.1 var(--p458-type)}
  #studio .p458 .p459-sheet button{font:22px/1 Georgia;color:#ffebb9;background:#49251e;padding:6px 11px;border-radius:3px;border:1px solid #a7844b;cursor:pointer}
  #studio .p458 .p459-sheet section{display:grid;grid-template-columns:1.22fr 1fr;align-items:start;gap:22px}
  #studio .p458 .p459-sheet figure{margin:0}
  #studio .p458 .p459-sheet canvas{display:block;width:100%;border:1px solid #d7ac67;padding:4px;box-sizing:border-box;background:#211c13}
  #studio .p458 .p459-sheet figcaption{display:flex;align-items:center;gap:10px;margin-top:10px}
  #studio .p458 .p459-sheet figcaption img{width:26%;filter:drop-shadow(0 3px 3px #0007)}
  #studio .p458 .p459-sheet figcaption span{font:italic 17px/1.1 var(--fr-body,Georgia,serif);color:#ecdeb8}
  #studio .p458 .p459-sheet h3{font:500 19px/1.3 var(--p458-type);color:#e8bd7f;margin:0 0 8px}
  #studio .p458 .p459-sheet dl{display:grid;grid-template-columns:auto 1fr;margin:0;text-align:left;font:400 16px/1.2 var(--fr-body,Georgia,serif)}
  #studio .p458 .p459-sheet :is(dt,dd){border-bottom:1px solid #a384503d;padding:7px 0;margin:0}
  #studio .p458 .p459-sheet dt{color:#b9bdac}
  #studio .p458 .p459-sheet dd{text-align:right;padding-left:9px}
  @media(max-width:700px){
    #studio .p458 :is(.p459-open,.p458-retry){grid-column:2;grid-row:2;padding:5px}
    #studio .p458 .p459-sheet{padding:15px}
    #studio .p458 .p459-sheet section{grid-template-columns:1fr;gap:14px}
    #studio .p458 .p459-sheet figure{display:flex;align-items:center;gap:10px}
    #studio .p458 .p459-sheet canvas{width:60%}
    #studio .p458 .p459-sheet figcaption{flex-direction:column;text-align:center;gap:5px}
    #studio .p458 .p459-sheet figcaption img{width:88%}
    #studio .p458 .p459-sheet figcaption span{font-size:15px}
    #studio .p458 .p459-sheet strong{font-size:20px}
  }

  `;
  document.head.append(css);
})();
