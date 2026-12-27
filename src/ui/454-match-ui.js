/* 454 · Match controls and player board. Keep the original touch geometry,
   printed equipment, player colours, action states and responsive grid. */
(()=>{
  if(typeof document==='undefined')return;
  const sheet=document.createElement('style');
  sheet.id='match454';
  // Render the three static, aria-labelled controls with a common line weight.
  // Keep the sound control's own stateful icon and all translated captions.
  const icon=path=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+path+'" fill="none" stroke="black" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>')+'")';
  sheet.textContent=`
html.fr452 :is(header.bar,.layout,#ppTabs){
  --display:var(--fr-heading);--body:var(--fr-body);
  --rule454:#b8975f61;
  --band454:linear-gradient(112deg,#263f38,#172a27);
  --press454:var(--fr-secondary);
  --picked454:var(--fr-selected);
}
html.fr452 body{background-color:var(--fr-deep)}
html.fr452 :is(header.bar,.layout,#ppTabs){font-family:var(--fr-body)}
html.fr452 header.bar{
  background:linear-gradient(105deg,#1b312d,#0a1716 65%);
  border-bottom-color:var(--fr-line);box-shadow:inset 0 -3px #0c1716,inset 0 -4px #bb985c40
}
html.fr452 header.bar :is(.navdrawer,.seg,.btn,.chip:not(.rulechip,.yes,.no)){
  color:var(--fr-text);background:var(--fr-panel);border-color:var(--rule454);
  border-radius:4px;box-shadow:inset 0 1px #fff6da0b;
}
html.fr452 header.bar .navdrawer{border-color:var(--fr-line);background:var(--fr-deep)}
html.fr452 header.bar .seg :is(.lbl,button){background:var(--fr-panel);color:var(--fr-muted);border-color:var(--rule454)}
html.fr452 header.bar .seg button.on{color:#ffe2a5;background:var(--picked454)}
html.fr452 header.bar :is(.btn,.seg button):enabled:hover{background:#2c433c;border-color:var(--fr-gold);color:#fff}
html.fr452 header.bar .btn.primary{background:var(--fr-primary);border-color:var(--fr-gold)}
@media (forced-colors:none){
  html.fr452 #btnMenu{--mark454:${icon('M2 21h20M4 18h16M6 16V9m4 7V9m4 7V9m4 7V9M2 7h20L12 2z')}}
  html.fr452 #btnMSave{--mark454:${icon('M3 5h18l1 5H2zM4 10v10h16V10m-11 4h6')}}
  html.fr452 #btnSettings{--mark454:${icon('M9 4l1-2h4l1 2 2 1 2-1 2 3-1 2 1 2 2 1-1 3-2 1-1 2v2l-3 1-2-1-2 2-3-1-1-2-2-1-2 1-2-3 1-2-2-2 1-3 2-1 1-3 2 1zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0')}}
  html.fr452 header.bar .iconbtn:is(#btnMenu,#btnMSave,#btnSettings){
    position:relative;color:transparent;text-shadow:none
  }
  html.fr452 header.bar .iconbtn:is(#btnMenu,#btnMSave,#btnSettings)::before{
    content:"";position:absolute;inset:0;background-color:var(--fr-gold);pointer-events:none;
    -webkit-mask:var(--mark454) center/19px no-repeat;mask:var(--mark454) center/19px no-repeat
  }
}
html.fr452 .canvas-wrap:not(.turntint){border-color:var(--fr-line);box-shadow:0 0 0 2px #0c1716,0 0 0 3px #ad895339}
html.fr452 #turnInd,html.fr452 .canvas-wrap .caption div{
  color:var(--fr-text);background:#0e1b19ee;border-top-color:var(--fr-line);
  border-bottom-color:var(--fr-line);border-right-color:var(--fr-line)
}
html.fr452 #turnInd.you{border-block-color:var(--fr-gold);border-right-color:var(--fr-gold)}
html.fr452 #turnInd .ph{color:#efce92}
html.fr452 #hover{color:var(--fr-muted)}
html.fr452 .arena-col>.logbar,html.fr452 #arenaDrawer,html.fr452 #hintDock .hintbox{
  color:var(--fr-text);background:var(--fr-panel);border-color:var(--rule454);box-shadow:inset 0 1px #ffe1a41a
}
html.fr452 .arena-col>.logbar #log{background:#0d1918}
html.fr452 .arena-col>.logbar .loghead,html.fr452 #hintDock .hintbox h4{color:var(--fr-gold)}
html.fr452 #cTools .btn:not(.primary),html.fr452 #arenaDrawer .drawhead{background:#142523f5;border-color:var(--fr-line)}
html.fr452 #cTools .btn.on,html.fr452 #cTools .btn:enabled:hover{background:var(--picked454);border-color:var(--fr-gold)}

/* Field and stands share the bronze selection rule with the phone tabs. */
html.fr452 #sideTabs,html.fr452 body.phoneP2 #ppTabs{
  background:var(--fr-deep);border-color:var(--rule454);box-shadow:none
}
html.fr452 #sideTabs [data-sidetab],html.fr452 body.phoneP2 #ppTabs button{
  color:var(--fr-muted);border-color:var(--rule454);background:var(--fr-deep)
}
html.fr452 #sideTabs [data-sidetab]:hover,html.fr452 body.phoneP2 #ppTabs button:hover{
  background:var(--fr-panel);color:var(--fr-text)
}
html.fr452 #sideTabs [data-sidetab]:is([aria-selected=true],.on),html.fr452 body.phoneP2 #ppTabs button.on{
  background:var(--picked454);color:#ffe4ae;box-shadow:inset 0 -2px var(--fr-gold)
}
html.fr452 body.phoneP2 aside.side{background:var(--fr-deep)}
html.fr452 .side :is(.rostergrp,.standspane,#npcPanel){
  background:var(--fr-panel);border-color:var(--rule454);border-radius:4px
}
html.fr452 .side .roster .rc{
  background:var(--fr-deep);border-color:var(--rule454);border-left-color:var(--pc)
}
html.fr452 .side .roster .rc:is(.cur,:hover,:focus-visible){
  background:#2d2a1f;border-color:var(--fr-gold);border-left-color:var(--pc)
}

/* A coloured sash identifies the fighter. Keep the owner's original niche
   and every token intact. Only the frame and surrounding labels change. */
html.fr452 #board{
  --rim:var(--fr-line);--etch:var(--fr-gold);--muted-panel:var(--fr-muted);
  --light:var(--fr-text);--hairline:#c7a26542;
  color:var(--fr-text);background:linear-gradient(125deg,#203730,#10201e 57%,#122521);
  border-radius:5px;box-shadow:inset 0 0 0 3px var(--fr-deep),inset 0 0 0 4px #b8975f42
}
html.fr452 #board .pb-head{
  background:var(--band454);
  background:linear-gradient(105deg,color-mix(in srgb,var(--pc) 57%,#171713),color-mix(in srgb,var(--pc) 17%,#0e1b19) 93%);
  border-color:#0c1513;border-bottom-color:var(--fr-line);box-shadow:inset 0 1px #ffd88b35
}
html.fr452 #board .pb-head .pname{color:#ffedc3;letter-spacing:.022em}
html.fr452 #board .pb-head .pcls{color:#f5e5c6}
html.fr452 #board .pb-head .seatchip{background:#0e1a19b8;color:#ffe9bd;border-color:#cbac737d}
html.fr452 #board .pb-head .seatchip:hover{background:var(--picked454);border-color:var(--fr-gold)}
html.fr452 #board .econ,html.fr452 #board .locs{
  background:#0d1918;border-color:var(--rule454);box-shadow:none
}
html.fr452 #board .econ>.stat{border-inline-end-color:var(--hairline);box-shadow:none}
html.fr452 #board .econ>.stat>span,html.fr452 #board .econ>.stat>b span{color:#e1c18b}
html.fr452 #board .locs .loc{background:#132421}
html.fr452 #board .locs .loc:is(:hover,:focus-visible,.linked440){
  background:var(--picked454);box-shadow:inset 2px 0 var(--fr-gold)
}
html.fr452 #board .loc .seg7 i:not(.h,.a,.low){background-color:#34423b}
html.fr452 #board>.sect{color:#f2cf93}
html.fr452 #board .warms .warm{
  background:var(--press454);border-color:var(--rule454);box-shadow:inset 0 1px #fff1ca15
}
html.fr452 #board .warms .warm:hover{border-color:var(--fr-gold)}
html.fr452 #board .warms .warm.used,html.fr452 #board .warms .wchip{background:var(--fr-deep)}
html.fr452 #board .warms .wchip{border-color:var(--rule454)}

html.fr452 #board .items>.item:not(.mf){background:var(--fr-deep);color:var(--fr-text)}
html.fr452 #board .items>.item em{color:var(--fr-muted)}
html.fr452 :is(#board,#rosterGrp,#npcPanel,.logbar) .btn:not(.primary,.on){
  background:var(--press454);border-color:var(--rule454);color:var(--fr-text)
}
html.fr452 :is(#board,#rosterGrp,#npcPanel,.logbar) .btn:not(.primary):enabled:hover{
  background:var(--picked454);border-color:var(--fr-gold)
}

/* The active phase, selected action and command to end a turn are distinct.
   Keep the original targeting colours and any event-specific overrides. */
html.fr452 #actions.bar98{
  --ink441:var(--fr-text);--rim441:var(--fr-line);
  background:linear-gradient(125deg,#1d332f,var(--fr-panel));box-shadow:inset 0 0 0 2px var(--fr-deep),inset 0 0 0 3px #b8975f42
}
/* Apple's engine only. Measured on a Mac: with the inset lines alone every new log line costs 57 ms a frame, with an outer shadow behind them 17, even
   a clear one (441's frame had one). Why is not known. No pixel changes. Keep it when this frame is restyled; docs/known-issues.md. */
@supports (-webkit-hyphens:none){
  html.fr452 #actions.bar98{
    box-shadow:inset 0 0 0 2px var(--fr-deep),inset 0 0 0 3px #b8975f42,0 4px 15px transparent
  }
}
html.fr452 #actions.bar98 .rail96{
  background:var(--fr-deep);border-color:var(--rule454);box-shadow:none
}
html.fr452 #actions.bar98 .ph96:not(.done,.now){color:var(--fr-muted);box-shadow:inset 0 -2px #325249}
html.fr452 #actions.bar98 .ph96.done:hover{background:var(--band454)}
html.fr452 #actions.bar98 .ph96.p3.now{
  background:var(--picked454);color:#ffe4ae;box-shadow:inset 0 -2px var(--fr-gold);text-shadow:none
}
html.fr452 #actions.bar98 .acts.grid96.grid98,html.fr452 #actions.bar98 .grid98 .end96{
  background:var(--fr-deep);border-color:var(--rule454)
}
html.fr452 #actions.bar98 .grid98 .g96.g98{
  background:var(--fr-deep);box-shadow:none;border-color:var(--rule454)
}
html.fr452 #actions.bar98 .grid98 .g96:not(.chg98) .hd96.hd98{
  background:var(--band454);color:#f1cf8e;border-bottom-color:var(--rule454);
  box-shadow:inset 0 1px #fbd6971f;text-shadow:none
}
html.fr452 #actions.bar98 .grid98 .g96 .btn.b96{
  background:var(--press454);border-color:#a98656a1;color:var(--ink441);box-shadow:inset 0 1px #f9dda519
}
html.fr452 #actions.bar98 .grid98 .g96 .btn.b96:enabled:hover{
  color:#fff;background:#314940;border-color:var(--fr-gold)
}
html.fr452 #actions.bar98 .grid98 .g96 .btn.b96:disabled{
  background:#12201f;color:#abae9f;border-color:#dbe3bc28;box-shadow:none
}
html.fr452 #actions.bar98 .grid98 .g96 :is(.wpn98.on .wb98,.btn.b96.on):enabled:not(.fo98,.th98){
  background:var(--picked454);color:#ffebbb;border-color:var(--fr-gold);
  box-shadow:inset 3px 0 #f1ca81,inset 0 1px #fbd89722
}
html.fr452 #actions.bar98 .grid98 .g96 .btn.b96.on:enabled .c96{color:#ffdc97}
html.fr452 #actions.bar98 .grid98 .b96 .kb96{
  background:#08151273;border-color:#f3d59947;color:#f6d79e
}
html.fr452 #actions.bar98 .grid98 .end96 .btn.end96b{
  background:var(--fr-primary);border-color:#e0b572;border-radius:4px;
  box-shadow:inset 0 0 0 2px #77261d,inset 0 0 0 3px #efc67765
}
html.fr452 #actions.bar98 .grid98 .end96 .btn.end96b:enabled:hover{
  border-color:#ffe7ae;box-shadow:inset 0 0 0 2px #8d2417,inset 0 0 0 3px #ffe1a4a6
}
html.fr452 #actions.bar98 .grid98 .end96 .btn.end96b .l96{color:#fff0c8}
html.fr452 #actions.bar98 .grid98 .end96 .u96{color:#dfc9a5}
html.fr452 #actions.bar98>.hint{color:#e8d7b9}
/* Stack the cost under the label on narrow portrait move controls.
   Keep the swipe row, pinned end button and weapon long-press cues. */
@container commands (max-width:560px){
  html.fr452 body.phoneP2 #actions.bar98 .grid98{
    --row98:44px;scroll-padding-inline-end:78px
  }
  html.fr452 body.phoneP2 #actions.bar98 .grid98 .g96 .m96 .btn.b96{
    flex-direction:column;justify-content:center;gap:2px
  }
  html.fr452 body.phoneP2 #actions.bar98 .grid98 .m96 .btn.b96 .l96{max-width:100%}
  html.fr452 body.phoneP2 #actions.bar98 .grid98 .m96 .btn.b96 .c96{display:inline;font-size:11px}
  html.fr452 body.phoneP2 #actions.bar98 .grid98 .g96 .dock98 .btn.b96{min-width:40px}
}
html.fr452 :is(header.bar,.layout,#ppTabs) button:enabled:active{
  box-shadow:inset 0 2px 6px #05090970
}
html.fr452 :is(header.bar,.layout,#ppTabs) button:focus-visible{
  outline:2px solid #ffdfa0;outline-offset:-3px
}
`;
  document.head.appendChild(sheet);
})();
