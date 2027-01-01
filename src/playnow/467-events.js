/* 467 · The games of Rome. Keep 08's mode controls, original event data
   and the handlers on #mBody. No event creation or random draws here. */
(()=>{
  if(typeof document==='undefined')return;
  try{if(localStorage.getItem('flavius_events467off')==='1')return}catch{}
  const modes={festival:'festival',missio:'missio',tourn:'tournament'};
  const roman=['I','II','III','IV','V'];
  const element=(tag,cls,html)=>{
    const node=document.createElement(tag);node.className=cls;
    if(html!=null)node.innerHTML=html;
    return node;
  };
  // Small emblems identify each gift even when the festival names wrap.
  const seals={
    ludi:'M12 20V6M12 17C6 17 3 12 3 6c4 0 8 4 9 11Zm0 0c6 0 9-5 9-11-4 0-8 4-9 11ZM8 5l4-3 4 3',
    saturnalia:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM9 16h6l-2-3 2-1 1-3-3-2-3 1-1 3 2 2Zm-4 1 2 2m10 0 2-2',
    asclepieia:'M4 7h16c-1 9-15 9-16 0Zm8 7v6m-5 0h10M10 4c8-4 11 5 5 9C9 16 5 14 6 18',
    vulcanalia:'m5 4 4-1c0 5 6 5 6 0l4 1-2 5 2 10-7 2-7-2L7 9Zm2 7 5 1 5-1m-5-3v9',
    fortuna:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-18 0h18M12 3v18M6 6l12 12M6 18 18 6M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'
  };
  const seal=k=>`<i class="seal467" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${seals[k]||''}"/></svg></i>`;
  function banner(key,mode,title,subtitle){
    const art=element('header','scene467');
    art.style.setProperty('--scene467','url("'+assetURL('events467_'+key+'.webp')+'")');
    const heading=element('div','heading467');
    const kind=element('div','kind467'),name=element('h3','name467'),sub=element('p','sub467');
    kind.textContent=mode;name.textContent=title;sub.textContent=subtitle;
    heading.append(kind,name,sub);art.append(heading);return art;
  }
  function rules(left){
    const intro=left.querySelector(':scope>.evdesc');
    const fold=element('details','rules467',`<summary>${_T('Rules')}</summary>`);
    fold.append(intro);
    left.append(fold);
  }
  function seats(right){
    for(const [i,node] of [...right.querySelectorAll('.seats .seat')].entries()){
      // Show the selected Ludus fighter where available. Otherwise use the
      // same painted class preset as the creator. Keep the class card link.
      const cn=node.querySelector('.cn'),seat=CFG.seats[i];
      const saved=seat.saved&&LUDUS_CACHE.find(g=>g.id===seat.saved&&g.cls===seat.cls);
      cn.firstElementChild?.remove();
      node.prepend(element('div','piece467',saved?gladFace(saved,'sm'):classArt(seat.cls,'sm')));
      const line=element('div','seathead467');
      line.append(cn,node.querySelector('.ab'));node.querySelector('.row').before(line);
    }
  }
  function festival(left,right){
    const chosen=FEST_KINDS[CFG.festKind]||FEST_KINDS.ludi;
    for(const input of left.querySelectorAll('input[name="fk"]')){
      const label=input.closest('label'),kind=FEST_KINDS[input.value];
      label.classList.add('pick467');
      const terms=element('span','terms467',`<b>${esc(kind.n)}</b><span>${kind.boon}</span>`);
      label.replaceChildren(input,terms);input.insertAdjacentHTML('beforebegin',seal(input.value));
    }
    const sr=left.querySelector('#festSR'),judge=sr.closest('label');
    judge.classList.add('judge467');
    // 93 polls briefly when setup opens. A late tab switch or any redraw
    // must also get a medallion. Its existing change listener owns updates.
    if(!judge.querySelector('#festSRimg'))sr.insertAdjacentHTML('afterend',
      srImgHTML(sr.value||CFG.festSR,44,'festsr').replace('<img','<img id="festSRimg"'));
    right.prepend(element('h4','',_T('Gladiators')));
    seats(right);
    return banner('festival',_T('Festival'),chosen.n,
      ['Carmina Fescennina',_T('Chariot Race'),_T('Classic Elimination')].join('  ›  '));
  }
  function missio(left,right){
    const k=CFG.mCls,cls=CLASSES[k],campaign=MISSIOS[k];
    const form=right.querySelector('.opts'),start=right.querySelector('h4');
    const formBox=element('div','entry467');
    const face=element('div','face467',classArt(k,'sm'));
    formBox.append(face,form);left.prepend(start,formBox);
    const path=right.querySelector('.evdesc'),list=path.querySelector('ol');
    const heading=path.querySelector('b');heading.remove();
    path.classList.add('path467');
    right.prepend(element('h4','',_T('Events')));
    // Keep each existing localized trial, including requirements and any
    // festival qualifier. Use the original printed cards and card inspector.
    for(const [i,row] of [...list.children].entries()){
      const copy=element('div','trial467');
      copy.append(...row.childNodes);
      row.append(element('span','step467',roman[i]),element('span','print467',cardHTML('e:'+campaign.path[i].ev,'sm')),copy);
    }
    if(campaign.req){
      const req=element('div','req467');
      while(path.firstChild!==list)req.append(path.firstChild);
      path.append(req);
    }
    // The Ludus row already carries its own painted portrait.
    for(const token of left.querySelectorAll('.mfacetok .tkfig'))token.remove();
    for(const p of left.querySelectorAll(':scope>p'))p.classList.add('empty467');
    return banner('missio',_T('Missio'),cls.name+' · '+cls.sub,campaign.goal);
  }
  function tournament(left,right){
    const chosen=tourneyById(CFG.tSid),info=right.querySelector('.card2');
    for(const input of left.querySelectorAll('input[name="tsid"]')){
      const label=input.closest('label'),d=tourneyById(input.value);
      const desc=label.lastElementChild;
      const badge=desc.querySelector('.cbadge'),stars=desc.querySelector('.stars');
      const name=element('b','');name.textContent=d.name;
      const text=element('span','terms467',`<span>${_T`${d.size} gladiators`}</span>`);
      text.prepend(name);if(badge)text.lastElementChild.append(' ',badge);
      label.classList.add('pick467');desc.replaceWith(text);
      if(stars)label.append(stars);
    }
    // The original details list carries all heat, city, Fate and prize terms.
    const old=info.firstElementChild,trophy=old.querySelector('.trsvg');
    const top=element('div','prize467'),stages=element('div','stages467');
    if(trophy)top.append(trophy);
    const rounds=tShape(chosen.size);
    for(const [i,n] of rounds.entries()){
      const title=i===rounds.length-1?_T('The final'):_T`Round ${i+1}`;
      stages.append(element('div','round467',`<small>${title}</small><b>${_T`${n*4} gladiators`}</b>`));
    }
    top.append(stages);old.replaceWith(top);info.classList.add('info467');
    info.before(element('h4','',_T('The bracket')));seats(right);
    return banner('tournament',_T('Tournament'),chosen.name,chosen.blurb||'');
  }
  const make={festival,missio,tournament};
  const base=setupBody;
  setupBody=function(){
    const html=base.apply(this,arguments),key=modes[CFG.mode];
    if(!key||CFG.hotseat||!document.documentElement.classList.contains('fr452'))return html;
    try{
      const template=document.createElement('template');template.innerHTML=html;
      const grid=template.content.querySelector('.setup-grid'),tabs=template.content.querySelector('.seg[role="tablist"]');
      if(!grid||!tabs)return html;
      const [left,right]=grid.children;
      const root=element('div','games467');root.dataset.event467=key;
      const bar=element('div','bar467',`<span>${_T('New event')}</span>`);
      tabs.setAttribute('role','group');tabs.setAttribute('aria-label',_T('New event'));
      for(const b of tabs.querySelectorAll('button[data-mode]')){
        b.setAttribute('aria-pressed',String(b.dataset.mode===CFG.mode));
        if(b.dataset.mode==='tourn')b.textContent=_T('Tournament');
      }
      const scene=make[key](left,right);
      rules(left);left.classList.add('left467');right.classList.add('right467');
      const action=element('div','action467');
      const err=right.querySelector('#setupErr'),go=right.querySelector('#goBtn').closest('.mbtns');
      err.setAttribute('role','alert');action.append(err,go);
      right.append(action);bar.append(tabs);root.append(bar,scene,grid);
      return root.outerHTML;
    }catch(e){console.error(e);return html}
  };
  // The festival radios, unlike the class and bracket controls, do not
  // rebuild the setup. Reflect their choice without disturbing seats.
  document.addEventListener('change',e=>{
    if(e.target.name!=='fk')return;
    const name=e.target.closest('[data-event467="festival"]')?.querySelector('.name467');
    if(name&&FEST_KINDS[e.target.value])name.textContent=FEST_KINDS[e.target.value].n;
  });
  const sheet=document.createElement('style');sheet.id='events467';
  const root='html.fr452 #modal #mBody .games467';
  sheet.textContent=`
/* The native Home button remains on the modal. Keep its accessible title. */
html.fr452 #modal.full #mboxEl:has(#mBody>.games467) #mTitle{
  position:absolute;clip-path:inset(50%);width:1px;height:1px;margin:0;padding:0;overflow:hidden
}
html.fr452 #modal.full #mboxEl #mBody:has(>.games467){margin-top:0;scroll-padding-bottom:76px}
@R{
  --line467:#96764780;--ivory467:#ffe8bb;--gold467:#e3b96c;
  margin:0 auto;max-width:1370px;font:500 16px/1.28 var(--fr-body);color:#f2e5ca;
  overflow-wrap:anywhere;padding:0 3px 3px
}
@R :is(div,section,header,span,label,select,button,input,ol,li){box-sizing:border-box;min-width:0}
@R .bar467{display:flex;align-items:center;gap:24px;padding-right:53px;margin:0 0 14px}
@R .bar467>span{display:flex;align-items:center;gap:22px;flex:1;font:400 25px/1.1 var(--fr-heading);color:var(--ivory467)}
@R .bar467>span:after,@R h4:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#a2814d99,#a2814d18)}
@R .seg{display:flex;margin:0!important;background:#12201d;border-radius:5px;flex-wrap:nowrap;border:1px solid var(--line467)}
@R .seg button{padding:6px 22px;font:500 16px/1.15 var(--fr-body);min-height:38px;white-space:normal}
@R .seg button.on{background:linear-gradient(#644425,#432a18);color:#ffe5ad;box-shadow:inset 0 -2px var(--gold467)}
@R .scene467{
  position:relative;display:flex;isolation:isolate;align-items:center;min-height:clamp(162px,15.5vw,216px);
  border:1px solid #ad894e;border-radius:7px;overflow:hidden;background:#1b130d;
  box-shadow:0 5px 15px #0003
}
@R .scene467:before{
  content:"";position:absolute;inset:0 0 0 20%;z-index:-2;
  background:var(--scene467) 50% 40%/cover no-repeat
}
@R[data-event467="missio"] .scene467:before{background-position:50% 0}
@R[data-event467="tournament"] .scene467:before{left:26%;background-position:50% 0}
@R[data-event467="tournament"] .scene467:after{
  background:linear-gradient(90deg,#1b130d 26%,#201509ee 34%,#1f150aa6 43%,transparent 62%)
}
@R .scene467:after{
  content:"";position:absolute;inset:0;z-index:-1;
  background:linear-gradient(90deg,#1b130d 4%,#1b130d 20%,#201509de 32%,#1f150ada 36%,#24180966 48%,transparent 63%),
    linear-gradient(0deg,#140b015e,transparent 22%);
  border-radius:6px;box-shadow:inset 0 0 0 4px #0f0a044d,inset 0 0 0 5px #f0c5825e
}
@R .heading467{width:51%;padding:23px 8px 24px clamp(24px,3vw,48px);text-shadow:0 2px 5px #160c03,0 1px 8px #160c03}
@R .kind467{
  color:#f7cb7a;display:flex;gap:10px;align-items:center;
  font:600 13px/1.2 var(--mono);text-transform:uppercase;letter-spacing:.19em
}
@R .kind467:before,@R h4:before{content:"";width:7px;height:7px;flex:none;background:#ddb46b;transform:rotate(45deg);box-shadow:inset 0 0 0 1px #ffdd97, inset 0 0 0 2px #5a3c22}
@R .kind467:after{content:"";height:1px;width:70px;background:#d8ae61a8}
@R .name467{font:400 clamp(32px,3.4vw,50px)/1.07 var(--fr-heading);letter-spacing:.005em;margin:9px 0 6px;color:#ffe9b4;text-wrap:balance}
@R .sub467{margin:0;color:#fff2dc;font-size:clamp(16px,1.33vw,20px);line-height:1.27;max-width:48ch;text-wrap:balance}
@R .setup-grid{grid-template-columns:minmax(0,.93fr) minmax(0,1.07fr);gap:clamp(18px,2vw,32px);margin:19px 0 0}
@R .setup-grid>div{min-width:0}
@R h4{display:flex;align-items:center;gap:11px;color:var(--ivory467);font:400 21px/1.17 var(--fr-heading);margin:17px 0 10px}
@R h4:first-child{margin-top:0}
@R .items,@R .seats,@R .left467>.opts{display:grid;gap:7px;margin:0}
@R :is(.pick467,.seat,.path467,.entry467,.info467,.items>.item){
  border:1px solid #886e424f;border-radius:6px;background:linear-gradient(106deg,#203834,#182c29);
  color:#f8e9c6
}
@R .pick467{
  display:flex!important;align-items:center;gap:13px;cursor:pointer;min-height:64px;padding:9px 15px 9px 11px
}
@R .pick467:hover{border-color:#b18b56;background:#263d36}
@R .pick467:has(input:checked),@R .tpick.on{
  border-color:#d8aa58!important;background:linear-gradient(98deg,#4e331e,#322319);
  box-shadow:inset 3px 0 #e6bc6d,0 2px 7px #0002
}
@R .pick467 input{order:5;flex:none;margin:0;width:16px;height:16px;accent-color:#dfa951;cursor:pointer}
@R .pick467:focus-within{outline:2px solid #f5cf86;outline-offset:1px}
@R .pick467 .terms467{display:grid!important;gap:1px;flex:1;align-items:center}
@R .terms467 b{font:400 19px/1.18 var(--fr-heading);color:var(--ivory467)}
@R .terms467>span{font:500 15px/1.15 var(--fr-body);color:#e6d5bb}
@R .seal467{
  display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:50%;
  color:#f2c775;border:1px solid #ba9459;background:radial-gradient(ellipse at top,#584027,#1a130e);
  box-shadow:inset 0 0 0 2px #261d0e,inset 0 0 0 3px #d6ac5852,0 2px 4px #080e0a88
}
@R .seal467 svg{display:block;width:26px;height:26px}
@R .judge467{grid-template-columns:auto minmax(0,1fr);align-items:center;column-gap:12px!important;font-size:15px!important;color:#ebd2a7}
@R .judge467 img{grid-row:1/3;grid-column:1;width:50px!important;height:50px!important;margin:0}
@R .judge467 select{grid-column:2;width:100%}
@R .rules467{margin:12px 0 0}
@R .rules467 summary,@R .optfold>summary{cursor:pointer;font-size:16px;color:#efcc8c;min-height:32px;padding:5px 1px}
@R .rules467 .evdesc{padding:10px 12px;font-size:15px;color:#ebdecb;line-height:1.4}
@R .optfold{margin:9px 0 0}
@R .optfold .opts{padding:10px 5px;grid-template-columns:1fr}
@R :is(select,input[type=text]){max-width:100%;min-height:34px;border-radius:4px;background:#0b1a19;color:#faebcf;font:500 15px/1.18 var(--fr-body);padding:5px 7px}
@R .seat{
  display:grid;grid-template-columns:54px minmax(0,1fr);gap:5px 10px;align-items:center;
  padding:8px 12px 9px 8px;border-left:4px solid var(--pc)
}
@R .seat .piece467{width:47px!important;height:64px!important;grid-column:1;grid-row:1/3;justify-self:center;margin:0}
@R .piece467 :is(.portrait,.cimg){display:block;width:100%!important;height:100%!important;object-fit:contain}
@R .seathead467{display:flex;align-items:baseline;flex-wrap:wrap;grid-column:2;gap:2px 14px}
@R .seat .row{grid-column:2;display:flex;flex-wrap:wrap;gap:5px;align-items:center}
@R .seat .cn{font:600 12px var(--mono);color:#f2dbaf;text-transform:uppercase;letter-spacing:.06em}
@R .seat .ab{font-size:14px;color:#d9c6a3}
@R .seat .row :is(select,input){flex:1 1 auto;min-width:0}
@R .seat .row input[type=text]{flex:2 1 143px;font-size:15px!important}
@R .seat .row .btn{min-height:34px}
@R .seat .perswrap{grid-column:1/-1}
@R .entry467{padding:16px;display:flex;gap:16px;align-items:center}
@R .entry467 .face467{flex:none}
@R .face467 .portrait{display:block;width:76px!important;height:106px!important}
@R .entry467 .opts{flex:1;gap:8px}
@R .entry467 label{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 7px;font-size:15px;color:#ebd2a7}
@R .entry467 :is(#mCls,#mName){grid-row:2;grid-column:1;width:100%;min-height:37px;font-size:16px!important}
@R #mCls{grid-column:1/-1}
@R .entry467 .btn{grid-column:2;grid-row:2;margin:0;min-height:36px}
@R .empty467{font-size:15px;color:#d9cab1!important;margin:5px 0}
@R[data-event467="missio"] .items .item{padding:8px 11px;display:flex;gap:10px;align-items:center}
@R[data-event467="missio"] .items .item>span{display:block;flex:1}
@R[data-event467="missio"] .item em{display:block;font:500 14px/1.26 var(--fr-body);margin:3px 0 0;color:#dac8aa}
@R[data-event467="missio"] .item .btn{flex:none;max-width:42%;white-space:normal;min-height:38px}
@R[data-event467="missio"] .item>span:has(.mfacetok){display:flex;align-items:center;gap:10px}
@R .missioroll{max-height:none!important}
@R .mfacetok{flex:none}
@R .mfacetok .portrait{width:32px!important;height:45px!important}
@R .path467{padding:0 14px;font-size:16px;margin:0!important}
@R .path467 ol{padding:0!important;margin:0!important;list-style:none}
@R .path467 li{display:grid;grid-template-columns:28px 44px 1fr;align-items:center;gap:15px;padding:10px 0;margin:0}
@R .path467 li+li,@R .req467{border-top:1px solid var(--line467)}
@R .step467{font:400 20px var(--fr-heading);color:#e4b870;text-align:center}
@R .print467 .cimg{width:44px;border-radius:3px;border:1px solid #bd9453}
@R .trial467{font-size:18px;font-weight:600;color:#ffe5b7;line-height:1.16}
@R .trial467>span[style]{display:block;font-size:15px;font-weight:500;margin-top:3px;color:#ebdcc4!important;line-height:1.2}
@R .req467{font-size:16px;color:#ffd393;padding:10px 0}
@R .tpick .trsvg{width:40px;height:48px;flex:none}
@R .tpick .stars{flex:none;font-size:15px;letter-spacing:2px;color:#e5bb69}
@R .info467{padding:15px 17px 13px}
@R .prize467{display:flex;gap:12px;align-items:center}
@R .prize467 .trsvg{width:62px;height:81px;flex:none}
@R .stages467{flex:1;display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:0 4px}
@R .round467{display:grid;gap:3px;margin:4px 0}
@R .round467:not(:first-child){padding-left:29px;position:relative}
@R .round467:not(:first-child):before{content:"›";position:absolute;left:1px;align-self:center;color:var(--gold467);font-size:28px}
@R .round467 small{font:500 12px var(--mono);color:#edc780;text-transform:uppercase;letter-spacing:.05em}
@R .round467 b{font:400 19px/1.22 var(--fr-heading);color:#fff0cc}
@R .info467 ul{padding:9px 0 0!important;margin:13px 0 0!important;border-top:1px solid var(--line467);color:#ede1c8;font-size:16px;line-height:1.3;list-style:none}
@R .info467 li{margin:5px 0}
@R .info467 li:last-child{color:#ecc27b;font-size:17px}
@R .action467{margin:13px 0 0}
@R .action467 .mbtns{margin:0}
@R #goBtn{min-height:50px;padding:9px 16px;font:400 21px/1.18 var(--fr-heading);white-space:normal}
@R #setupErr{margin:0!important}
@media(max-width:1030px){
  @R .setup-grid{gap:17px}
  @R .seg button{padding:5px 12px}
  @R .pick467{gap:10px;padding:9px 11px}
  @R .seat .row select{max-width:100%}
  @R .stages467{gap:7px}
  @R .round467 b{font-size:16px}
  @R .round467:not(:first-child){padding-left:16px}
}
@media(max-width:850px){
  @R .setup-grid{display:block}
  @R .right467{display:contents}
  @R .right467>h4:first-child{margin-top:15px}
  @R .bar467>span{display:none}
  @R .bar467 .seg{flex:1}
  @R .seg button{flex:1 1 auto}
  @R .scene467{min-height:155px}
  @R .scene467:before,@R[data-event467="tournament"] .scene467:before{left:15%}
  @R .heading467{width:58%;padding:18px}
  @R .name467{font-size:31px}
  @R .action467{
    display:block;position:sticky;bottom:0;z-index:4;margin:10px 0 0;
    padding:9px 0 4px;background:linear-gradient(0deg,#0c1816 85%,transparent)
  }
  @R #setupErr:not(:empty){background:#211914;padding:5px 8px}
  @R .action467 #goBtn{font-size:19px;min-height:45px}
  @R :is(select,input[type=text]){min-height:39px;font-size:16px}
}
@media(max-width:600px){
  @R{padding:0}
  @R .bar467{padding-right:43px;margin-bottom:10px}
  @R .seg button{padding:5px 4px;min-height:40px;font-size:14px}
  @R .scene467{min-height:0;display:block}
  @R .scene467:before,@R[data-event467="tournament"] .scene467:before{inset:0;height:clamp(135px,36vw,189px);background-position:62% 32%}
  @R[data-event467="missio"] .scene467:before{background-position:55% 10%}
  @R .scene467:after,@R[data-event467="tournament"] .scene467:after{background:linear-gradient(0deg,#1c130e 0%,transparent 70px)}
  @R .heading467{padding:31px 15px 15px;width:100%;margin-top:clamp(74px,calc(36vw - 61px),128px);background:linear-gradient(0deg,#1b130d calc(100% - 62px),transparent)}
  @R .kind467{font-size:11px;gap:7px}
  @R .name467{font-size:27px;margin:4px 0}
  @R .sub467{font-size:15px;line-height:1.18}
  @R .setup-grid{margin-top:14px}
  @R h4{font-size:19px;margin:14px 0 8px}
  @R .terms467 b{font-size:17px}
  @R .terms467>span{font-size:14px}
  @R .seal467{width:35px;height:35px}
  @R .pick467{min-height:60px;padding:8px 10px;gap:10px}
  @R .tpick .trsvg{width:31px;height:43px}
  @R .tpick .stars{font-size:13px;letter-spacing:0}
  @R .info467{padding:12px}
  @R .info467 ul{font-size:15px}
  @R .seat{grid-template-columns:41px minmax(0,1fr);gap:5px 8px;padding:9px}
  @R .seat .piece467{width:39px!important;height:54px!important;align-self:start}
  @R .seat .row select{flex-basis:98px;width:100%}
  @R .seat .row select[id^=pre]{flex-basis:205px}
  @R .seat .row input[type=text]{width:100%;flex-basis:120px}
  @R .seat .row .btn{min-height:38px}
  @R .entry467{padding:10px;gap:10px}
  @R .face467 .portrait{width:62px!important;height:87px!important}
  @R .path467{padding:0 8px}
  @R .path467 li{grid-template-columns:23px 37px 1fr;gap:9px}
  @R .print467 .cimg{width:37px}
  @R .step467{font-size:17px}
  @R .trial467{font-size:16px}
  @R .trial467>span[style]{font-size:14px}
}
@media(max-width:370px){
  @R .seg button{font-size:12px}
  @R .pick467{gap:7px}
  @R .tpick .stars{font-size:11px}
  @R .tpick .terms467 b{font-size:16px}
}
`.replaceAll('@R',root);
  document.head.appendChild(sheet);
})();
