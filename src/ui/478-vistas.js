/* 478 · Views of the Empire. CSS selects only the mounted host, event and
   destination. No preload, mutation observer, game-state writes or draw hooks. */
(()=>{
  if(typeof document==='undefined')return;
  try{if(localStorage.getItem('flavius_vistas478off')==='1')return}catch{}
  // Printed location indices, independent of the interface language.
  const cities=['syracusae','verona','arles','capua','thysdrus','roma',
    'nemausus','pompeii','leptis','uthina','pola','puteoli'];
  const reports=['politics','military','economy','famine','geo','plague','trade','volcano'];
  const picture=k=>'url("'+assetURL('vista478_'+k+'.webp')+'")';
  const m='html.fr452 #mgrBody',shell='html.fr452 #modal';
  const css=document.createElement('style');
  css.id='vistas478';
  css.textContent=`
${cities.map((k,i)=>m+' [data-city478="'+(i+1)+'"]{--city478:'+picture(k)+'}').join('\n')}
${m} .field472:not(.night472){--day478:${picture('daylight')}}
/* Where there is a ticket the road is printed on it, leaving the host
   visible above. Otherwise 466 keeps the departure or arrival scene. */
${m} .games472.ticket478{--destination478:var(--city478,var(--road466))}
${m} [data-ticket478="departure"]{--ticket478:url("${assetURL('travel466_departure.webp')}")}
${m} [data-ticket478="arrival"]{--ticket478:url("${assetURL('travel466_arrival.webp')}")}
${shell} #mgrBody .travelcard.trip466[data-ticket478]{
  background:linear-gradient(90deg,#152c29f5 12%,#102722c9 54%,#0b191966 83%,#0a1919bd),
    var(--ticket478,none) 66% 49%/cover no-repeat #152a25;
  text-shadow:0 1px 3px #0b1411
}
${m} .wd100cc[data-city478] .hd{
  min-height:58px;box-sizing:border-box;text-shadow:0 1px 4px #090e0c;
  background:linear-gradient(90deg,#18160fd6,transparent 53%,#130e0aa1),
    linear-gradient(0deg,#1c160caf,transparent),var(--city478,none) center/cover no-repeat #482216
}
${m} .wd100cc[data-city478] .hd :is(small,.x){
  background:#161a17df;color:#fff2cf;border-radius:4px;padding:3px 5px
}
/* Only world dispatches. Retain the original icons when art is disabled. */
${reports.map(k=>m+' [data-dispatch478="'+k+'"]{--ink478:'+picture(k)+'}').join('\n')}
${m} :is(.wd100pn,.wd100wev) .em[data-dispatch478]:not([data-dispatch478=""]){
  border-radius:3px;height:49px;
  background:var(--ink478,none) center/cover no-repeat #ecdcb7;
  box-shadow:0 0 0 1px #88592b88,inset 0 0 4px #7e421860
}
${m} [data-dispatch478]:not([data-dispatch478=""])>svg{display:none}
/* Painted lintels. Keep the tabs, tables and controls in normal flow. */
${shell} #studio .workshop478,
${shell} #onl .w100tabs::before,
${shell} .annals478 .tcase-top::before,
${shell} .lessoncards [data-lesson478]::before{
  display:block;content:"";pointer-events:none;height:clamp(85px,15vh,166px);
  background:var(--scene478) var(--focus478,64% 28%)/cover no-repeat #251c14;
  box-shadow:inset 0 0 0 1px #deb15d88,inset 0 -8px 24px #3017074a;
  border-radius:5px;margin:0 0 10px
}
${shell} #studio .workshop478{--scene478:${picture('workshop')};--focus478:65% 0%;--crop478:0%}
${shell} #onl .w100tabs{flex-wrap:wrap}
${shell} #onl .w100tabs::before{--scene478:${picture('forum')};--focus478:75% 23%;flex:1 0 100%;margin:0 0 3px}
${shell} .annals478 .tcase-top::before{--scene478:${picture('honours')};--focus478:center 40%}
${shell} .tut98 .ls98[data-lesson478]{flex-direction:column;gap:10px}
${shell} .tut98 .ls98[data-lesson478] .art{
  display:block;flex:none;width:100%;height:auto;aspect-ratio:3.8;min-height:76px;
  background-image:var(--scene478)!important;background-position:var(--focus478)
}
${shell} .lessoncards [data-lesson478]::before{height:auto;aspect-ratio:3.6;min-height:80px}
${shell} [data-lesson478="classic"]{--scene478:${picture('lesson')};--focus478:73% 10%}
${shell} [data-lesson478="manager"]{--scene478:${picture('manager')};--focus478:66% 20%}
/* Let wide backgrounds fade into the panel so faces stay in frame. */
${shell} #onl .w100tabs::before,${shell} #studio .workshop478{
  height:clamp(84px,18vh,225px);
  --span478:min(100%,clamp(380px,94vh,1160px));
  background-size:var(--span478) 100%,var(--span478) auto;
  background-position:center,center var(--crop478,23%);
  background-color:#0e1c1a;
  background-image:linear-gradient(90deg,#0e1c1a,transparent 10%,transparent 90%,#0e1c1a),var(--scene478)
}
@media(max-width:940px){
  ${shell} #onl .w100tabs::before,${shell} #studio .workshop478{
    background:var(--scene478) var(--focus478)/cover no-repeat;height:clamp(80px,18vw,140px)
  }
}
@media(max-height:540px){
  ${shell} #onl .w100tabs::before,${shell} #studio .workshop478,
  ${shell} .annals478 .tcase-top::before{height:64px}
}
`;
  document.head.append(css);
})();
