/* 455 · Manager Mode. Keep the room templates, navigation, account badges
   and focus-preserving redraw intact. Only decorate the rail's known glyphs. */
(()=>{
  if(typeof document==='undefined')return;
  const marks={
    ludus:'M3 21h18M5 18h14M6 15V9m4 6V9m4 6V9m4 6V9M2 7h20L12 2z',
    roster:'M3 5l9-2 9 2v6c0 4-4 8-9 11-5-3-9-7-9-11zM12 6v12',
    recruit:'M10 13a5 5 0 1 0 0-10 5 5 0 1 0 0 10zM2 21a8 8 0 0 1 14-5m3-9v6m-3-3h6',
    infirm:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    practice:'M2 10v4m3-8v12m3-10v8M8 12h8m0-4v8m3-10v12m3-8v4',
    night:'M4 3l4 1 12 12-3 3L5 7zM14 20l7-7m-3 5 3 3M4 20l4-4m-5-3 7 7M5 16l4-4m3-3 5-5 4-1-1 4-5 5',
    exch:'M9 14a6 6 0 1 0 0-12 6 6 0 1 0 0 12M9 6v4m5-1a6 6 0 1 1-5 7m6-3v4',
    news:'M3 9h6l11-5v16L9 15H3zM9 9v6m-4 0 2 6h3l-2-6',
    league:'M3 20h18M4 16V9h3v7m3 0V4h4v12m3 0v-5h3v5',
    imp:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
    trophy:'M6 3h12v5a6 6 0 1 1-12 0zM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v6m-5 1h10',
    armory:'M3 4h18v3l-4 3h-4v4l3 3v2H5v-2l4-3v-4H7L3 7z',
    me:'M12 13a5 5 0 1 0 0-10 5 5 0 1 0 0 10zM3 21c0-8 18-8 18 0'
  };
  const render=mgrHTML;
  mgrHTML=function(){
    const out=render.apply(this,arguments);
    if(typeof out!=='string')return out;
    // 317 rewrites the Tituli label after railTabs runs. Isolate the rail
    // before decorating its labels so no portrait or roster markup is scanned.
    const first=out.indexOf('class="railwrap"'),last=first<0?-1:out.indexOf('class="railmain"',first);
    if(last<0)return out;
    const segment=out.slice(first,last);
    const rail=segment.replace(/(<button\b[^>]*\bdata-id="(\w+)"[^>]*>)(🏛|🛡|🤝|⚕|🏋|⚔|💰|📯|📊|🌍|🏆|👤)(️?)/gu,
      (all,tag,id,glyph,variant)=>Object.hasOwn(marks,id)?
        tag+'<span class="orig455">'+glyph+variant+'</span><svg class="mark455" viewBox="0 0 24 24" aria-hidden="true"><path d="'+marks[id]+'"/></svg>':all)
      .replace(/(<button\b[^>]*\bdata-railg="[^"]*"[^>]*>)(🏛|⚔|🌍|👤)(️?)/gu,'$1<span class="orig455">$2$3</span>');
    return out.slice(0,first)+rail+out.slice(last);
  };

  const badge=key=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+marks[key]+'" fill="none" stroke="black" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')+'")';
  const sheet=document.createElement('style');
  sheet.id='ludus455';
  sheet.textContent=`
.mark455{display:none}
html.fr452 #modal #mboxEl:has(#mgrBody){
  background:radial-gradient(ellipse at top left,#213a35,transparent 56%),linear-gradient(128deg,#101f1d,#091312 85%);
  color:var(--fr-text);--gold2:#f2d29a;--line2:#96774d78;
}
html.fr452 #mboxEl:has(#mgrBody .mhead) #mTitle{
  font:400 16px/1.16 var(--fr-heading);letter-spacing:.11em;color:var(--fr-gold);
  margin-bottom:9px;text-shadow:none;background:none
}
html.fr452 #mboxEl:has(#mgrBody .mhead) #mTitle::after{
  background:linear-gradient(90deg,#b88a50,#c5a36613)
}
html.fr452 #mgrBody{
  --rim442:#a88752a3;--line442:#a2824f80;--sub442:var(--fr-muted);
  --red442:var(--fr-primary);--wood442:linear-gradient(130deg,#203733,#132522);
  --depth442:inset 0 1px #ffdfa51a,0 2px 7px #04070638;
  --select455:var(--fr-selected);
  --accent455:inset 3px 0 #f5c36c,inset 0 1px #c39c5759,inset 0 -1px #c39c5759;
  color:var(--fr-text);font-family:var(--fr-body);scrollbar-color:#9a7949 var(--fr-deep)
}
/* The crest and the account ledger share a single banner. */
html.fr452 #mgrBody>div:has(>.mhead){
  background:linear-gradient(106deg,#2a443e,#162a27 57%,#101f1d);
  box-shadow:inset 3px 0 #c9a164,inset 0 1px #fff2c515,0 3px 8px #03100c38;
  padding:10px 14px;border-color:var(--rim442);border-radius:5px
}
html.fr452 #mgrBody>div:has(>.mhead)>.portrait{background:#12201e;border-color:var(--fr-gold)}
html.fr452 #mgrBody>div:has(>.mhead)>div:not(.mhead)>.rc-sub{color:var(--fr-muted);font-size:14px}
html.fr452 #mgrBody .mhead>.badge{
  background:#0b1715ba;border-color:#b692544d;color:#f2e4c8;min-height:36px
}
html.fr452 #mgrBody .mhead>.badge.gold{color:#f2d693}
html.fr452 #mgrBody .mhead>.badge.bad{color:#ffad9e}
html.fr452 #mgrBody .mhead>.badge.ledger:is(:hover,:focus-visible){background:#3d3927}
html.fr452 #mgrBody .mtabs.rail{background:var(--fr-panel);border-color:var(--line442)}
html.fr452 #mgrBody .mtabs.rail .railgrp{border-color:var(--line442)}
html.fr452 #mgrBody .mtabs.rail .railhd{
  background:#0a1615;color:var(--fr-gold);letter-spacing:.14em;font:700 12px/1.15 var(--fr-body);
  border-top-color:#7f6d4a59
}
html.fr452 #mgrBody .mtabs.rail .railgrp button:not(.railhd){
  color:#ece3cc;line-height:1.15;font-family:var(--fr-body);text-shadow:none
}
html.fr452 #mgrBody .mtabs.rail .railgrp button:not(.railhd):hover{background-color:#e7b56014;color:#fff4db}
html.fr452 #mgrBody .mtabs.rail .railgrp button.on:not(.railhd),
html.fr452 #mgrBody :is(.rm100lr,.ar94g,.y105row).on{
  background:var(--select455)!important;color:#fff0c5!important;box-shadow:var(--accent455);text-shadow:none
}
html.fr452 #mgrBody .mtabs .orig455{display:none}
html.fr452 #mgrBody .mtabs :is(.mark455,.anv96){
  display:inline-block;width:1.08em;height:1.08em;vertical-align:-.18em;color:var(--fr-gold);margin-right:.25em;
  pointer-events:none
}
html.fr452 #mgrBody .mtabs .mark455{stroke:currentColor;stroke-linejoin:round;stroke-linecap:round;stroke-width:1.7;fill:none}
html.fr452 #mgrBody button:focus-visible{outline:2px solid #ffdb91;outline-offset:-2px}
html.fr452 #mboxEl #mgrBody .tabrow :is(button.endwk[data-mg=endask],#mClose.sq105){
  background:var(--fr-panel);border:1px solid var(--fr-line);border-radius:4px;box-shadow:var(--depth442);
  font:400 16px/1.2 var(--fr-heading);color:var(--fr-text);letter-spacing:.01em;text-shadow:none
}
html.fr452 #mboxEl #mgrBody .tabrow button.endwk.primary[data-mg=endask]{
  background:var(--fr-primary);border-color:var(--fr-gold)
}
html.fr452 #mboxEl #mgrBody .tabrow :is(button.endwk[data-mg=endask],#mClose.sq105)::before,html.fr452 #mboxEl #mgrBody .tabrow :is(button.endwk[data-mg=endask],#mClose.sq105)::after{content:none}
html.fr452 #mboxEl #mgrBody .tabrow :is(button.endwk[data-mg=endask],#mClose.sq105):hover:not(:disabled){
  border-color:#ffda90;color:#fff;filter:brightness(1.12)
}
/* Keep the council, the room artwork and the player's own insignia. */
html.fr452 #mgrBody .roomhd{border-color:var(--rim442);box-shadow:var(--depth442)}
html.fr452 #mgrBody .roomhd.lu100ban>.lu100sh{background:linear-gradient(90deg,#091918f7,#0c1c19b3 51%,#08141032)}
html.fr452 #mgrBody .roomhd.cp105ban::after{background:linear-gradient(90deg,#071918ed,#091814a3 49%,#0d161346)}
html.fr452 #mgrBody .roomhd .roomttl b{color:var(--fr-text)}
html.fr452 #mgrBody .lu100mw:not(.stone){
  background:var(--fr-primary);border-color:#dbac61;border-radius:4px;
  box-shadow:inset 0 0 0 3px #701c14,inset 0 0 0 4px #edc47570,0 3px 7px #0003
}
/* These medallions already have a translated label beside them. */
@supports ((mask-image:none) or (-webkit-mask-image:none)){
  html.fr452 #mgrBody .lu100mw .sw{--mark455:${badge('night')};color:var(--fr-text);width:24px}
  html.fr452 #mgrBody .lu100t .em{--mark455:${badge('ludus')}}
  html.fr452 #mgrBody .lu100t.k-armory .em{--mark455:${badge('armory')}}
  html.fr452 #mgrBody .lu100t.k-team .em{--mark455:${badge('roster')}}
  html.fr452 #mgrBody .lu100t.k-promote .em{--mark455:${badge('news')}}
  html.fr452 #mgrBody :is(.lu100t .cap .em,.lu100mw .sw){font-size:0}
  html.fr452 #mgrBody :is(.lu100t .cap .em,.lu100mw .sw)::before{
    content:"";display:block;width:22px;height:22px;background:currentColor;
    -webkit-mask:var(--mark455) center/contain no-repeat;mask:var(--mark455) center/contain no-repeat
  }
}
html.fr452 #mgrBody .lu100tiles .lu100t{
  background:var(--fr-panel);border-color:var(--line442);border-radius:5px
}
html.fr452 #mgrBody .lu100t .cap{background:var(--wood442);border-top:1px solid var(--line442)}
html.fr452 #mgrBody .lu100t .cap b{color:var(--fr-text);letter-spacing:.035em}
html.fr452 #mgrBody .lu100t .cap .ct>span{font-size:13.5px;color:var(--fr-muted)}
html.fr452 #mgrBody .lu100t :is(.em,.chev){color:var(--fr-gold);background:#0e201e;border-color:#a88651a3}
html.fr452 #mgrBody .lu100t .art .st span:not(.w){background:#0a1b18de;color:var(--fr-text);border-color:#ceab696b}
html.fr452 #mgrBody .lu100t.k-adv .art.frieze{background:#152522;box-shadow:inset 0 0 23px #0b1614a8}
html.fr452 #mgrBody .lu100tiles button.lu100t:is(:hover,:focus-visible){border-color:var(--fr-gold)}
/* The weekly task sheet is the one intentionally light reading surface. */
html.fr452 #mgrBody #desk99.lu100tasks{
  background:linear-gradient(103deg,#fff4daca,#efe3cadd),url("assets/parchment.webp") center / 450px;
  color:#2c2116;border-color:#d2ac70;box-shadow:inset 0 0 0 3px #f8e7c8,inset 0 0 0 4px #9b754e9c,0 3px 9px #0a1210a6
}
html.fr452 #mgrBody #desk99 .dk99b .btn,html.fr452 #mgrBody #desk99 .lu100mail{background:var(--wood442);color:var(--fr-text)}
html.fr452 #mgrBody #desk99 .slate442{
  background:var(--wood442);color:var(--fr-text);border-color:var(--fr-line)
}
html.fr452 #mgrBody .slate442 h3{border-color:var(--line442);color:var(--fr-gold)}
html.fr452 #mgrBody .entry442 small{color:var(--fr-muted)}
html.fr452 #mgrBody .route442:not([data-room442=roster]){
  background:var(--fr-deep);color:#f6e6c2;border-color:var(--rim442);min-height:34px
}
html.fr452 #mgrBody .route442[data-room442=night]:not(:disabled){background:#2d392e;color:#ffdc96;border-color:#b69453}
html.fr452 #mgrBody .route442:hover:not(:disabled){border-color:#efcb8a}
/* Roster, gear, recruiting, league and weekly fixtures. */
html.fr452 #mgrBody :is(.rm100pp,.rm100p,.rm100tab,.ar94stage,.w104pl,.y105p,.y105doc,.mw105b,.mw105wk,.card2,.lrow){
  background:var(--wood442);border-color:var(--line442);box-shadow:var(--depth442)
}
html.fr452 #mgrBody :is(.rm100rows,.rm100wax,.ar94g,.rm100lh,.mw105wk .cell){
  background:#0e201e;border-color:var(--line442)
}
html.fr452 #mgrBody .ar94tabs button{
  background:var(--fr-deep);border-color:var(--fr-line);color:var(--fr-text);min-height:34px;border-radius:4px
}
html.fr452 #mgrBody .ar94tabs button.on{background:var(--select455);box-shadow:var(--accent455)}
html.fr452 #modal #mgrBody .btn:is(.v101pri,.v101sec,.v101dan){
  color:var(--fr-text);background:var(--fr-secondary);border:1px solid var(--fr-line);text-shadow:none;box-shadow:var(--depth442)
}
html.fr452 #modal #mgrBody .btn.v101pri{background:var(--fr-primary);box-shadow:var(--fr-rim)}
html.fr452 #modal #mgrBody .btn.v101dan{color:var(--fr-warning);background:#351e19;border-color:#c07058}
html.fr452 #modal #mgrBody .btn:is(.v101pri,.v101sec,.v101dan)::before,
html.fr452 #modal #mgrBody .btn:is(.v101pri,.v101sec,.v101dan)::after{content:none}
html.fr452 #mgrBody .rm100pp{background:linear-gradient(105deg,#304d44,#172b27)}
html.fr452 #mgrBody :is(.rm100p .rm100ph,.r104gh,.rm100lhd,.rm100lh){color:var(--fr-gold)}
html.fr452 #mgrBody .r104gh{background:#0d1c19;border-top-color:#a688554d}
html.fr452 #mgrBody .ar94av{
  background-image:var(--arch440,none),linear-gradient(90deg,#0b1917,#3f3a28,#0b1917)
}
html.fr452 #mgrBody .ar94hand{border-color:#b69052}
html.fr452 #mgrBody .ar94wr:not(.dmg,.sel){background:#0c1e1b;border-color:#97774c}
html.fr452 #mgrBody .mw105b.open>.a1ev{background:linear-gradient(98deg,#283f39,#172a25)}
html.fr452 #mgrBody .mw105b.mine.open>.a1ev{background:linear-gradient(105deg,#594025,#29342a)}
html.fr452 #mgrBody .mw105b.mine{border-color:#c29a5d}
html.fr452 #mgrBody .mw105b.mine.open{box-shadow:inset 3px 0 var(--fr-gold)}
@media(min-width:900px){
  html.fr452 #mgrBody .mtabs.rail .railgrp button:not(.railhd){min-height:36px;padding-inline:13px}
  html.fr452 #mboxEl #mgrBody .tabrow :is(button.endwk[data-mg=endask],#mClose.sq105){min-height:43px}
}
@media(max-width:600px){
  html.fr452 #mgrBody>div:has(>.mhead){padding:8px;gap:6px 9px!important}
  html.fr452 #mgrBody>div:has(>.mhead)>div:not(.mhead){min-width:0!important}
  html.fr452 #mgrBody .mhead>.badge{min-height:34px}
  html.fr452 #mgrBody .mtabs.rail .railgrp button:not(.railhd){min-height:36px}
  html.fr452 #mboxEl #mgrBody .tabrow :is(button.endwk[data-mg=endask],#mClose.sq105){font:500 15px/1.2 var(--fr-body);min-height:36px}
  html.fr452 #mgrBody .entry442 .route442{min-height:38px}
}
/* Career chooser. Keep the actual careers, active wallet, imports and
   tombstones in their original order. This selector excludes a live ludus. */
html.fr452 #modal #mboxEl:has(#mgrBody>.mbtns>[data-mg=create]){
  background:radial-gradient(ellipse at 18% 12%,#233d38,transparent 68%),var(--fr-deep)
}
html.fr452 #modal #mgrBody:has(>.mbtns>[data-mg=create]){
  width:min(100%,1010px);margin:clamp(12px,5vh,64px) auto 32px;color:var(--fr-text)
}
html.fr452 #modal #mgrBody:has(>.mbtns>[data-mg=create])>p:first-child{
  font:500 18px/1.32 var(--fr-body);color:#efdfc3;
  border:1px solid var(--fr-rule);border-radius:7px;box-shadow:0 5px 24px #02060630;
  background:linear-gradient(90deg,#10211f 16%,#10211ff2 48%,#10211fe0 62%,#10211f18 92%),
    url("${assetURL('rec100_pano.webp')}") right center/cover no-repeat;
  padding:clamp(19px,2.5vw,32px) 36% clamp(19px,2.5vw,32px) clamp(19px,2.5vw,32px);margin:0 0 14px
}
html.fr452 #modal #mgrBody>.mbtns:has(>[data-mg=create]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
html.fr452 #modal #mboxEl #mgrBody>.mbtns .btn:is([data-mg=create],[data-mg=takeview]){
  width:100%;min-width:0;min-height:82px;padding:15px 18px;gap:5px;
  font:400 21px/1.18 var(--fr-heading);letter-spacing:.005em;text-shadow:none
}
html.fr452 #modal #mboxEl #mgrBody>.mbtns .btn[data-mg=create]{
  background:var(--fr-primary);color:#fff1cc;box-shadow:var(--fr-rim);border-color:#d9a962
}
html.fr452 #modal #mboxEl #mgrBody>.mbtns [data-mg=create] small{color:#ffe0b8}
html.fr452 #modal #mboxEl #mgrBody:has(>.mbtns>[data-mg=create])>h4{
  font:400 21px var(--fr-heading);color:var(--fr-gold);letter-spacing:.03em;
  margin:24px 0 14px;padding-top:18px;border-top:1px solid var(--fr-rule)
}
html.fr452 #modal #mgrBody:has(>.mbtns>[data-mg=create])>.rc-sub{font-size:16px;color:var(--fr-muted);line-height:1.35}
html.fr452 #modal :is(#hub76,#mgrBody) .lrow{background:#172b28;border-color:var(--fr-rule)}
html.fr452 #modal #mgrBody:has(> .list2 [data-mg=take]){width:min(100%,1010px);margin:auto}
@media(max-width:740px){
  html.fr452 #modal #mgrBody:has(>.mbtns>[data-mg=create]){margin:10px auto 20px}
  html.fr452 #modal #mgrBody:has(>.mbtns>[data-mg=create])>p:first-child{
    font-size:16px;padding:90px 15px 16px;
    background:linear-gradient(180deg,#10211f05 10px,#10211f 90px),url("${assetURL('rec100_pano.webp')}") right top/auto 120px no-repeat
  }
  html.fr452 #modal #mgrBody>.mbtns:has(>[data-mg=create]){grid-template-columns:1fr;gap:8px}
  html.fr452 #modal #mboxEl #mgrBody>.mbtns .btn:is([data-mg=create],[data-mg=takeview]){
    padding:10px;min-height:64px;font-size:18px
  }
}
`;
  document.head.appendChild(sheet);
})();
