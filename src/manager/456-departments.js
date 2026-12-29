/* 456 · Painted rooms. Only the current room's decorative background is requested.
   Keep the game's compact headers, portrait medallions, host, standings, actions
   and counts. Do not rebuild a room or attach work to the arena's draw loop. */
(()=>{
  if(typeof document==='undefined')return;
  try{if(localStorage.getItem('flavius_art456off')==='1')return}catch{}
  const img=key=>'url("'+assetURL('ludus456_'+key+'.webp')+'")';
  // Centre the illustration in the space between the title and that room's
  // particular controls. The last number is the vertical crop of the painting.
  const compact=[
    ['roster','b73-roster',52,52,8],
    ['armory','b73-armory',61,62,53],
    ['recruit','b73-recruit',58,59,88],
    ['infirm','infirm',38,34,49],
    ['practice','yard',40,41,10],
    ['exch','b73-exch',50,52,60],
    ['news','b73-news',55,62,20],
    ['league','b73-league',33,37,48],
    ['imp','b73-imp',58,60,53],
    ['trophy','b73-trophy',58,56,44],
    ['sched','b73-sched',53,56,43],
    ['me','b73-me',65,66,64]
  ];
  const root='html.fr452 #mgrBody';
  const painted=compact.map(([key,cls,x,w,cut])=>
    root+' .roomhd.'+cls+'{--view456:'+img(key)+';--center456:'+x+'%;--span456:'+w+'%;--cut456:'+cut+'%}'
  ).join('\n');
  const strip=root+' .roomhd:is('+compact.map(([,cls])=>'.'+cls).join(',')+')';
  const style=document.createElement('style');
  style.id='departments456';
  style.textContent=painted+`
/* Full-width backgrounds and softer edges for the shorter room strips.
   The old illustrations stay mounted behind the paintings so existing room
   upgrades, map logic and custom colour schemes can keep using their nodes. */
${strip}{
  isolation:isolate;background:#101e1d;border-color:#ac885981
}
${strip}>:is(.rm100bimg,.lu2ban,.wb105pic,svg){opacity:.075}
${strip}::after{
  content:"";position:absolute;z-index:1;pointer-events:none;inset:0 auto 0 var(--center456);
  width:var(--span456);transform:translateX(-50%);
  background:var(--view456) center var(--cut456)/cover no-repeat;
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 29%,#000 79%,transparent);
  mask-image:linear-gradient(90deg,transparent,#000 29%,#000 79%,transparent)
}
${strip} .roomttl{text-shadow:0 1px 3px #050e0d,0 0 6px #041311}
${strip} :is(.wd100rt,.roomstat,.hc105,.hc106inj,.b73wk,.w104bx,.v104cap){isolation:isolate}
${strip} .roomttl :is(b,h2,.sub,span){text-shadow:0 1px 3px #020605,0 0 7px #030d0a}
${strip} .roomttl .sub{color:#f6e7c3}
${root} .roomhd.b73-league::after{opacity:.92}

/* Reclaim the space of an empty event-chip row. Limit the longer League
   caption to two lines within the existing 74 px desktop header. */
${root} .roomhd.mw105slim .mw105r1>.mw105chips:empty{display:none}
@media(min-width:1001px){
  ${root} .roomhd.b73-league::after{
    background:linear-gradient(178deg,transparent 24%,#071512a8 62%,#071512bb),
      var(--view456) center var(--cut456)/cover no-repeat
  }
  ${root} .roomhd.infirm::after{
    -webkit-mask-image:linear-gradient(90deg,transparent,#0003 27%,black 42%,black 79%,transparent);
    mask-image:linear-gradient(90deg,transparent,#0003 27%,black 42%,black 79%,transparent)
  }
}
@media(min-width:1100px){
  ${root} .roomhd.b73-league .roomttl .sub{
    font-size:12px;line-height:13px;white-space:normal;max-height:26px;
    display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical
  }
}
/* The real world map, week card, route and travel controls stay interactive. */
${root} .roomhd.lu100ban>.lu100sh{
  background:linear-gradient(90deg,#091914da,#10201cd2 21%,#0b141665 39%,#0715125c 47%,#071512 59%),
    ${img('ludus')} left center/auto 103% no-repeat
}
/* One row high and wide: the painting reaches as far as the shade does, so its edge and the old city drawing never show. */
@media(min-width:1251px){
  ${root} .roomhd.lu100ban>.lu100sh{background-size:auto,max(60%,640px) auto;background-position:0 0,left 42%}
}
${root} .roomhd.lu100ban>.lu100tt{
  text-shadow:0 1px 4px #040a08,0 0 8px #061511
}
${root} .roomhd.mw105ban.b73-night::before{
  z-index:1;
  -webkit-mask-image:linear-gradient(90deg,black 64%,#0009 95%);
  mask-image:linear-gradient(90deg,black 64%,#0009 95%);
  background:linear-gradient(90deg,#0b1a17ed,#0e1b18bd 25%,#140d090e 50%,#09181699 71%,#081814d1),
    ${img('night')} center 64%/cover no-repeat
}
${root} .roomhd.mw105ban .mw105L{color:#fff0d3;text-shadow:0 1px 3px #000,0 0 5px #060c08}
${root} .roomhd.mw105ban :is(.mw105wk,.mw105L){z-index:2}

/* The four shortcut tiles still carry their actual game data and upgrade pips.
   Let the Council keep its individual advisor portraits. */
${root} .lu100tiles .k-team .art .sc100{object-position:62% center}
${root} .lu100tiles .k-school .art .sc100{object-position:68% center}
${root} .lu100tiles .k-armory .art .sc100{object-position:66% center}
${root} .lu100tiles .k-promote .art .sc100{object-position:65% center}
${root} .lu100tiles .k-adv>.art.frieze{
  background:linear-gradient(0deg,#070e0dd6,#07110f20 66%),${img('council')} center/100% 100% no-repeat
}
${root} .lu100tiles .k-adv>.art.frieze::before{content:none}
${root} #council83.lu100fz .c83r{color:#e2c68d;text-shadow:0 1px 3px #000}
${root} .lu100tiles .k-promote .house456{
  display:block;position:absolute;bottom:6px;right:7px;z-index:2;padding:2px 8px;
  border:1px solid #e7b86c95;border-radius:2px;background:#441913e8;color:#ffdfa2;
  font:400 12px var(--fr-heading);letter-spacing:.1em
}
${root} .lu100tiles .lu100t .pips{background:#0b1b18d4;border:1px solid #efcda561}
${root} .lu100tiles .lu100t .pips i:not(.on){border-color:#caaa72}

/* On the welcome screen the right side of the painting frames the new lanista. */
html.fr452 #modal #mgrBody:has(>.mbtns>[data-mg=create])>p:first-child{
  background:linear-gradient(90deg,#0d1b19f7 2%,#10221fee 45%,#10211fc9 63%,transparent 76%),
    ${img('start')} 59% 42%/cover no-repeat
}
@media(max-width:1000px){
  ${strip}::after{left:62%;width:78%;opacity:.82}
  ${root} .roomhd:is(.infirm,.yard,.b73-league)::after{left:46%;opacity:.55}
}
@media(max-width:760px){
  ${strip}::after{
    left:0;right:0;transform:none;width:auto;opacity:1;
    background:var(--view456) 26% var(--cut456)/cover no-repeat;
    -webkit-mask-image:linear-gradient(90deg,transparent,#0003 44%,#0008 65%,#000f 88%,#000c);
    mask-image:linear-gradient(90deg,transparent,#0003 44%,#0008 65%,#000f 88%,#000c)
  }
  ${root} .roomhd:is(.infirm,.yard,.b73-league)::after{left:0;opacity:.92}
  ${root} .roomhd.b73-night.mw105ban::before{
    -webkit-mask-image:none;mask-image:none;
    background:linear-gradient(105deg,#091614cd,#09161452 68%),
      ${img('night')} 61% top/auto 54% no-repeat,linear-gradient(180deg,transparent 46%,#0b1e1a 56%)
  }
  ${root} .roomhd.lu100ban>.lu100sh{
    background:linear-gradient(90deg,#081914df,#071b19a1 44%,#07181426 96%),
      ${img('ludus')} 60% 20%/auto 74% no-repeat
  }
  ${root} .roomhd.lu100ban .lu100tt{min-width:0}
  ${root} .roomhd:is(.b73-roster,.b73-armory,.yard,.b73-me,.infirm) .roomttl>span,
  ${root} .roomhd:is(.b73-news,.b73-imp) .roomttl .sub{
    max-width:75%;white-space:normal;font-size:12px;line-height:1.12
  }
  ${root} .roomhd.cp105ban.infirm>.roomttl{flex:1 1 calc(100% - 64px)}
  ${root} .roomhd.cp105ban.infirm>.hc105{margin-left:0}
  ${root} .roomhd.cp105ban.infirm>.hc106inj{margin-left:auto}
  ${root} .roomhd.b73-recruit::after{background-position:34% 72%}
  ${root} .roomhd.b73-recruit .hc105{background-color:#12201dd9}
  ${root} .roomhd.b73-roster::after{background-size:116% auto;background-position:0 9%}
  ${root} .roomhd.yard::after{background-position:45% 0}
  ${root} .roomhd.b73-me::after{background-position:39% 56%}
  ${root} .roomhd.lu100ban>.lu100tt,${root} .roomhd.b73-night .mw105L{text-shadow:0 1px 4px #000}
  ${root} .roomhd.cp105ban.infirm>.roomttl b{font-size:17px;white-space:normal}
  ${root} .roomhd.cp105ban:is(.infirm,.b73-recruit)>.roomttl>span,
  ${root} .roomhd.b73-league .roomttl .sub{white-space:normal;line-height:1.16;font-size:12px}
}
@media(max-width:740px){
  html.fr452 #modal #mgrBody:has(>.mbtns>[data-mg=create])>p:first-child{
    background:linear-gradient(180deg,transparent 66px,#10211f 132px),
      ${img('start')} 70% top/auto 135px no-repeat,#10211f;padding-top:119px
  }
}
`;
  document.head.appendChild(style);
})();
