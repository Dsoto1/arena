/* 453 · Front door. Keep the real menu, the running vignette, Continue,
   the resume warning, credits, tray handlers and language switches. The
   gallery uses one offline render at a time, independent of board quality. */
(()=>{
  if(typeof document==='undefined')return;
  const menu=document.getElementById('mainMenu');
  if(!menu)return;
  const glyphs={
    play:'M4 3l4 1 12 12-3 3L5 7zM14 20l7-7m-3 5 3 3M4 20l4-4m-5-3 7 7M5 16l4-4m3-3 5-5 4-1-1 4-5 5',
    manager:'M2 21h20M4 18h16M6 16V9m4 7V9m4 7V9m4 7V9M2 7h20L12 2z',
    multi:'M2 20v-2c0-5 11-5 11 0v2M11 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M15 5a3.5 3.5 0 0 1 1 7m0 2c4 0 6 1 6 4v2',
    studio:'M3 21l1-5L17 3l4 4L8 20zM14 6l4 4M4 16l4 4M15 21h6',
    tut:'M12 7C9 4 5 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 3v14',
    annals:'M6 3h13a2 2 0 0 1 2 2v2h-4M17 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2h10v2a2 2 0 0 0 2 2M6 17V5a2 2 0 0 1 2-2M9 8h5m-5 4h4',
    rules:'M4 21l5-5m-5 0 5 5m7-10 5 5m-5 0 5-5M3 11c7 1 13-1 15-8m-6 0h6v6',
    saves:'M3 5h18l1 5H2zM4 10v10h16V10m-11 4h6',
    settings:'M9 4l1-2h4l1 2 2 1 2-1 2 3-1 2 1 2 2 1-1 3-2 1-1 2v2l-3 1-2-1-2 2-3-1-1-2-2-1-2 1-2-3 1-2-2-2 1-3 2-1 1-3 2 1zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
  };
  const icons=Object.entries(glyphs).map(([key,path])=>{
    const mark='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+path+'" fill="none" stroke="black" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const attr=key==='tut'?'data-mm82':'data-mm';
    /* i18n:skip-begin · a style rule */
    return 'html.fr452 #mainMenu button['+attr+'="'+key+'"]{--mark:url("data:image/svg+xml,'+encodeURIComponent(mark)+'")}';
    /* i18n:skip-end */
  }).join('\n');
  const gallery=document.createElement('figure');
  gallery.id='aulus453';
  const circles=[244,249,278,282,310].map(r=>'<circle cx="320" cy="320" r="'+r+'" opacity=".57"/>').join('');
  const ticks=Array.from({length:80},(_,i)=>'<g transform="rotate('+i*4.5+' 320 320)"><path d="M320 12V'+(i%5?18:32)+'" opacity=".65"/><path d="M310 48v12h12v-7h-7v3h3m4 4h8V48h-20" opacity=".58"/><path d="M320 80v'+(i%5?32:60)+'" opacity=".17"/></g>').join('');
  const handle=dir=>'<button type="button" data-turn="'+dir+'" aria-label="'+esc(_T('Rotate')+' · '+(dir===1?_T('Right'):_T('Left')))+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(dir===1?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')+'"/></svg></button>';
  gallery.innerHTML='<svg class="halo453" viewBox="0 0 640 640" aria-hidden="true">'+circles+ticks+'</svg>'+
    '<div class="ground453"></div><img alt="Aulus" width="640" height="781" draggable="false" decoding="async">'+
    /* i18n:skip · a name */'<figcaption>'+handle(-1)+'<div><strong translate="no">Aulus</strong><span>'+esc(_T('Axe'))+' &amp; '+esc(_T('Shield'))+'</span></div>'+handle(1)+'</figcaption>';
  const figure=gallery.querySelector('img');
  const angles=['cover','view45','view90','view135','view180','view-135','view-90','view-45'];
  let index=0;
  function show(angle){
    index=angle;
    figure.src=assetURL('menu452_'+angles[index]+'.webp');
  }
  figure.onerror=()=>{
    if(index)show(0);
    else gallery.classList.add('lost453');
  };
  gallery.addEventListener('click',event=>{
    const control=event.target.closest('[data-turn]');
    if(control)show((index+Number(control.dataset.turn)+angles.length)%angles.length);
  });
  // Do not request menu art during a direct resume or with a custom palette.
  function first(){
    if(!menu.hidden&&document.documentElement.classList.contains('fr452')){
      ready.disconnect();
      show(0);
    }
  }
  const ready=new MutationObserver(first);
  ready.observe(menu,{attributes:true,attributeFilter:['hidden']});
  ready.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  menu.appendChild(gallery);
  first();
  const sheet=document.createElement('style');
  sheet.id='gallery453';
  sheet.textContent=icons+`
#aulus453{display:none}
html.fr452 #mainMenu:not([hidden]){
  --w453:min(78%,452px);--gap453:clamp(7px,1.16vh,11px);
  display:grid!important;grid-template-columns:minmax(0,min(46%,705px)) minmax(0,min(54%,828px));
  grid-template-rows:repeat(5,auto);justify-content:center;justify-items:center;align-content:safe center;align-items:center;
  gap:0;padding:30px 16px;isolation:isolate;overflow:auto;
  background:radial-gradient(ellipse at 24% 20%,#1d3331,transparent 55%),linear-gradient(135deg,#11201f,#081210 65%);
}
html.fr452 #mainMenu::after{
  content:"";position:fixed;inset:11px;pointer-events:none;z-index:4;
  border:1px solid #bb985c73;outline:1px solid #ad915037;outline-offset:4px
}
html.fr452 #mainMenu::before{
  content:"";position:fixed;pointer-events:none;inset:0 0 0 31%;z-index:-1;
  background:linear-gradient(0deg,#07100f 0%,transparent 39%),radial-gradient(ellipse at 56% 48%,#9b5b2d70 5%,transparent 60%),
    radial-gradient(ellipse at 55% 33%,#9b7939aa 0,#4f3c24a3 38%,#261f1599 50%,transparent 75%);
  mask-image:linear-gradient(90deg,transparent,black 33%)
}
html.fr452 #mainMenu .mmsub{display:none}
html.fr452 #mainMenu .mmlogo{
  grid-column:1;grid-row:1;width:clamp(176px,min(24vw,32vh),320px);margin:0 0 8px;
  filter:drop-shadow(1px 5px 5px #070907b8)
}
html.fr452 #mainMenu .mmed{
  grid-column:1;grid-row:2;display:flex;align-items:center;gap:14px;width:var(--w453);
  color:var(--fr-gold);font:500 13px var(--fr-body);letter-spacing:.22em;animation:none;text-shadow:none;
  margin:0 0 clamp(16px,3.7vh,34px)
}
html.fr452 #mainMenu .mmed:before,html.fr452 #mainMenu .mmed:after{content:"";height:1px;flex:1;background:linear-gradient(to right,transparent,#a88853)}
html.fr452 #mainMenu .mmed:after{transform:rotate(180deg)}
html.fr452 #mainMenu .mmbtns.mm98{
  grid-column:1;grid-row:3;width:var(--w453);max-width:100%;padding:0;gap:var(--gap453);margin:0
}
html.fr452 #mainMenu .mmbtns.mm98 .btn:is(.ss98,.mmcont76){
  --sz453:21px;--h453:clamp(50px,7.3vh,69px);--ic453:26px;position:relative;
  gap:17px;justify-content:flex-start;align-items:center;padding:8px 20px!important;
  font:400 var(--sz453)/1.13 var(--fr-heading)!important;letter-spacing:.013em;
  border:1px solid #b8975f69!important;background:var(--fr-secondary)!important;box-shadow:inset 0 1px #ffdaa309,0 2px 4px #0002!important;
  color:var(--fr-text)!important;border-radius:4px!important;text-shadow:none!important;filter:none;
  height:auto;min-height:var(--h453);min-width:0;white-space:normal;text-align:left;
  margin:0!important;transition:border-color .14s,transform .1s,background-color .14s;opacity:1
}
html.fr452 #mainMenu .mmbtns.mm98 .btn.primary{
  background:var(--fr-primary)!important;border-color:#d9a962!important;box-shadow:var(--fr-rim)!important
}
html.fr452 #mainMenu .mmbtns.mm98 .btn[data-mm=continue] small{
  display:block!important;max-width:100%;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;
  text-align:left;font:500 15px var(--fr-body);color:#fce3b6
}
html.fr452 #mainMenu .mmbtns.mm98 .ss98 .mm98t{
  background:none;color:inherit;-webkit-text-fill-color:currentColor;filter:none;
  text-overflow:clip;overflow:visible;overflow-wrap:anywhere;min-width:0;text-shadow:none
}
html.fr452 #mainMenu .mmbtns.mm98 .ss98>svg{display:none}
html.fr452 #mainMenu .mmbtns.mm98 .ss98:before{
  content:"";position:static;flex:none;display:block;inset:auto;z-index:auto;box-shadow:none;
  border:0;border-radius:0;background:var(--fr-gold);width:var(--ic453);height:var(--ic453);
  mask:var(--mark) center/contain no-repeat
}
html.fr452 #mainMenu .mmbtns.mm98 .primary.ss98:before{background:#ffe0a1}
html.fr452 #mainMenu .mmbtns.mm98 .ss98:after{content:none}
html.fr452 #mainMenu .mmbtns.mm98 .ss98:is(.ss98-play,.ss98-mgr,.ss98-mp):after{
  content:"";position:static;inset:auto;width:9px;height:9px;flex:none;
  margin-left:auto;box-shadow:none;background:none;border:solid #e0b978;border-width:1.5px 1.5px 0 0;
  transform:rotate(45deg);border-radius:0
}
html.fr452 #mainMenu .mmbtns.mm98 .ss98.ss98-mp:after{transform:rotate(135deg)}
html.fr452 #mainMenu .mmbtns.mm98 .ss98.ss98-mp[aria-expanded=true]:after{transform:rotate(-45deg)}
html.fr452 #mainMenu .mmbtns.mm98 .ss98.ss98-half,
html.fr452 #mainMenu .mmbtns.mm98 .ss98.ss98-tab,
html.fr452 #mainMenu .mmbtns.mm98 .ss98.ss98-sub{
  --h453:50px;--sz453:18px;--ic453:22px;gap:9px;justify-content:center;padding:6px 7px!important;text-align:center;
  font:500 var(--sz453)/1.14 var(--fr-body)!important;letter-spacing:0
}
html.fr452 #mainMenu .mmbtns.mm98 .ss98.ss98-tab{
  --h453:58px;--sz453:16px;--ic453:23px;flex-direction:column;gap:5px;padding:3px!important;
  background:transparent!important;box-shadow:none!important;border-color:transparent!important
}
html.fr452 #mainMenu .mmbtns.mm98>button.ss98-tab{grid-column:span 3!important}
html.fr452 #mainMenu .mmbtns.mm98>.mmrow{grid-column:span 6!important;gap:var(--gap453)}
html.fr452 #mainMenu .mmbtns.mm98>.mmrow [data-mm=saves]{order:-1}
html.fr452 #mainMenu .mmbtns.mm98:after{
  content:"";order:6;grid-column:span 12;height:1px;background:var(--fr-rule);margin:8px 0 1px
}
html.fr452 #mainMenu .mmbtns.mm98 .tray100p{
  background:#0d1b19;box-shadow:none;border:1px solid var(--fr-rule);border-radius:4px;padding:6px
}
html.fr452 #mainMenu .mmbtns.mm98 .tray100p .ss98-sub{--h453:44px;--sz453:16px;background:#1d332e!important}
html.fr452 #mainMenu .mmbtns.mm98 .tray100p .ss98-sub:before,html.fr452 #mainMenu .mmbtns.mm98 .tray100p .ss98-sub:after{content:none}
html.fr452 #mainMenu .mmbtns.mm98 .ss98[aria-expanded=true]{background:var(--fr-selected)!important;border-color:var(--fr-gold)!important}
html.fr452 #mainMenu #mmRes102{background:var(--fr-panel);border-color:var(--fr-line);order:-1}
html.fr452 #mainMenu #mmRes102 .r102-txt{overflow-wrap:anywhere}
html.fr452 #mainMenu #mmRes102 .r102-acts{
  display:grid;grid-template-columns:minmax(0,1fr) 44px;flex:1 1 244px;min-width:0;max-width:100%
}
html.fr452 #mainMenu #mmRes102 .r102-acts .btn{
  min-width:0;min-height:44px;height:auto;padding:6px 8px;white-space:normal;overflow-wrap:anywhere;
  font:500 17px/1.15 var(--fr-body)
}
html.fr452 #mainMenu #mmRes102 [data-r102=back]{background:var(--fr-primary);border-color:var(--fr-gold);color:var(--fr-text)}
html.fr452 #mainMenu #mmRes102 [data-r102=forget]{background:#301f19;color:var(--fr-warning)}
html.fr452 #mainMenu #mmCv{grid-row:4;grid-column:1;width:min(246px,65%);height:auto;aspect-ratio:1240/340;max-width:95%;margin:3px auto 0}
html.fr452 #mainMenu .mmfoot{grid-row:5;grid-column:1;color:#bdaf94;font:500 14px var(--fr-body);margin:8px auto 0;text-align:center}
html.fr452 #mainMenu .mmfoot button{color:var(--fr-gold)}
html.fr452 #mainMenu #aulus453{
  grid-column:2;grid-row:1/6;display:flex;flex-flow:column;align-items:center;justify-content:center;
  position:relative;isolation:isolate;width:100%;min-width:0;pointer-events:none;margin:0
}
html.fr452 #aulus453 .halo453{
  width:min(52vw,87vh,805px);position:absolute;left:50%;top:39%;transform:translate(-50%,-50%);
  opacity:.69;z-index:-1;stroke-width:1;stroke:#e6b35e;fill:none;
  mask-image:linear-gradient(#000 30%,transparent 93%)
}
html.fr452 #aulus453 .ground453{position:absolute;top:78%;width:100%;height:19%;background:radial-gradient(ellipse at center,#b2874c68,transparent 60%);transform:translateY(-40%)}
html.fr452 #aulus453 img{position:relative;z-index:1;object-fit:contain;height:min(70vh,55vw,780px);width:100%;margin-top:-6%;filter:drop-shadow(10px 14px 14px #0609088a);user-select:none}
html.fr452 #aulus453 figcaption{display:grid;grid-template-columns:46px 1fr 46px;align-items:center;text-align:center;width:min(78%,410px);margin-top:1.6vh;z-index:2;pointer-events:auto}
html.fr452 #aulus453 figcaption strong{display:block;color:var(--fr-text);font:400 clamp(28px,4vh,45px) var(--fr-heading);letter-spacing:.075em}
html.fr452 #aulus453 figcaption span{font:500 16px var(--fr-body);letter-spacing:.07em;color:#dec29a}
html.fr452 #aulus453 button{display:grid;place-items:center;background:#0f1916a8;border:1px solid var(--fr-rule);border-radius:100%;height:46px;width:46px;padding:0;cursor:pointer}
html.fr452 #aulus453 button svg{width:22px;height:22px;fill:none;stroke:var(--fr-gold);stroke-linecap:round;stroke-width:1.6}
html.fr452 #mainMenu #aulus453.lost453{visibility:hidden}
@media(hover:hover){
  html.fr452 #mainMenu .mmbtns.mm98 .btn:is(.ss98,.mmcont76):hover,
  html.fr452 #mainMenu #aulus453 button:hover{transform:none;filter:brightness(1.17);border-color:var(--fr-gold)!important}
}
html.fr452 #mainMenu .mmbtns.mm98 .btn:is(.ss98,.mmcont76):active{transform:translateY(2px);box-shadow:inset 0 3px 12px #07090885!important}
@media(max-height:760px) and (min-width:761px){
  html.fr452 #mainMenu .mmlogo{width:195px}
  html.fr452 #mainMenu .mmbtns.mm98 .btn.ss98{--h453:47px}
  html.fr452 #mainMenu #mmCv{width:184px}
}
@media(max-width:980px){
  html.fr452 #mainMenu:not([hidden]){--w453:91%}
  html.fr452 #mainMenu .mmbtns.mm98 .btn.ss98-half{--sz453:16px;gap:6px}
}
@media(max-width:760px){
  html.fr452 #mainMenu:not([hidden]){
    --w453:100%;--art453:min(64vw,clamp(193px,32svh,306px));padding:22px max(23px,env(safe-area-inset-right)) 26px;
    grid-template-columns:minmax(0,504px);grid-template-rows:var(--art453) auto auto auto;
    align-content:safe center;overflow-x:hidden
  }
  html.fr452 #mainMenu:before{inset:0 0 auto -18%;height:55%;mask-image:linear-gradient(0deg,transparent,black 65%)}
  html.fr452 #mainMenu .mmlogo{grid-row:1;width:min(51%,210px);margin:0 0 22px;justify-self:start}
  html.fr452 #mainMenu .mmed{grid-row:1;width:52%;font-size:10px;gap:4px;letter-spacing:.11em;margin:0;justify-self:start;transform:translateY(min(15vw,66px))}
  html.fr452 #mainMenu #aulus453{grid-column:1;grid-row:1;justify-self:end;align-self:center;width:52%;height:100%;margin-top:-14px}
  html.fr452 #aulus453 img{height:100%;width:min(132%,calc(100% + 36px));margin:0 2% 0 0}
  html.fr452 #aulus453 .halo453{width:min(146%,calc(100% + 36px));top:50%}
  html.fr452 #aulus453 figcaption{display:none}
  html.fr452 #mainMenu .mmbtns.mm98{grid-row:2;min-width:0;max-width:100%;gap:9px}
  html.fr452 #mainMenu .mmbtns.mm98 .btn.ss98{--sz453:20px;--h453:clamp(50px,7.4svh,63px)}
  html.fr452 #mainMenu .mmbtns.mm98 .btn.ss98-half{--sz453:16px;--h453:49px;--ic453:20px}
  html.fr452 #mainMenu .mmbtns.mm98 .btn.ss98-tab{--sz453:15px;--h453:54px}
  html.fr452 #mainMenu #mmCv{grid-row:3;width:217px}
  html.fr452 #mainMenu .mmfoot{grid-row:4;font-size:13px}
}
@media(max-width:360px){
  html.fr452 #mainMenu .mmbtns.mm98 .btn.ss98-half{--sz453:15px;gap:4px;padding-inline:4px!important}
  html.fr452 #mainMenu .mmbtns.mm98 .btn.ss98-tab{--sz453:14px}
}
@media(max-height:480px) and (orientation:landscape){
  html.fr452 #mainMenu:not([hidden]){grid-template-columns:minmax(0,500px);grid-template-rows:auto auto auto auto;--w453:100%;padding-block:20px}
  html.fr452 #mainMenu #aulus453,html.fr452 #mainMenu .mmed{display:none}
  html.fr452 #mainMenu .mmlogo{width:132px;justify-self:center;margin:0 auto 8px}
  html.fr452 #mainMenu .mmbtns.mm98{grid-row:2}
  html.fr452 #mainMenu #mmCv{grid-row:3}
  html.fr452 #mainMenu .mmfoot{grid-row:4}
}
`;
  document.head.appendChild(sheet);
})();
