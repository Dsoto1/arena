/* 465 · The Verdict, Victory and Legacy. Static paintings, loaded only when
   the relevant panel is visible. No artwork selection from hidden Fate data. */
(()=>{
  if(typeof document==='undefined')return;
  try{if(localStorage.getItem('flavius_results465off')==='1')return}catch{}
  const pic=k=>'url("'+assetURL('results465_'+k+'.webp')+'")';
  const m='html.fr452 #mBody';
  const panel=m+' [data-result465]:not([data-result465=""])';
  // Match Week moves these rows out of #pendbox. Keep the same painting
  // throughout the ritual as its button is replaced by the die and the host.
  const pending=m+' #mgrBody :is(#pendbox,.mw105vd) .lrow:has([data-mg="pthumb"],.thumbrite)';
  const style=document.createElement('style');
  style.id='results465';
  style.textContent=`
${m} [data-result465="victory"]{--art465:${pic('victory')};--ink465:#28170f;--aim465:100% top}
${m} [data-result465="verdict"],${pending}{--art465:${pic('verdict')};--ink465:#101e24;--aim465:90% 38%}
${m} [data-result465="legacy"]{--art465:${pic('legacy')};--ink465:#161f23;--aim465:68% 38%}
${panel},${pending}{
  --extent465:61%;position:relative;isolation:isolate;box-sizing:border-box;
  color:#fff0d5;background:var(--ink465);border:1px solid #b48b51;
  border-radius:6px;box-shadow:0 3px 9px #0004;overflow-wrap:anywhere;
  min-height:clamp(166px,18vw,214px);padding:13px 50% 13px 16px;
}
${panel}::before,${pending}::before{
  content:"";position:absolute;inset:0 0 0 auto;width:var(--extent465);z-index:-1;
  border-radius:inherit;pointer-events:none;
  background:linear-gradient(90deg,var(--ink465),transparent 36%),var(--art465) var(--aim465)/cover no-repeat;
}
${panel}::after,${pending}::after{
  content:"";position:absolute;inset:3px;border-radius:3px;border:1px solid #f7ce7c45;
  pointer-events:none;z-index:-1
}
${panel}.rbanner,${panel}.ending465{
  display:flex;flex-flow:row wrap;align-items:center;gap:12px;text-align:left
}
${panel}.rbanner>div:last-child,${panel}.ending465>div:last-child{flex:1 1 147px;min-width:0}
${panel}.rbanner .rc-sub{font-size:14px;color:#ebdbc4}
${panel}.rbanner .rb-title{color:#ffe2a3;font-size:clamp(22px,2.1vw,30px);text-wrap:balance}
${panel}.rbanner:has(>.partw+.partw) .portrait{width:69px!important;height:96px!important}
${panel}.ending465{margin:0 auto 16px;max-width:1150px}
${panel}.ending465 p{line-height:1.3}
${pending}{
  --extent465:50%;padding-right:39%;min-height:126px;
  background-color:var(--ink465);border-color:#b48b51
}
${pending} .t,${pending} .thumbrite .tr-body{min-width:0}
${pending} .thumbrite{flex-wrap:wrap}
${pending} .thumbrite .tr-body{flex:1 1 175px}
/* A single memorial at the head of the roll, even for a full archive. */
${m} #hallBody>[data-result465="legacy"]{
  max-width:1260px;margin:10px 0 14px;padding-left:22px;align-content:center;
  font-size:17px;line-height:1.4;min-height:clamp(158px,19vw,234px)
}
${m} #hallBody>h4[data-result465="legacy"]{font:400 23px/1.25 var(--display);color:#ffe1a6}
${m} #hallBody .lcareer .rc-stats{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(82px,100%),1fr));gap:4px;margin:4px 0
}
${m} #hallBody .lcareer .rc-stats:has(>span:nth-child(6):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}
${m} #hallBody .lcareer .rc-stats.lc-big{grid-template-columns:repeat(4,minmax(0,1fr))}
${m} #hallBody .lcareer .rc-stats>span{
  min-width:0;line-height:1.15;padding:6px 4px;gap:3px;overflow-wrap:anywhere;
  text-align:center;font-size:12px;color:#ddceb0
}
${m} #hallBody .lcareer .rc-stats b{color:#fff0d0}
${m} #mgrBody .led101f[open]>summary::after{
  content:"";display:block;height:84px;margin:6px 0;
  background:#161f23 ${pic('legacy')} 66% 37%/cover no-repeat;
  border:1px solid #967545;border-radius:4px
}
@media(max-width:1040px){
  ${pending}{--extent465:44%;padding-right:36%}
}
@media(max-width:760px){
  ${panel},${pending},${m} #hallBody>[data-result465="legacy"]{
    --strip465:clamp(92px,30vw,185px);min-height:0;
    padding:calc(var(--strip465) + 8px) 12px 12px;gap:10px
  }
  ${panel}::before,${pending}::before{
    width:100%;height:var(--strip465);background:linear-gradient(0deg,var(--ink465),transparent 22%),
      var(--art465) var(--aim465)/cover no-repeat
  }
  ${panel}.rbanner .portrait,${panel}.ending465 .portrait{width:74px!important;height:104px!important}
  ${panel}.rbanner .rc-sub{font-size:13px}
  ${panel}.rbanner .rb-title{font-size:21px}
  ${panel}.rbanner>div:last-child,${panel}.ending465>div:last-child{flex-basis:127px}
  ${m} #hallBody>[data-result465="legacy"]{font-size:15px;line-height:1.26}
  html.fr452 #mboxEl:has(#hallBody) #mClose.saveq{
    position:static;align-self:flex-end;flex:none;min-height:38px;float:none;margin:0 0 5px auto!important
  }
  html.fr452 #mboxEl:has(#hallBody) #mTitle{font-size:20px;line-height:1.16;padding-right:0}
  ${m} #rtab-res .thumbrite{flex-wrap:wrap}
  ${m} #rtab-res .thumbrite .flavface{width:76px}
  ${m} #rtab-res .thumbrite .tr-body{flex:1 1 145px}
}
`;
  document.head.appendChild(style);
})();
