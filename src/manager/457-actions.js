/* 457 · Inside the ludus. Decorate the current selection in the existing
   render passes. The original actions still set costs, eligibility and status. */
function scene457(key,frame='rm100pic',seal=''){
  if(typeof document==='undefined'||!document.documentElement.classList.contains('fr452')||
    !document.getElementById('actions457'))return '';
  const name=key==='build'?'456_school':'457_'+key;
  return '<span class="'+frame+'"><img class="scene457" alt="" draggable="false" decoding="async" src="'+
    assetURL('ludus'+name+'.webp')+'">'+seal+'</span>';
}
(()=>{
  if(typeof document==='undefined')return;
  try{if(localStorage.getItem('flavius_actions457off')==='1')return}catch{}
  const active=()=>document.documentElement.classList.contains('fr452');
  const url=key=>assetURL('ludus'+key+'.webp');
  const recruiting={ask:'ask',watch:'watch',cup:'cup',study:'study',trial:'trial',
    yard:'spar',table:'table',sand:'sand',ward:'bed',purse:'purse',feast:'table',gift:'purse'};
  const oldMur=rc100Mur;
  rc100Mur=function(k,g){
    const pic=Object.hasOwn(recruiting,k)&&scene457(recruiting[k],'rc1fr');
    return pic||oldMur.apply(this,arguments);
  };

  // Keep the fighter's identity beside the tabs even when the profile has
  // scrolled out of sight. No retained player data or new input handlers.
  function identify(group,name){
    if(!group||!name)return;
    group.setAttribute('aria-label',name);
    group.setAttribute('data-person457',name);
  }
  const oldSteps=rc100Steps,oldPop=lu100PopHTML;
  rc100Steps=function(T,g,w,m){
    const result=oldSteps.apply(this,arguments);
    if(active())identify(T.content.querySelector('.rc1steps'),g.name);
    return result;
  };
  const offices={doctore:'practice',medicus:'infirm',clerk:'me',barracks:'armory',recruiter:'recruit',consilium:'council'};
  lu100PopHTML=function(w,pm,k){
    const h=oldPop.apply(this,arguments);
    return active()&&h&&Object.hasOwn(offices,k)?h.replace('id="lu100pop"','id="lu100pop" data-office457="'+k+'"'):h;
  };

  const root='html.fr452 #mgrBody';
  const style=document.createElement('style');
  style.id='actions457';
  const banner=k=>'url("'+url('456_'+k)+'")';
  style.textContent=Object.entries(offices).map(([k,key])=>
    root+' #lu100pop[data-office457="'+k+'"]{--room457:'+banner(key)+'}'
  ).join('\n')+`
${root} :is(.rc100,.y105,.w104,#lu100pop){
  --panel457:linear-gradient(130deg,#1d3732,#10221f 72%);
  --edge457:#96754994;--ink457:#fff0cf;--cool457:#c8ddcf;--gain457:#b4e9a4
}
${root} :is(.rc1pnl,.w104grp,.w104g,.y105dt,.rc1act,.rc1pit,.v104pl.plantile){
  background:var(--panel457);border:1px solid var(--edge457);border-radius:5px;
  color:var(--ink457);box-shadow:inset 0 1px #fff1c10c,0 2px 4px #060a091f
}
${root} :is(.rc100,.y105,.w104,#lu100pop) button:focus-visible{outline:2px solid #ffe79e;outline-offset:-3px}
${root} :is(.rc1act,.rc1pit,.rc1wo,.y105art,.v104pl) :is(.rc1fr,.rm100fr){
  position:relative;overflow:hidden;border-radius:3px;background:#19221c
}
${root} :is(.rc1act,.rc1pit,.rc1wo,.y105art,.v104pl) :is(.rc1fr,.rm100fr)::before{content:none}
${root} :is(.rc1fr,.rm100fr):has(.scene457)::after{
  box-shadow:inset 0 0 0 1px #f2c07577,inset 0 -8px 15px #2b11082b
}
${root} img.scene457{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none;filter:none}
${root} .rc100 .rc1fr>img.scene457{position:absolute;inset:0}
${root} :is(.rc1act,.rc1pit,.v104pl):is(.adv74,.v101rec){
  background:linear-gradient(145deg,#563616,#342519);border-color:#efc06d;box-shadow:inset 0 0 0 1px #bd843a6b
}
${root} :is(.rc1act.done,.v104pl.on){
  background:linear-gradient(140deg,#244833,#123329);border-color:#8bbe82;opacity:1
}
${root} :is(.rc1act,.rc1pit,.v104pl):is(:disabled,.off):not(.done,.on){opacity:1;border-color:#45534c;background:#132421}
${root} :is(.rc1act,.rc1pit,.v104pl):is(:disabled,.off):not(.done,.on) img.scene457{opacity:.5}
${root} :is(.rc1act,.rc1pit,.v104pl):is(:disabled,.off):not(.done,.on) b{color:#cabfa8}
${root} :is(.v104pl .v101star,.rc1adv,.rc1done){position:absolute;left:5px;right:auto;top:5px;z-index:6;
  font:700 11px/1.3 var(--fr-body);letter-spacing:.03em;padding:2px 6px;border-radius:2px;background:#ffe1a0;color:#392407;pointer-events:none}
${root} .rc1done{background:#143f2c;color:#dcffce;border:1px solid #aed699}
${root} :is(.rc1steps,.w104tabs){gap:5px;border:none}
${root} :is(.rc1steps .rc1st,.w104tabs .w104t,.y105seg,.y105arr,.y105step,.y92b,.y105chip){
  border:1px solid #90784f91;background:linear-gradient(#27423e,#18302e);
  color:#f1dfb8;border-radius:4px;box-shadow:inset 0 1px #ffffff0f
}
${root} :is(.rc1steps .rc1st.cur,.w104tabs .w104t.on,.y105seg.on,.y105step:not(:disabled)[data-y105="doc|1"],.y92b.plus:not(:disabled)){
  color:#301b0a;background:linear-gradient(#f7d789,#d7a960);border-color:#ffdc91;text-shadow:none
}
${root} :is(.rc1st.cur .n,.y105seg.on small){color:#3d2414;border-color:#945721}
${root} :is(.rc1st,.w104t,.y105sr,.y105seg,.y105arr,.y105step,.y92b,.v104pl,.rc1act,.rc1pit,.y105chip,.w104row):not(:disabled,.off,[data-dis]):active{
  box-shadow:inset 0 2px 8px #0e080688
}
@media(hover:hover){
  ${root} :is(.rc1st,.w104t,.y105sr,.y105seg,.y105arr,.y105step,.y92b,.v104pl,.rc1act,.rc1pit,.y105chip,.w104row):not(:disabled,.off,[data-dis]):hover{
    border-color:#f9d997;box-shadow:inset 0 0 0 1px #f7d08e88
  }
}

/* Recruitment. Keep a complete action and cost together. */
${root} .rc100 .rc1info>div>div:first-child{white-space:normal;overflow-wrap:anywhere;font-size:16px!important}
${root} .rc100 .rc1info>div>.rc-sub{-webkit-line-clamp:3;line-height:1.17;color:#deceb1}
${root} .rc100 .gb98.rc1g{grid-template-columns:14px minmax(0,1fr) 26px 30px;gap:3px;padding:0 3px;background:#101f1e;border-color:#88663778}
${root} .rc100 .gb98.rc1g .su98{letter-spacing:0}
${root} .rc100 .rc1phd{color:#e2c796}
${root} .rc100 .rc1steps .rc1st{height:auto;min-height:39px;font-size:15px;letter-spacing:.01em;gap:5px}
${root} .rc100 .rc1steps .rc1st small{font:13px/1 var(--fr-body)}
${root} .rc100 .rc1hrs{color:#ededce;min-height:31px}
${root} .rc100 .rc1hrs .sub{white-space:normal;font:12px/1.1 var(--fr-body)}
${root} .rc100 :is(.rc1pit,.rc1act){padding:5px 5px 7px;align-content:start;row-gap:4px;text-align:left}
${root} .rc100 .rc1act{grid-template-rows:81px auto auto 1fr}
${root} .rc100 .rc1pit{grid-template-rows:56px auto auto 1fr auto;row-gap:2px}
${root} .rc100 :is(.rc1act,.rc1pit) .rc1fr{height:100%}
${root} .rc100 :is(.rc1pit .t1 b,.rc1act>b,.rc1pit>small,.rc1act>small,.rc1pit .t2 .rc1o){
  white-space:normal;overflow-wrap:anywhere;line-height:1.13;text-overflow:clip
}
${root} .rc100 :is(.rc1pit .t1 b,.rc1act>b){font:600 14px/1.1 var(--fr-body);color:#fff1d1}
${root} .rc100 :is(.rc1pit>small,.rc1act>small,.rc1pit .t2){font:13px/1.14 var(--fr-body);color:#ded2b7}
${root} .rc100 .rc1act .cost{font:600 14px/1.2 var(--fr-body);color:#ffda93}
${root} .rc100 .rc1pit .t2{grid-template-columns:max-content 23px minmax(0,1fr);gap:4px}
${root} .rc100 .rc1pit .t2 .tags{white-space:normal;line-height:1}
${root} .rc100 .rc1pit .t2 .tags .rc-sub{font:11px/1 var(--fr-body)}
${root} .rc100 .rc1act[data-rec98a=watch] .scene457{object-position:44% 25%}
${root} .rc100 .rc1pit[data-rec98p^="champ|"] .scene457{object-position:50% 31%}
${root} .rc100 .rc1champ{width:32px;height:32px;position:absolute;bottom:3px;right:3px;left:auto;top:auto;overflow:hidden;border:1px solid #eac078;border-radius:50%;background:#192719}
${root} .rc100 .rc1champ>*{width:100%;height:100%;object-fit:cover}
${root} .rc100 .rc1tab{background:#10231f;border-color:#a68955}
${root} .rc100 .rc1strip .pic{background:${banner('me')} center/cover!important;filter:none}
${root} .rc100 .rc1wax{background:linear-gradient(110deg,#f7ebd2,#eddeba);color:#35281a;box-shadow:inset 0 0 12px #a86a2e44}
${root} .rc100 .rc1wax :is(.rc1party,.rc1clerk,.rc1tr>span,.rc1seal,.rc1tsub){color:#422917}
${root} .rc100 .rc1wax :is(.rc1clerk b,.rc1party b,.rc1tr>span:last-child,.rc1seal b){color:#772d1e}
${root} .rc100 .rc1wax .rc1tr.ok>span:last-child{color:#185232}
${root} .rc100 .rc1wax :is(.rc1party,.rc1tr,.rc1clerk .rc1o){height:auto;min-height:23px;line-height:1.25;white-space:normal}
${root} .rc100 .rc1wax .rc1tr{grid-template-columns:27% minmax(0,1fr) auto}
${root} .rc100 #ofWage{accent-color:#f4bb60;min-height:32px}
@media(max-width:1250px){
  /* Fit and Ask are hidden here. The third remaining column holds Interest. */
  ${root} .rc100g #recTable col.c85f{width:40px}
  ${root} .rc100g #recTable :is(col.c85a,col.c85i){width:0}
}

${root} .rc100 :is(.rc1wax .rc1tr>.rc1o,.rc1learn .rc1row .rc1o,.rc1party){white-space:normal;overflow-wrap:anywhere}
${root} .rc100 .rc1learn .rc1row{height:auto;line-height:1.17;min-height:24px}
${root} .rc100 .rc1wax :is(.rc1seal small,.rc1seal.his span){color:#674324;white-space:normal;line-height:1.1}
${root} .rc100 .rc1notes .rc1phd{color:#532d17}
${root} .rc100 .rc1notes .rc1nr{grid-template-columns:auto minmax(0,1fr) auto;gap:4px;min-height:31px;height:auto;background:#fff6d973!important;border:1px solid #a68864;border-radius:3px;color:#462918}
${root} .rc100 .rc1notes .rc1nr b{color:#582612;font:600 14px var(--fr-body)}
${root} .rc100 .rc1notes .rc1nr:hover{background:#fff6db!important}
${root} .rc100 .rc1pit .rc1gain.neg{background:#993e30;color:white}
${root} .rc100 .rc1wo{grid-template-columns:38px minmax(0,1fr);gap:4px;height:auto!important;min-height:56px}
${root} .rc100 .rc1wo .rc1wt b{white-space:normal;line-height:1.05}
${root} .rc100 :is(.rc1wo .rc1wt small,.rc1notes .rc1nr .rc1o,.rc1suit .rc1su .rc1o){
  white-space:normal;font:12px/1.05 var(--fr-body);letter-spacing:normal;overflow-wrap:anywhere
}
${root} .rc100 .rc1wo .rc1wt .l2{gap:2px;align-items:center}
${root} .rc100 .rc1suit .rc1su{height:auto;min-height:20px}
${root} .rc100 .rc1notes .rc1phd{letter-spacing:.08em}
${root} .rc100 .rc1notes .rc1nr{padding-block:2px}
@media(min-width:1251px){
  ${root} .rc100 .rc1hg{grid-template-columns:minmax(0,1fr);padding:4px;gap:3px}
  ${root} .rc100 .rc1hgg .hg98c{flex-direction:column;gap:1px;height:auto;padding:1px;line-height:1.08}
  ${root} .rc100 .rc1prof{grid-template-columns:66px minmax(0,1fr);grid-template-rows:auto 1fr;gap:5px;padding:5px}
  ${root} .rc100 .rc1info{grid-area:1/2/3/3}
  ${root} .rc100 .rc1prof>.rc1map{grid-area:2/1/3/2;align-self:start}
  ${root} .rc100 .rc1por{width:66px;height:85px}
  ${root} .rc100 .rc1map .mi100{width:66px;height:62px}
  ${root} .rc100 .rc1map small{display:none}
  ${root} .rc100 .rc1info{gap:1px}
  ${root} .rc100 .rc1info>div>.rc-sub{-webkit-line-clamp:2}
  ${root} .rc100 .rc1low{grid-template-columns:1fr 1fr 1.1fr}
  ${root} .rc100 .rc1low .rc1su{grid-template-columns:18px minmax(0,1fr) 36px 22px}
  ${root} .rc100 .rc1suit .rc1su{grid-template-columns:17px minmax(0,1fr) 20px 18px;gap:3px}
  ${root} .rc100 .rc1suit .rc1need{white-space:normal}
  ${root} .rc100 .rc1offr{grid-template-columns:1.04fr 1fr}
  ${root} .rc100 .rc1pit[data-rec98p^="sand|"] .scene457{object-position:center 24%}
}
/* Room beside the text: the home city goes to the panel's lower right, with its name. */
@media(min-width:1700px){
  ${root} .rc100 .rc1prof .rc1left{grid-row:1/3}
  ${root} .rc100 .rc1info{grid-row:1}
  ${root} .rc100 .rc1prof>.rc1map{grid-area:2/2/3/3;flex-direction:row-reverse;justify-content:flex-start;align-self:end}
  ${root} .rc100 .rc1map .mi100{width:104px;height:66px}
  ${root} .rc100 .rc1map small{display:block}
}
/* The Training Yard. Distinguish planned sessions from available ones. */
${root} .y105 :is(.y105cap,.y105sub,.y105advn){color:#d9cbaf}
${root} .y105 .y105cap{font:600 12px/1.2 var(--fr-body);letter-spacing:.105em}
${root} .y105 .y105dt.on{border:1px solid #e3b564}
${root} .y105 .y105doc.idle :is(.y105segs,.y105dt){opacity:1}
${root} .y105 .y105seg:disabled{opacity:.7}
${root} .y105 .y105dt .y105msg:not(.ok){color:#ffcc94}
${root} .y105 .y105chip.out{color:#c8c5ba;background:#0a1c19;border-style:dashed}
${root} .y105 :is(.y105sr.on,.y92r:not(.ro):has(.y92b:not(.plus):enabled)){
  background:linear-gradient(100deg,#503717,#28291e);box-shadow:inset 3px 0 #eabb68;border-radius:4px
}
${root} .y105 .y105sn{color:#ffdc96}
${root} .y105 .y105sh{padding-bottom:7px;border-bottom:1px solid #a7824759}
${root} .y105 .y105bars .y92r{padding:3px 4px 3px 8px}
${root} .y105 .y105bars .y92v b{color:var(--gain457)}
${root} .y105 :is(.y92b,.y105step,.y105arr){width:40px;height:40px;font-size:20px}
${root} .y105 .y105trial .y105art .rm100fr{height:134px}
${root} .y105 [data-y105t=exh] img.scene457{object-position:50% 15%}
${root} .y105 .y105ft .yd76b{padding:6px 12px;min-height:42px;border:1px solid var(--edge457);background:#142b27}
${root} .y105 .y105dtx{overflow-wrap:anywhere}

/* A short action confirmation should not shrink into a tall column over
   the selected fighter. Keep the live game's alert duration and role. */
@media(max-width:760px){
  html.fr452 body:has(#mgrBody :is(.rc100,.y105,.w104,#lu100pop)) #mToast{
    width:max-content;box-sizing:border-box;max-width:94vw;padding:7px 11px;
    top:max(6px,env(safe-area-inset-top));background:#102620;color:#fff4d3;
    border:1px solid #dfb96e;border-radius:5px;line-height:1.2
  }
}
/* Infirmary. Show the status on the action that changed. */
${root} .w104 .w104tabs{display:grid;grid-template-columns:1fr 1fr;padding:5px}
${root} .w104 .w104t{font:400 16px var(--fr-heading);min-height:39px;padding:3px}
${root} .w104 .w104sub{padding:3px 8px 6px;color:#d5c8ae}
${root} .w104 .w104plates{gap:7px;padding:0 6px 6px}
${root} .w104 .v104pb{gap:3px}
${root} .w104 .v104pb>b{font:600 16px/1.05 var(--fr-body)}
${root} .w104 .v104ph{font:600 14px/1.2 var(--fr-body);color:#ffdc95}
${root} .w104 .v104fx{font:13px/1.18 var(--fr-body)}
${root} .w104 .v104why{color:#ffc8ae;font-size:13px}
${root} .w104 .v104pl .v101ok{display:block;color:#c5f3bc;font-weight:700;font-size:14px;line-height:1.15}
${root} .w104 .v104pl .rm100fr{height:81px}
${root} .w104 :is([data-v104p=medic],[data-v104p=heal],[data-v104p=asclepius]) img.scene457{object-position:50% 7%}
${root} .w104 .w104row.on{border-color:#cdac6f;background:#43351f;box-shadow:inset 3px 0 #eabb68}
${root} .w104 .w104tab .rm100tstrip{background:linear-gradient(90deg,#0a1815cc,transparent),${banner('infirm')} center 56%/cover}
${root} .w104 .rm100tstrip>.rm100pic{display:none}

/* Council. The room belongs to the advisor. The portrait, advice, building
   progress and prices remain live. Preserve the bottom sheet's position. */
${root} #lu100pop{
  background:linear-gradient(125deg,#1f3933,#101e1b 68%);color:var(--ink457);
  border:1px solid #c99e62;padding:10px 12px 12px;border-radius:8px;
  box-shadow:0 12px 30px #030906bc,inset 0 0 0 3px #0d1b17
}
${root} #lu100pop>.hd{
  background:linear-gradient(90deg,#091714fa,#0e231eda 46%,#0b221d42 93%),var(--room457) 64% 50%/cover;
  border-bottom:1px solid #cca26599;padding:10px 11px;margin:-8px -10px 8px;gap:0 10px
}
${root} #lu100pop .hd b{font:400 21px/1.1 var(--fr-heading);color:#fff2cd;text-shadow:0 2px 3px #110b05}
${root} #lu100pop .hd small{color:#f4dbac}
${root} #lu100pop .hd .lv{max-width:76%}
${root} #lu100pop .hd .x{height:42px;width:42px;border:1px solid #bf995d;background:#0c201ef5;border-radius:4px;font-size:23px;grid-column:3;grid-row:1 / 4}
${root} #lu100pop .hd :is(.lv,small){grid-column:2}
${root} #lu100pop .does{font-size:14px;color:#f1e5c9;line-height:1.22}
${root} #lu100pop .fx,${root} #lu100pop .lu2r .nx{color:var(--gain457)}
${root} #lu100pop .say{background:#f4e5c6;color:#49331e;opacity:1;border-left:3px solid #d2aa65;border-radius:3px;font:italic 14px/1.28 Georgia,serif;padding:7px 10px}
${root} #lu100pop .say :is(b,.lnk,small){color:#6b291a}
${root} #lu100pop .lu2b{border-top-color:#92724688}
${root} #lu100pop .lu2r{margin:5px 0 0;border:1px solid #82684599;padding:6px 7px;border-radius:4px;background:#0a1917}
${root} #lu100pop .lu2r .t b{font:400 15px/1.15 var(--fr-heading)}
${root} #lu100pop .lu2r .btn{min-width:60px;min-height:44px;justify-content:center}
${root} #lu100pop .lu2r.can .btn:not(:disabled,[data-dis]){
  color:#331c0b;background:linear-gradient(#f6d88e,#dfae61);border-color:#ffe0a6;text-shadow:none
}
${root} #lu100pop .lu2r .btn small{color:inherit}
${root} #lu100pop .bp104bld{font-size:13px;color:#bcf0ba}

@media(max-width:760px){
  ${root} :is(.w104tabs,.rc100 .rc1steps){
    position:sticky;top:0;z-index:8;background:#0b1c19;border-radius:4px;padding:4px;box-shadow:0 3px 5px #07110e47
  }
  ${root} :is(.w104tabs,.rc1steps)[data-person457]::before{
    content:attr(data-person457);grid-column:1/-1;text-align:center;line-height:1.15;
    color:#f6da9c;font:400 15px var(--fr-heading);overflow-wrap:anywhere
  }
  ${root} .rc100 .rc1steps .rc1st,${root} .w104 .w104t{min-height:44px}
  ${root} .rc100 .rc1pit{grid-template-rows:79px auto auto 1fr auto}
  ${root} .rc100 .rc1act{grid-template-rows:87px auto auto 1fr}
  ${root} .rc100 .rc1pit .t2{display:flex;gap:4px;flex-wrap:wrap}
  ${root} .rc100 .rc1pit .t2 .tags{flex:0 0 100%}
  ${root} .rc100 .rc1pit .t1 .rc1gain{position:absolute;top:61px;right:6px;z-index:5}
  ${root} .rc100 .rc1pit .t2 .tags{display:none}
  ${root} .rc100 .rc1champ{left:6px;right:auto}
  ${root} .rc100 .rc1pit .scene457{object-position:50% 35%}
  ${root} .rc100 .rc1steps .rc1st .n{color:inherit}
  ${root} .rc100 :is(#ofWage,#ofBonus,#ofWeeks){min-height:44px}
  ${root} .w104 .w104row{min-height:50px}
  ${root} .y105 :is(.y92b,.y105step,.y105arr){width:44px;height:44px}
  ${root} .y105 .y105chip{min-height:41px;padding:3px 9px}
  ${root} .y105.cp105 .y105drill .y105dt{flex:1 1 auto;min-width:0;gap:6px;padding:6px}
  ${root} .y105.cp105 .y105dt .y105art{display:block;width:30%}
  ${root} .y105.cp105 .y105dt .y105art>.rm100fr{height:78px}
  ${root} .y105 .y105dt .y105nm{font-size:16px}
  ${root} #council83.lu100fz .c83r{display:block;font:600 11px/1.05 var(--fr-body);letter-spacing:0;overflow-wrap:anywhere}
  ${root} #lu100pop{border-radius:10px 10px 0 0;padding-bottom:max(12px,env(safe-area-inset-bottom))}
  ${root} #lu100pop .hd .x{width:44px;height:44px}
}
@media(max-width:370px){
  ${root} .rc100 .rc1steps .rc1st{padding-inline:3px;font-size:14px;gap:3px}
  ${root} .rc100 .rc1steps .rc1st .n{display:none}
  ${root} .y105.cp105 .y105drill .y105dt{flex-direction:column;align-items:stretch}
  ${root} .y105.cp105 .y105dt .y105art{width:100%}
  ${root} .y105.cp105 .y105dt .y105art>.rm100fr{height:58px}
  ${root} .w104 .w104plates{grid-template-columns:minmax(0,1fr)}
}
`;
  document.head.appendChild(style);
})();
