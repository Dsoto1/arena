/* 452 · Common controls. The palette follows 443. Leave custom themes,
   game state, data attributes, dialog order and button actions to their owners. */
(()=>{
  if(typeof document==='undefined')return;
  // Named by the control, never by a user's label or a translated string.
  const marks={
    general:'M4 3l4 1 12 12-3 3L5 7zM14 20l7-7m-3 5 3 3M4 20l4-4m-5-3 7 7M5 16l4-4m3-3 5-5 4-1-1 4-5 5',
    help:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4m-2-3v-6',
    pieces:'M2 4h20v13H2zM12 17v4m-5 0h10',
    crowd:'M3 8a9 3 0 1 1 18 0v9a9 3 0 1 1-18 0zM3 8a9 3 0 0 0 18 0M8 11v8m8-8v8M12 11v9',
    themes:'M12 21a9 9 0 1 1 9-9c0 4-6 0-7 4-.5 2 3 5-2 5zM8 10h1M7 14h1m4-7h1m3 2h1',
    audio:'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 6q6 6 0 12',
    access:'M14 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0M3 8l9 2 9-2M12 10v4l-5 8m5-8 5 8',
    data:'M3 5h18l1 5H2zM4 10v10h16V10m-11 4h6',
    chars:'M6 12C0 1 22-2 20 12l-4 1v8l-4-3v-7h-2v7l-4 3zM5 8h14',
    classes:'M4 4l8 2 8-2v8c0 5-5 9-8 10-3-1-8-5-8-10zM8 11l2 1m4 0 2-1m-6 6h4',
    npcs:'M5 16Q12 4 19 16c3 6-3 6-7 4-4 2-10 2-7-4zM4 8a2 2 0 1 0 .01 0M9 3a2 2 0 1 0 .01 0M15 3a2 2 0 1 0 .01 0M20 8a2 2 0 1 0 .01 0',
    'gear:w':'M21 3l-1 5L9 19l-4-4L16 4zM4 12l8 8m-6-2-3 3',
    'gear:a':'M3 5l9-2 9 2v6c0 4-4 8-9 11-5-3-9-7-9-11zM12 6v12',
    events:'M4 7h16v14H4zM8 3v7m8-7v7M4 12h16m-12 4h2m4 0h2',
    flags:'M4 22V3c6-3 9 4 16 0v10c-7 4-10-3-16 0',
    trophies:'M6 3h12v5a6 6 0 1 1-12 0zM6 5H2q0 6 5 6m11-6h4q0 6-5 6M12 14v5m-5 2h10',
    tokens:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM8 12l4-5 4 5-4 5z',
    lanistas:'M2 21h20M5 18h14M6 16V9m6 7V9m6 7V9M2 7h20L12 2z',
    tourneys:'M5 3v6h14V3m-7 6v6m-4 6v-6h8v6',
    spect:'M1 12q11-15 22 0-11 15-22 0zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    rosters:'M3 3h14v14H3zM21 7v14H7m0-14h6m-6 5h6',
    cohorts:'M11 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20v-2q5-10 11 0v2M15 4a4 4 0 0 1 0 8m0 1q6 0 7 7',
    sponsors:'M12 2l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
    names:'M3 21l1-5L17 3l4 4L8 20zM14 6l4 4M4 16l4 4M15 21h6',
    specials:'M4 6h16v5q-4 1 0 3v5H4v-5q4-2 0-3zM14 6v13'
  };
  // Keep the original glyph available to users of the alternate presets.
  // 304a renames the Banners tab by its full label, glyph included, so do it
  // before the glyph is wrapped. Stay on railTabs: 15 cuts a nested page by
  // the length of this row.
  const tabs=railTabs;
  railTabs=function(){
    let result=tabs.apply(this,arguments);
    if(!result.includes('sttabs'))return result;
    if(typeof ins100On==='function'&&ins100On())result=result.split(_T('🚩 Banners')).join(_T('🛡 Insignia'));
    return result.replace(/(<button\b[^>]*data-st="tab"[^>]*data-v="([^"]+)"[^>]*>)(\p{Extended_Pictographic}\uFE0F?)/gu,
      (all,tag,key,glyph)=>Object.hasOwn(marks,key)?tag+'<span class="sticon452">'+glyph+'</span>':all);
  };
  const pictures=Object.entries(marks).map(([id,d])=>{
    const src='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+d+'" fill="none" stroke="black" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"/></svg>';
    return 'html.fr452 #studio [data-st="tab"][data-v="'+id+'"],html.fr452 .s98-rail [data-stab="'+id+'"]{--glyph452:url("data:image/svg+xml,'+encodeURIComponent(src)+'")}';
  }).join('\n');
  const sheet=document.createElement('style');
  sheet.id='interface452';
  const face=(family,file,weight)=>'@font-face{font-family:'+family+';font-style:normal;font-weight:'+weight+
    ';font-display:swap;src:url("'+assetURL(file+'-latin-'+weight+'-normal.woff2')+'") format("woff2")}';
  /* i18n:skip-begin · font names */
  sheet.textContent=pictures+face('Marcellus','marcellus-sc',400)+[400,500,700].map(w=>face('Alegreya','alegreya-sans',w)).join('')+/* i18n:skip-end */`
html.fr452{
  --fr-heading:Marcellus,Georgia,serif; --fr-body:Alegreya,system-ui,sans-serif;
  --fr-deep:#0d1a19; --fr-panel:#142523; --fr-panel2:#1b302d;
  --fr-line:#937749; --fr-rule:#ad91505c; --fr-gold:#dbb171; --fr-text:#fff1cf; --fr-muted:#cebea2;
  --fr-primary:linear-gradient(178deg,#b53b29,#942b21 48%,#681e15);
  --fr-rim:inset 0 0 0 3px #762316,inset 0 0 0 4px #efc67765,0 3px 8px #09040142;
  --fr-secondary:linear-gradient(175deg,#203330,#142320); --fr-warning:#ffb39c;
  --fr-selected:linear-gradient(130deg,#483923,#332d21);
  --fr-background:linear-gradient(145deg,#213631,#101d1c 76%);
}
/* Keep interface variables local. In particular the canvas reads THEME
   and the root variables, and the designer's colour swatches own theirs. */
html.fr452 :is(#mainMenu,#modal,.ask76bg,.verask,.mreturn){
  --ink:var(--fr-deep);--panel:var(--fr-panel);--panel2:var(--fr-panel2);
  --line2:#60563c;--line:#514a36;--bone:var(--fr-text);--muted:var(--fr-muted);
  --dim:#bba98c;--gold:var(--fr-gold);--gold2:#ffe2a3;
  --body:var(--fr-body);--display:var(--fr-heading);
}
html.fr452 #modal{background:#020807ba;color:var(--fr-text);font-family:var(--fr-body)}
html.fr452 #modal #mboxEl,html.fr452 :is(.ask76,.verask){
  background:var(--fr-background);color:var(--fr-text);border-color:var(--fr-line);
  box-shadow:inset 0 0 0 4px #14211f,inset 0 0 0 5px #92724669,0 18px 56px #0009
}
html.fr452 #modal.full #mboxEl{background:var(--fr-deep);box-shadow:none;border-color:var(--fr-rule)}
html.fr452 #modal:not(.full) #mboxEl{border-radius:8px}
html.fr452 #modal #mTitle{
  font-family:var(--fr-heading);color:var(--fr-text);text-shadow:none;letter-spacing:.025em;
  border-color:var(--fr-rule)
}
html.fr452 #modal.full #mTitle{background:linear-gradient(105deg,#223935,#11201d)}
html.fr452 #modal :is(#mClose,#mPeek):not(.saveq){
  background:#152522;color:var(--fr-gold);border:1px solid var(--fr-rule);
  box-shadow:none;text-shadow:none;border-radius:50%
}
html.fr452 #modal #mboxEl #mClose:not(.saveq){
  background:#152522!important;border:1px solid var(--fr-rule)!important;border-radius:9px;
  box-shadow:none!important;color:var(--fr-gold)!important
}
/* 368 moves Home into the setup row and sizes it to match Begin Event. */
html.fr452 #modal #mboxEl #mClose:not(.saveq,.pn105home){width:38px;height:38px}
html.fr452 #modal #mboxEl #mClose:not(.saveq):hover{border-color:var(--fr-gold)!important}
html.fr452 #modal #mClose.saveq{color:var(--fr-text);background:#162824;border:1px solid var(--fr-rule);border-radius:4px;box-shadow:none}
html.fr452 #modal :is(#mClose,#mPeek):hover{border-color:var(--fr-gold);color:white}
html.fr452 #modal #mBtns{border-color:var(--fr-rule)}
html.fr452 :where(#modal,.ask76bg,.verask) :is(select,textarea,input:not([type]),input:is([type=text],[type=number],[type=search],[type=password],[type=email])){
  color:var(--fr-text);background-color:#0f1e1b;border-color:#8c744e;border-radius:4px;color-scheme:dark
}
html.fr452 #modal :is(input,select,textarea):focus-visible{outline:2px solid #f9cc79;outline-offset:2px}
html.fr452 #modal :is(input[type=radio],input[type=checkbox],input[type=range]){accent-color:#bd492e}
html.fr452 :where(#modal,.ask76bg,.verask) :is(input,textarea)::placeholder{color:#bdad96;opacity:.93}
/* Scope compact controls to known interactive text buttons. No blanket
   button reset on equipment, maps, cards, previews, flags or token art. */
html.fr452 :is(#modal,.ask76bg,.verask,.mreturn) :where(.btn,.sb100,.s98-btn,.st77f):not([style*="background"]):not(.pick439),
html.fr452 :is(.mreturn,.ask76bg .btn){
  border:1px solid #917440a8;border-radius:4px;background:var(--fr-secondary);
  color:var(--fr-text);text-shadow:none;box-shadow:inset 0 1px #ffdaa30b,0 1px 2px #0002;
  transition:background-color .12s,border-color .12s,transform .1s
}
html.fr452 :is(#modal,.ask76bg) .btn.sd100{
  border:1px solid var(--fr-rule);border-radius:4px;background:var(--fr-secondary);
  color:var(--fr-text);box-shadow:0 1px 2px #03090840;text-shadow:none;font-family:var(--fr-heading)
}
html.fr452 :is(#modal,.ask76bg) :is(.btn.sd100,.sb100) :is(small,.lab small){
  font:500 15px/1.18 var(--fr-body)!important;letter-spacing:0;color:var(--fr-muted)!important;opacity:1;text-shadow:none
}
html.fr452 :is(#modal,.ask76bg) :is(.btn.sd100,.sb100) :is(.t,.lab){color:inherit;text-shadow:none}
html.fr452 :is(#modal,.ask76bg,.verask) :is(.btn,.sb100):is(.primary,.pri,.sd100p):not(.pick439){
  background:var(--fr-primary);border-color:#d8a660;color:#fff1cc;text-shadow:none;box-shadow:var(--fr-rim)
}
html.fr452 :is(#modal,.ask76bg) :is(.primary,.pri,.sd100p) small{color:#f9dfb8!important}
html.fr452 :is(#modal,.ask76bg) :is(.sb100,.btn.sd100,.btn[data-rst84],#studio .btn.primary,#onl .btn[data-onl])::before,
html.fr452 :is(#modal,.ask76bg) :is(.sb100,.btn.sd100,.btn[data-rst84],#studio .btn.primary,#onl .btn[data-onl])::after{content:none}
html.fr452 :is(#modal,.ask76bg,.verask) :is(.btn,.sb100):is(.red,.danger,.sd100d,[data-rst84],[data-onl=leave]){
  border:1px solid #c07058!important;background:#351e19!important;box-shadow:none!important;color:var(--fr-warning)!important
}
html.fr452 #modal :is(.seg,.tabrow,.s98-seg,.hub76tabs){border-color:var(--fr-rule)}
html.fr452 #modal :is(.seg,.s98-seg) button:not(.on){background:var(--fr-panel);color:var(--fr-muted);border-color:var(--fr-rule)}
html.fr452 #modal :is(.seg button,.s98-seg button,.tabrow button,.btn,.s98-rail button,.rail button):is(.on,[aria-selected=true],[aria-pressed=true]){
  color:#ffe4ab;background:var(--fr-selected);border-color:var(--fr-gold);box-shadow:inset 0 -2px var(--fr-gold);text-shadow:none
}
html.fr452 :is(#modal,.ask76bg,.verask) :is(.btn,.sb100,.s98-btn,.st77f):disabled{
  color:#b2b7ae!important;border-color:#ffffff26!important;background:#14201f!important;
  cursor:not-allowed;opacity:1;filter:none!important;box-shadow:none!important;text-shadow:none!important;transform:none!important
}
html.fr452 #modal :is(.btn,.sb100):disabled :is(.t,small,svg){color:#b2b7ae!important}
html.fr452 #modal :is(#studio .st77f>span,#studio .sticon452,.s98-rail button .ic){
  flex:none;display:inline-block;vertical-align:middle;min-width:0;width:19px;height:19px;
  font-size:0;mask:var(--glyph452) center/contain no-repeat;background-color:var(--fr-gold)
}
html.fr452 #modal #studio .sticon452{margin-right:5px;width:17px;height:17px;vertical-align:-3px}
html.fr452 #modal #studio .st77f>span{width:26px;height:26px}
html.fr452 #modal #studio .st77fgrid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr))}
html.fr452 #modal #studio .st77fgrid .st77f{min-height:78px;gap:14px;padding:14px;justify-content:flex-start;text-align:left}
html.fr452 #modal #studio .intro77{font:400 20px var(--fr-heading);color:var(--fr-gold);margin:12px 0}
html.fr452 #modal .s98-rail .grp [aria-hidden=true]{display:none}
html.fr452 #modal .s98-rail .grp{color:var(--fr-gold);font:700 13px var(--fr-body);letter-spacing:.14em}
html.fr452 #modal .s98-rail button{font:500 17px/1.2 var(--fr-body)}
html.fr452 #modal .s98-ldd,html.fr452 #modal .s98-row,.fr452 #modal .s98-card{border-color:var(--fr-rule)}
html.fr452 #modal .s98-card,html.fr452 #modal .tac98-tabs,html.fr452 #modal .s98 input.s98-sw:not(:checked){background:#10201d}
html.fr452 #modal .sb100.dan{background:linear-gradient(#45261e,#301d19);border-color:#ad6953;color:var(--fr-warning)}
html.fr452 #modal .sb100:is(.pri,.dan) .t{background:none;-webkit-text-fill-color:currentColor;filter:none;text-shadow:none;color:inherit}
@media(max-width:740px){
  html.fr452 #modal #studio .st77fgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  html.fr452 #modal #studio .st77fgrid .st77f{gap:7px;padding:8px;min-height:62px;font-size:16px}
  html.fr452 #modal #studio .st77f>span{width:21px;height:21px}
  html.fr452 #modal .s98-rail button{font-size:14px}
}
/* Play now, Manager, multiplayer and the nested menu tablets. The game
   still owns the swipe handle, routing, back stack and disabled states. */
html.fr452 body.sub100 #mainMenu{transform:none;filter:brightness(.88);transition:none}
html.fr452 #modal.sand100{background:#030906bc}
html.fr452 #modal.sand100 #mboxEl{background:var(--fr-background);border:1px solid #bd975d;padding:23px 26px 17px}
html.fr452 #modal.sand100 #mboxEl::before,html.fr452 #modal.sand100 #mboxEl::after{content:none}
html.fr452 #modal.sand100 #mTitle{font:400 28px/1.13 var(--fr-heading);padding:0 42px 14px 0;border-bottom:1px solid var(--fr-rule);margin:0}
html.fr452 #modal.sand100 #mTitle svg,html.fr452 #modal .sb100>svg{fill:var(--fr-gold);color:var(--fr-gold);filter:none}
html.fr452 #modal.sand100 #mBody{margin:12px 0;color:var(--fr-muted)}
html.fr452 #modal.sand100 #mBody .rc-sub{font:500 16px/1.23 var(--fr-body);color:var(--fr-muted)!important;text-shadow:none}
html.fr452 #modal.sand100 #mBtns{gap:9px;background:none;box-shadow:none;border:0;padding:0}
html.fr452 #modal.sand100 #mBtns .sb100{
  background:var(--fr-secondary);color:var(--fr-text);box-shadow:none;border:1px solid var(--fr-rule);
  min-height:56px;padding:2px 14px;gap:13px;letter-spacing:.005em
}
html.fr452 #modal.sand100 #mBtns .sb100.pri{background:var(--fr-primary);border-color:var(--fr-gold);box-shadow:var(--fr-rim)}
html.fr452 #modal.sand100 .sb100 .lab .t{font:400 19px/1.1 var(--fr-heading);letter-spacing:0;color:inherit;background:none;filter:none;text-shadow:none}
html.fr452 #modal.sand100 .sb100.half .lab .t{font-size:17px}
html.fr452 #modal.sand100 .sand100ft .seal{color:var(--fr-muted)}
html.fr452 #modal.sand100 .grab100{background:#ab9163}
html.fr452 #modal.sand100 .sand100back{background:transparent;border-color:transparent;box-shadow:none;color:var(--fr-gold);min-height:40px}
html.fr452 #modal.sand100 .sand100back .t{background:none;color:inherit;text-shadow:none;filter:none}
/* Settings, Tactics, libraries, Studio and side rails. */
html.fr452 #modal :is(#s98,#tac98,.s98-main,.tac98-main,#studio,#onl,.rail,.railmain,.railbody,.railpage){background-color:var(--fr-deep);color:var(--fr-text)}
html.fr452 #modal :is(.s98-hd,.s98-foot,.s98-rail,.tac98-hd,.tac98-rail,.s98-row,.railhd,.railgrp,.st77f,.hub76tabs){background:#172a27;color:var(--fr-text);border-color:var(--fr-rule)}
html.fr452 #modal :is(.s98-rail .grp,.s98-row.sub,.s98-group,.s98-section,.s98-row .s98-select,.rail,.railbody){background:#10201e;border-color:var(--fr-rule)}
html.fr452 #modal :is(.s98-rail .grp,.railhd,.s98-hd h2,.tac98-hd h2){color:var(--fr-gold)}
html.fr452 #modal #studio .st77first{background:transparent;border:0;box-shadow:none}
html.fr452 #modal #studio .st77f{font:500 17px/1.15 var(--fr-body);color:var(--fr-text);background:var(--fr-secondary);border:1px solid var(--fr-rule);border-radius:5px}
html.fr452 #modal :is(.rail,.s98-rail) button:not(.on):hover{background-color:#ffffff0b;color:var(--fr-text)}
html.fr452 #modal :is(.s98-sw:checked,.s98-ck:checked){border-color:var(--fr-gold)}
html.fr452 #modal :is(.s98,.tac98) .s98-sw:checked{background:#732a21}
html.fr452 #modal :is(.s98-rail,.s98-row,.tac98,.rail) button{line-height:1.22}
@media(hover:hover){
  html.fr452 :is(#modal,.ask76bg,.verask) :is(.btn,.sb100,.s98-btn,.st77f):enabled:hover{
    border-color:#dbb171!important;filter:brightness(1.13);transform:none
  }
}
html.fr452 :is(#modal,.ask76bg,.verask) :is(.btn,.sb100,.s98-btn,.st77f):enabled:active{box-shadow:inset 0 2px 12px #04070662;transform:translateY(1px)}
@media(max-width:600px){
  html.fr452 #modal.sand100 #mboxEl{padding:10px 17px 13px;border-radius:14px 14px 0 0}
  html.fr452 #modal.sand100 #mTitle{font-size:23px;padding-bottom:9px}
  html.fr452 #modal.sand100 #mBody{margin:8px 0}
  html.fr452 #modal.sand100 #mBtns .sb100{min-height:48px;padding:1px 12px}
  html.fr452 #modal.sand100 .sb100 .lab .t{font-size:17px}
  html.fr452 #modal.sand100 #mBtns{gap:6px}
  html.fr452 #modal.sand100 .sand100ft{margin-top:6px}
}
html.fr452.sd100rm :is(#modal,#mainMenu,.ask76bg) button,
html.fr452 body.calm :is(#modal,#mainMenu,.ask76bg) button{transform:none!important;transition:none!important}
@media(prefers-reduced-motion:reduce){html.fr452 :is(#modal,#mainMenu,.ask76bg) button{transition:none!important;transform:none!important}}
`;
  document.head.appendChild(sheet);
})();
