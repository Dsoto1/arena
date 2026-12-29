/* 442 · A fighter's path through the week. The four existing room templates
   request these fragments before mgrPaint, so 330 keeps its input/focus diff.
   No second lineup, assignment, wallet, equipment or save state. */
const Ludus442=(()=>{
  const empty=()=>'',none={lineup:empty,bouts:empty,fromGear:empty,fromBout:empty};
  if(typeof document==='undefined')return none;
  try{if(localStorage.getItem('flavius_ui443off')==='1')return none}catch{}
  const ready=w=>w&&!w.dead&&!w.tutorial&&!MGR.view;
  function schedule(w){
    const n=w?.night;
    if(!ready(w)||!n?.bouts?.length||n.bye||n.selfBye||mw105Off())return [];
    const rows=[];
    for(const i of mw105Seq(n)){
      const b=n.bouts[i];
      if(!b||b.done||!Array.isArray(b.ents))continue;
      for(const id of b.ents)rows.push({id,i,label:mw105Lab(b)||_T('Match Week')});
    }
    return rows;
  }
  function destination(g,room,label,body,i){
    return `<button class="route442" type="button" data-room442="${room}" data-who442="${esc(g.id)}"${i==null?'':` data-bout442="${i}"`} aria-label="${esc(g.name)} · ${esc(label)}" title="${esc(label)}">${body}</button>`;
  }
  const bout=(g,r)=>destination(g,'night',_T('Open Match Week')+' · '+r.label,esc(r.label)+' <span aria-hidden="true">›</span>',r.i);
  const gear=g=>destination(g,'armory',_T('Armory'),esc(_T('Armory')));
  const profile=(g,content)=>destination(g,'roster',_T('Roster'),content||esc(_T('Roster')));
  function bouts(g){
    return schedule(W_()).filter(r=>r.id===g.id).map(r=>bout(g,r)).join('');
  }
  function fromGear(g){
    if(!ready(W_())||!rosterOf(me()).some(p=>p.id===g.id))return '';
    return `<div class="routes442">${profile(g)}${bouts(g)}</div>`;
  }
  function fighter(g,action){
    const name=`<span class="face442" aria-hidden="true">${gArt(g,'xs')}</span><span><b>${esc(g.name)}</b><small>${esc((CLASSES[g.cls]||{}).name||'')} · ${esc(FB90_TXT()[fatBand90(gFat(g))][0])} ${gFat(g)}</small></span>`;
    return `<div class="entry442">${profile(g,name)}${gear(g)}${action}</div>`;
  }
  function lineup(w,pm){
    const rows=schedule(w);
    if(!rows.length)return '';
    const own=new Map(rosterOf(pm).map(g=>[g.id,g]));
    const list=rows.filter(r=>own.has(r.id)).map(r=>fighter(own.get(r.id),bout(own.get(r.id),r))).join('');
    return list?`<section class="slate442"><h3>${esc(_T('Match Week'))} <span>${esc(mw105City(w))}</span></h3>${list}</section>`:'';
  }
  function fromBout(ids,mine){
    if(!ready(W_()))return '';
    const list=ids.filter(id=>mine.has(id)).map(gById).filter(Boolean).map(g=>fighter(g,'')).join('');
    return list?`<div class="team442">${list}</div>`:'';
  }
  /* Route via the actual rail buttons. Leave travel, locks, assignments and
     fight eligibility to Match Week. A link only opens a room or a bout. */
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('#mgrBody :is(.route442,.tk470 [data-room442])'); /* 470: the bouts in the weekly tasks use the same way */
    if(!b||!ready(W_()))return;
    const {room442:room,who442:id,bout442:index}=b.dataset;
    if(!['roster','armory','night'].includes(room)||(id==null?room!=='night':!rosterOf(me()).some(g=>g.id===id)))return;
    const rail=document.querySelector('#mgrBody .mtabs [data-mg="tab"][data-id="'+room+'"]');
    if(!rail||rail.disabled)return;
    e.preventDefault();e.stopPropagation();
    if(room==='roster')MGR.lsel=id;
    if(room==='armory')MGR.ar94=id;
    rail.click();
    /* 17 may await the tab action. Resolve against the newly painted room,
       with a fresh target after Match Week expands a collapsed card. */
    requestAnimationFrame(()=>{
      if(MGR.tab!==room)return;
      const root=document.getElementById('mgrBody');
      const selector=room==='night'?'[data-mw105t="'+Number(index)+'"]':room==='armory'?'.ar94g.on':'.rm100pp';
      const el=root?.querySelector(selector);
      if(!el)return;
      if(room==='night'&&el.getAttribute('aria-expanded')==='false')el.click();
      const target=root.querySelector(selector);
      if(!target)return;
      if(room==='roster')target.tabIndex=-1;
      target.focus({preventScroll:true});
      if(room==='night')target.closest('.mw105b')?.scrollIntoView({block:'start'});
      else target.scrollIntoView({block:'nearest',inline:'nearest'});
    });
  },true);
  const sheet=document.createElement('style');
  sheet.id='mgr442';
  sheet.textContent=`
/* Nav remains usable when a custom or high contrast palette is selected. */
#mgrBody .route442{
  color:var(--gold2);font:500 14px/1.1 var(--body);background:var(--panel2);
  border:1px solid var(--line2);border-radius:4px;padding:6px 9px;min-height:32px;cursor:pointer;
  text-align:left;overflow-wrap:anywhere;transition:background-color .15s,border-color .15s
}
#mgrBody .route442:hover{background:var(--panel);border-color:var(--gold)}
#mgrBody .route442:focus-visible,#mgrBody .rm100pp:focus-visible{outline:2px solid var(--gold2);outline-offset:1px}
#mgrBody .routes442,.team442{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
#mgrBody .team442{padding:0 8px}
.team442 .entry442{flex:1 1 280px}
.slate442{margin:16px 1px 6px;padding:12px;background:var(--panel);border-radius:4px;border:1px solid var(--line2)}
.slate442 h3{margin:0 0 6px;display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap;font:400 17px var(--display);color:var(--gold2);letter-spacing:.05em}
.slate442 h3 span{font:500 13px var(--body);color:var(--muted);letter-spacing:.07em;text-transform:uppercase}
.entry442{display:flex;gap:5px;align-items:center;padding:5px 0;flex-wrap:wrap}
.entry442+.entry442{border-top:1px solid var(--line2)}
#mgrBody .entry442 [data-room442=roster]{flex:1 1 145px;display:flex;gap:9px;align-items:center;padding:3px;border-color:transparent;background:none;color:var(--bone);min-width:0}
#mgrBody .entry442 [data-room442=roster]:is(:focus-visible,:hover){border-color:var(--gold);color:var(--gold2)}
.entry442 .face442{width:34px;height:40px;flex:none;display:grid;place-items:center;border:1px solid var(--gold);border-radius:16px 16px 3px 3px;overflow:hidden}
.entry442 .face442>*{width:100%!important;height:100%!important;display:block}
.entry442 .face442 svg,.entry442 .face442 img{width:100%;height:100%;object-fit:cover}
.entry442 b{font-size:16px;display:block}
.entry442 small{color:var(--muted);display:block;font-size:13px;margin-top:3px}
.entry442 [data-room442=night] span{font:17px/1 var(--display);margin-left:3px}
@media(max-width:600px){
  #mgrBody .entry442 [data-room442=roster]{flex-basis:100%}
  #mgrBody .route442{min-height:36px}
  #mgrBody .entry442 .route442{flex-grow:1;text-align:center}
  #mgrBody .entry442 [data-room442=roster]{text-align:left}
  .slate442{padding:9px}
}
/* The existing title labels the dialog. Set it into the house banner. */
.bronze440 #mboxEl:has(#mgrBody .mhead){
  background:radial-gradient(ellipse at top,#50301e5c,transparent 65%),linear-gradient(#1a120ff7,#140f0bf5),url("assets/parchment.webp") center / 620px;
}
.bronze440 #mboxEl:has(#mgrBody .mhead) #mTitle{
  display:flex;align-items:center;gap:11px;margin:0 1px 8px;font:400 16px/1.05 var(--display);letter-spacing:.13em;color:#dfbd81
}
.bronze440 #mboxEl:has(#mgrBody .mhead) #mTitle::after{content:"";height:1px;flex:1;background:linear-gradient(90deg,#aa7843,#92613817)}
.bronze440 #mgrBody{
  --rim442:#866037;--line442:#765635;--sub442:#dac4a6;--red442:linear-gradient(#973d24,#682315);
  --depth442:inset 0 0 0 2px #21160f,inset 0 0 0 3px #ac743854,0 3px 7px #0c060443;
  --wood442:linear-gradient(115deg,#332319,#201711 88%)
}
.bronze440 #mgrBody>div:has(>.mhead){
  background:linear-gradient(102deg,#8b301fce,#432019ed 29%,#271a13f7 55%),url("assets/parchment.webp") center / 480px;
  box-shadow:var(--depth442);border:1px solid #b48b52;border-radius:5px;
  padding:10px 15px;margin:0 0 12px!important;gap:8px 12px!important;
}
.bronze440 #mgrBody>div:has(>.mhead)>.portrait{
  display:grid;place-items:center;width:46px!important;height:59px!important;
  border:1px solid #ecbd72;border-radius:24px 24px 3px 3px;
  background:#29180d;overflow:hidden;box-shadow:0 0 0 2px #2c160b,0 3px 4px #0b070569;flex:none
}
.bronze440 #mgrBody>div:has(>.mhead)>.portrait svg{width:100%;height:100%}
.bronze440 #mgrBody>div:has(>.mhead)>.flagchip{margin:0 5px;box-shadow:0 1px 7px #0c0605}
.bronze440 #mgrBody>div:has(>.mhead)>div:not(.mhead){min-width:min(235px,60%)!important}
.bronze440 #mgrBody>div:has(>.mhead)>div:not(.mhead)>div:first-child{
  font-size:clamp(19px,1.7vw,26px)!important;line-height:1.1;letter-spacing:.03em;text-shadow:0 2px #210c08;
  overflow-wrap:anywhere;color:#ffe4ac!important
}
.bronze440 #mgrBody>div:has(>.mhead) .rc-sub{color:#ead4bd;font:400 14px/1.16 var(--body);margin-top:4px}
.bronze440 #mgrBody .mhead.badges{gap:0;align-items:stretch;max-width:100%;margin:0;scrollbar-width:thin}
.bronze440 #mgrBody .mhead>.badge{
  font:500 14px/1.2 var(--body);border:1px solid #9a72415e;border-radius:0;padding:7px 8px;
  background:#150e0b96;display:inline-flex;align-items:center;gap:4px
}
.bronze440 #mgrBody .mhead>.badge:first-child{color:#ffdf92;font-size:16px;border-radius:4px 0 0 4px}
.bronze440 #mgrBody .mhead>.badge:last-child{border-radius:0 4px 4px 0}
.bronze440 #mgrBody .mhead>.badge.ledger{outline:none;box-shadow:inset 0 -2px #c7964a;cursor:pointer}
.bronze440 #mgrBody .mhead>.badge.ledger:is(:hover,:focus-visible){background:#634327;outline:2px solid #ffdc81;outline-offset:-2px}
.bronze440 #mgrBody .mtabs.rail{
  background:linear-gradient(110deg,#2a1c13,#1b130f);border:1px solid var(--rim442);border-radius:4px;
  box-shadow:var(--depth442);scrollbar-color:#906138 transparent;scrollbar-width:thin
}
.bronze440 #mgrBody .mtabs.rail .railhd{background:#160f0cc9;color:#dfb974;letter-spacing:.11em;font:500 12px var(--body);border-top-color:#664629}
.bronze440 #mgrBody .mtabs.rail .railgrp button:not(.railhd){font:500 16px/1.1 var(--body);color:#f1dfc2}
.bronze440 #mgrBody .mtabs.rail .railgrp button:not(.railhd):hover{background-color:#69432155;color:#ffdc8b}
.bronze440 #mgrBody .mtabs.rail button.on:not(.railhd){
  background:linear-gradient(105deg,#762d1d,#4d2016)!important;color:#ffe6ab!important;
  box-shadow:inset 3px 0 #e4b65d,inset 0 1px #b77a4c,inset 0 -1px #936238;text-shadow:0 1px 1px #2a0e0c
}
.bronze440 #mgrBody :is(.btn.endwk,#mClose.sq105){font:400 16px var(--display);border-radius:4px;letter-spacing:.03em}
.bronze440 #mgrBody #mClose.sq105{
  background:var(--wood442);color:#f9dfaa;border:1px solid #ab7845;text-shadow:none;box-shadow:var(--depth442)
}
.bronze440 #mgrBody #mClose.sq105:hover{border-color:#f1c573;color:#fff3bb}
.bronze440 #mgrBody .roomhd{border:1px solid #af844a;border-radius:4px;box-shadow:0 3px 8px #140a08,inset 0 0 0 2px #402411}
.bronze440 #mgrBody .roomhd .roomttl b{letter-spacing:.04em}
.bronze440 #mgrBody .lu100ban .lu100sh{background:linear-gradient(90deg,#1c1210ef,#2917106b 60%,#180f0a20)}
.bronze440 #mgrBody .lu100mw:not(.stone){
  background:linear-gradient(107deg,#913620eb,#561e16f5),url("assets/parchment.webp") center / 380px;
  border-radius:4px;box-shadow:var(--depth442);border:1px solid #d5a559
}
.bronze440 #mgrBody .lu100mw:not(.stone):hover{border-color:#ffe389;filter:brightness(1.12)}
.bronze440 #mgrBody .lu100mw .days{gap:5px}
.bronze440 #mgrBody .lu100mw .days .bc{border-radius:3px}
.bronze440 #mgrBody #desk99.lu100tasks{
  background:linear-gradient(98deg,#f5e7c7c9,#f5e8cdde),url("assets/parchment.webp") center / 450px;
  box-shadow:inset 0 0 0 2px #fae7b9,inset 0 0 0 3px #996c36ab,inset 0 0 36px #64350e3d,0 3px 9px #0e0805;
  border-color:#8f6536;border-radius:5px
}
.bronze440 #desk99.lu100tasks .dk99hd{border-bottom:1px solid #9c6d3888;padding-bottom:9px}
.bronze440 #desk99.lu100tasks .dk99row{border-color:#8e622c5c;padding-block:9px}
.bronze440 #desk99.lu100tasks .dk99row button:not(.dk99x){border-radius:4px}
.bronze440 #desk99 .slate442{
  background:linear-gradient(133deg,#392518fa,#20150ffd),url("assets/parchment.webp") center / 340px;
  border:1px solid #84572c;box-shadow:var(--depth442);padding:13px 16px
}
.bronze440 #mgrBody .slate442 h3{border-bottom:1px solid #97704099;padding:0 0 9px}
.bronze440 #mgrBody .slate442 .route442[data-room442=night],.bronze440 #mgrBody .routes442 .route442[data-room442=night]{
  background:var(--red442);color:#ffebbf;border-color:#bb8852
}
.bronze440 #mgrBody .entry442 small{color:#d3bc9f}
.bronze440 #mgrBody .route442:not(:first-child):hover{filter:brightness(1.25)}
.bronze440 #mgrBody .lu100tiles .lu100t{border-color:var(--rim442);border-radius:5px;box-shadow:var(--depth442)}
.bronze440 #mgrBody .lu100t:not(.wide) .cap{background:var(--wood442);border-top:1px solid var(--rim442)}
.bronze440 #mgrBody .lu100tiles button.lu100t:is(:hover,:focus-visible){border-color:#ecc377;filter:brightness(1.12)}
.bronze440 #mgrBody .lu100t .cap small{color:var(--sub442)}
.bronze440 #mgrBody :is(.rm100list,.rm100p,.rm100tab,.y105p,.y105doc,.w104pl,.ar94stage,.mw105b,.mw105wk,.rc1tb,.rc100g .card2){
  background:var(--wood442);border:1px solid var(--line442);border-radius:5px;box-shadow:inset 0 1px #f1c5860f,0 2px 7px #0b060549
}
.bronze440 #mgrBody .rm100pp{background:linear-gradient(120deg,#63301b9c,#211710ef),url("assets/parchment.webp") center / 330px}
.bronze440 #mgrBody .rm100p .rm100ph,.bronze440 #mgrBody :is(.r104gh,.rm100lhd,.rm100lh){color:#e2c083}
.bronze440 #mgrBody .r104gh{border-top-color:#946632;background:#17100d7a}
.bronze440 #mgrBody :is(.rm100lr,.ar94g,.y105row).on{background:linear-gradient(90deg,#77301e,#431f16);box-shadow:inset 3px 0 #e4ac58;color:#ffe8bd}
.bronze440 #mgrBody .ar94av{
  background:var(--arch440,none) center / min(100%,178px) 100% no-repeat,linear-gradient(90deg,#140d09,#4c3119,#140d09);
  padding-block:18px 11px
}
.bronze440 #mgrBody .ar94av>svg{filter:drop-shadow(0 2px 2px #1b0e08c9)}
.bronze440 #mgrBody .ar94hand{border-color:#c9965e96}
.bronze440 #mgrBody .ar94wr:not(.dmg,.sel){background:#1d130e;border-color:#855d39}
.bronze440 #mgrBody .mw105b.mine{border-color:#a88045;box-shadow:inset 3px 0 #d6a654}
.bronze440 #mgrBody .mw105b.open>.a1ev{background:linear-gradient(90deg,#4b2f1c,#281910)}
.bronze440 #mgrBody .mw105b.mine.open>.a1ev{background:linear-gradient(90deg,#5f261a,#331912)}
.bronze440 #mgrBody .mw105wk{box-shadow:var(--depth442)}
.bronze440 #mgrBody button:focus-visible{outline:2px solid #f1c370;outline-offset:-2px}
@media(max-width:960px){
  .bronze440 #mgrBody .mhead{width:100%;flex-wrap:nowrap;overflow-x:auto}
  .bronze440 #mgrBody .mhead>.badge{flex-shrink:0}
}
@media(max-width:600px){
  .bronze440 #mgrBody>div:has(>.mhead){padding:8px;gap:6px 10px!important}
  .bronze440 #mgrBody>div:has(>.mhead)>.portrait{width:36px!important;height:46px!important}
  .bronze440 #mgrBody>div:has(>.mhead)>.flagchip{width:29px;height:29px;margin:0}
  .bronze440 #mgrBody .mhead>.badge{padding:6px;font-size:13px}
  .bronze440 #mgrBody .mhead>.badge:first-child{font-size:14px}
  .bronze440 #mgrBody .mtabs.rail .railgrp button:not(.railhd){font-size:14px}
  .bronze440 #mgrBody :is(.btn.endwk,#mClose.sq105){font:500 14px var(--body);letter-spacing:0}
  .bronze440 #mgrBody #desk99 .slate442{padding:9px}
  .bronze440 #mgrBody .lu100mw .days{gap:2px}
  .bronze440 #mgrBody .ar94av{background-size:min(100%,143px) 100%,100% 100%;padding-block:16px 8px}
}
`;
  document.head.appendChild(sheet);
  return {lineup,bouts,fromGear,fromBout};
})();
